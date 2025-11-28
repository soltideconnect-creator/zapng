/*
# Add Profile Fields for Settings

## Overview
Adds bank details and transaction PIN fields to profiles table for withdrawal functionality
and transaction security.

## New Columns
- `bank_name` (text) - User's bank name for withdrawals
- `account_number` (text) - User's bank account number
- `account_name` (text) - User's bank account holder name
- `transaction_pin` (text) - 4-digit PIN for transaction authorization

## Security
- Transaction PIN should be hashed in production
- Bank details are sensitive and should be encrypted
*/

-- Add bank details and transaction PIN to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS bank_name text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS account_number text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS account_name text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS transaction_pin text;

-- Add comment for documentation
COMMENT ON COLUMN profiles.transaction_pin IS '4-digit PIN for transaction authorization (should be hashed)';
COMMENT ON COLUMN profiles.bank_name IS 'Bank name for withdrawals';
COMMENT ON COLUMN profiles.account_number IS 'Bank account number for withdrawals';
COMMENT ON COLUMN profiles.account_name IS 'Bank account holder name';
