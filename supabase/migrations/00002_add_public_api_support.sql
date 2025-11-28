/*
# ZapNG Public API Support - Database Schema

## Overview
This migration adds support for public API access, enabling tier-3 resellers and developers
to integrate ZapNG services into their applications. The API is free forever with rate limiting.

## 1. New Columns in profiles table

### API Authentication
- `api_key` (text, unique) - Public API key for authentication
- `api_secret_hash` (text) - Hashed API secret for secure authentication
- `is_api_user` (boolean) - Flag indicating if user has API access enabled
- `webhook_url` (text) - URL to receive transaction status webhooks
- `api_enabled_at` (timestamptz) - When API access was first enabled

## 2. New Tables

### api_requests
Tracks API requests for rate limiting and analytics.
- `id` (uuid, primary key)
- `user_id` (uuid, references profiles) - User making the request
- `endpoint` (text) - API endpoint called
- `method` (text) - HTTP method (GET, POST, etc.)
- `status_code` (integer) - HTTP response status
- `ip_address` (text) - Request IP address
- `user_agent` (text) - Request user agent
- `created_at` (timestamptz) - Request timestamp

### api_webhooks
Tracks webhook delivery attempts and status.
- `id` (uuid, primary key)
- `user_id` (uuid, references profiles) - User receiving webhook
- `transaction_id` (uuid, references transactions) - Related transaction
- `webhook_url` (text) - Destination URL
- `payload` (jsonb) - Webhook payload
- `status` (text) - Delivery status (pending, delivered, failed)
- `attempts` (integer) - Number of delivery attempts
- `last_attempt_at` (timestamptz) - Last delivery attempt time
- `delivered_at` (timestamptz) - Successful delivery time
- `error_message` (text) - Error message if failed
- `created_at` (timestamptz) - Webhook creation time

## 3. Security
- API secrets are hashed before storage (never stored in plain text)
- Rate limiting enforced at 500 requests/hour for free tier
- API keys are unique and indexed for fast lookup

## 4. Indexes
- Index on api_key for fast authentication lookups
- Index on user_id + created_at for rate limiting queries
- Index on transaction_id for webhook lookups

## 5. Notes
- API is free forever for tier-3 resellers
- Platform profit: ₦2-₦50 per transaction depending on service type
- Auto-upgrade email triggered at ₦5M/month volume
*/

-- Add API-related columns to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS api_key text UNIQUE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS api_secret_hash text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_api_user boolean DEFAULT false;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS webhook_url text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS api_enabled_at timestamptz;

-- Create index on api_key for fast lookups
CREATE INDEX IF NOT EXISTS idx_profiles_api_key ON profiles(api_key) WHERE api_key IS NOT NULL;

-- Create api_requests table for rate limiting and analytics
CREATE TABLE IF NOT EXISTS api_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  endpoint text NOT NULL,
  method text NOT NULL,
  status_code integer,
  ip_address text,
  user_agent text,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for api_requests
CREATE INDEX IF NOT EXISTS idx_api_requests_user_created ON api_requests(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_api_requests_created ON api_requests(created_at DESC);

-- Create api_webhooks table for webhook delivery tracking
CREATE TABLE IF NOT EXISTS api_webhooks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  transaction_id uuid REFERENCES transactions(id) ON DELETE CASCADE,
  webhook_url text NOT NULL,
  payload jsonb NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'delivered', 'failed')),
  attempts integer DEFAULT 0,
  last_attempt_at timestamptz,
  delivered_at timestamptz,
  error_message text,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for api_webhooks
CREATE INDEX IF NOT EXISTS idx_api_webhooks_user ON api_webhooks(user_id);
CREATE INDEX IF NOT EXISTS idx_api_webhooks_transaction ON api_webhooks(transaction_id);
CREATE INDEX IF NOT EXISTS idx_api_webhooks_status ON api_webhooks(status) WHERE status = 'pending';

-- Enable RLS on new tables
ALTER TABLE api_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_webhooks ENABLE ROW LEVEL SECURITY;

-- RLS Policies for api_requests
CREATE POLICY "Users can view own API requests" ON api_requests
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins have full access to API requests" ON api_requests
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

-- RLS Policies for api_webhooks
CREATE POLICY "Users can view own webhooks" ON api_webhooks
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins have full access to webhooks" ON api_webhooks
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

-- Function to check rate limit (500 requests per hour)
CREATE OR REPLACE FUNCTION check_rate_limit(p_user_id uuid, p_limit integer DEFAULT 500)
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
  SELECT COUNT(*) < p_limit
  FROM api_requests
  WHERE user_id = p_user_id
    AND created_at > now() - interval '1 hour';
$$;

-- Function to log API request
CREATE OR REPLACE FUNCTION log_api_request(
  p_user_id uuid,
  p_endpoint text,
  p_method text,
  p_status_code integer,
  p_ip_address text DEFAULT NULL,
  p_user_agent text DEFAULT NULL
)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_request_id uuid;
BEGIN
  INSERT INTO api_requests (user_id, endpoint, method, status_code, ip_address, user_agent)
  VALUES (p_user_id, p_endpoint, p_method, p_status_code, p_ip_address, p_user_agent)
  RETURNING id INTO v_request_id;
  
  RETURN v_request_id;
END;
$$;

-- Function to create webhook delivery task
CREATE OR REPLACE FUNCTION create_webhook(
  p_user_id uuid,
  p_transaction_id uuid,
  p_webhook_url text,
  p_payload jsonb
)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_webhook_id uuid;
BEGIN
  INSERT INTO api_webhooks (user_id, transaction_id, webhook_url, payload)
  VALUES (p_user_id, p_transaction_id, p_webhook_url, p_payload)
  RETURNING id INTO v_webhook_id;
  
  RETURN v_webhook_id;
END;
$$;

-- Function to get API usage statistics
CREATE OR REPLACE FUNCTION get_api_stats(p_user_id uuid)
RETURNS TABLE (
  total_requests bigint,
  requests_today bigint,
  requests_this_hour bigint,
  success_rate numeric,
  most_used_endpoint text
) LANGUAGE sql SECURITY DEFINER AS $$
  SELECT
    COUNT(*)::bigint as total_requests,
    COUNT(*) FILTER (WHERE created_at > current_date)::bigint as requests_today,
    COUNT(*) FILTER (WHERE created_at > now() - interval '1 hour')::bigint as requests_this_hour,
    ROUND(
      COUNT(*) FILTER (WHERE status_code >= 200 AND status_code < 300)::numeric * 100.0 / 
      NULLIF(COUNT(*), 0),
      2
    ) as success_rate,
    (
      SELECT endpoint
      FROM api_requests
      WHERE user_id = p_user_id
      GROUP BY endpoint
      ORDER BY COUNT(*) DESC
      LIMIT 1
    ) as most_used_endpoint
  FROM api_requests
  WHERE user_id = p_user_id;
$$;
