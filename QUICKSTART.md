# Quick Start Guide - Nigerian VTU Platform

## 🚀 Get Started in 5 Minutes

### Step 1: Start the Application
```bash
npm run dev
```
The application will open at http://localhost:5173

### Step 2: Create Your Admin Account
1. Click on the **Sign Up** tab
2. Fill in your details:
   - Full Name: Your name
   - Email: your@email.com
   - Password: (minimum 6 characters)
3. Click **Create Account**
4. You'll be automatically logged in as the **first admin user**

### Step 3: Explore the Dashboard
After login, you'll see:
- **Wallet Balance**: Currently ₦0.00
- **Quick Services**: Airtime, Data, Electricity, Cable TV, Betting
- **Recent Transactions**: Empty (no transactions yet)

### Step 4: Top Up Your Wallet (Demo Mode)
1. Click **Top Up Wallet** button
2. Enter an amount (e.g., 5000)
3. Select any payment gateway (Monnify, Paystack, Flutterwave, Squad)
4. Click the gateway button

**Note**: Payment gateways are in demo mode. In production, you'll need to configure real payment gateway credentials.

### Step 5: Buy Airtime
1. Click **Airtime** from the dashboard
2. Select a network (MTN, Airtel, Glo, 9mobile)
3. Enter a Nigerian phone number (e.g., 08012345678)
4. Enter amount (e.g., 100)
5. Click **Purchase Airtime**

The airtime will be "sent" (demo mode) and your wallet will be debited.

### Step 6: Buy Data Bundle
1. Click **Data** from the dashboard
2. Select a network
3. Enter a phone number
4. Select a data plan from the list
5. Click **Purchase Data Bundle**

### Step 7: View Transactions
1. Click **Transactions** in the header
2. See all your transactions
3. Click **Export CSV** to download transaction history

### Step 8: Access Admin Panel
1. Click your profile icon (top right)
2. Select **Admin Panel**
3. You'll see:
   - Total users
   - Total transactions
   - Total revenue
   - Profit margin settings
   - User list

### Step 9: Configure Profit Margins
1. In Admin Panel, scroll to **Profit Margin Settings**
2. Each service has a default 10% margin
3. Change any margin (5% - 30%)
4. Click **Update**

## 📱 Key Features to Test

### Wallet Management
- ✅ View balance
- ✅ Top up wallet (demo mode)
- ✅ Quick preset amounts (₦1000, ₦2000, ₦5000, ₦10000)

### Services
- ✅ Airtime recharge (all networks)
- ✅ Data bundles (25+ plans)
- ⏳ Electricity (placeholder - follow same pattern)
- ⏳ Cable TV (placeholder - follow same pattern)
- ⏳ Betting (placeholder - follow same pattern)

### Transactions
- ✅ View history
- ✅ Export to CSV
- ✅ Filter by status
- ✅ See transaction details

### Admin Features
- ✅ View all users
- ✅ Update profit margins
- ✅ Monitor transactions
- ✅ View revenue analytics

## 🎨 Design Features

### Colors
- **Primary**: Deep Blue (#1E3A8A) - Professional and trustworthy
- **Secondary**: Vibrant Orange (#F97316) - Energy and action
- **Success**: Green - Completed transactions
- **Destructive**: Red - Failed transactions

### Responsive Design
- Desktop-first design
- Mobile-friendly navigation
- Collapsible mobile menu
- Touch-friendly buttons

## 🔐 Security Features

### Authentication
- Email/password login
- Secure session management
- Automatic logout
- Role-based access

### Database Security
- Row Level Security (RLS)
- Users can only see their own data
- Admins have full access
- Atomic wallet updates

## 📊 Sample Data

The database includes:
- **25+ Data Plans**: Across MTN, Airtel, Glo, 9mobile
- **16+ Cable Plans**: DSTV, GOTV, Startimes
- **Default Profit Margins**: 10% for all services

## 🛠️ Next Steps

### For Development
1. Integrate real payment gateways
2. Integrate SIM gateway for actual service delivery
3. Add remaining service pages (Electricity, Cable TV, Betting)
4. Configure webhooks for payment gateways
5. Add email/SMS notifications

### For Production
1. Configure payment gateway credentials
2. Set up webhook endpoints
3. Integrate SIM gateway
4. Configure domain and SSL
5. Set up monitoring

## 💡 Tips

### Phone Number Format
The system accepts multiple formats:
- 08012345678 ✅
- 2348012345678 ✅
- 8012345678 ✅

All are normalized to: 08012345678

### Transaction References
Each transaction gets a unique reference:
- Format: `TXN-{timestamp}-{random}`
- Example: `TXN-1701234567890-123456`

### Profit Margins
- Minimum: 5%
- Maximum: 30%
- Applied automatically to all transactions
- Configurable per service type

### Wallet Balance
- Minimum top-up: ₦100
- Maximum top-up: ₦1,000,000
- Real-time updates
- Atomic operations (no race conditions)

## 🐛 Troubleshooting

### Can't Login?
- Check if you registered successfully
- Verify email and password
- Check browser console for errors

### Wallet Not Updating?
- Payment gateways are in demo mode
- Check transaction status
- Verify Supabase connection

### Services Not Working?
- SIM gateway functions are placeholders
- They simulate successful operations
- Integrate real SIM gateway for production

## 📚 Documentation

- **PROJECT_README.md**: Full project documentation
- **DEPLOYMENT.md**: Deployment guide
- **TODO.md**: Implementation checklist
- **src/api/webhooks/README.md**: Webhook implementation guide

## 🎯 Quick Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Run linter
npm run lint

# Preview production build
npm run preview
```

## 🌟 Features Highlights

✅ **Complete Authentication System**
✅ **Wallet Management with 4 Payment Gateways**
✅ **Airtime Recharge for All Networks**
✅ **Data Bundle Purchase with Plan Selection**
✅ **Transaction History with CSV Export**
✅ **Admin Panel with Profit Margin Settings**
✅ **Responsive Design with Nigerian Theme**
✅ **Sample Data Plans and Cable Plans**
✅ **SIM Gateway Placeholder Functions**
✅ **Secure Database with RLS**

---

**Ready to go!** 🚀

Start with `npm run dev` and create your first admin account.
