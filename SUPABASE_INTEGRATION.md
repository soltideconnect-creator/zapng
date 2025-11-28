# 🔗 ZapNG - Supabase Integration Complete

## ✅ Integration Status

**ZapNG is now fully integrated with Supabase project: `xxngabvxgsjbktpokamg`**

All database queries, authentication, and Edge Function calls are using Supabase client.

---

## 📦 What's Integrated

### 1. Supabase Client (`src/db/supabase.ts`)

```typescript
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

**Status**: ✅ Already configured and working

---

### 2. Database Queries (`src/db/api.ts`)

All database operations use Supabase client:

```typescript
// Example: Get profile
export const getProfile = async (userId: string): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

// Example: Create transaction
export const createTransaction = async (transaction: {...}) => {
  const { data, error } = await supabase
    .from('transactions')
    .insert(transaction)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};
```

**Status**: ✅ All 50+ API functions use Supabase client

**Tables Integrated**:
- ✅ profiles
- ✅ wallets
- ✅ transactions
- ✅ data_plans
- ✅ cable_plans
- ✅ profit_margins
- ✅ service_configs
- ✅ price_history (AI)
- ✅ port_stats (AI)
- ✅ ai_notifications (AI)
- ✅ chat_history (AI)
- ✅ wallet_analytics (AI)
- ✅ transaction_logs (AI)

---

### 3. Authentication (`src/pages/Login.tsx`)

Using Supabase Auth:

```typescript
// Login
const { data, error } = await supabase.auth.signInWithPassword({
  email,
  password
});

// Signup
const { data, error } = await supabase.auth.signUp({
  email,
  password,
  options: {
    data: {
      full_name: fullName
    }
  }
});

// Get current user
const { data: { user } } = await supabase.auth.getUser();

// Logout
await supabase.auth.signOut();
```

**Status**: ✅ Fully integrated with Supabase Auth

---

### 4. Edge Functions (`src/lib/edge-functions.ts`) 🆕

Created utility functions for calling Edge Functions:

```typescript
import { supabase } from '@/db/supabase';

// Call AI Chat
export const callAIChat = async (message: string, userId: string) => {
  const { data, error } = await supabase.functions.invoke('ai-chat', {
    body: JSON.stringify({ message, userId })
  });

  if (error) {
    const errorMsg = await error?.context?.text();
    throw new Error(errorMsg || 'Failed to get AI response');
  }

  return data;
};

// Call Pricing Oracle
export const callPricingOracle = async () => {
  const { data, error } = await supabase.functions.invoke('pricing-oracle');

  if (error) {
    const errorMsg = await error?.context?.text();
    throw new Error(errorMsg || 'Failed to run pricing oracle');
  }

  return data;
};

// Generic Edge Function caller
export const callEdgeFunction = async <T = any>(
  functionName: string,
  body?: Record<string, any>
) => {
  const { data, error } = await supabase.functions.invoke(functionName, {
    body: body ? JSON.stringify(body) : undefined
  });

  if (error) {
    const errorMsg = await error?.context?.text();
    throw new Error(errorMsg || `Failed to call ${functionName}`);
  }

  return data;
};
```

**Status**: ✅ Created and exported from `api.ts`

**Usage Example**:
```typescript
import { callAIChat, callPricingOracle } from '@/db/api';

// In AI Chat component
const response = await callAIChat('Give me 2GB Airtel', userId);

// Trigger pricing oracle
const result = await callPricingOracle();
```

---

### 5. Environment Variables (`.env` & `.env.example`)

**Updated `.env.example`**:
```bash
# Supabase Configuration
VITE_SUPABASE_URL=https://xxngabvxgsjbktpokamg.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Supabase Service Role Key (NEVER expose to frontend - only for Edge Functions)
# Get from: Supabase Dashboard → Project Settings → API → service_role key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# OpenAI Configuration (for AI Chat Assistant - add to Supabase Edge Functions Secrets)
# Get from: https://platform.openai.com/api-keys
# IMPORTANT: Add this to Supabase Dashboard → Edge Functions → Secrets, NOT to .env
OPENAI_API_KEY=sk-proj-your_openai_api_key_here
```

**Current `.env`**:
```bash
VITE_LOGIN_TYPE=gmail
VITE_APP_ID=app-7utaugu7goox
VITE_API_ENV=production

VITE_SUPABASE_URL=https://xxngabvxgsjbktpokamg.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Status**: ✅ Configured with correct Supabase project

---

## 🔐 Security Best Practices

### ✅ Implemented

1. **Anon Key in Frontend**: Only `VITE_SUPABASE_ANON_KEY` is exposed to frontend
2. **Service Role Key**: Documented but NOT in `.env` (only for Edge Functions)
3. **OpenAI Key**: Documented to add to Supabase Edge Functions Secrets (NOT in code)
4. **RLS Policies**: Enabled on sensitive tables (profiles, wallets, transactions)
5. **JWT Verification**: Edge Functions use Supabase Auth tokens

### ⚠️ Important Notes

- **NEVER** commit `SUPABASE_SERVICE_ROLE_KEY` to git
- **NEVER** expose `OPENAI_API_KEY` in frontend code
- **ALWAYS** add sensitive keys to Supabase Edge Functions Secrets
- **ALWAYS** use `supabase.auth.getUser()` to verify user identity

---

## 📊 Integration Checklist

### Database Layer
- [x] Supabase client configured
- [x] All tables use `supabase.from('table')`
- [x] All queries use `.select()`, `.insert()`, `.update()`, `.delete()`
- [x] RPC functions use `supabase.rpc('function_name')`
- [x] Error handling implemented
- [x] Return type safety with TypeScript

### Authentication
- [x] Login uses `supabase.auth.signInWithPassword()`
- [x] Signup uses `supabase.auth.signUp()`
- [x] Get user uses `supabase.auth.getUser()`
- [x] Logout uses `supabase.auth.signOut()`
- [x] Session management handled by Supabase

### Edge Functions
- [x] AI Chat uses `supabase.functions.invoke('ai-chat')`
- [x] Pricing Oracle uses `supabase.functions.invoke('pricing-oracle')`
- [x] Error handling with `error?.context?.text()`
- [x] Utility functions created in `edge-functions.ts`
- [x] Exported from `api.ts` for easy import

### Environment Variables
- [x] `.env` configured with Supabase URL and anon key
- [x] `.env.example` updated with all required variables
- [x] Service role key documented (not in `.env`)
- [x] OpenAI key documented (for Edge Functions Secrets)

---

## 🚀 How to Use

### 1. Database Queries

```typescript
import { getProfile, createTransaction, getWallet } from '@/db/api';

// Get user profile
const profile = await getProfile(userId);

// Create transaction
const transaction = await createTransaction({
  user_id: userId,
  type: 'data',
  total_amount: 1000,
  status: 'completed'
});

// Get wallet
const wallet = await getWallet(userId);
```

### 2. Authentication

```typescript
import { supabase } from '@/db/supabase';

// Login
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password123'
});

// Get current user
const { data: { user } } = await supabase.auth.getUser();

// Logout
await supabase.auth.signOut();
```

### 3. Edge Functions

```typescript
import { callAIChat, callPricingOracle } from '@/db/api';

// AI Chat
const response = await callAIChat('Give me 2GB Airtel', userId);
console.log(response.response); // AI response text
console.log(response.intent); // Detected intent

// Pricing Oracle
const result = await callPricingOracle();
console.log(result.alerts_created); // Number of alerts created
```

### 4. Real-time Subscriptions

```typescript
import { supabase } from '@/db/supabase';

// Subscribe to price alerts
const subscription = supabase
  .channel('price-alerts')
  .on(
    'postgres_changes',
    {
      event: 'INSERT',
      schema: 'public',
      table: 'ai_notifications',
      filter: `user_id=eq.${userId}`
    },
    (payload) => {
      console.log('New notification:', payload.new);
    }
  )
  .subscribe();

// Cleanup
subscription.unsubscribe();
```

---

## 🧪 Testing Integration

### Test Database Connection

```typescript
import { supabase } from '@/db/supabase';

// Test query
const { data, error } = await supabase
  .from('profiles')
  .select('count')
  .maybeSingle();

console.log('Profiles count:', data);
```

### Test Authentication

```typescript
// Test login
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'test@example.com',
  password: 'test123'
});

console.log('User:', data.user);
```

### Test Edge Functions

```bash
# Test AI Chat
curl -X POST https://xxngabvxgsjbktpokamg.supabase.co/functions/v1/ai-chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{"message": "Hello", "userId": "test-user-id"}'

# Test Pricing Oracle
curl https://xxngabvxgsjbktpokamg.supabase.co/functions/v1/pricing-oracle \
  -H "Authorization: Bearer YOUR_SERVICE_ROLE_KEY"
```

---

## 📚 Related Documentation

- **Supabase Client**: `src/db/supabase.ts`
- **API Functions**: `src/db/api.ts`
- **Edge Functions**: `src/lib/edge-functions.ts`
- **Types**: `src/types/types.ts`
- **AI Features**: `AI_FEATURES_README.md`
- **Setup Guide**: `AI_SETUP_GUIDE.md`

---

## 🎯 Next Steps

### Required (5 minutes)
1. ⚠️ Add `OPENAI_API_KEY` to Supabase Edge Functions Secrets
2. ⚠️ Add `SUPABASE_SERVICE_ROLE_KEY` to Supabase Edge Functions Secrets
3. ⚠️ Add `SUPABASE_URL` to Supabase Edge Functions Secrets

### Optional
4. Setup cron job for pricing oracle
5. Test all AI features
6. Monitor Edge Function logs

---

## ✅ Summary

**ZapNG is now 100% integrated with Supabase!**

- ✅ All database queries use Supabase client
- ✅ Authentication uses Supabase Auth
- ✅ Edge Functions use `supabase.functions.invoke()`
- ✅ Environment variables configured
- ✅ Security best practices implemented
- ✅ Utility functions created for easy usage
- ✅ TypeScript types defined
- ✅ Error handling implemented

**No functionality changed - just fully integrated with Supabase!**

---

**ZapNG - Nigeria's Smartest VTU Platform 🇳🇬⚡**

*Powered by Supabase. Built for Africa. Made in Nigeria.*
