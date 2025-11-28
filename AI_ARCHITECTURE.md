# 🏗️ ZapNG AI Features - Architecture Overview

## 🎯 System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         ZapNG Frontend                          │
│                     (React + TypeScript)                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐ │
│  │  AI Chat         │  │  Pricing Banner  │  │  Predictive  │ │
│  │  Assistant       │  │  (Price Alerts)  │  │  Analytics   │ │
│  │  (Floating)      │  │                  │  │  Widget      │ │
│  └────────┬─────────┘  └────────┬─────────┘  └──────┬───────┘ │
│           │                     │                    │         │
│           │                     │                    │         │
│  ┌────────┴─────────────────────┴────────────────────┴───────┐ │
│  │              Smart Port Routing Indicator                 │ │
│  │           (Real-time Port Performance)                    │ │
│  └───────────────────────────┬───────────────────────────────┘ │
│                              │                                 │
└──────────────────────────────┼─────────────────────────────────┘
                               │
                               │ Supabase Client SDK
                               │
┌──────────────────────────────┼─────────────────────────────────┐
│                              │                                 │
│                    Supabase Backend                            │
│                                                                 │
│  ┌───────────────────────────┴──────────────────────────────┐  │
│  │                  Edge Functions                          │  │
│  │  ┌──────────────┐              ┌──────────────┐         │  │
│  │  │  ai-chat     │              │  pricing-    │         │  │
│  │  │              │              │  oracle      │         │  │
│  │  │  • OpenAI    │              │              │         │  │
│  │  │  • Intent    │              │  • Price     │         │  │
│  │  │    Detection │              │    Monitor   │         │  │
│  │  │  • Context   │              │  • Alerts    │         │  │
│  │  └──────┬───────┘              └──────┬───────┘         │  │
│  └─────────┼──────────────────────────────┼────────────────┘  │
│            │                              │                   │
│            │                              │                   │
│  ┌─────────┴──────────────────────────────┴────────────────┐  │
│  │                PostgreSQL Database                       │  │
│  │                                                           │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │  │
│  │  │ price_       │  │ port_stats   │  │ ai_          │  │  │
│  │  │ history      │  │              │  │ notifications│  │  │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  │  │
│  │                                                           │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │  │
│  │  │ chat_        │  │ wallet_      │  │ transaction_ │  │  │
│  │  │ history      │  │ analytics    │  │ logs         │  │  │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  │  │
│  │                                                           │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │              RPC Functions                         │  │  │
│  │  │  • get_best_port(network)                         │  │  │
│  │  │  • update_port_stats(port, success)               │  │  │
│  │  │  • calculate_wallet_prediction(user_id)           │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                  Realtime Subscriptions                   │  │
│  │  • Price alerts (INSERT on ai_notifications)             │  │
│  │  • Port stats updates (UPDATE on port_stats)             │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                               │
                               │
┌──────────────────────────────┼─────────────────────────────────┐
│                              │                                 │
│                    External Services                           │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │  OpenAI      │  │  Cron Job    │  │  Payment     │         │
│  │  GPT-4o-mini │  │  (Upstash/   │  │  Gateways    │         │
│  │              │  │   Vercel)    │  │              │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow Diagrams

### 1. AI Chat Assistant Flow

```
User Types Message
       │
       ▼
┌──────────────────┐
│ AIChatAssistant  │
│   Component      │
└────────┬─────────┘
         │
         │ POST /functions/v1/ai-chat
         │ { message, userId }
         ▼
┌──────────────────┐
│  ai-chat Edge    │
│   Function       │
├──────────────────┤
│ 1. Get user      │
│    context       │
│ 2. Get wallet    │
│    balance       │
│ 3. Get recent    │
│    transactions  │
└────────┬─────────┘
         │
         │ POST https://api.openai.com/v1/chat/completions
         │ { model: "gpt-4o-mini", messages: [...] }
         ▼
┌──────────────────┐
│  OpenAI API      │
│  GPT-4o-mini     │
└────────┬─────────┘
         │
         │ AI Response
         ▼
┌──────────────────┐
│  Parse Intent    │
│  • buy_data      │
│  • buy_airtime   │
│  • fund_wallet   │
│  • check_profit  │
└────────┬─────────┘
         │
         │ INSERT INTO chat_history
         ▼
┌──────────────────┐
│  Save to DB      │
│  • message       │
│  • response      │
│  • intent        │
└────────┬─────────┘
         │
         │ Return response
         ▼
┌──────────────────┐
│  Display in      │
│  Chat Window     │
└──────────────────┘
```

---

### 2. Smart Port Routing Flow

```
Transaction Request
       │
       ▼
┌──────────────────┐
│ getBestPort()    │
│ API Function     │
└────────┬─────────┘
         │
         │ SELECT get_best_port('MTN')
         ▼
┌──────────────────┐
│  RPC Function    │
│  get_best_port() │
├──────────────────┤
│ 1. Query ports   │
│    for network   │
│ 2. Filter active │
│    ports         │
│ 3. Sort by       │
│    success rate  │
│ 4. Return best   │
│    port (>98%)   │
└────────┬─────────┘
         │
         │ Port Number (e.g., 1)
         ▼
┌──────────────────┐
│ Process          │
│ Transaction      │
│ using Port 1     │
└────────┬─────────┘
         │
         │ Success/Failure
         ▼
┌──────────────────┐
│ updatePortStats  │
│ AfterTransaction │
└────────┬─────────┘
         │
         │ SELECT update_port_stats(1, true)
         ▼
┌──────────────────┐
│  RPC Function    │
│  update_port_    │
│  stats()         │
├──────────────────┤
│ 1. Increment     │
│    total_txns    │
│ 2. Increment     │
│    successful    │
│ 3. Recalculate   │
│    success_rate  │
│ 4. Update last   │
│    100 txns rate │
└────────┬─────────┘
         │
         │ Stats Updated
         ▼
┌──────────────────┐
│ Realtime Update  │
│ to Dashboard     │
└──────────────────┘
```

---

### 3. Pricing Oracle Flow

```
Cron Job Trigger (Every 5 mins)
       │
       ▼
┌──────────────────┐
│ pricing-oracle   │
│ Edge Function    │
└────────┬─────────┘
         │
         │ SELECT * FROM data_plans WHERE is_active = true
         ▼
┌──────────────────┐
│ Get Current      │
│ Prices           │
└────────┬─────────┘
         │
         │ For each plan...
         ▼
┌──────────────────┐
│ Get 7-Day Avg    │
│ from price_      │
│ history          │
└────────┬─────────┘
         │
         │ Compare prices
         ▼
┌──────────────────┐
│ Price Drop?      │
│ (>₦50)           │
└────────┬─────────┘
         │
         │ YES
         ▼
┌──────────────────┐
│ Calculate        │
│ • Price drop     │
│ • Percentage     │
│ • Savings        │
└────────┬─────────┘
         │
         │ INSERT INTO ai_notifications
         ▼
┌──────────────────┐
│ Create           │
│ Notification     │
│ for All Users    │
└────────┬─────────┘
         │
         │ Realtime broadcast
         ▼
┌──────────────────┐
│ AIPricingBanner  │
│ Shows Alert      │
└──────────────────┘
```

---

### 4. Predictive Analytics Flow

```
Dashboard Load / Hourly Update
       │
       ▼
┌──────────────────┐
│ Predictive       │
│ Analytics Widget │
└────────┬─────────┘
         │
         │ calculateWalletPrediction(userId)
         ▼
┌──────────────────┐
│ API Function     │
└────────┬─────────┘
         │
         │ SELECT calculate_wallet_prediction(user_id)
         ▼
┌──────────────────┐
│  RPC Function    │
│  calculate_      │
│  wallet_         │
│  prediction()    │
├──────────────────┤
│ 1. Get wallet    │
│    balance       │
│ 2. Get last 30   │
│    days txns     │
│ 3. Calculate     │
│    daily avg     │
│ 4. Predict       │
│    runout hours  │
│ 5. Recommend     │
│    topup (3 days)│
└────────┬─────────┘
         │
         │ Return JSONB
         │ {
         │   current_balance,
         │   daily_average_spend,
         │   predicted_runout_hours,
         │   recommended_topup
         │ }
         ▼
┌──────────────────┐
│ Calculate        │
│ Urgency Level    │
│ • Critical <6h   │
│ • High 6-24h     │
│ • Medium 1-3d    │
│ • Low >3d        │
└────────┬─────────┘
         │
         │ Display prediction
         ▼
┌──────────────────┐
│ Show Widget      │
│ • Progress bar   │
│ • Urgency color  │
│ • Recommended    │
│   topup          │
│ • Fund button    │
└──────────────────┘
```

---

## 🗄️ Database Schema Relationships

```
┌─────────────────┐
│   auth.users    │
│   (Supabase)    │
└────────┬────────┘
         │
         │ user_id (FK)
         │
    ┌────┴────┬────────────┬────────────┬────────────┐
    │         │            │            │            │
    ▼         ▼            ▼            ▼            ▼
┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
│ ai_    │ │ chat_  │ │ wallet_│ │ trans- │ │ wallet │
│ notif- │ │ history│ │ analy- │ │ action_│ │        │
│ ications│ │        │ │ tics   │ │ logs   │ │        │
└────────┘ └────────┘ └────────┘ └────────┘ └────────┘

┌─────────────────┐
│  data_plans     │
│  (Existing)     │
└────────┬────────┘
         │
         │ network, product_name
         │
         ▼
┌─────────────────┐
│ price_history   │
│ • network       │
│ • product_name  │
│ • price         │
│ • created_at    │
└─────────────────┘

┌─────────────────┐
│  port_stats     │
│ • port_number   │
│ • network       │
│ • success_rate  │
│ • last_100_rate │
└─────────────────┘
```

---

## 🔐 Security Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Security Layers                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Layer 1: Authentication                                    │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ • Supabase Auth (JWT tokens)                          │ │
│  │ • Email/Password login                                │ │
│  │ • Session management                                  │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Layer 2: Row Level Security (RLS)                         │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ • ai_notifications: Users see only their own          │ │
│  │ • chat_history: Users see only their own              │ │
│  │ • wallet_analytics: Users see only their own          │ │
│  │ • transaction_logs: Users see only their own          │ │
│  │ • price_history: Public read (no RLS)                 │ │
│  │ • port_stats: Public read (no RLS)                    │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Layer 3: Edge Function Security                           │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ • JWT verification enabled                            │ │
│  │ • Service role key for internal operations            │ │
│  │ • CORS configured                                     │ │
│  │ • Rate limiting (Supabase default)                    │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Layer 4: API Key Security                                 │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ • OpenAI API key stored in Supabase secrets           │ │
│  │ • Never exposed to frontend                           │ │
│  │ • Encrypted at rest                                   │ │
│  │ • Rotated every 90 days (recommended)                 │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Layer 5: Data Validation                                  │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ • Input sanitization in Edge Functions                │ │
│  │ • TypeScript type checking                            │ │
│  │ • Database constraints                                │ │
│  │ • SQL injection prevention (parameterized queries)    │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 📊 Performance Optimization

```
┌─────────────────────────────────────────────────────────────┐
│                  Performance Strategies                     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Database Optimization                                      │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ • Indexes on frequently queried columns              │ │
│  │   - idx_price_history_network_product                │ │
│  │   - idx_port_stats_network                           │ │
│  │   - idx_ai_notifications_user_unread                 │ │
│  │   - idx_chat_history_user                            │ │
│  │ • Computed columns (success_rate)                    │ │
│  │ • Pagination with .limit() and .order()              │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Frontend Optimization                                      │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ • React.memo for expensive components                │ │
│  │ • useEffect cleanup for subscriptions                │ │
│  │ • Debounced API calls                                │ │
│  │ • Lazy loading for chat history                      │ │
│  │ • Optimistic UI updates                              │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Edge Function Optimization                                 │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ • Minimal dependencies (npm: imports only)           │ │
│  │ • Connection pooling (Supabase client)               │ │
│  │ • Async/await for parallel operations                │ │
│  │ • Error handling with try/catch                      │ │
│  │ • Response caching (future enhancement)              │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Realtime Optimization                                      │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ • Filtered subscriptions (specific tables/events)    │ │
│  │ • Cleanup on component unmount                       │ │
│  │ • Throttled updates (30-second intervals)            │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔄 Scalability Considerations

```
┌─────────────────────────────────────────────────────────────┐
│                    Scalability Plan                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Current Capacity (Free Tier)                               │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ • Edge Functions: 500K invocations/month             │ │
│  │ • Database: 500MB storage, 2GB bandwidth             │ │
│  │ • Realtime: 200 concurrent connections               │ │
│  │ • Estimated: ~1,000 active users                     │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Scaling to 10K Users (Pro Tier - $25/month)               │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ • Edge Functions: 2M invocations/month               │ │
│  │ • Database: 8GB storage, 50GB bandwidth              │ │
│  │ • Realtime: 500 concurrent connections               │ │
│  │ • Estimated cost: $25 + $300 (OpenAI) = $325/month   │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Scaling to 100K Users (Team Tier - $599/month)            │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ • Edge Functions: Unlimited                          │ │
│  │ • Database: 100GB storage, 250GB bandwidth           │ │
│  │ • Realtime: 1,000 concurrent connections             │ │
│  │ • Estimated cost: $599 + $3,000 (OpenAI) = $3,599    │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Optimization Strategies                                    │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ 1. Cache AI responses (Redis/Upstash)               │ │
│  │ 2. Use intent detection to reduce OpenAI calls      │ │
│  │ 3. Implement response templates for common queries  │ │
│  │ 4. Use database read replicas for analytics         │ │
│  │ 5. Implement CDN for static assets                  │ │
│  │ 6. Use queue system for batch operations            │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 Monitoring & Observability

```
┌─────────────────────────────────────────────────────────────┐
│                   Monitoring Stack                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Supabase Dashboard                                         │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ • Edge Function logs (real-time)                     │ │
│  │ • Database performance metrics                       │ │
│  │ • API usage statistics                               │ │
│  │ • Realtime connection count                          │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  OpenAI Dashboard                                           │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ • API usage (tokens consumed)                        │ │
│  │ • Cost tracking                                      │ │
│  │ • Rate limit monitoring                              │ │
│  │ • Error rate                                         │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Custom Metrics (Future)                                    │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ • AI chat response time                              │ │
│  │ • Intent recognition accuracy                        │ │
│  │ • Port routing success rate                          │ │
│  │ • Wallet prediction accuracy                         │ │
│  │ • Price alert engagement rate                        │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Alerting (Future)                                          │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ • Edge Function errors > 5% (PagerDuty)              │ │
│  │ • Database CPU > 80% (Email)                         │ │
│  │ • OpenAI API errors (Slack)                          │ │
│  │ • Port success rate < 95% (SMS)                      │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Deployment Pipeline

```
┌─────────────────────────────────────────────────────────────┐
│                  Deployment Workflow                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Development                                                │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ 1. Code changes in local environment                 │ │
│  │ 2. Run `pnpm run lint` to check for errors           │ │
│  │ 3. Test locally with Supabase local dev              │ │
│  └───────────────────────────────────────────────────────┘ │
│                          │                                  │
│                          ▼                                  │
│  Database Migration                                         │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ 1. Create migration file in supabase/migrations/     │ │
│  │ 2. Apply with `supabase_apply_migration`             │ │
│  │ 3. Verify schema changes                             │ │
│  └───────────────────────────────────────────────────────┘ │
│                          │                                  │
│                          ▼                                  │
│  Edge Functions                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ 1. Create function in supabase/functions/            │ │
│  │ 2. Deploy with `supabase_deploy_edge_function`       │ │
│  │ 3. Test with curl commands                           │ │
│  │ 4. Monitor logs in Supabase Dashboard                │ │
│  └───────────────────────────────────────────────────────┘ │
│                          │                                  │
│                          ▼                                  │
│  Frontend                                                   │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ 1. Build React app with `pnpm run build`             │ │
│  │ 2. Deploy to Vercel/Netlify                          │ │
│  │ 3. Verify all features work                          │ │
│  └───────────────────────────────────────────────────────┘ │
│                          │                                  │
│                          ▼                                  │
│  Post-Deployment                                            │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ 1. Smoke test all AI features                        │ │
│  │ 2. Monitor Edge Function logs                        │ │
│  │ 3. Check OpenAI API usage                            │ │
│  │ 4. Verify cron jobs running                          │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 📚 Technology Stack Summary

```
┌─────────────────────────────────────────────────────────────┐
│                    Tech Stack                               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Frontend                                                   │
│  • React 18                                                 │
│  • TypeScript                                               │
│  • Tailwind CSS                                             │
│  • shadcn/ui components                                     │
│  • Lucide React icons                                       │
│  • React Router                                             │
│                                                             │
│  Backend                                                    │
│  • Supabase (PostgreSQL)                                    │
│  • Supabase Edge Functions (Deno)                           │
│  • Supabase Realtime                                        │
│  • Supabase Auth                                            │
│                                                             │
│  AI/ML                                                      │
│  • OpenAI GPT-4o-mini                                       │
│  • Custom intent detection                                  │
│  • Predictive analytics (SQL)                               │
│                                                             │
│  DevOps                                                     │
│  • Git version control                                      │
│  • pnpm package manager                                     │
│  • Biome linter                                             │
│  • TypeScript compiler                                      │
│                                                             │
│  External Services                                          │
│  • OpenAI API                                               │
│  • Upstash QStash (optional cron)                           │
│  • Vercel Cron (optional)                                   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

**ZapNG - Nigeria's Smartest VTU Platform 🇳🇬⚡**

*Architecture designed for scale, security, and performance.*
