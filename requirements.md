# WarungPay Requirements

## 🎯 Project Overview

WarungPay is an ultra-lightweight, web-based Point-of-Sale (POS) system designed to empower Micro, Small, and Medium Enterprises (MSMEs) in Malaysia to seamlessly accept digital payments using the Solana Pay protocol.

## 🎯 Target Audience

### Primary Users: Micro-Merchants & Small Business Owners
- **Demographics**: Owners of small, often cash-based businesses like food stalls, night market vendors, and independent cafes in Malaysia
- **Tech Proficiency**: Basic smartphone users (WhatsApp, banking apps)
- **Pain Points**: High transaction fees, slow settlement, cash handling security issues

### Secondary Users: Crypto-Savvy Consumers
- **Demographics**: Tech-forward individuals, tourists, and expatriates in Malaysia
- **Pain Points**: Limited crypto payment options, desire for practical digital asset usage

## ✨ Core Features & Requirements

### 1. Merchant Onboarding
- **Requirement**: Simple sign-up process linking Solana wallet to WarungPay account
- **Acceptance Criteria**:
  - Wallet connection via Phantom or manual entry
  - Business information collection (name, type, location)
  - Contact information (phone, email)
  - Form validation and error handling

### 2. Dynamic QR Code Generation
- **Requirement**: Generate unique Solana Pay QR codes for specific transaction amounts
- **Acceptance Criteria**:
  - Real-time MYR-to-USDC exchange rate fetching
  - QR code generation with proper Solana Pay format
  - Amount validation and formatting
  - Error handling for network issues

### 3. Real-time Payment Confirmation
- **Requirement**: Automatic payment detection and confirmation
- **Acceptance Criteria**:
  - Blockchain monitoring for incoming transactions
  - Real-time updates via WebSocket
  - Payment verification with amount matching
  - Timeout handling (5-minute default)

### 4. Transaction History
- **Requirement**: Chronological log of all successful transactions
- **Acceptance Criteria**:
  - Display date, time, and amounts (MYR/USDC)
  - Filtering by time period (today, week, month)
  - Transaction totals and statistics
  - Export functionality for accounting

## 📱 UI/UX Requirements

### Design Principles
- **Mobile-First**: Optimized for smartphone use
- **High Contrast**: Readable in various lighting conditions
- **Large Fonts**: Easy to read for all users
- **Minimal Navigation**: Reduce taps and complexity
- **Intuitive**: Calculator-like simplicity

### Key Screens

#### 1. Merchant POS / Home Screen
- Large number pad for MYR input
- Clear amount display
- "Generate QR Code" primary action
- Quick amount buttons (5, 10, 20, 50, 100 MYR)
- Navigation to history and settings

#### 2. Payment QR Code Screen
- Prominent QR code display (280x280px minimum)
- Amount display in both MYR and USDC
- "Waiting for payment..." status
- Timer showing elapsed time
- Cancel transaction option

#### 3. Payment Confirmation Screen
- Large green checkmark icon
- "Payment Received!" confirmation
- Transaction details (amount, transaction ID)
- "New Transaction" button

#### 4. Transaction History Screen
- List of transactions with filtering
- Summary totals (MYR and USDC)
- Transaction details (date, time, status)
- Export options

## 🔧 Technical Requirements

### Frontend
- **Framework**: Next.js 15 with React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **QR Codes**: React QR Code library

### Backend
- **Runtime**: Node.js with Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Real-time**: Supabase Realtime
- **Blockchain**: Solana Web3.js, Solana Pay

### External Services
- **Price Feed**: CoinGecko API
- **Blockchain**: Solana RPC (mainnet)
- **Wallet Integration**: Phantom wallet support

### Security
- **Authentication**: Wallet-based authentication
- **Data Validation**: Input sanitization and validation
- **Error Handling**: Comprehensive error logging
- **Rate Limiting**: API protection

## 📊 Performance Requirements

### Response Times
- **QR Generation**: < 2 seconds
- **Payment Detection**: < 30 seconds
- **Page Load**: < 3 seconds
- **API Responses**: < 1 second

### Availability
- **Uptime**: 99.5% minimum
- **Error Rate**: < 0.1%
- **Recovery Time**: < 5 minutes

## 🔒 Security Requirements

### Data Protection
- **Encryption**: All sensitive data encrypted
- **Access Control**: Row-level security in database
- **Audit Logging**: All transactions logged
- **Input Validation**: Prevent injection attacks

### Blockchain Security
- **Transaction Verification**: Multi-layer validation
- **Wallet Validation**: Proper Solana address verification
- **Amount Matching**: Tolerance-based verification
- **Reference Tracking**: Unique transaction references

## 🌐 Deployment Requirements

### Environment
- **Production**: Vercel deployment
- **Database**: Supabase hosted PostgreSQL
- **CDN**: Global content delivery
- **Monitoring**: Error tracking and analytics

### Configuration
- **Environment Variables**: Secure configuration management
- **Feature Flags**: Gradual feature rollout
- **Backup**: Automated database backups
- **Scaling**: Auto-scaling infrastructure

## 📈 Success Metrics

### Adoption Metrics
- **Merchant Signups**: Target 100 merchants in first month
- **Transaction Volume**: Target 1,000 transactions in first month
- **User Retention**: 80% monthly active merchants

### Performance Metrics
- **Payment Success Rate**: > 95%
- **Average Payment Time**: < 60 seconds
- **User Satisfaction**: > 4.5/5 rating

### Business Metrics
- **Revenue per Transaction**: $0.01 average fee
- **Customer Acquisition Cost**: < $5 per merchant
- **Monthly Recurring Revenue**: Growth target 20% monthly

## 🚀 Launch Requirements

### MVP Launch (Week 4)
- ✅ All core features implemented
- ✅ Basic error handling
- ✅ Mobile-responsive design
- ✅ 3 beta merchant accounts

### Post-Launch (Month 2-3)
- 📊 Advanced analytics dashboard
- 🔄 Multi-currency support
- 📱 Mobile app (React Native)
- 🔗 Accounting software integration

## ⚠️ Risk Mitigation

### Technical Risks
- **Blockchain Congestion**: Implement retry mechanisms
- **API Failures**: Fallback price feeds
- **Network Issues**: Offline mode capability
- **Security Breaches**: Regular security audits

### Business Risks
- **Low Adoption**: Community outreach programs
- **Regulatory Changes**: Legal compliance monitoring
- **Competition**: Unique value proposition focus
- **Economic Factors**: Flexible fee structure

## 📋 Compliance Requirements

### Legal
- **Malaysian Regulations**: BNM compliance
- **Data Protection**: PDPA compliance
- **Financial Services**: Relevant licensing
- **Tax Reporting**: Transaction record keeping

### Technical
- **Accessibility**: WCAG 2.1 AA compliance
- **Privacy**: GDPR-style data protection
- **Security**: Industry standard encryption
- **Monitoring**: Comprehensive logging
