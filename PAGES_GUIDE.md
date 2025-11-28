# 📚 ZapNG Pages Guide

## 🔑 API-Related Pages Overview

### 1️⃣ **API Access Page** (`/api-access`)
**Purpose:** Generate and manage your API credentials

**Features:**
- ✅ Generate new API keys
- ✅ Regenerate existing keys
- ✅ View API key and secret
- ✅ Copy credentials to clipboard
- ✅ Set webhook URL for transaction notifications
- ✅ View API usage statistics
- ✅ Monitor recent API requests
- ✅ Revoke API access

**Who can access:** Logged-in users only (requires authentication)

**How to access:**
1. Log in to your account
2. Click "API Access" in the sidebar (🔑 Key icon)
3. Click "Generate API Keys" button
4. Copy your API key and secret (save the secret - it's only shown once!)

**What you get:**
```
API Key: zap_live_abc123xyz...
API Secret: sk_live_def456uvw... (shown only once!)
```

---

### 2️⃣ **API Documentation Page** (`/api/docs`)
**Purpose:** Complete API reference for developers

**Features:**
- ✅ Full API endpoint documentation
- ✅ Code examples in 4 languages (PHP, Node.js, Python, Laravel)
- ✅ Live API testing (test balance endpoint)
- ✅ Authentication guide
- ✅ Webhook setup instructions
- ✅ Error codes reference
- ✅ Rate limits information
- ✅ Request/response examples

**Who can access:** Everyone (public page, no login required)

**How to access:**
1. Direct URL: `https://your-domain.com/api/docs`
2. Or from sidebar: Click "API Documentation" (📖 BookOpen icon)

**What you'll find:**
- Introduction & Overview
- Authentication (Bearer token)
- Airtime API endpoints
- Data Bundles API
- Electricity Bills API
- Cable TV API
- Betting Wallet API
- Balance Check API
- Transaction History API
- Webhooks setup
- Error codes table
- Rate limits

---

### 3️⃣ **Transaction Success Page** (`/success/:id`)
**Purpose:** Confirmation page after successful transactions

**Features:**
- ✅ Transaction details display
- ✅ Success confirmation message
- ✅ Transaction ID and reference
- ✅ Amount and service type
- ✅ Timestamp
- ✅ "Back to Dashboard" button

**Who can access:** Logged-in users only (after completing a transaction)

**How to access:**
- Automatically redirected here after successful payment/transaction
- URL format: `/success/txn_abc123xyz`

---

## 🎯 Quick Navigation

### For Developers Building Apps:

**Step 1:** Generate API Keys
```
Go to: /api-access
Action: Click "Generate API Keys"
Result: Get your API key and secret
```

**Step 2:** Read Documentation
```
Go to: /api/docs
Action: Browse endpoints and code examples
Result: Understand how to integrate
```

**Step 3:** Start Building
```
Use: Your API key from Step 1
Reference: Code examples from Step 2
Test: Use the live testing feature in /api/docs
```

---

## 🔐 Authentication Requirements

| Page | Login Required? | Purpose |
|------|----------------|---------|
| `/api-access` | ✅ Yes | Generate and manage API keys |
| `/api/docs` | ❌ No | Public documentation for everyone |
| `/success/:id` | ✅ Yes | View transaction confirmation |
| `/dashboard` | ✅ Yes | Main dashboard |
| `/services` | ✅ Yes | Browse available services |
| `/wallet` | ✅ Yes | Fund your wallet |
| `/transactions` | ✅ Yes | View transaction history |

---

## 🚀 Getting Started with API

### For First-Time API Users:

1. **Create Account**
   - Go to `/login`
   - Sign up with email and password
   - Verify your email

2. **Fund Wallet**
   - Go to `/wallet`
   - Choose payment gateway (Monnify, Paystack, Flutterwave, Squad)
   - Add funds to your account

3. **Generate API Keys**
   - Go to `/api-access`
   - Click "Generate API Keys"
   - **IMPORTANT:** Copy and save your API secret immediately!
   - The secret is only shown once for security

4. **Read Documentation**
   - Go to `/api/docs`
   - Browse available endpoints
   - Copy code examples in your preferred language

5. **Test Your Integration**
   - Use the live testing feature in `/api/docs`
   - Paste your API key
   - Click "Test Balance API"
   - See real-time response

6. **Set Up Webhooks** (Optional)
   - Go back to `/api-access`
   - Enter your webhook URL
   - Click "Update Webhook URL"
   - Receive real-time transaction notifications

---

## 📱 Sidebar Navigation

When logged in, you'll see these menu items:

```
🏠 Dashboard          → /
🛍️ Services           → /services
💰 Fund Wallet        → /wallet
📜 Transaction History → /transactions
🔑 API Access         → /api-access
📖 API Documentation  → /api/docs
⚙️ Settings           → /settings
```

---

## 🐛 Troubleshooting

### "Sidebar not showing"
**Fixed!** The sidebar now properly displays on desktop screens (1280px and above).

### "Can't find API Access page"
- Make sure you're logged in
- Look for "API Access" in the sidebar (🔑 icon)
- Or navigate directly to `/api-access`

### "API Documentation not loading"
- The page is public - no login required
- Try direct URL: `/api/docs`
- Clear browser cache if needed

### "API keys not generating"
- Ensure you're logged in
- Check that your profile is loaded
- Try refreshing the page
- Check browser console for errors

---

## 💡 Pro Tips

1. **Save Your API Secret**
   - The API secret is only shown once when generated
   - Store it securely (use environment variables)
   - Never commit it to version control

2. **Use Webhooks**
   - Set up webhooks to receive real-time notifications
   - Verify webhook signatures for security
   - See examples in `/api/docs`

3. **Monitor Usage**
   - Check API stats in `/api-access`
   - View recent requests
   - Track success/failure rates

4. **Test Before Production**
   - Use the live testing feature in `/api/docs`
   - Test all endpoints with small amounts first
   - Verify webhook delivery

5. **Rate Limits**
   - Free tier: 500 requests/hour
   - Enterprise: Unlimited
   - Check headers: `X-RateLimit-Remaining`

---

## 📞 Need Help?

- **Documentation:** `/api/docs`
- **API Management:** `/api-access`
- **Support:** Contact support from dashboard

---

## ✅ Current Status

- ✅ Sidebar fixed and showing properly
- ✅ API Access page working (`/api-access`)
- ✅ API Documentation page public (`/api/docs`)
- ✅ All routes properly configured
- ✅ Authentication working correctly
- ✅ Mobile responsive design
- ✅ Ready for production use

**Everything is working! You can now:**
1. Generate API keys at `/api-access`
2. Read documentation at `/api/docs`
3. Share the docs on social media tonight! 🚀
