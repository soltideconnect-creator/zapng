/*
# Add Pricing Margins for Tier-3 Resellers

## Overview
Adds margin fields to profiles table to allow tier-3 resellers to set their own
profit margins (₦2-₦20) for each service type.

## New Columns
- `margin_airtime` (integer, default 2) - Profit margin for airtime purchases
- `margin_data` (integer, default 2) - Profit margin for data bundles
- `margin_electricity` (integer, default 2) - Profit margin for electricity bills
- `margin_cable_tv` (integer, default 2) - Profit margin for cable TV subscriptions
- `margin_betting` (integer, default 2) - Profit margin for betting wallet top-ups

## Business Logic
- All margins are in Naira (₦)
- Minimum margin: ₦2
- Maximum margin: ₦20
- Default margin: ₦2 for all services
*/

-- Add margin fields to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS margin_airtime integer DEFAULT 2;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS margin_data integer DEFAULT 2;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS margin_electricity integer DEFAULT 2;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS margin_cable_tv integer DEFAULT 2;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS margin_betting integer DEFAULT 2;

-- Add check constraints to ensure margins are within valid range (₦2-₦20)
ALTER TABLE profiles ADD CONSTRAINT margin_airtime_range CHECK (margin_airtime >= 2 AND margin_airtime <= 20);
ALTER TABLE profiles ADD CONSTRAINT margin_data_range CHECK (margin_data >= 2 AND margin_data <= 20);
ALTER TABLE profiles ADD CONSTRAINT margin_electricity_range CHECK (margin_electricity >= 2 AND margin_electricity <= 20);
ALTER TABLE profiles ADD CONSTRAINT margin_cable_tv_range CHECK (margin_cable_tv >= 2 AND margin_cable_tv <= 20);
ALTER TABLE profiles ADD CONSTRAINT margin_betting_range CHECK (margin_betting >= 2 AND margin_betting <= 20);

-- Add comments for documentation
COMMENT ON COLUMN profiles.margin_airtime IS 'Profit margin for airtime (₦2-₦20)';
COMMENT ON COLUMN profiles.margin_data IS 'Profit margin for data bundles (₦2-₦20)';
COMMENT ON COLUMN profiles.margin_electricity IS 'Profit margin for electricity (₦2-₦20)';
COMMENT ON COLUMN profiles.margin_cable_tv IS 'Profit margin for cable TV (₦2-₦20)';
COMMENT ON COLUMN profiles.margin_betting IS 'Profit margin for betting (₦2-₦20)';
