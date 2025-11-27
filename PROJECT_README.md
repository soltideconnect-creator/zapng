# Nigerian VTU & Bills Payment Platform

A comprehensive SaaS platform for Nigerian VTU (Virtual Top-Up) and bills payment services, designed specifically for resellers.

## Features

### 🎯 Core Services
- **Airtime Recharge**: MTN, Airtel, Glo, 9mobile
- **Data Bundles**: SME and CG data plans for all networks
- **Electricity Bills**: Support for major DISCOs (IKEJA, EEDC, PHCN, etc.)
- **Cable TV**: DSTV, GOTV, Startimes subscriptions
- **Betting Wallet**: Bet9ja, Sportybet, and more

### 💰 Wallet System
- Nigerian Naira (₦) wallet
- Multiple payment gateways:
  - Monnify
  - Paystack
  - Flutterwave
  - Squad
- Real-time balance updates
- Transaction history with CSV export

### 👥 User Management
- Email/password authentication
- Role-based access (User/Admin)
- First registered user becomes admin
- Secure profile management

### 🛠️ Admin Dashboard
- User management
- Profit margin configuration (5-30%)
- Transaction monitoring
- Revenue analytics
- Service configuration

### 📱 Design
- Responsive design (desktop-first with mobile adaptation)
- Nigerian VTU theme colors:
  - Primary: Deep Blue (#1E3A8A)
  - Secondary: Vibrant Orange (#F97316)
- Inspired by PiggyVest and Risevest
- Modern card-based layout
- Smooth animations and transitions

## Technology Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development
- **Tailwind CSS** for styling
- **shadcn/ui** component library
- **React Router** for navigation

### Backend & Database
- **Supabase** for:
  - PostgreSQL database
  - Authentication
  - Real-time subscriptions
  - Row Level Security (RLS)
- **Supabase RPC** for atomic operations

### Payment Integration
- Monnify
- Paystack
- Flutterwave
- Squad
- Webhook support for all gateways

## Project Structure

```
src/
├── components/
│   ├── ui/              # shadcn/ui components
│   └── common/          # Header, Footer
├── pages/
│   ├── Dashboard.tsx    # Main dashboard
│   ├── Login.tsx        # Authentication
│   ├── Wallet.tsx       # Wallet management
│   ├── Airtime.tsx      # Airtime recharge
│   ├── Data.tsx         # Data bundles
│   ├── Transactions.tsx # Transaction history
│   └── Admin.tsx        # Admin panel
├── db/
│   ├── supabase.ts      # Supabase client
│   └── api.ts           # Database API functions
├── lib/
│   └── gateway.ts       # SIM gateway placeholders
├── types/
│   └── types.ts         # TypeScript types
└── api/
    └── webhooks/        # Payment webhook handlers
```

## Database Schema

### Tables
- **profiles**: User profiles with roles
- **wallets**: User wallet balances
- **transactions**: All financial transactions
- **data_plans**: Available data bundle plans
- **cable_plans**: Cable TV subscription plans
- **profit_margins**: Admin-configurable margins
- **service_configs**: Service configurations

### Security
- Row Level Security (RLS) enabled
- Admin helper functions
- Secure RPC for wallet updates
- Atomic transaction processing

## Getting Started

### Prerequisites
- Node.js 18+
- npm or pnpm
- Supabase account

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd app-7utaugu7goox
```

2. Install dependencies
```bash
npm install
```

3. Configure environment variables
```bash
cp .env.example .env
# Edit .env with your Supabase credentials
```

4. Start development server
```bash
npm run dev
```

5. Open http://localhost:5173

### First Time Setup

1. Register the first user (becomes admin automatically)
2. Login with admin account
3. Configure profit margins in Admin panel
4. Test services with demo mode

## Configuration

### Profit Margins
Admins can set profit margins between 5% and 30% for each service type:
- Airtime
- Data bundles
- Electricity
- Cable TV
- Betting

### Payment Gateways
Configure payment gateway credentials in environment variables:
- Monnify: API key, contract code, secret key
- Paystack: Public and secret keys
- Flutterwave: Public and secret keys
- Squad: Public and secret keys

### SIM Gateway
Placeholder functions are provided in `src/lib/gateway.ts`. Replace with actual SIM gateway integration:
- `sendAirtime()`
- `sendData()`
- `payElectricity()`
- `payCable()`
- `topUpBetting()`

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

### Quick Deploy to Vercel

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

## Sample Data

The database includes sample data:
- **Data Plans**: 25+ plans across all networks
- **Cable Plans**: 16+ plans for DSTV, GOTV, Startimes
- **Profit Margins**: Default 10% for all services

## Nigerian Market Features

### Phone Number Support
- Formats: 08012345678, 2348012345678, 8012345678
- Automatic normalization
- Validation for Nigerian numbers

### Network Providers
- MTN (Yellow theme)
- Airtel (Red theme)
- Glo (Green theme)
- 9mobile (Emerald theme)

### Currency
- Nigerian Naira (₦)
- Formatted with en-NG locale
- Minimum/maximum limits enforced

## API Documentation

### Database API (`src/db/api.ts`)
- Profile management
- Wallet operations
- Transaction handling
- Data plan queries
- Cable plan queries
- Profit margin management

### Gateway API (`src/lib/gateway.ts`)
- Airtime sending
- Data bundle sending
- Electricity payment
- Cable TV payment
- Betting wallet top-up

## Security

### Authentication
- Supabase Auth with email/password
- No email verification (configurable)
- Secure session management
- Automatic logout on token expiry

### Database Security
- Row Level Security (RLS) on all tables
- Users can only access their own data
- Admins have full access
- Secure RPC functions for sensitive operations

### Payment Security
- Webhook signature verification
- Unique transaction references
- Atomic wallet updates
- Transaction status tracking

## Testing

### Manual Testing
1. Register and login
2. Top up wallet (demo mode)
3. Purchase airtime
4. Purchase data bundle
5. View transaction history
6. Export transactions to CSV
7. Test admin panel (if admin)

### Admin Testing
1. View all users
2. Update profit margins
3. Monitor transactions
4. View revenue analytics

## Troubleshooting

### Common Issues

**Login not working**
- Check Supabase credentials in .env
- Verify email/password are correct
- Check browser console for errors

**Wallet not updating**
- Check transaction status
- Verify RPC function is working
- Check Supabase logs

**Services not working**
- SIM gateway functions are placeholders
- Integrate real SIM gateway for production
- Check gateway.ts implementation

**Payment gateway issues**
- Verify credentials are correct
- Check webhook configuration
- Review payment gateway logs

## Contributing

This is a production-ready template. Customize as needed:
- Add more service providers
- Implement real SIM gateway
- Add email notifications
- Add SMS notifications
- Implement PWA features
- Add more payment gateways

## License

Proprietary - All rights reserved

## Support

For issues and questions:
- Check DEPLOYMENT.md
- Review TODO.md
- Check Supabase documentation
- Contact payment gateway support

---

**Built for Nigerian resellers** 🇳🇬

Powered by React, Supabase, and modern web technologies.
