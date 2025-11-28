-- Add API-related columns to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS api_key text UNIQUE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS api_secret_hash text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_api_user boolean DEFAULT false;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS webhook_url text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS api_enabled_at timestamptz;

-- Create index on api_key for fast lookups
CREATE INDEX IF NOT EXISTS idx_profiles_api_key ON profiles(api_key) WHERE api_key IS NOT NULL;