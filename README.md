# WarungPay - Solana POS for MSMEs

WarungPay is an ultra-lightweight, web-based Point-of-Sale (POS) system designed to empower Micro, Small, and Medium Enterprises (MSMEs) in Malaysia to seamlessly accept digital payments using the Solana Pay protocol.

## 🚀 Features

- **Real-time Payment Detection**: Monitors Solana blockchain for instant payment confirmations
- **Dynamic QR Code Generation**: Creates unique Solana Pay QR codes for each transaction
- **Merchant Onboarding**: Simple wallet connection and business profile setup
- **Transaction History**: Complete transaction logging with filtering and analytics
- **WebSocket Updates**: Real-time payment notifications via Supabase
- **Mobile-First Design**: Optimized for smartphones and tablets

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Node.js
- **Database**: Supabase (PostgreSQL)
- **Blockchain**: Solana Web3.js, Solana Pay
- **Real-time**: Supabase Realtime, WebSocket
- **Deployment**: Vercel

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account
- Solana wallet (Phantom recommended)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/warungpay.git
cd warungpay
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Copy the example environment file:

```bash
cp env.example .env.local
```

Fill in your environment variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Solana Configuration (optional - defaults provided)
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
NEXT_PUBLIC_USDC_MINT=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v

# Application Configuration
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

### 4. Database Setup

1. Create a new Supabase project
2. Run the SQL schema from `supabase-schema.sql` in your Supabase SQL editor
3. Enable Row Level Security and configure policies as needed

### 5. Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📱 Usage

### For Merchants

1. **Onboarding**: Connect your Solana wallet and enter business details
2. **Generate QR**: Enter amount in MYR, generate QR code
3. **Accept Payment**: Customer scans QR code with Solana wallet
4. **Confirmation**: Real-time payment confirmation appears
5. **History**: View all transactions with filtering options

### For Customers

1. Open Solana wallet app (Phantom, Solflare, etc.)
2. Scan the QR code displayed by merchant
3. Confirm payment in wallet
4. Payment is processed instantly on Solana network

## 🔧 API Endpoints

- `GET /api/price` - Get current MYR/USDC exchange rate
- `POST /api/generate-qr` - Generate Solana Pay QR code
- `GET /api/transaction` - Get transaction details
- `POST /api/monitor-payment` - Start payment monitoring
- `POST /api/merchant` - Create/update merchant profile
- `GET /api/transactions` - Get transaction history

## 🏗️ Project Structure

```
src/
├── app/                 # Next.js app directory
│   ├── api/            # API routes
│   ├── globals.css     # Global styles
│   ├── layout.tsx      # Root layout
│   └── page.tsx        # Home page
├── components/         # React components
│   ├── HistoryScreen.tsx
│   ├── OnboardingScreen.tsx
│   ├── POSScreen.tsx
│   └── QRCodeScreen.tsx
└── lib/               # Utility libraries
    ├── api.ts         # API client functions
    ├── config.ts      # Configuration management
    ├── payment-monitor.ts # Blockchain monitoring
    ├── solana.ts      # Solana utilities
    ├── supabase.ts    # Database operations
    └── websocket.ts   # Real-time updates
```

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy!

### Manual Deployment

```bash
npm run build
npm run start
```

## 🔒 Security Considerations

- Always use environment variables for sensitive data
- Implement proper API rate limiting in production
- Use dedicated Solana RPC providers for production
- Enable Supabase Row Level Security
- Regularly update dependencies

## 🧪 Testing

```bash
# Type checking
npm run type-check

# Linting
npm run lint

# Build test
npm run build
```

## 📄 License

MIT License - see LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For support, email support@warungpay.com or create an issue on GitHub.

## 🔮 Roadmap

- [ ] Multi-currency support
- [ ] Advanced analytics dashboard
- [ ] Mobile app (React Native)
- [ ] Integration with accounting software
- [ ] Offline mode support
- [ ] Multi-language support

---

Built with ❤️ for Malaysian MSMEs