# WarungPay System Design

## 🏗️ Architecture Overview

WarungPay follows a modern, scalable architecture designed for high availability and real-time performance. The system is built using a microservices-inspired approach within a monolithic Next.js application for simplicity and rapid deployment.

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend APIs  │    │   Database      │
│   (Next.js)     │◄──►│   (API Routes)  │◄──►│   (Supabase)    │
│                 │    │                 │    │                 │
│ • React 19      │    │ • Node.js       │    │ • PostgreSQL    │
│ • TypeScript    │    │ • TypeScript    │    │ • Real-time     │
│ • Tailwind CSS  │    │ • Error Handling│    │ • Row Security  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   External      │    │   Blockchain    │    │   Monitoring    │
│   Services      │    │   (Solana)      │    │   & Logging     │
│                 │    │                 │    │                 │
│ • CoinGecko API │    │ • Solana RPC    │    │ • Error Tracking│
│ • Phantom Wallet│    │ • Solana Pay    │    │ • Performance   │
│ • Vercel CDN    │    │ • USDC Token    │    │ • Analytics     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📱 Frontend Architecture

### Component Hierarchy
```
App (page.tsx)
├── ErrorBoundary
├── OnboardingScreen (Step 1-3)
│   ├── WalletConnection
│   ├── BusinessInfo
│   └── ContactInfo
├── POSScreen
│   ├── NumberPad
│   ├── AmountDisplay
│   ├── QuickAmounts
│   └── Navigation
├── QRCodeScreen
│   ├── QRCodeDisplay
│   ├── PaymentStatus
│   ├── Timer
│   └── Instructions
└── HistoryScreen
    ├── TransactionList
    ├── Filters
    ├── Summary
    └── ExportOptions
```

### State Management
- **Local State**: React useState for component-specific state
- **Context**: React Context for global application state
- **Real-time**: Supabase Realtime for live updates
- **Persistence**: LocalStorage for user preferences

### Routing Strategy
- **Single Page Application**: All screens within one page component
- **State-based Navigation**: Screen switching via state management
- **URL Persistence**: Optional URL state for deep linking
- **Error Boundaries**: Graceful error handling at component level

## 🔧 Backend Architecture

### API Design
```
/api/
├── price/
│   └── route.ts          # Exchange rate fetching with caching
├── generate-qr/
│   └── route.ts          # Solana Pay QR code generation
├── transaction/
│   └── route.ts          # Transaction creation and validation
├── monitor-payment/
│   └── route.ts          # Real-time payment monitoring
├── merchant/
│   └── route.ts          # Merchant profile management
└── transactions/
    └── route.ts          # Transaction history and statistics
```

### Request/Response Flow
```
Client Request → API Route → Validation → Business Logic → Database → Response
     ↓              ↓           ↓            ↓            ↓         ↓
   Error        Input       Security      Processing   Persistence  Format
  Handling     Validation   Checks        Logic        Layer       Response
```

### Error Handling Strategy
- **Input Validation**: Zod schema validation for all inputs
- **Error Classification**: Categorized errors (validation, business, system)
- **Logging**: Structured logging with context and correlation IDs
- **User Feedback**: User-friendly error messages
- **Recovery**: Automatic retry mechanisms where appropriate

## 🗄️ Database Design

### Entity Relationship Diagram
```
┌─────────────────┐         ┌─────────────────┐
│    Merchants    │         │  Transactions   │
│                 │         │                 │
│ • id (UUID)     │◄────────│ • merchant_id   │
│ • wallet_address│   1:N   │ • transaction_id│
│ • business_name │         │ • reference     │
│ • business_type │         │ • myr_amount    │
│ • phone_number  │         │ • usdc_amount   │
│ • email         │         │ • exchange_rate │
│ • location      │         │ • status        │
│ • created_at    │         │ • customer_wallet│
│ • updated_at    │         │ • created_at    │
│ • is_active     │         │ • completed_at  │
└─────────────────┘         │ • metadata      │
                            └─────────────────┘
```

### Data Flow
```
User Action → Frontend Validation → API Validation → Database → Real-time Update → Frontend
     ↓              ↓                    ↓             ↓            ↓              ↓
  Input          Client-side          Server-side    Persistence  WebSocket      UI Update
  Capture        Validation           Validation     Layer        Notification   Rendering
```

### Security Model
- **Row Level Security**: Supabase RLS policies for data isolation
- **Authentication**: Wallet-based authentication
- **Authorization**: Role-based access control
- **Audit Trail**: Complete transaction history
- **Data Encryption**: At-rest and in-transit encryption

## ⚡ Real-time Architecture

### WebSocket Flow
```
Payment Detection → Blockchain Monitoring → Database Update → WebSocket Broadcast → Frontend Update
       ↓                    ↓                    ↓                ↓                 ↓
   Transaction          RPC Monitoring       Status Change    Supabase Realtime   UI Refresh
   Initiated            Service              Persistence      Subscription        Notification
```

### Event Types
- **Payment Received**: Successful transaction confirmation
- **Payment Failed**: Transaction failure notification
- **Payment Timeout**: Transaction timeout handling
- **Status Updates**: Real-time transaction status changes

## 🔒 Security Architecture

### Security Layers
```
┌─────────────────────────────────────────────────────────────┐
│                    Application Layer                        │
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐ │
│  │ Input Validation│  │ Authentication  │  │ Authorization│ │
│  └─────────────────┘  └─────────────────┘  └──────────────┘ │
├─────────────────────────────────────────────────────────────┤
│                     Network Layer                           │
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐ │
│  │ HTTPS/TLS       │  │ Rate Limiting   │  │ CORS Policy  │ │
│  └─────────────────┘  └─────────────────┘  └──────────────┘ │
├─────────────────────────────────────────────────────────────┤
│                    Infrastructure Layer                     │
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐ │
│  │ Environment     │  │ Secrets Mgmt    │  │ Monitoring   │ │
│  │ Isolation       │  │ (Vercel)        │  │ & Alerting   │ │
│  └─────────────────┘  └─────────────────┘  └──────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Authentication Flow
```
Wallet Connection → Public Key Extraction → Signature Verification → Session Creation → API Access
       ↓                    ↓                       ↓                    ↓              ↓
   Phantom Wallet        Key Validation         Cryptographic        JWT Token      Authorized
   Integration           & Format Check         Proof                Generation     Requests
```

## 📊 Performance Architecture

### Caching Strategy
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Client Cache  │    │   Server Cache  │    │   Database      │
│                 │    │                 │    │                 │
│ • Exchange Rate │    │ • API Responses │    │ • Query Cache   │
│ • User Session  │    │ • Price Data    │    │ • Connection    │
│ • UI State      │    │ • Static Assets │    │   Pooling       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Optimization Techniques
- **Code Splitting**: Dynamic imports for route-based splitting
- **Image Optimization**: Next.js automatic image optimization
- **Bundle Analysis**: Webpack bundle analyzer for size optimization
- **CDN**: Vercel Edge Network for global content delivery
- **Database Indexing**: Optimized queries with proper indexes

## 🔄 Deployment Architecture

### Environment Strategy
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Development   │    │    Staging      │    │   Production    │
│                 │    │                 │    │                 │
│ • Local Next.js │    │ • Vercel Preview│    │ • Vercel Prod   │
│ • Local Supabase│    │ • Supabase Test │    │ • Supabase Prod │
│ • Public RPC    │    │ • Public RPC    │    │ • Dedicated RPC │
│ • Debug Mode    │    │ • Limited Debug │    │ • Production    │
│                 │    │                 │    │   Monitoring    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### CI/CD Pipeline
```
Code Commit → GitHub → Vercel Build → Tests → Deploy → Monitoring
     ↓          ↓          ↓          ↓       ↓          ↓
  Push Code   Webhook   Build App   Run Tests  Deploy    Health
  Changes     Trigger   & Bundle    Suite      to Env    Check
```

## 📈 Scalability Design

### Horizontal Scaling
- **Stateless APIs**: All API routes are stateless for easy scaling
- **Database Connection Pooling**: Efficient connection management
- **CDN Distribution**: Global content delivery via Vercel Edge
- **Microservice Ready**: Architecture supports future service decomposition

### Performance Monitoring
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Application   │    │   Infrastructure│    │     Business    │
│   Monitoring    │    │   Monitoring    │    │     Metrics     │
│                 │    │                 │    │                 │
│ • Error Rate    │    │ • Response Time │    │ • Transaction   │
│ • API Latency   │    │ • CPU/Memory    │    │   Volume        │
│ • User Actions  │    │ • Database      │    │ • User Growth   │
│ • Performance   │    │   Performance   │    │ • Revenue       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🚀 Future Architecture Considerations

### Microservices Evolution
```
Current Monolith → Service Decomposition → Microservices Architecture
       ↓                    ↓                        ↓
   Single App         Domain Services          Independent
   Deployment         (Payments, Users,        Services with
   & Scaling          Analytics)               Own Databases
```

### Technology Upgrades
- **GraphQL**: More flexible data querying
- **Event Sourcing**: Complete audit trail and event replay
- **CQRS**: Separate read and write models for optimization
- **Kubernetes**: Container orchestration for complex deployments
- **Service Mesh**: Advanced networking and observability

This architecture provides a solid foundation for WarungPay's current needs while maintaining flexibility for future growth and feature expansion.
