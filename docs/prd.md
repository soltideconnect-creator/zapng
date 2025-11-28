# Nigerian VTU & Bills Payment SaaS Requirements Document (FINAL VERSION - UPDATED)

## 1. Application Overview

### 1.1 Application Name
Nigerian VTU & Bills Payment Platform (ZapNG)

### 1.2 Application Description
A comprehensive VTU (Virtual Top-Up) and bills payment SaaS platform targeting the Nigerian market, focused on reseller business model. Provides airtime recharge, data bundles, electricity bills, cable TV subscriptions, betting wallet top-ups, and examination PIN purchases. Features a completely free public API service for Tier-3 resellers and developers.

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

### 2.3 Electricity Bill Payment - UPDATED
- Supported Companies: IKEJA Electric,EEDC, PHCN, ABUJA, KADUNA, YOLA, etc.
- Function: Meter number payment\n\n### 2.4 Cable TV Subscription\n- Supported Platforms: DSTV, GOTV, Startimes\n- Function: Subscription renewal
- Brand Display: Use official DSTV, GOtv, Startimes logos

### 2.5 Betting Wallet Top-up
- Supported Platforms: Bet9ja, Sportybet, etc.
- Function: Betting account balance recharge
\n### 2.6 Examination PIN Purchase - NEW
- Supported Examination Bodies: WAEC, NECO, NABTEB, and other major examination boards
- Function: Purchase examination result checking PINs and registration PINs
- Display: Use official examination body logos where available

## 3. Core Features

### 3.1 User Authentication System
- Reseller registration and login
- Implement email/password authentication using NextAuth v5
- Google OAuth is prohibited

### 3.2 Header Section (Top-right) - UPDATED
- Display:'Hello, [Username]' (e.g., 'Hello, Solomon') + current wallet balance in bold orange (₦)
- Real-time balance display
- Low balance warning: Red sticky banner when balance < ₦5,000
- Red 'Logout' button with icon\n- Header must be visible and persistent across all pages

### 3.3 Wallet System
- Naira (₦) balance display (persistent in top-right header)
- Recharge history\n- Balance change tracking
- Low balance alert: Red banner when balance < ₦5,000

### 3.4 Wallet Recharge Function
- Supported Payment Gateways: Monnify, Paystack, Flutterwave, Squad
- Complete webhook receiving and verification mechanism
- Real-time recharge status updates
\n### 3.5 Reseller Dashboard (OVERHAULED - FINAL VERSION)
- PiggyVest/Risevest color scheme (Deep blue #0F172A + Orange accent #FB923C)
- Glowing card effects with subtle animations
- 4 Glowing Statistic Cards:
  - Today's Sales
  - This Month
  - Total Users
  - Wallet Balance
- Real-time last 5 transactions feed (auto-refresh every 10 seconds)
- Quick service access cards
- Orange glow animations applied throughout

### 3.6 Transaction Management
- Complete transaction history\n- CSV export function\n- Transaction status tracking
- Network logo + color display on transaction history rows

### 3.7 Transaction Success Page - UPDATED
- Route: /success/[id]
- Big green checkmark + 'Transaction Successful!' message
- Display all transaction details
- 'Share on WhatsApp' button with pre-filled message
- 'Back to Dashboard' button

### 3.8 Transaction PIN System
- 4-digit numeric transaction PIN
- All purchase operations require PIN verification
- Change PIN option in Settings menu
\n### 3.9 Profit Margin Settings
- Admin can set 5-30% profit margin for each service
- Tier-3 resellers can add ₦2-₦20 extra markup on top of platform pricing
-'My Pricing / Margins' page in Settings menu

### 3.10 PWA Features
- Installable to device
- Offline access to history
- Native app experience
\n### 3.11 Mobile Bottom Navigation Bar - UPDATED
- Fixed at bottom on screens < 768px
- 5 Icons (using Lucide React icons):
  - Home (Dashboard)
  - Services\n  - History (Transaction History)
  - Wallet (Fund Wallet)
  - Settings\n- Must be fully visible and functional

### 3.12 SIM Gateway Integration
- Reserved SIM gateway interface
- Placeholder functions for future integration

### 3.13 API Access Feature
- 'API Access' menu in dashboard (visible only after login)
- One-click API Key generation (100% functional - MUST WORK)
- Click 'Generate API Key' button to auto-generate
  - api_key: UUID format
  - api_secret: 64-character random string
  - Auto-save to users table\n  - Display only once with copy button
-100% free Tier-3 pricing model\n
### 3.14 API Pricing Strategy - UPDATED
- Airtime: Cost +₦2-₦5 profit
- Data bundles: Cost + ₦10-₦30 profit
- Electricity/Cable TV: Cost + ₦20-₦50 profit
- Examination PINs: Cost + ₦10-₦30 profit
- Platform retains 70-90% profit, API users get small profit
\n### 3.15 API Documentation Page\n- Public access URL: zap.ng/api/docs or app.zap.ng/api/docs
- Beautiful page design using Swagger UI or Paystack-style documentation
- Complete API endpoint descriptions and code examples

### 3.16 API Endpoints - UPDATED
- POST /api/v1/airtime - Airtime recharge
- POST /api/v1/data - Data bundle purchase
- POST /api/v1/electricity - Electricity payment
- POST /api/v1/cable - Cable TV subscription\n- POST /api/v1/exam - Examination PIN purchase (NEW)
- GET /api/v1/balance - Check balance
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
- Guide upgrade to Tier-2 for2x profit

### 3.20 Settings Section - COMPLETE (4 PAGES)
Create 4 complete pages under /settings:\n\n#### 3.20.1 Change Transaction PIN (/settings/change-pin)
- Current PIN verification
- 4-digit new PIN input
- Confirm new PIN field
- Validation and update functionality
- Toast notification on success/error
\n#### 3.20.2 Change Password (/settings/change-password)\n- Current password verification
- New password input
- Confirm new password
- Password strength validation
- Toast notification on success/error

#### 3.20.3 Update Profile (/settings/update-profile)\n- Name field
- Phone number field
- Bank information for withdrawals:\n  - Bank name
  - Account number
  - Account name
- Save button with loading state
- Toast notification on success/error

#### 3.20.4 My Pricing / Margins (/settings/pricing) - UPDATED
- Tier-3 resellers can add ₦2-₦20 extra markup per service
- Service-wise markup configuration:\n  - Airtime markup\n  - Data bundle markup
  - Electricity markup
  - Cable TV markup
  - Betting wallet markup
  - Examination PIN markup (NEW)
- Save and apply changes
- Toast notification on success/error

### 3.21 Sidebar Menu Structure - REORGANIZED (EXACT ORDER)
- Dashboard
- Services
- Fund Wallet
- Transaction History
- API Access
- Settings (dropdown with 4 sub-pages):
  - Change Transaction PIN\n  - Change Password
  - Update Profile
  - My Pricing / Margins
- Logout (bottom, red button)
- All navigation buttons must be fully visible and functional

### 3.22 Telco Branding Implementation - APPLIED EVERYWHERE
\n#### 3.22.1 Airtime Page
- 4 big cards with network branding:\n  - MTN: Yellow background + MTN logo
  - Airtel: Red background + Airtel logo
  - Glo: Green background + Glo logo
  - 9mobile: Green background + 9mobile logo
\n#### 3.22.2 Data Page
- Same 4 colored cards with network logo
- Plan list displayed inside each card
\n#### 3.22.3 Transaction History
- Show network logo + brand color on each transaction row
\n### 3.23 Professional Polish Features - FINAL IMPLEMENTATION

#### 3.23.1 Toast Notifications
- Display for EVERY action (success, error, loading)
- Consistent styling across platform
- Must appear on all operations:\n  - Login/Logout
  - Wallet recharge
  - Service purchases
  - Settings updates
  - API key generation

#### 3.23.2 Loading States
- Loading spinners on all buttons during submission
- Loading spinners on all forms during processing
- Page loading indicators

#### 3.23.3 Navigation Enhancement
- Auto scroll to top after every navigation
- Smooth transitions between pages
\n#### 3.23.4 API Key Generation
- Must work 100% reliably
- Proper error handling
- Success confirmation with toast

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
- Do NOT use: Stripe, Clerk, Prisma, Firebase\n\n## 5. Database Schema Updates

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

## 6. Deliverable Files Checklist - COMPLETE IMPLEMENTATION

### 6.1 Database Schema Files
- Drizzle schema definitions
- Tables: users, wallets, transactions, services, gateways, api_requests
- Drizzle migration files (including users table updates and api_requests table creation)
\n### 6.2 Wallet Recharge Page
- 4 payment gateway buttons (Monnify, Paystack, Flutterwave, Squad)
\n### 6.3 Service Pages - UPDATED
- Airtime recharge page (with official network logos and colors -4 big cards)
- Data bundle purchase page (with official network logos and colors - 4 big cards)
- Electricity payment page (including YOLA disco)
- Cable TV subscription page (with DSTV, GOtv, Startimes official logos)
- Betting wallet top-up page\n- Examination PIN purchase page (NEW - with WAEC, NECO, NABTEB options)
- All pages require transaction PIN verification

### 6.4 API Access Page
- API Access menu page\n- One-click API Key generation (100% functional - MUST WORK)
- API key display and management interface (show once, provide copy button)
- Webhook URL configuration interface
\n### 6.5 API Documentation Page - UPDATED
- Public API documentation page (zap.ng/api/docs)
- Detailed descriptions of all API endpoints (including new /api/v1/exam endpoint)
- Code examples in PHP, Node.js, Python, Laravel\n- Beautiful documentation design style

### 6.6 API Route Files - UPDATED
- POST /api/v1/airtime route
- POST /api/v1/data route
- POST /api/v1/electricity route
- POST /api/v1/cable route
- POST /api/v1/exam route (NEW)
- GET /api/v1/balance route
- GET /api/v1/transactions route

### 6.7 Webhook Routes\n- Monnify webhook handler route
- Paystack webhook handler route
- Flutterwave webhook handler route
- Squad webhook handler route
- API user webhook push route

### 6.8 Settings Pages - ALL4 COMPLETE PAGES
- Change Transaction PIN page (/settings/change-pin) - COMPLETE
- Change Password page (/settings/change-password) - COMPLETE
- Update Profile page (/settings/update-profile) - includes bank account form - COMPLETE
- My Pricing / Margins page (/settings/pricing) - COMPLETE (includes exam PIN markup)
\n### 6.9 Transaction Success Page - UPDATED
- Route: /success/[id]
- Big green checkmark + 'Transaction Successful!' message
- Show all transaction details
- 'Share on WhatsApp' button (pre-filled message)
- 'Back to Dashboard' button

### 6.10 Dashboard Page - OVERHAULED
- Real-time last 5 transactions feed (auto-refresh every 10s)
- 4 glowing statistic cards with orange glow animations:\n  - Today's Sales
  - This Month
  - Total Users
  - Wallet Balance
- Quick service access cards
\n### 6.11 Header Component - UPDATED
- Top-right section with username greeting ('Hello, Solomon')
- Bold orange wallet balance display
- Red logout button with icon
- Low balance banner (sticky, red) when balance < ₦5,000

### 6.12 Mobile Bottom Navigation Component - UPDATED
- Fixed bottom navigation for screens < 768px
- 5 navigation items with Lucide React icons\n- Must be fully visible and functional
\n### 6.13 SIM Gateway Placeholder File - UPDATED
- File path: lib/gateway.ts
- Functions:\n  - sendAirtime(network, phone, amount, port)\n  - sendData(network, phone, planCode, port)
  - payElectricity(meterNumber, amount, disco, port)
  - payCable(subscriptionId, amount, provider, port)
  - buyExamPin(examBody, quantity, port) (NEW)

### 6.14 API Rate Limiting Middleware\n- Rate limit checking logic
- Request tracking based on api_requests table
\n### 6.15 Auto-upgrade Email Template
- Upgrade reminder email for monthly volume > ₦5M
- Guide users to upgrade to Tier-2
\n### 6.16 Brand Asset Files - UPDATED
- /public/logos folder\n- Official logo files:\n  - mtn-logo.png
  - airtel-logo.png
  - glo-logo.png\n  - 9mobile-logo.png
  - dstv-logo.png
  - gotv-logo.png
  - startimes-logo.png\n  - waec-logo.png (NEW)
  - neco-logo.png (NEW)
  - nabteb-logo.png (NEW)

### 6.17 Configuration Files
- .env.example file with all required environment variables
- New environment variables:
  - API_RATE_LIMIT=500
  - API_WEBHOOK_SECRET_LENGTH=32
\n### 6.18 PWA Configuration
- PWA manifest file
- Service worker file
- Mobile bottom navigation configuration

### 6.19 Toast Notification System - COMPLETE
- Toast component for all actions
- Success, error, and loading states
- Consistent styling\n- Must appear on EVERY action

### 6.20 Loading Spinner Components - COMPLETE
- Button loading states
- Form loading states
- Page loading states

### 6.21 Navigation Enhancement - COMPLETE
- Auto scroll to top after every navigation
- Smooth page transitions
\n### 6.22 Sidebar Navigation - UPDATED
- All navigation buttons must be fully visible
- Exact menu order as specified in3.21
- Dropdown functionality for Settings menu

### 6.23 Deployment Documentation\n- Vercel deployment instructions
- Supabase configuration guide
- API service deployment guide

## 7. Localization Requirements

### 7.1 Regional Settings
- Target Market: Nigeria only
- Currency: Naira (₦)
- Phone Number Format: Nigerian standard format
- Electricity Company Codes: Use real disco codes (including YOLA)
- Examination Bodies: WAEC, NECO, NABTEB, and other major boards

## 8. Design Style
\n### 8.1 Color Scheme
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
- All sidebar navigation buttons must be fully visible

## 9. Deployment Requirements

### 9.1 Deployment Timeline
- All files can be deployed within 2 hours\n- Code is ready to use, no additional configuration needed
- Launch-ready for 1,000 resellers next week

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

**FINAL VERSION - NO PHASES, NO EXCUSES**

All features must be implemented immediately in one go. This is the FINAL version before launch. Every single feature listed above must be 100% functional:\n
1. Header with username, balance, and logout button
2. All 4 Settings pages fully functional
3. Mobile bottom navigation bar
4. Dashboard overhaul with real-time transactions
5. Transaction success page with WhatsApp sharing
6. Reorganized sidebar menu\n7. Telco branding on all service pages
8. Toast notifications on every action
9. Loading spinners on all buttons/forms
10. Auto scroll to top on navigation
11. API key generation working 100%
12. All navigation buttons visible
13. YOLA electricity disco added (UPDATED)
14. Examination PIN service fully implemented (NEW)
\nZapNG must look and feel like the biggest VTU platform in Nigeria TODAY. Launch-ready for 1,000 resellers next week.