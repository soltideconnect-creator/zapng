# Nigerian VTU & Bills Payment Platform - Deployment Guide

## Overview
This guide covers deploying the Nigerian VTU & Bills Payment SaaS platform to production.

## Prerequisites
- Supabase account
- Vercel account (or any hosting platform)
- Payment gateway accounts (Monnify, Paystack, Flutterwave, Squad)
- Domain name (optional)

## 1. Supabase Configuration

### Database Setup
The database is already configured with:
- User profiles and authentication
- Wallet management
- Transaction tracking
- Data plans and cable TV plans
- Profit margin settings

### Environment Variables
Your Supabase credentials are already in `.env`:
```
VITE_SUPABASE_URL=https://xxngabvxgsjbktpokamg.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### First User Setup
1. Register the first user through the `/login` page
2. This user will automatically become an admin
3. Admin can then configure profit margins and manage users

## 2. Payment Gateway Setup

### Monnify
1. Sign up at https://monnify.com
2. Get your API credentials
3. Configure webhook URL: `https://yourdomain.com/api/webhooks/monnify`
4. Add credentials to environment variables

### Paystack
1. Sign up at https://paystack.com
2. Get your public and secret keys
3. Configure webhook URL: `https://yourdomain.com/api/webhooks/paystack`
4. Add credentials to environment variables

### Flutterwave
1. Sign up at https://flutterwave.com
2. Get your public and secret keys
3. Configure webhook URL: `https://yourdomain.com/api/webhooks/flutterwave`
4. Add credentials to environment variables

### Squad
1. Sign up at https://squadco.com
2. Get your public and secret keys
3. Configure webhook URL: `https://yourdomain.com/api/webhooks/squad`
4. Add credentials to environment variables

## 3. Vercel Deployment

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin your-github-repo-url
git push -u origin main
```

### Step 2: Connect to Vercel
1. Go to https://vercel.com
2. Click "New Project"
3. Import your GitHub repository
4. Configure build settings:
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`

### Step 3: Add Environment Variables
In Vercel project settings, add all environment variables from `.env`:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- Payment gateway credentials (when ready)

### Step 4: Deploy
Click "Deploy" and wait for the build to complete.

## 4. SIM Gateway Integration

The platform includes placeholder functions in `src/lib/gateway.ts` for SIM gateway integration.

### Integration Steps:
1. Choose a SIM gateway provider
2. Replace placeholder functions with actual API calls
3. Configure SIM gateway credentials
4. Test with small transactions first

### Available Functions:
- `sendAirtime()` - Send airtime to phone numbers
- `sendData()` - Send data bundles
- `payElectricity()` - Pay electricity bills
- `payCable()` - Pay cable TV subscriptions
- `topUpBetting()` - Top up betting wallets

## 5. Webhook Implementation

Webhook handlers need to be implemented for production. See `src/api/webhooks/README.md` for detailed implementation guide.

### Key Points:
- Always verify webhook signatures
- Use HTTPS in production
- Implement idempotency
- Log all webhook events
- Update transaction status
- Credit user wallet

## 6. Testing

### Test Accounts
1. Create a test user account
2. Test wallet top-up (demo mode)
3. Test airtime purchase
4. Test data bundle purchase
5. Verify transaction history
6. Test CSV export

### Admin Testing
1. Login as admin (first registered user)
2. Test profit margin updates
3. View all users
4. Monitor transactions

## 7. Production Checklist

- [ ] Supabase database configured
- [ ] First admin user created
- [ ] Payment gateway accounts created
- [ ] Webhook URLs configured
- [ ] Environment variables set in Vercel
- [ ] SIM gateway integrated (or placeholder tested)
- [ ] Test transactions completed
- [ ] Admin panel tested
- [ ] Domain configured (optional)
- [ ] SSL certificate active
- [ ] Monitoring setup (optional)

## 8. Security Considerations

### Database Security
- RLS policies are enabled on all tables
- Admins have full access
- Users can only access their own data
- Wallet updates use secure RPC functions

### Authentication
- Email/password authentication enabled
- No email verification required (can be enabled)
- First user becomes admin automatically
- Logout functionality implemented

### Payment Security
- All payment processing through trusted gateways
- Webhook signature verification required
- Transaction references are unique
- Wallet balance updates are atomic

## 9. Maintenance

### Regular Tasks
- Monitor transaction success rates
- Review profit margins
- Check wallet balances
- Monitor SIM gateway performance
- Review user feedback

### Database Backups
Supabase provides automatic backups. Configure additional backups if needed.

### Updates
- Keep dependencies updated
- Monitor Supabase updates
- Update payment gateway integrations as needed

## 10. Support

### User Support
- Transaction issues: Check transaction history
- Payment issues: Verify webhook logs
- Balance issues: Check wallet table
- Service issues: Check SIM gateway logs

### Technical Support
- Supabase: https://supabase.com/support
- Payment Gateways: Contact respective support teams
- Platform Issues: Check application logs in Vercel

## 11. Scaling

### Performance Optimization
- Database indexes are already configured
- Use Supabase connection pooling
- Implement caching for data plans
- Monitor API response times

### Cost Optimization
- Monitor Supabase usage
- Optimize database queries
- Use appropriate profit margins
- Monitor payment gateway fees

## 12. Nigerian Market Specifics

### Phone Number Format
- Supports: 08012345678, 2348012345678, 8012345678
- Automatically normalizes to: 08012345678

### Currency
- All amounts in Nigerian Naira (₦)
- Formatted using en-NG locale

### Network Providers
- MTN (Yellow)
- Airtel (Red)
- Glo (Green)
- 9mobile (Emerald)

### Service Providers
- Electricity: IKEJA, EEDC, PHCN, ABUJA, KADUNA, EKO, IBADAN, JOS, KANO, PORTHARCOURT
- Cable TV: DSTV, GOTV, Startimes
- Betting: Bet9ja, Sportybet, Betking, 1xbet

## Contact & Resources

- Supabase Dashboard: https://app.supabase.com
- Vercel Dashboard: https://vercel.com/dashboard
- GitHub Repository: [Your repo URL]
- Documentation: This file and TODO.md

---

**Note**: This platform is production-ready with demo payment integration. Complete payment gateway and SIM gateway integration for full functionality.
