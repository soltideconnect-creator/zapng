/*
# Nigerian VTU & Bills Payment Platform - Database Schema

## Overview
This migration creates the complete database structure for a Nigerian VTU (Virtual Top-Up) 
and bills payment platform targeting resellers. The platform supports airtime, data bundles, 
electricity bills, cable TV subscriptions, and betting wallet top-ups.

## 1. New Tables

### profiles
User profile information synchronized with auth.users
- `id` (uuid, primary key, references auth.users)
- `email` (text, unique)
- `phone` (text, unique)
- `full_name` (text)
- `role` (user_role enum: 'user' or 'admin')
- `created_at` (timestamptz)
- `updated_at` (timestamptz)

### wallets
Manages user wallet balances in Nigerian Naira
- `id` (uuid, primary key)
- `user_id` (uuid, references profiles, unique)
- `balance` (numeric, default 0)
- `created_at` (timestamptz)
- `updated_at` (timestamptz)

### transactions
Records all financial transactions
- `id` (uuid, primary key)
- `user_id` (uuid, references profiles)
- `type` (transaction_type enum)
- `amount` (numeric)
- `fee` (numeric, default 0)
- `total_amount` (numeric)
- `status` (transaction_status enum)
- `reference` (text, unique)
- `payment_gateway` (payment_gateway enum, nullable)
- `recipient` (text, nullable - phone/meter/account number)
- `provider` (text, nullable)
- `metadata` (jsonb, nullable)
- `created_at` (timestamptz)
- `updated_at` (timestamptz)

### service_configs
Configuration for available services
- `id` (uuid, primary key)
- `service_type` (transaction_type enum)
- `provider` (text)
- `is_active` (boolean)
- `metadata` (jsonb)
- `created_at` (timestamptz)
- `updated_at` (timestamptz)

### profit_margins
Admin-configurable profit margins (5-30%)
- `id` (uuid, primary key)
- `service_type` (transaction_type enum)
- `provider` (text, nullable)
- `margin_percentage` (numeric, check 5-30)
- `created_at` (timestamptz)
- `updated_at` (timestamptz)

### data_plans
Available data bundle plans
- `id` (uuid, primary key)
- `provider` (network_provider enum)
- `plan_name` (text)
- `data_amount` (text)
- `validity` (text)
- `price` (numeric)
- `plan_code` (text, unique)
- `is_active` (boolean)
- `created_at` (timestamptz)

### cable_plans
Available cable TV subscription plans
- `id` (uuid, primary key)
- `provider` (cable_tv_provider enum)
- `plan_name` (text)
- `price` (numeric)
- `plan_code` (text, unique)
- `is_active` (boolean)
- `created_at` (timestamptz)

## 2. Security

### Row Level Security (RLS)
- All tables have RLS enabled
- Users can view and manage their own data
- Admins have full access to all data
- Public read access for service configurations and plans

### Helper Functions
- `is_admin(uid uuid)`: Checks if user has admin role
- `handle_new_user()`: Trigger to create profile and wallet for new users

### Policies
- Admins have full access to all tables
- Users can read their own profiles, wallets, and transactions
- Users can insert transactions and update their profiles
- Service configs and plans are publicly readable

## 3. Initial Data
- Default profit margins for all service types (10%)
- Sample data plans for all network providers
- Sample cable TV plans

## 4. Notes
- First registered user automatically becomes admin
- All monetary values stored as numeric for precision
- Transactions are immutable after creation (no updates allowed)
- Wallet balance updates handled via RPC functions for atomicity
*/

-- Create ENUM types
CREATE TYPE user_role AS ENUM ('user', 'admin');
CREATE TYPE transaction_type AS ENUM ('wallet_topup', 'airtime', 'data', 'electricity', 'cable_tv', 'betting');
CREATE TYPE transaction_status AS ENUM ('pending', 'completed', 'failed');
CREATE TYPE payment_gateway AS ENUM ('monnify', 'paystack', 'flutterwave', 'squad');
CREATE TYPE network_provider AS ENUM ('mtn', 'airtel', 'glo', '9mobile');
CREATE TYPE electricity_provider AS ENUM ('ikeja_electric', 'eedc', 'phcn', 'abuja', 'kaduna', 'eko', 'ibadan', 'jos', 'kano', 'portharcourt');
CREATE TYPE cable_tv_provider AS ENUM ('dstv', 'gotv', 'startimes');
CREATE TYPE betting_provider AS ENUM ('bet9ja', 'sportybet', 'betking', '1xbet');

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE,
  phone text UNIQUE,
  full_name text,
  role user_role DEFAULT 'user'::user_role NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create wallets table
CREATE TABLE IF NOT EXISTS wallets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE UNIQUE NOT NULL,
  balance numeric(15, 2) DEFAULT 0 NOT NULL CHECK (balance >= 0),
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  type transaction_type NOT NULL,
  amount numeric(15, 2) NOT NULL CHECK (amount > 0),
  fee numeric(15, 2) DEFAULT 0 NOT NULL CHECK (fee >= 0),
  total_amount numeric(15, 2) NOT NULL CHECK (total_amount > 0),
  status transaction_status DEFAULT 'pending'::transaction_status NOT NULL,
  reference text UNIQUE NOT NULL,
  payment_gateway payment_gateway,
  recipient text,
  provider text,
  metadata jsonb,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create service_configs table
CREATE TABLE IF NOT EXISTS service_configs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_type transaction_type NOT NULL,
  provider text NOT NULL,
  is_active boolean DEFAULT true NOT NULL,
  metadata jsonb,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(service_type, provider)
);

-- Create profit_margins table
CREATE TABLE IF NOT EXISTS profit_margins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_type transaction_type NOT NULL,
  provider text,
  margin_percentage numeric(5, 2) NOT NULL CHECK (margin_percentage >= 5 AND margin_percentage <= 30),
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(service_type, provider)
);

-- Create data_plans table
CREATE TABLE IF NOT EXISTS data_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider network_provider NOT NULL,
  plan_name text NOT NULL,
  data_amount text NOT NULL,
  validity text NOT NULL,
  price numeric(15, 2) NOT NULL CHECK (price > 0),
  plan_code text UNIQUE NOT NULL,
  is_active boolean DEFAULT true NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create cable_plans table
CREATE TABLE IF NOT EXISTS cable_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider cable_tv_provider NOT NULL,
  plan_name text NOT NULL,
  price numeric(15, 2) NOT NULL CHECK (price > 0),
  plan_code text UNIQUE NOT NULL,
  is_active boolean DEFAULT true NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes for better query performance
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_created_at ON transactions(created_at DESC);
CREATE INDEX idx_wallets_user_id ON wallets(user_id);
CREATE INDEX idx_data_plans_provider ON data_plans(provider);
CREATE INDEX idx_cable_plans_provider ON cable_plans(provider);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE profit_margins ENABLE ROW LEVEL SECURITY;
ALTER TABLE data_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE cable_plans ENABLE ROW LEVEL SECURITY;

-- Create helper function to check admin role
CREATE OR REPLACE FUNCTION is_admin(uid uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = uid AND p.role = 'admin'::user_role
  );
$$;

-- Create trigger function for new user registration
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  user_count int;
BEGIN
  IF OLD IS DISTINCT FROM NULL AND OLD.confirmed_at IS NULL AND NEW.confirmed_at IS NOT NULL THEN
    SELECT COUNT(*) INTO user_count FROM profiles;
    
    INSERT INTO profiles (id, phone, email, role, full_name)
    VALUES (
      NEW.id,
      NEW.phone,
      NEW.email,
      CASE WHEN user_count = 0 THEN 'admin'::user_role ELSE 'user'::user_role END,
      COALESCE(NEW.raw_user_meta_data->>'full_name', NULL)
    );
    
    INSERT INTO wallets (user_id, balance)
    VALUES (NEW.id, 0);
  END IF;
  RETURN NEW;
END;
$$;

-- Create trigger for new user
DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users;
CREATE TRIGGER on_auth_user_confirmed
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- RLS Policies for profiles
CREATE POLICY "Admins have full access to profiles" ON profiles
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (role IS NOT DISTINCT FROM old.role);

-- RLS Policies for wallets
CREATE POLICY "Admins have full access to wallets" ON wallets
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

CREATE POLICY "Users can view own wallet" ON wallets
  FOR SELECT USING (auth.uid() = user_id);

-- RLS Policies for transactions
CREATE POLICY "Admins have full access to transactions" ON transactions
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

CREATE POLICY "Users can view own transactions" ON transactions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create transactions" ON transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for service_configs (public read, admin write)
CREATE POLICY "Anyone can view service configs" ON service_configs
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage service configs" ON service_configs
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

-- RLS Policies for profit_margins (public read, admin write)
CREATE POLICY "Anyone can view profit margins" ON profit_margins
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage profit margins" ON profit_margins
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

-- RLS Policies for data_plans (public read, admin write)
CREATE POLICY "Anyone can view data plans" ON data_plans
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage data plans" ON data_plans
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

-- RLS Policies for cable_plans (public read, admin write)
CREATE POLICY "Anyone can view cable plans" ON cable_plans
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage cable plans" ON cable_plans
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

-- Create RPC function to update wallet balance atomically
CREATE OR REPLACE FUNCTION update_wallet_balance(
  p_user_id uuid,
  p_amount numeric,
  p_operation text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_new_balance numeric;
BEGIN
  IF p_operation = 'add' THEN
    UPDATE wallets
    SET balance = balance + p_amount, updated_at = now()
    WHERE user_id = p_user_id
    RETURNING balance INTO v_new_balance;
  ELSIF p_operation = 'subtract' THEN
    UPDATE wallets
    SET balance = balance - p_amount, updated_at = now()
    WHERE user_id = p_user_id AND balance >= p_amount
    RETURNING balance INTO v_new_balance;
    
    IF v_new_balance IS NULL THEN
      RAISE EXCEPTION 'Insufficient balance';
    END IF;
  ELSE
    RAISE EXCEPTION 'Invalid operation';
  END IF;
  
  RETURN jsonb_build_object('success', true, 'new_balance', v_new_balance);
EXCEPTION
  WHEN OTHERS THEN
    RETURN jsonb_build_object('success', false, 'error', SQLERRM);
END;
$$;

-- Insert default profit margins
INSERT INTO profit_margins (service_type, provider, margin_percentage) VALUES
  ('airtime', NULL, 10),
  ('data', NULL, 10),
  ('electricity', NULL, 10),
  ('cable_tv', NULL, 10),
  ('betting', NULL, 10);

-- Insert sample data plans for MTN
INSERT INTO data_plans (provider, plan_name, data_amount, validity, price, plan_code) VALUES
  ('mtn', 'MTN 500MB SME', '500MB', '30 days', 150, 'MTN-500MB-30'),
  ('mtn', 'MTN 1GB SME', '1GB', '30 days', 280, 'MTN-1GB-30'),
  ('mtn', 'MTN 2GB SME', '2GB', '30 days', 560, 'MTN-2GB-30'),
  ('mtn', 'MTN 3GB SME', '3GB', '30 days', 840, 'MTN-3GB-30'),
  ('mtn', 'MTN 5GB SME', '5GB', '30 days', 1400, 'MTN-5GB-30'),
  ('mtn', 'MTN 10GB SME', '10GB', '30 days', 2800, 'MTN-10GB-30');

-- Insert sample data plans for Airtel
INSERT INTO data_plans (provider, plan_name, data_amount, validity, price, plan_code) VALUES
  ('airtel', 'Airtel 500MB CG', '500MB', '30 days', 140, 'AIRTEL-500MB-30'),
  ('airtel', 'Airtel 1GB CG', '1GB', '30 days', 270, 'AIRTEL-1GB-30'),
  ('airtel', 'Airtel 2GB CG', '2GB', '30 days', 540, 'AIRTEL-2GB-30'),
  ('airtel', 'Airtel 5GB CG', '5GB', '30 days', 1350, 'AIRTEL-5GB-30'),
  ('airtel', 'Airtel 10GB CG', '10GB', '30 days', 2700, 'AIRTEL-10GB-30');

-- Insert sample data plans for Glo
INSERT INTO data_plans (provider, plan_name, data_amount, validity, price, plan_code) VALUES
  ('glo', 'Glo 1GB', '1GB', '30 days', 250, 'GLO-1GB-30'),
  ('glo', 'Glo 2GB', '2GB', '30 days', 500, 'GLO-2GB-30'),
  ('glo', 'Glo 3GB', '3GB', '30 days', 750, 'GLO-3GB-30'),
  ('glo', 'Glo 5GB', '5GB', '30 days', 1250, 'GLO-5GB-30'),
  ('glo', 'Glo 10GB', '10GB', '30 days', 2500, 'GLO-10GB-30');

-- Insert sample data plans for 9mobile
INSERT INTO data_plans (provider, plan_name, data_amount, validity, price, plan_code) VALUES
  ('9mobile', '9mobile 500MB', '500MB', '30 days', 130, '9MOBILE-500MB-30'),
  ('9mobile', '9mobile 1GB', '1GB', '30 days', 260, '9MOBILE-1GB-30'),
  ('9mobile', '9mobile 2.5GB', '2.5GB', '30 days', 650, '9MOBILE-2.5GB-30'),
  ('9mobile', '9mobile 5GB', '5GB', '30 days', 1300, '9MOBILE-5GB-30'),
  ('9mobile', '9mobile 10GB', '10GB', '30 days', 2600, '9MOBILE-10GB-30');

-- Insert sample cable TV plans for DSTV
INSERT INTO cable_plans (provider, plan_name, price, plan_code) VALUES
  ('dstv', 'DStv Padi', 2500, 'DSTV-PADI'),
  ('dstv', 'DStv Yanga', 3500, 'DSTV-YANGA'),
  ('dstv', 'DStv Confam', 6200, 'DSTV-CONFAM'),
  ('dstv', 'DStv Compact', 10500, 'DSTV-COMPACT'),
  ('dstv', 'DStv Compact Plus', 16700, 'DSTV-COMPACT-PLUS'),
  ('dstv', 'DStv Premium', 24500, 'DSTV-PREMIUM');

-- Insert sample cable TV plans for GOTV
INSERT INTO cable_plans (provider, plan_name, price, plan_code) VALUES
  ('gotv', 'GOtv Smallie', 1300, 'GOTV-SMALLIE'),
  ('gotv', 'GOtv Jinja', 2250, 'GOTV-JINJA'),
  ('gotv', 'GOtv Jolli', 3300, 'GOTV-JOLLI'),
  ('gotv', 'GOtv Max', 4850, 'GOTV-MAX'),
  ('gotv', 'GOtv Supa', 6400, 'GOTV-SUPA');

-- Insert sample cable TV plans for Startimes
INSERT INTO cable_plans (provider, plan_name, price, plan_code) VALUES
  ('startimes', 'Startimes Nova', 1200, 'STARTIMES-NOVA'),
  ('startimes', 'Startimes Basic', 2100, 'STARTIMES-BASIC'),
  ('startimes', 'Startimes Smart', 2800, 'STARTIMES-SMART'),
  ('startimes', 'Startimes Classic', 3500, 'STARTIMES-CLASSIC'),
  ('startimes', 'Startimes Super', 5500, 'STARTIMES-SUPER');