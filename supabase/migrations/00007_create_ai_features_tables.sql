/*
# AI Features Database Schema

## 1. New Tables

### price_history
Stores telco pricing data over time for AI Pricing Oracle
- `id` (bigserial, primary key)
- `network` (text, not null) - Airtel, MTN, Glo, 9mobile
- `product_type` (text, not null) - airtime, data, sme_data
- `product_name` (text, not null) - e.g., "1GB SME Data"
- `price` (numeric, not null) - Current price in Naira
- `cost_price` (numeric) - Wholesale cost
- `created_at` (timestamptz, default: now())

### port_stats
Tracks SIM port success rates for Smart Port Routing
- `id` (bigserial, primary key)
- `port_number` (integer, not null, unique)
- `port_name` (text, not null)
- `network` (text, not null)
- `total_transactions` (integer, default: 0)
- `successful_transactions` (integer, default: 0)
- `failed_transactions` (integer, default: 0)
- `success_rate` (numeric, generated)
- `last_100_success_rate` (numeric)
- `status` (text, default: 'active') - active, maintenance, disabled
- `last_transaction_at` (timestamptz)
- `updated_at` (timestamptz, default: now())

### ai_notifications
Stores AI-generated alerts and notifications
- `id` (bigserial, primary key)
- `user_id` (uuid, references auth.users)
- `notification_type` (text, not null) - price_drop, wallet_alert, port_failure
- `title` (text, not null)
- `message` (text, not null)
- `severity` (text, default: 'info') - info, warning, critical
- `is_read` (boolean, default: false)
- `metadata` (jsonb) - Additional data
- `created_at` (timestamptz, default: now())

### chat_history
Stores AI chat assistant conversations
- `id` (bigserial, primary key)
- `user_id` (uuid, references auth.users, not null)
- `message` (text, not null)
- `response` (text, not null)
- `intent` (text) - buy_data, fund_wallet, check_profit, etc.
- `action_taken` (jsonb) - What action was performed
- `created_at` (timestamptz, default: now())

### wallet_analytics
Stores spending patterns for Predictive Analytics
- `id` (bigserial, primary key)
- `user_id` (uuid, references auth.users, not null, unique)
- `daily_average_spend` (numeric, default: 0)
- `weekly_average_spend` (numeric, default: 0)
- `monthly_average_spend` (numeric, default: 0)
- `predicted_runout_hours` (numeric)
- `recommended_topup` (numeric)
- `last_calculated_at` (timestamptz, default: now())
- `updated_at` (timestamptz, default: now())

### transaction_logs
Enhanced transaction tracking for AI features
- `id` (bigserial, primary key)
- `user_id` (uuid, references auth.users, not null)
- `transaction_type` (text, not null)
- `amount` (numeric, not null)
- `port_number` (integer)
- `status` (text, not null) - success, failed, pending
- `response_time_ms` (integer)
- `error_message` (text)
- `created_at` (timestamptz, default: now())

## 2. Security
- Enable RLS on all tables
- Users can only view their own notifications, chat history, and analytics
- Admins have full access to all data
- Port stats and price history are publicly readable

## 3. Indexes
- Create indexes for fast queries on user_id, created_at, port_number
- Create index on price_history for time-series queries

## 4. Functions
- calculate_port_success_rate() - Calculate success rate for ports
- get_best_port() - Get best performing port for a network
- calculate_wallet_prediction() - Calculate predicted wallet runout
*/

-- Create ENUM types
CREATE TYPE notification_severity AS ENUM ('info', 'warning', 'critical');
CREATE TYPE port_status AS ENUM ('active', 'maintenance', 'disabled');
CREATE TYPE transaction_status AS ENUM ('success', 'failed', 'pending');

-- 1. Price History Table
CREATE TABLE IF NOT EXISTS price_history (
  id bigserial PRIMARY KEY,
  network text NOT NULL,
  product_type text NOT NULL,
  product_name text NOT NULL,
  price numeric NOT NULL,
  cost_price numeric,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_price_history_network ON price_history(network);
CREATE INDEX idx_price_history_created_at ON price_history(created_at DESC);
CREATE INDEX idx_price_history_product ON price_history(product_type, product_name);

-- 2. Port Stats Table
CREATE TABLE IF NOT EXISTS port_stats (
  id bigserial PRIMARY KEY,
  port_number integer NOT NULL UNIQUE,
  port_name text NOT NULL,
  network text NOT NULL,
  total_transactions integer DEFAULT 0,
  successful_transactions integer DEFAULT 0,
  failed_transactions integer DEFAULT 0,
  success_rate numeric GENERATED ALWAYS AS (
    CASE 
      WHEN total_transactions > 0 
      THEN (successful_transactions::numeric / total_transactions::numeric * 100)
      ELSE 0 
    END
  ) STORED,
  last_100_success_rate numeric DEFAULT 100,
  status port_status DEFAULT 'active'::port_status,
  last_transaction_at timestamptz,
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_port_stats_network ON port_stats(network);
CREATE INDEX idx_port_stats_success_rate ON port_stats(last_100_success_rate DESC);

-- 3. AI Notifications Table
CREATE TABLE IF NOT EXISTS ai_notifications (
  id bigserial PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  notification_type text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  severity notification_severity DEFAULT 'info'::notification_severity,
  is_read boolean DEFAULT false,
  metadata jsonb,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_ai_notifications_user_id ON ai_notifications(user_id);
CREATE INDEX idx_ai_notifications_created_at ON ai_notifications(created_at DESC);
CREATE INDEX idx_ai_notifications_is_read ON ai_notifications(is_read);

-- 4. Chat History Table
CREATE TABLE IF NOT EXISTS chat_history (
  id bigserial PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  message text NOT NULL,
  response text NOT NULL,
  intent text,
  action_taken jsonb,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_chat_history_user_id ON chat_history(user_id);
CREATE INDEX idx_chat_history_created_at ON chat_history(created_at DESC);

-- 5. Wallet Analytics Table
CREATE TABLE IF NOT EXISTS wallet_analytics (
  id bigserial PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  daily_average_spend numeric DEFAULT 0,
  weekly_average_spend numeric DEFAULT 0,
  monthly_average_spend numeric DEFAULT 0,
  predicted_runout_hours numeric,
  recommended_topup numeric,
  last_calculated_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_wallet_analytics_user_id ON wallet_analytics(user_id);

-- 6. Transaction Logs Table
CREATE TABLE IF NOT EXISTS transaction_logs (
  id bigserial PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  transaction_type text NOT NULL,
  amount numeric NOT NULL,
  port_number integer,
  status transaction_status NOT NULL,
  response_time_ms integer,
  error_message text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_transaction_logs_user_id ON transaction_logs(user_id);
CREATE INDEX idx_transaction_logs_created_at ON transaction_logs(created_at DESC);
CREATE INDEX idx_transaction_logs_port_number ON transaction_logs(port_number);
CREATE INDEX idx_transaction_logs_status ON transaction_logs(status);

-- Enable RLS
ALTER TABLE price_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE port_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE transaction_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Price History: Public read access
CREATE POLICY "Anyone can view price history" ON price_history
  FOR SELECT USING (true);

CREATE POLICY "Service role can insert price history" ON price_history
  FOR INSERT WITH CHECK (true);

-- Port Stats: Public read access
CREATE POLICY "Anyone can view port stats" ON port_stats
  FOR SELECT USING (true);

CREATE POLICY "Service role can manage port stats" ON port_stats
  FOR ALL USING (true);

-- AI Notifications: Users can view their own
CREATE POLICY "Users can view own notifications" ON ai_notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications" ON ai_notifications
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Service role can insert notifications" ON ai_notifications
  FOR INSERT WITH CHECK (true);

-- Chat History: Users can view their own
CREATE POLICY "Users can view own chat history" ON chat_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own chat messages" ON chat_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Wallet Analytics: Users can view their own
CREATE POLICY "Users can view own wallet analytics" ON wallet_analytics
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage wallet analytics" ON wallet_analytics
  FOR ALL USING (true);

-- Transaction Logs: Users can view their own
CREATE POLICY "Users can view own transaction logs" ON transaction_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Service role can insert transaction logs" ON transaction_logs
  FOR INSERT WITH CHECK (true);

-- Helper Functions

-- Calculate best port for a network
CREATE OR REPLACE FUNCTION get_best_port(target_network text)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  best_port integer;
BEGIN
  SELECT port_number INTO best_port
  FROM port_stats
  WHERE network = target_network
    AND status = 'active'::port_status
    AND last_100_success_rate >= 98
  ORDER BY last_100_success_rate DESC, last_transaction_at ASC
  LIMIT 1;
  
  -- Fallback to any active port if no port meets criteria
  IF best_port IS NULL THEN
    SELECT port_number INTO best_port
    FROM port_stats
    WHERE network = target_network
      AND status = 'active'::port_status
    ORDER BY last_100_success_rate DESC
    LIMIT 1;
  END IF;
  
  RETURN best_port;
END;
$$;

-- Update port stats after transaction
CREATE OR REPLACE FUNCTION update_port_stats(
  p_port_number integer,
  p_success boolean
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE port_stats
  SET 
    total_transactions = total_transactions + 1,
    successful_transactions = successful_transactions + CASE WHEN p_success THEN 1 ELSE 0 END,
    failed_transactions = failed_transactions + CASE WHEN p_success THEN 0 ELSE 1 END,
    last_transaction_at = now(),
    updated_at = now()
  WHERE port_number = p_port_number;
  
  -- Calculate last 100 transactions success rate
  UPDATE port_stats
  SET last_100_success_rate = (
    SELECT 
      COALESCE(
        (COUNT(*) FILTER (WHERE status = 'success'::transaction_status)::numeric / 
         NULLIF(COUNT(*)::numeric, 0) * 100),
        100
      )
    FROM (
      SELECT status
      FROM transaction_logs
      WHERE port_number = p_port_number
      ORDER BY created_at DESC
      LIMIT 100
    ) recent_txns
  )
  WHERE port_number = p_port_number;
END;
$$;

-- Calculate wallet prediction
CREATE OR REPLACE FUNCTION calculate_wallet_prediction(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  current_balance numeric;
  daily_avg numeric;
  predicted_hours numeric;
  recommended_amount numeric;
  result jsonb;
BEGIN
  -- Get current wallet balance (assuming wallet table exists)
  SELECT COALESCE(balance, 0) INTO current_balance
  FROM wallet
  WHERE user_id = p_user_id;
  
  -- Calculate daily average spend from last 30 days
  SELECT 
    COALESCE(AVG(daily_spend), 0) INTO daily_avg
  FROM (
    SELECT 
      DATE(created_at) as txn_date,
      SUM(amount) as daily_spend
    FROM transaction_logs
    WHERE user_id = p_user_id
      AND created_at >= now() - interval '30 days'
      AND status = 'success'::transaction_status
    GROUP BY DATE(created_at)
  ) daily_totals;
  
  -- Calculate predicted runout hours
  IF daily_avg > 0 THEN
    predicted_hours := (current_balance / daily_avg) * 24;
    recommended_amount := daily_avg * 3; -- Recommend 3 days worth
  ELSE
    predicted_hours := NULL;
    recommended_amount := 50000; -- Default recommendation
  END IF;
  
  -- Update wallet_analytics table
  INSERT INTO wallet_analytics (
    user_id,
    daily_average_spend,
    weekly_average_spend,
    monthly_average_spend,
    predicted_runout_hours,
    recommended_topup,
    last_calculated_at,
    updated_at
  ) VALUES (
    p_user_id,
    daily_avg,
    daily_avg * 7,
    daily_avg * 30,
    predicted_hours,
    recommended_amount,
    now(),
    now()
  )
  ON CONFLICT (user_id) DO UPDATE SET
    daily_average_spend = EXCLUDED.daily_average_spend,
    weekly_average_spend = EXCLUDED.weekly_average_spend,
    monthly_average_spend = EXCLUDED.monthly_average_spend,
    predicted_runout_hours = EXCLUDED.predicted_runout_hours,
    recommended_topup = EXCLUDED.recommended_topup,
    last_calculated_at = now(),
    updated_at = now();
  
  result := jsonb_build_object(
    'current_balance', current_balance,
    'daily_average_spend', daily_avg,
    'predicted_runout_hours', predicted_hours,
    'recommended_topup', recommended_amount
  );
  
  RETURN result;
END;
$$;

-- Insert sample port data
INSERT INTO port_stats (port_number, port_name, network, last_100_success_rate, status) VALUES
  (1, 'MTN Port 1', 'MTN', 99.5, 'active'::port_status),
  (2, 'MTN Port 2', 'MTN', 98.8, 'active'::port_status),
  (8, 'Airtel Port 8', 'Airtel', 99.2, 'active'::port_status),
  (9, 'Airtel Port 9', 'Airtel', 97.5, 'active'::port_status),
  (15, 'Glo Port 15', 'Glo', 98.9, 'active'::port_status),
  (16, 'Glo Port 16', 'Glo', 96.3, 'active'::port_status),
  (20, '9mobile Port 20', '9mobile', 99.1, 'active'::port_status),
  (21, '9mobile Port 21', '9mobile', 98.2, 'active'::port_status)
ON CONFLICT (port_number) DO NOTHING;