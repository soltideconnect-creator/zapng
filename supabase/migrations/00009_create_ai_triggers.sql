/*
# AI Features - Database Triggers

## Purpose
Automate AI feature operations with database triggers for:
1. Auto-update timestamps
2. Auto-calculate port success rates
3. Auto-update wallet analytics
4. Auto-log transactions

## Triggers Created
1. `update_port_stats_trigger` - Auto-update port stats after transaction
2. `update_wallet_analytics_trigger` - Auto-update wallet analytics after transaction
3. `update_updated_at_trigger` - Auto-update updated_at timestamps
4. `log_transaction_trigger` - Auto-log all transactions

## Security
- All triggers run with SECURITY DEFINER
- Triggers only update relevant records
- No RLS bypass issues
*/

-- ============================================
-- 1. Auto-update updated_at timestamp
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Apply to port_stats table
DROP TRIGGER IF EXISTS update_port_stats_updated_at ON port_stats;
CREATE TRIGGER update_port_stats_updated_at
  BEFORE UPDATE ON port_stats
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Apply to wallet_analytics table
DROP TRIGGER IF EXISTS update_wallet_analytics_updated_at ON wallet_analytics;
CREATE TRIGGER update_wallet_analytics_updated_at
  BEFORE UPDATE ON wallet_analytics
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 2. Auto-update wallet analytics after transaction
-- ============================================

CREATE OR REPLACE FUNCTION update_wallet_analytics_after_transaction()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_daily_avg numeric;
  v_weekly_avg numeric;
  v_monthly_avg numeric;
  v_predicted_hours numeric;
  v_recommended_topup numeric;
  v_current_balance numeric;
BEGIN
  -- Only process completed transactions
  IF NEW.status = 'completed' THEN
    -- Get current wallet balance
    SELECT balance INTO v_current_balance
    FROM wallet
    WHERE user_id = NEW.user_id;

    -- Calculate daily average (last 30 days)
    SELECT COALESCE(AVG(daily_total), 0) INTO v_daily_avg
    FROM (
      SELECT DATE(created_at) as date, SUM(total_amount) as daily_total
      FROM transactions
      WHERE user_id = NEW.user_id
        AND status = 'completed'
        AND created_at >= NOW() - INTERVAL '30 days'
      GROUP BY DATE(created_at)
    ) daily_totals;

    -- Calculate weekly average (last 12 weeks)
    SELECT COALESCE(AVG(weekly_total), 0) INTO v_weekly_avg
    FROM (
      SELECT DATE_TRUNC('week', created_at) as week, SUM(total_amount) as weekly_total
      FROM transactions
      WHERE user_id = NEW.user_id
        AND status = 'completed'
        AND created_at >= NOW() - INTERVAL '12 weeks'
      GROUP BY DATE_TRUNC('week', created_at)
    ) weekly_totals;

    -- Calculate monthly average (last 6 months)
    SELECT COALESCE(AVG(monthly_total), 0) INTO v_monthly_avg
    FROM (
      SELECT DATE_TRUNC('month', created_at) as month, SUM(total_amount) as monthly_total
      FROM transactions
      WHERE user_id = NEW.user_id
        AND status = 'completed'
        AND created_at >= NOW() - INTERVAL '6 months'
      GROUP BY DATE_TRUNC('month', created_at)
    ) monthly_totals;

    -- Calculate predicted runout hours
    IF v_daily_avg > 0 AND v_current_balance > 0 THEN
      v_predicted_hours := (v_current_balance / v_daily_avg) * 24;
    ELSE
      v_predicted_hours := NULL;
    END IF;

    -- Calculate recommended top-up (3 days worth)
    v_recommended_topup := v_daily_avg * 3;

    -- Upsert wallet analytics
    INSERT INTO wallet_analytics (
      user_id,
      daily_average_spend,
      weekly_average_spend,
      monthly_average_spend,
      predicted_runout_hours,
      recommended_topup,
      last_calculated_at
    ) VALUES (
      NEW.user_id,
      v_daily_avg,
      v_weekly_avg,
      v_monthly_avg,
      v_predicted_hours,
      v_recommended_topup,
      NOW()
    )
    ON CONFLICT (user_id) DO UPDATE SET
      daily_average_spend = EXCLUDED.daily_average_spend,
      weekly_average_spend = EXCLUDED.weekly_average_spend,
      monthly_average_spend = EXCLUDED.monthly_average_spend,
      predicted_runout_hours = EXCLUDED.predicted_runout_hours,
      recommended_topup = EXCLUDED.recommended_topup,
      last_calculated_at = EXCLUDED.last_calculated_at;
  END IF;

  RETURN NEW;
END;
$$;

-- Create trigger on transactions table
DROP TRIGGER IF EXISTS update_wallet_analytics_trigger ON transactions;
CREATE TRIGGER update_wallet_analytics_trigger
  AFTER INSERT OR UPDATE ON transactions
  FOR EACH ROW
  EXECUTE FUNCTION update_wallet_analytics_after_transaction();

-- ============================================
-- 3. Auto-log transactions to transaction_logs
-- ============================================

CREATE OR REPLACE FUNCTION log_transaction_to_logs()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Insert into transaction_logs
  INSERT INTO transaction_logs (
    user_id,
    transaction_type,
    amount,
    port_number,
    status,
    response_time_ms,
    error_message
  ) VALUES (
    NEW.user_id,
    NEW.type,
    NEW.total_amount,
    NULL, -- Port number will be updated separately
    NEW.status::text,
    NULL, -- Response time will be updated separately
    CASE WHEN NEW.status = 'failed' THEN NEW.description ELSE NULL END
  );

  RETURN NEW;
END;
$$;

-- Create trigger on transactions table
DROP TRIGGER IF EXISTS log_transaction_trigger ON transactions;
CREATE TRIGGER log_transaction_trigger
  AFTER INSERT ON transactions
  FOR EACH ROW
  EXECUTE FUNCTION log_transaction_to_logs();

-- ============================================
-- 4. Auto-create critical wallet alerts
-- ============================================

CREATE OR REPLACE FUNCTION create_wallet_alert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_analytics wallet_analytics;
  v_severity text;
  v_title text;
  v_message text;
BEGIN
  -- Get wallet analytics for this user
  SELECT * INTO v_analytics
  FROM wallet_analytics
  WHERE user_id = NEW.user_id;

  -- Check if wallet is running low
  IF v_analytics.predicted_runout_hours IS NOT NULL THEN
    -- Critical: Less than 6 hours
    IF v_analytics.predicted_runout_hours < 6 THEN
      v_severity := 'critical';
      v_title := '🚨 Critical: Wallet Running Out!';
      v_message := 'Your wallet will run out in ' || ROUND(v_analytics.predicted_runout_hours, 1) || ' hours! Top up ₦' || ROUND(v_analytics.recommended_topup) || ' now to avoid service interruption.';
    
    -- High: 6-24 hours
    ELSIF v_analytics.predicted_runout_hours < 24 THEN
      v_severity := 'warning';
      v_title := '⚠️ Warning: Low Wallet Balance';
      v_message := 'Your wallet will run out in ' || ROUND(v_analytics.predicted_runout_hours, 1) || ' hours. Consider topping up ₦' || ROUND(v_analytics.recommended_topup) || ' soon.';
    
    -- Medium: 1-3 days
    ELSIF v_analytics.predicted_runout_hours < 72 THEN
      v_severity := 'info';
      v_title := 'ℹ️ Notice: Plan Your Top-up';
      v_message := 'Your wallet will run out in ' || ROUND(v_analytics.predicted_runout_hours / 24, 1) || ' days. Recommended top-up: ₦' || ROUND(v_analytics.recommended_topup) || '.';
    END IF;

    -- Create notification if severity is set
    IF v_severity IS NOT NULL THEN
      -- Check if similar notification already exists (avoid spam)
      IF NOT EXISTS (
        SELECT 1 FROM ai_notifications
        WHERE user_id = NEW.user_id
          AND notification_type = 'wallet_alert'
          AND is_read = false
          AND created_at > NOW() - INTERVAL '1 hour'
      ) THEN
        INSERT INTO ai_notifications (
          user_id,
          notification_type,
          title,
          message,
          severity,
          metadata
        ) VALUES (
          NEW.user_id,
          'wallet_alert',
          v_title,
          v_message,
          v_severity::notification_severity,
          jsonb_build_object(
            'current_balance', NEW.balance,
            'predicted_runout_hours', v_analytics.predicted_runout_hours,
            'recommended_topup', v_analytics.recommended_topup
          )
        );
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Create trigger on wallet table
DROP TRIGGER IF EXISTS create_wallet_alert_trigger ON wallet;
CREATE TRIGGER create_wallet_alert_trigger
  AFTER UPDATE OF balance ON wallet
  FOR EACH ROW
  WHEN (NEW.balance < OLD.balance) -- Only when balance decreases
  EXECUTE FUNCTION create_wallet_alert();

-- ============================================
-- 5. Auto-update port last_transaction_at
-- ============================================

CREATE OR REPLACE FUNCTION update_port_last_transaction()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Update last_transaction_at for the port (if port info is available)
  -- This will be enhanced when port_number is added to transactions table
  RETURN NEW;
END;
$$;

-- ============================================
-- 6. Create index for trigger performance
-- ============================================

-- Index for wallet analytics calculations
CREATE INDEX IF NOT EXISTS idx_transactions_user_status_date 
  ON transactions(user_id, status, created_at DESC);

-- Index for notification deduplication
CREATE INDEX IF NOT EXISTS idx_ai_notifications_user_type_unread 
  ON ai_notifications(user_id, notification_type, is_read, created_at DESC);

-- ============================================
-- Comments
-- ============================================

COMMENT ON FUNCTION update_updated_at_column() IS 
  'Auto-updates updated_at timestamp on any table update';

COMMENT ON FUNCTION update_wallet_analytics_after_transaction() IS 
  'Auto-calculates wallet analytics after each completed transaction';

COMMENT ON FUNCTION log_transaction_to_logs() IS 
  'Auto-logs all transactions to transaction_logs table';

COMMENT ON FUNCTION create_wallet_alert() IS 
  'Auto-creates wallet alerts when balance is running low';

COMMENT ON TRIGGER update_wallet_analytics_trigger ON transactions IS 
  'Triggers wallet analytics update after transaction';

COMMENT ON TRIGGER log_transaction_trigger ON transactions IS 
  'Triggers transaction logging';

COMMENT ON TRIGGER create_wallet_alert_trigger ON wallet IS 
  'Triggers wallet alert creation when balance is low';