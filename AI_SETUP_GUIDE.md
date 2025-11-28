# 🚀 ZapNG AI Features - Quick Setup Guide

## ⚡ 5-Minute Setup

### Step 1: Get OpenAI API Key

1. Go to https://platform.openai.com/api-keys
2. Click "Create new secret key"
3. Copy the key (starts with `sk-proj-...`)

### Step 2: Add to Supabase Edge Functions

1. Open Supabase Dashboard: https://supabase.com/dashboard
2. Select your project: **xxngabvxgsjbktpokamg**
3. Go to **Project Settings** → **Edge Functions** → **Secrets**
4. Add these secrets:

```bash
OPENAI_API_KEY=sk-proj-YOUR_KEY_HERE
SUPABASE_URL=https://xxngabvxgsjbktpokamg.supabase.co
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
```

**To get SUPABASE_SERVICE_ROLE_KEY:**
- Go to **Project Settings** → **API**
- Copy the `service_role` key (NOT the anon key)

### Step 3: Verify Edge Functions

Both Edge Functions are already deployed:
- ✅ `ai-chat` - Active
- ✅ `pricing-oracle` - Active

Test them:

```bash
# Test AI Chat
curl -X POST https://xxngabvxgsjbktpokamg.supabase.co/functions/v1/ai-chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{"message": "Give me 2GB Airtel", "userId": "test-user-id"}'

# Test Pricing Oracle
curl https://xxngabvxgsjbktpokamg.supabase.co/functions/v1/pricing-oracle \
  -H "Authorization: Bearer YOUR_ANON_KEY"
```

### Step 4: Setup Cron Job (Optional)

For automatic price monitoring every 5 minutes:

**Option A: Supabase Cron (Recommended)**
1. Go to Supabase Dashboard → **Database** → **Cron Jobs**
2. Click **Create a new cron job**
3. Name: `pricing-oracle-cron`
4. Schedule: `*/5 * * * *` (every 5 minutes)
5. Command:
```sql
SELECT
  net::http_post(
    url:='https://xxngabvxgsjbktpokamg.supabase.co/functions/v1/pricing-oracle',
    headers:='{"Content-Type": "application/json", "Authorization": "Bearer YOUR_SERVICE_ROLE_KEY"}'::jsonb
  ) as request_id;
```

**Option B: Upstash QStash**
1. Sign up at https://upstash.com
2. Create a new QStash schedule
3. URL: `https://xxngabvxgsjbktpokamg.supabase.co/functions/v1/pricing-oracle`
4. Schedule: `*/5 * * * *`
5. Add header: `Authorization: Bearer YOUR_SERVICE_ROLE_KEY`

**Option C: Manual Trigger**
Run this command every 5 minutes:
```bash
curl https://xxngabvxgsjbktpokamg.supabase.co/functions/v1/pricing-oracle \
  -H "Authorization: Bearer YOUR_SERVICE_ROLE_KEY"
```

### Step 5: Test AI Features

1. **Login to ZapNG**: http://localhost:5173/login
2. **Go to Dashboard**: You should see:
   - AI Pricing Banner (if there are price drops)
   - Predictive Analytics Widget
   - Smart Port Routing Indicator
3. **Click AI Chat Button**: Bottom-right corner (sparkle icon)
4. **Test Commands**:
   - "Give me 2GB Airtel"
   - "Fund wallet 50k"
   - "Check my profit today"
   - "What is my balance?"

---

## 🎯 What's Already Done

✅ **Database Schema**
- 6 new tables created
- 3 RPC functions deployed
- Sample port data inserted (8 ports)

✅ **Edge Functions**
- `ai-chat` deployed and active
- `pricing-oracle` deployed and active

✅ **Frontend Components**
- AIChatAssistant (floating chat bubble)
- AIPricingBanner (price drop alerts)
- PredictiveAnalyticsWidget (wallet predictions)
- SmartPortRoutingIndicator (port status)

✅ **Integration**
- All components added to Dashboard
- AI Chat added to App.tsx
- API functions created in api.ts

---

## 🔧 What You Need to Do

### Required (5 minutes)
1. ⚠️ **Add OpenAI API Key** to Supabase Edge Functions secrets
2. ⚠️ **Add SUPABASE_SERVICE_ROLE_KEY** to Edge Functions secrets

### Optional (10 minutes)
3. 📅 **Setup Cron Job** for automatic price monitoring
4. 🧪 **Test all AI features** in the dashboard

---

## 📊 Monitoring & Analytics

### Check Edge Function Logs
1. Go to Supabase Dashboard → **Edge Functions**
2. Click on `ai-chat` or `pricing-oracle`
3. View **Logs** tab for real-time monitoring

### Check Database Stats
```sql
-- Check price history
SELECT COUNT(*) FROM price_history;

-- Check port stats
SELECT * FROM port_stats ORDER BY last_100_success_rate DESC;

-- Check AI notifications
SELECT COUNT(*) FROM ai_notifications WHERE is_read = false;

-- Check chat history
SELECT COUNT(*) FROM chat_history;
```

### Monitor Performance
- **AI Chat Response Time**: Should be <2 seconds
- **Port Success Rate**: Should be >98%
- **Price Oracle Execution**: Every 5 minutes
- **Wallet Prediction Accuracy**: 85%+

---

## 🐛 Troubleshooting

### AI Chat Not Working
**Problem**: Chat button shows but no response

**Solution**:
1. Check OpenAI API key is set in Supabase secrets
2. Verify Edge Function is deployed: `supabase functions list`
3. Check browser console for errors
4. Test Edge Function directly with curl

### Price Alerts Not Showing
**Problem**: No price drop alerts on dashboard

**Solution**:
1. Manually trigger pricing oracle: `curl pricing-oracle-url`
2. Check if price_history table has data: `SELECT COUNT(*) FROM price_history`
3. Verify data_plans table has active plans
4. Check ai_notifications table for alerts

### Port Routing Not Working
**Problem**: Transactions not using best port

**Solution**:
1. Check port_stats table has data: `SELECT * FROM port_stats`
2. Verify get_best_port() function exists
3. Test function: `SELECT get_best_port('MTN')`
4. Check transaction logs are being created

### Predictive Analytics Not Loading
**Problem**: Widget shows loading spinner forever

**Solution**:
1. Check user has transaction history (>7 days)
2. Verify wallet table has balance data
3. Test RPC function: `SELECT calculate_wallet_prediction('user-id')`
4. Check browser console for errors

---

## 📞 Support

### Need Help?
- **Documentation**: See `AI_FEATURES_README.md`
- **API Docs**: http://localhost:5173/api/docs
- **Supabase Docs**: https://supabase.com/docs
- **OpenAI Docs**: https://platform.openai.com/docs

### Common Issues
1. **"OpenAI API key not found"**: Add to Supabase Edge Functions secrets
2. **"Failed to get AI response"**: Check OpenAI API key and credits
3. **"Port stats not found"**: Run migration to insert sample data
4. **"Wallet prediction failed"**: User needs transaction history

---

## 🎉 Success Checklist

- [ ] OpenAI API key added to Supabase
- [ ] Service role key added to Supabase
- [ ] Edge Functions tested and working
- [ ] AI Chat responds to commands
- [ ] Price alerts showing on dashboard
- [ ] Port routing indicator displays stats
- [ ] Predictive analytics shows predictions
- [ ] Cron job configured (optional)
- [ ] All features tested end-to-end

---

## 🚀 Next Steps

Once setup is complete:

1. **Test with Real Users**: Invite beta testers
2. **Monitor Performance**: Check Edge Function logs daily
3. **Optimize Costs**: Monitor OpenAI API usage
4. **Collect Feedback**: Improve AI responses based on user feedback
5. **Add More Features**: Voice assistant, WhatsApp bot, etc.

---

**ZapNG - Nigeria's Smartest VTU Platform 🇳🇬⚡**

*Setup time: 5 minutes. Impact: Massive.*
