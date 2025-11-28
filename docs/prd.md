# Nigerian VTU & Bills Payment SaaS Requirements Document

## 1. Application Overview

### 1.1 Application Name
Nigerian VTU & Bills Payment Platform (ZapNG)

### 1.2 Application Description
A comprehensive VTU (Virtual Top-Up) and bills payment SaaS platform targeting the Nigerian market, focused on reseller business model. Provides airtime recharge, data bundles, electricity bills, cable TV subscriptions, and betting wallet top-ups. Features a completely free public API service for Tier-3 resellers and developers.

### 1.3 Target Users
- Service resellers in Nigeria
- Tier-3 resellers and developers (via API integration)
\n## 2. Core Services

### 2.1 Airtime Recharge Service
- Supported Networks: MTN, Airtel, Glo, 9mobile\n- Function: Recharge airtime for Nigerian mobile numbers
- Brand Display: Use official network colors and logos
  - MTN: Yellow background + official MTN logo
  - Airtel: Red background + official Airtel logo
  - Glo: Green background + official Glo logo
  - 9mobile: Green background + official 9mobile logo
\n### 2.2 Data Bundle Service
- MTN SME data bundles\n- Airtel CG data bundles
- Glo full range bundles
- 9mobile full range bundles

### 2.3 Electricity Bill Payment
- Supported Companies: IKEJA Electric,EEDC, PHCN, ABUJA, KADUNA, etc.
- Function: Meter number payment\n\n### 2.4 Cable TV Subscription\n- Supported Platforms: DSTV, GOTV, Startimes
- Function: Subscription renewal\n- Brand Display: Use official DSTV, GOtv, Startimes logos

### 2.5 Betting Wallet Top-up
- Supported Platforms: Bet9ja, Sportybet, etc.
- Function: Betting account balance recharge
\n## 3. Core Features

### 3.1 User Authentication System
- Reseller registration and login
- Implement email/password authentication using NextAuth v5
- Google OAuth is prohibited\n- Top-right header displays username and red logout button

### 3.2 Header Section (Top-right)
- Display: 'Hello, [Username]' + current wallet balance in bold orange (₦)
- Real-time balance display
- Low balance warning: Red sticky banner when balance < ₦5,000
- Red 'Logout' button with icon\n
### 3.3Wallet System
- Naira (₦) balance display (persistent in top-right header)
- Recharge history\n- Balance change tracking
- Low balance alert: Red banner when balance < ₦5,000

### 3.4 Wallet Recharge Function
- Supported Payment Gateways: Monnify, Paystack, Flutterwave, Squad
- Complete webhook receiving and verification mechanism
- Real-time recharge status updates
\n### 3.5 Reseller Dashboard (Overhauled)
- PiggyVest/Risevest color scheme (Deep blue #0F172A + Orange accent #FB923C)
- Glowing card effects with subtle animations
- 4 Glowing Statistic Cards:\n  - Today's Sales
  - This Month
  - Total Users
  - Wallet Balance
- Real-time last 5 transactions feed (auto-refresh every 10 seconds)
- Quick service access\n- Orange glow animations applied throughout

### 3.6 Transaction Management
- Complete transaction history\n- CSV export function\n- Transaction status tracking
- Network logo + color display on transaction history rows

### 3.7 Transaction Success Page
- Route: /success/[id]
- Big green checkmark + 'Transaction Successful!' message
- Display all transaction details\n- 'Share on WhatsApp' button with pre-filled message
- 'Back to Dashboard' button

### 3.8 Transaction PIN System
- 4-digit numeric transaction PIN
- All purchase operations require PIN verification
- Change PIN option in Settings menu
\n### 3.9 Profit Margin Settings
- Admin can set 5-30% profit margin for each service
- Tier-3 resellers can add ₦2-₦20 extra markup on top of platform pricing
- 'My Pricing / Margins' page in Settings menu

### 3.10 PWA Features
- Installable to device\n- Offline access to history
- Native app experience
- Mobile bottom navigation bar (Dashboard, Services, History, Wallet, Settings)
\n### 3.11 Mobile Bottom Navigation Bar
- Fixed at bottom on screens < 768px
- 5 Icons (using Lucide React icons):
  - Home (Dashboard)
  - Services\n  - History (Transaction History)
  - Wallet (Fund Wallet)
  - Settings\n\n### 3.12 SIM Gateway Integration
- Reserved SIM gateway interface
- Placeholder functions for future integration
\n### 3.13 API Access Feature
- 'API Access' menu in dashboard (visible only after login)
- One-click API Key generation (100% functional)
  - Click 'Generate API Key' button to auto-generate
  - api_key: UUID format
  - api_secret: 64-character random string
  - Auto-save to users table
  - Display only once with copy button
-100% free Tier-3 pricing model

### 3.14 API Pricing Strategy
- Airtime: Cost +₦2-₦5 profit\n- Data bundles: Cost + ₦10-₦30 profit
- Electricity/Cable TV: Cost + ₦20-₦50 profit
- Platform retains 70-90% profit, API users get small profit

### 3.15 API Documentation Page
- Public access URL: zap.ng/api/docs or app.zap.ng/api/docs
- Beautiful page design using Swagger UI or Paystack-style documentation
- Complete API endpoint descriptions and code examples

### 3.16 API Endpoints
- POST /api/v1/airtime - Airtime recharge
- POST /api/v1/data - Data bundle purchase
- POST /api/v1/electricity - Electricity payment
- POST /api/v1/cable - Cable TV subscription\n- GET /api/v1/balance - Check balance
- GET /api/v1/transactions - Query transaction history
\n### 3.17 Webhook Support
- Support user-configured webhook URL
- Real-time transaction status push
- Secure webhook signature verification

### 3.18 Rate Limiting
- Free tier: 500 requests/hour
- Sufficient for small website operations
\n### 3.19 Auto-upgrade Path
- Monitor API user monthly transaction volume
- Auto-send upgrade email when monthly volume exceeds ₦5,000,000
- Guide upgrade to Tier-2 for2x profit\n
### 3.20 Settings Section (4 Complete Pages)
Create4 pages under /settings:
\n#### 3.20.1 Change Transaction PIN
- 4-digit PIN input
- Confirm new PIN field
- Validation and update functionality

#### 3.20.2 Change Password
- Current password verification
- New password input
- Confirm new password\n\n#### 3.20.3 Update Profile
- Name field
- Phone number field
- Bank information for withdrawals:\n  - Bank name
  - Account number
  - Account name
\n#### 3.20.4 My Pricing / Margins\n- Tier-3 resellers can add ₦2-₦20 extra markup per service
- Service-wise markup configuration
- Save and apply changes

### 3.21 Sidebar Menu Structure (Reorganized)
Exact order:
- Dashboard
- Services
- Fund Wallet
- Transaction History
- API Access
- Settings (dropdown with 4 sub-pages)
- Logout (bottom, red button)

### 3.22 Telco Branding Implementation
\n#### 3.22.1 Airtime Page
-4 big cards with network branding:\n  - MTN: Yellow background + MTN logo
  - Airtel: Red background + Airtel logo
  - Glo: Green background + Glo logo
  - 9mobile: Green background + 9mobile logo\n
#### 3.22.2 Data Page
- Same 4 colored cards with network logo\n- Plan list displayed inside each card

#### 3.22.3 Transaction History
- Show network logo + brand color on each transaction row
\n### 3.23 Professional Polish Features
\n#### 3.23.1 Toast Notifications
- Display for EVERY action (success, error, loading)
- Consistent styling across platform
\n#### 3.23.2 Loading States
- Loading spinners on all buttons during submission
- Loading spinners on all forms during processing
\n#### 3.23.3 Navigation Enhancement
- Auto scroll to top after every navigation
- Smooth transitions between pages

#### 3.23.4 API Key Generation
- Must work 100% reliably
- Proper error handling
- Success confirmation\n
## 4. Technology Stack

### 4.1 Frontend Framework
- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- Shadcn/ui component library
- Lucide React icons
\n### 4.2 Backend & Database
- Drizzle ORM
- Supabase PostgreSQL
\n### 4.3 Authentication System
- NextAuth v5\n\n### 4.4 Prohibited Technologies
- Do NOT use: Stripe, Clerk, Prisma, Firebase\n
## 5. Database Schema Updates

### 5.1 users Table - New Fields
- api_key (unique) - API key (UUID format)
- api_secret - API secret (64-character random string)
- webhook_url - User-configured webhook URL
- is_api_user - Identifies API users
- transaction_pin - 4-digit transaction PIN (encrypted)
- bank_name - Bank name
- account_number - Bank account number
- account_name - Account holder name
\n### 5.2 New api_requests Table
- For API rate limiting tracking
- Records request time, user ID, endpoint, etc.
\n## 6. Deliverable Files Checklist

### 6.1 Database Schema Files
- Drizzle schema definitions
- Tables: users, wallets, transactions, services, gateways, api_requests
- Drizzle migration files (including users table updates and api_requests table creation)

### 6.2 Wallet Recharge Page
- 4 payment gateway buttons (Monnify, Paystack, Flutterwave, Squad)
\n### 6.3 Service Pages
- Airtime recharge page (with official network logos and colors)
- Data bundle purchase page (with official network logos and colors)
- Electricity payment page\n- Cable TV subscription page (with DSTV, GOtv, Startimes official logos)
- Betting wallet top-up page\n- All pages require transaction PIN verification

### 6.4 API Access Page
- API Access menu page\n- One-click API Key generation (100% functional)
- API key display and management interface (show once, provide copy button)
- Webhook URL configuration interface
\n### 6.5 API Documentation Page
- Public API documentation page (zap.ng/api/docs)
- Detailed descriptions of all API endpoints
- Code examples in PHP, Node.js, Python, Laravel\n- Beautiful documentation design style

### 6.6 API Route Files
- POST /api/v1/airtime route
- POST /api/v1/data route
- POST /api/v1/electricity route
- POST /api/v1/cable route
- GET /api/v1/balance route
- GET /api/v1/transactions route
\n### 6.7 Webhook Routes
- Monnify webhook handler route
- Paystack webhook handler route
- Flutterwave webhook handler route
- Squad webhook handler route
- API user webhook push route

### 6.8 Settings Pages (4 Complete Pages)
- Change Transaction PIN page (/settings/change-pin)
- Change Password page (/settings/change-password)
- Update Profile page (/settings/update-profile) - includes bank account form
- My Pricing / Margins page (/settings/pricing)
\n### 6.9 Transaction Success Page
- Route: /success/[id]
- Transaction success message
- 'Share on WhatsApp' button\n- 'Back to Dashboard' button

### 6.10 Dashboard Page (Overhauled)
- Real-time last 5 transactions feed (auto-refresh every 10s)
- 4 glowing statistic cards with orange glow animations
- Quick service access cards
\n### 6.11 Header Component
- Top-right section with username greeting\n- Bold orange wallet balance display
- Red logout button with icon
- Low balance banner (sticky, red) when balance < ₦5,000

### 6.12 Mobile Bottom Navigation Component
- Fixed bottom navigation for screens < 768px
- 5 navigation items with Lucide React icons
\n### 6.13 SIM Gateway Placeholder File
- File path: lib/gateway.ts
- Functions:\n  - sendAirtime(network, phone, amount, port)\n  - sendData(network, phone, planCode, port)
  - payElectricity(meterNumber, amount, disco, port)
  - payCable(subscriptionId, amount, provider, port)

### 6.14 API Rate Limiting Middleware
- Rate limit checking logic
- Request tracking based on api_requests table
\n### 6.15 Auto-upgrade Email Template
- Upgrade reminder email for monthly volume > ₦5M
- Guide users to upgrade to Tier-2\n
### 6.16 Brand Asset Files
- /public/logos folder\n- Official logo files:\n  - mtn-logo.png
  - airtel-logo.png
  - glo-logo.png\n  - 9mobile-logo.png
  - dstv-logo.png
  - gotv-logo.png
  - startimes-logo.png

### 6.17 Configuration Files
- .env.example file with all required environment variables
- New environment variables:
  - API_RATE_LIMIT=500
  - API_WEBHOOK_SECRET_LENGTH=32
\n### 6.18 PWA Configuration
- PWA manifest file
- Service worker file
- Mobile bottom navigation configuration

### 6.19 Toast Notification System
- Toast component for all actions
- Success, error, and loading states
- Consistent styling\n
### 6.20 Loading Spinner Components
- Button loading states
- Form loading states
- Page loading states

### 6.21 Deployment Documentation
- Vercel deployment instructions
- Supabase configuration guide
- API service deployment guide

## 7. Localization Requirements

### 7.1 Regional Settings
- Target Market: Nigeria only
- Currency: Naira (₦)\n- Phone Number Format: Nigerian standard format
- Electricity Company Codes: Use real disco codes

## 8. Design Style\n
### 8.1 Color Scheme
- Primary: Deep blue (#0F172A) with orange accent (#FB923C), inspired by PiggyVest/Risevest
- Network Brand Colors:
  - MTN: Yellow background\n  - Airtel: Red background
  - Glo: Green background
  - 9mobile: Green background
\n### 8.2 Visual Details
- Border Radius: Medium rounded corners (8-12px)
- Card Effects: Glowing cards with soft multi-layer shadows, orange glow animations
- Icon Style: Linear icons, clean and clear (Lucide React)
- Animation Effects: Subtle transition animations and loading spinners on all actions
- Toast notifications for every action

### 8.3 Overall Layout
- Card-based layout with clear service module separation
- Dashboard inspired by PiggyVest and Risevest visual style, emphasizing data visualization and operational convenience
- Top-right header persistently displays wallet balance and username
- Mobile bottom navigation bar: Dashboard, Services, History, Wallet, Settings
- API documentation page uses beautiful design similar to Paystack docs, with clear and readable code examples
- Auto scroll to top after every navigation
\n## 9. Deployment Requirements

### 9.1 Deployment Timeline
- All files can be deployed within 2 hours
- Code is ready to use, no additional configuration needed
- Launch-ready for1,000 resellers next week

### 9.2 Deployment Platform
- Frontend: Vercel\n- Database: Supabase
\n## 10. Business Objectives

### 10.1 Growth Strategy
- Attract 10,000+ small websites through free API service
- Grow from₦300M ARR to ₦3B+ ARR (2026target)
- Rapidly capture Nigerian VTU market using'free' strategy
- Launch to 1,000 resellers next week

### 10.2 Revenue Model
- Platform retains 70-90% profit\n- API users receive small profit incentive
- High-volume users automatically guided to upgrade to higher profit tiers
\n## 11. Implementation Priority

All features must be implemented immediately in one go. No phases, no excuses. This is the FINAL version before launch. ZapNG must look and feel like the biggest VTU platform in Nigeria TODAY.