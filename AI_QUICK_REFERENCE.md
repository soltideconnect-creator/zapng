# 🚀 ZapNG AI Features - Quick Reference Card

## 📋 One-Page Cheat Sheet

---

## 🤖 1. AI Chat Assistant

### Location
- **Frontend**: Floating button (bottom-right corner, sparkle icon)
- **Component**: `src/components/ai/AIChatAssistant.tsx`
- **Edge Function**: `supabase/functions/ai-chat/index.ts`

### Quick Commands
```
"Give me 2GB Airtel"          → Buy data
"Fund wallet 50k Paystack"    → Fund wallet
"Check my profit today"       → View earnings
"What is my balance?"         → Check wallet
```

### Test Command
```bash
curl -X POST https://xxngabvxgsjbktpokamg.supabase.co/functions/v1/ai-chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{"message": "Give me 2GB Airtel", "userId": "test-user-id"}'
```

---

## 💰 2. AI Pricing Oracle

### Location
- **Frontend**: Dashboard banner (top of page)
- **Component**: `src/components/ai/AIPricingBanner.tsx`
- **Edge Function**: `supabase/functions/pricing-oracle/index.ts`

### How It Works
- Runs every 5 minutes (via cron)
- Compares current prices vs 7-day average
- Creates alert if price drops >₦50

### Test Command
```bash
curl https://xxngabvxgsjbktpokamg.supabase.co/functions/v1/pricing-oracle \
  -H "Authorization: Bearer YOUR_SERVICE_ROLE_KEY"
```

### Database Query
```sql
-- Check price history
SELECT * FROM price_history ORDER BY created_at DESC LIMIT 10;

-- Check notifications
SELECT * FROM ai_notifications WHERE notification_type = 'price_drop';
```

---

## ⚡ 3. Smart Port Routing

### Location
- **Frontend**: Dashboard widget (below stats)
- **Component**: `src/components/ai/SmartPortRoutingIndicator.tsx`
- **Database**: `port_stats` table, `get_best_port()` RPC

### How It Works
- Tracks success rate per SIM port
- Selects port with >98% success in last 100 txns
- Auto-failover to next best port

### Usage in Code
```typescript
// Get best port for a network
const bestPort = await getBestPort('MTN');

// Process transaction with that port
const result = await processTransaction(bestPort, ...);

// Update port stats after transaction
await updatePortStatsAfterTransaction(bestPort, result.success);
```

### Database Queries
```sql
-- Get best port for MTN
SELECT get_best_port('MTN');

-- View all ports
SELECT * FROM port_stats ORDER BY last_100_success_rate DESC;

-- Update port stats
SELECT update_port_stats(1, true); -- port_number, success
```

---

## 📊 4. Predictive Analytics

### Location
- **Frontend**: Dashboard widget (below stats)
- **Component**: `src/components/ai/PredictiveAnalyticsWidget.tsx`
- **Database**: `wallet_analytics` table, `calculate_wallet_prediction()` RPC

### How It Works
- Analyzes last 30 days of spending
- Calculates daily average spend
- Predicts hours until wallet runs out
- Recommends optimal top-up (3 days worth)

### Usage in Code
```typescript
const prediction = await calculateWalletPrediction(userId);
// Returns:
// {
//   current_balance: 12450,
//   daily_average_spend: 65000,
//   predicted_runout_hours: 4.5,
//   recommended_topup: 195000,
//   urgency: 'critical'
// }
```

### Database Query
```sql
-- Calculate prediction for a user
SELECT calculate_wallet_prediction('user-id-here');
```

---

## 🗄️ Database Tables

```sql
-- AI Tables
price_history          -- Historical pricing data
port_stats             -- SIM port performance (8 ports)
ai_notifications       -- AI-generated alerts
chat_history           -- Chat conversations
wallet_analytics       -- Spending patterns
transaction_logs       -- Transaction tracking

-- Sample Queries
SELECT COUNT(*) FROM price_history;
SELECT * FROM port_stats ORDER BY last_100_success_rate DESC;
SELECT * FROM ai_notifications WHERE is_read = false;
SELECT * FROM chat_history ORDER BY created_at DESC LIMIT 10;
```

---

## 🔧 Environment Variables

### Required
```bash
# Add to Supabase Dashboard → Edge Functions → Secrets
OPENAI_API_KEY=sk-proj-...
SUPABASE_URL=https://xxngabvxgsjbktpokamg.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
```

### Get Service Role Key
1. Go to Supabase Dashboard
2. Project Settings → API
3. Copy `service_role` key (NOT anon key)

---

## 🚀 Deployment Commands

### Deploy Edge Functions
```bash
# Already deployed! ✅
# ai-chat: Active (v1)
# pricing-oracle: Active (v1)

# To redeploy (if needed):
supabase functions deploy ai-chat
supabase functions deploy pricing-oracle
```

### Test Edge Functions
```bash
# Test AI Chat
curl -X POST https://xxngabvxgsjbktpokamg.supabase.co/functions/v1/ai-chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{"message": "Hello", "userId": "test-id"}'

# Test Pricing Oracle
curl https://xxngabvxgsjbktpokamg.supabase.co/functions/v1/pricing-oracle \
  -H "Authorization: Bearer YOUR_SERVICE_ROLE_KEY"
```

---

## 📊 Monitoring

### Supabase Dashboard
- **Edge Functions**: View logs, invocations, errors
- **Database**: View performance, queries, connections
- **Realtime**: View active connections

### OpenAI Dashboard
- **Usage**: View tokens consumed, costs
- **Limits**: Set spending limits
- **Errors**: View error rates

### Key Metrics
```sql
-- AI Chat usage
SELECT COUNT(*) FROM chat_history;
SELECT COUNT(*) FROM chat_history WHERE created_at > NOW() - INTERVAL '24 hours';

-- Price alerts
SELECT COUNT(*) FROM ai_notifications WHERE notification_type = 'price_drop';

-- Port performance
SELECT AVG(last_100_success_rate) FROM port_stats;

-- Wallet predictions
SELECT COUNT(*) FROM wallet_analytics;
```

---

## 🐛 Quick Troubleshooting

### AI Chat Not Working
```bash
# 1. Check OpenAI API key
echo $OPENAI_API_KEY

# 2. Test Edge Function
curl -X POST https://xxngabvxgsjbktpokamg.supabase.co/functions/v1/ai-chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{"message": "test", "userId": "test"}'

# 3. Check logs in Supabase Dashboard
# Edge Functions → ai-chat → Logs
```

### Price Alerts Not Showing
```sql
-- 1. Check if pricing oracle ran
SELECT COUNT(*) FROM price_history;

-- 2. Check if notifications exist
SELECT * FROM ai_notifications WHERE notification_type = 'price_drop';

-- 3. Manually trigger pricing oracle
-- curl pricing-oracle endpoint
```

### Port Routing Not Working
```sql
-- 1. Check if ports exist
SELECT COUNT(*) FROM port_stats; -- Should be 8

-- 2. Test get_best_port
SELECT get_best_port('MTN');

-- 3. Check port success rates
SELECT * FROM port_stats ORDER BY last_100_success_rate DESC;
```

### Predictive Analytics Not Loading
```sql
-- 1. Check if user has transactions
SELECT COUNT(*) FROM transactions WHERE user_id = 'YOUR_USER_ID';

-- 2. Test prediction function
SELECT calculate_wallet_prediction('YOUR_USER_ID');

-- 3. Check wallet balance
SELECT * FROM wallet WHERE user_id = 'YOUR_USER_ID';
```

---

## 📞 Quick Links

### Documentation
- **Features**: `AI_FEATURES_README.md`
- **Setup**: `AI_SETUP_GUIDE.md`
- **Implementation**: `AI_IMPLEMENTATION_SUMMARY.md`
- **Architecture**: `AI_ARCHITECTURE.md`
- **Launch**: `AI_LAUNCH_CHECKLIST.md`

### External Resources
- **Supabase Dashboard**: https://supabase.com/dashboard
- **OpenAI Dashboard**: https://platform.openai.com
- **Supabase Docs**: https://supabase.com/docs
- **OpenAI Docs**: https://platform.openai.com/docs

---

## 💰 Cost Estimates

### OpenAI API (GPT-4o-mini)
- **Per Message**: ~$0.001
- **10,000 messages/day**: ~$10/day = $300/month
- **Tip**: Set spending limit at $50/month initially

### Supabase
- **Free Tier**: 500K Edge Function invocations/month
- **Pro Tier**: $25/month (if needed)

### Total
- **Development**: $0 (free tiers)
- **Production**: ~$325/month (10K users)

---

## ✅ Quick Setup (5 Minutes)

1. **Get OpenAI API Key**
   - Go to https://platform.openai.com/api-keys
   - Create new key
   - Copy key (starts with `sk-proj-`)

2. **Add to Supabase**
   - Go to Supabase Dashboard
   - Edge Functions → Secrets
   - Add `OPENAI_API_KEY=sk-proj-...`
   - Add `SUPABASE_SERVICE_ROLE_KEY=...`

3. **Test AI Features**
   - Login to ZapNG
   - Go to Dashboard
   - Click AI Chat button (bottom-right)
   - Send test message: "Hello"

4. **Done!** 🎉

---

## 🎯 Success Metrics

### Target KPIs (30 Days)
- ✅ AI Chat Adoption: >50%
- ✅ Price Alert Engagement: >80%
- ✅ Wallet Prediction Accuracy: >85%
- ✅ Port Routing Success: >99.5%
- ✅ Transaction Success Rate: >99.9%

---

**ZapNG - Nigeria's Smartest VTU Platform 🇳🇬⚡**

*Keep this card handy for quick reference!*
