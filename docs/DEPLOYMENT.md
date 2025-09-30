# WarungPay Deployment Guide

## Overview

This guide covers deploying WarungPay to production environments, including web application, mobile app, and infrastructure setup.

## Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose
- Vercel CLI (for web deployment)
- EAS CLI (for mobile deployment)
- Supabase account
- Solana RPC endpoint

## Environment Setup

### 1. Environment Variables

Create `.env.local` file with the following variables:

```bash
# Database
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Solana
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
NEXT_PUBLIC_SOLANA_USDC_MINT=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v

# WebSocket
NEXT_PUBLIC_WEBSOCKET_URL=wss://warungpay.com/ws

# Security
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=https://warungpay.com

# Monitoring
SENTRY_DSN=your_sentry_dsn
LOG_LEVEL=info

# External APIs
COINGECKO_API_KEY=your_coingecko_api_key
```

### 2. Database Setup

#### Supabase Configuration

1. Create a new Supabase project
2. Run the database migrations:

```bash
# Apply core schema
psql -h your-db-host -U postgres -d postgres -f supabase-schema.sql

# Apply business features schema
psql -h your-db-host -U postgres -d postgres -f business-features-schema.sql
```

3. Enable Row Level Security (RLS) policies
4. Set up real-time subscriptions
5. Configure backup schedules

#### Database Migrations

```sql
-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create custom types
CREATE TYPE subscription_status AS ENUM ('active', 'cancelled', 'past_due', 'unpaid');
CREATE TYPE transaction_status AS ENUM ('pending', 'completed', 'failed', 'cancelled');
CREATE TYPE user_role AS ENUM ('owner', 'admin', 'staff', 'viewer');
```

## Web Application Deployment

### 1. Vercel Deployment

#### Setup

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel --prod
```

#### Configuration

Create `vercel.json`:

```json
{
  "functions": {
    "src/app/api/**/*.ts": {
      "maxDuration": 30
    }
  },
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        {
          "key": "Access-Control-Allow-Origin",
          "value": "https://warungpay.com"
        },
        {
          "key": "Access-Control-Allow-Methods",
          "value": "GET, POST, PUT, DELETE, OPTIONS"
        },
        {
          "key": "Access-Control-Allow-Headers",
          "value": "Content-Type, Authorization"
        }
      ]
    }
  ],
  "redirects": [
    {
      "source": "/",
      "destination": "/pos",
      "permanent": false
    }
  ]
}
```

### 2. Docker Deployment

#### Dockerfile

```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
```

#### Docker Compose

```yaml
version: '3.8'

services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
      - NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}
    depends_on:
      - redis
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - web
    restart: unless-stopped

volumes:
  redis_data:
```

### 3. Nginx Configuration

```nginx
events {
    worker_connections 1024;
}

http {
    upstream web {
        server web:3000;
    }

    server {
        listen 80;
        server_name warungpay.com www.warungpay.com;
        return 301 https://$server_name$request_uri;
    }

    server {
        listen 443 ssl http2;
        server_name warungpay.com www.warungpay.com;

        ssl_certificate /etc/nginx/ssl/cert.pem;
        ssl_certificate_key /etc/nginx/ssl/key.pem;

        # Security headers
        add_header X-Frame-Options DENY;
        add_header X-Content-Type-Options nosniff;
        add_header X-XSS-Protection "1; mode=block";
        add_header Strict-Transport-Security "max-age=31536000; includeSubDomains";

        # Gzip compression
        gzip on;
        gzip_vary on;
        gzip_min_length 1024;
        gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

        location / {
            proxy_pass http://web;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
        }

        # Static files caching
        location /_next/static/ {
            proxy_pass http://web;
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
}
```

## Mobile App Deployment

### 1. iOS Deployment

#### App Store Connect Setup

1. Create app in App Store Connect
2. Configure app information and metadata
3. Set up in-app purchases for subscriptions

#### EAS Build Configuration

```json
{
  "cli": {
    "version": ">= 5.9.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "ios": {
        "simulator": true
      }
    },
    "production": {
      "ios": {
        "autoIncrement": "buildNumber"
      }
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "your-apple-id@example.com",
        "ascAppId": "1234567890",
        "appleTeamId": "ABCD123456"
      }
    }
  }
}
```

#### Build Commands

```bash
# Install EAS CLI
npm install -g @expo/eas-cli

# Login to Expo
eas login

# Configure project
eas build:configure

# Build for iOS
eas build --platform ios --profile production

# Submit to App Store
eas submit --platform ios
```

### 2. Android Deployment

#### Google Play Console Setup

1. Create app in Google Play Console
2. Configure app signing
3. Set up subscription products

#### Build Commands

```bash
# Build for Android
eas build --platform android --profile production

# Submit to Google Play
eas submit --platform android
```

## Infrastructure Setup

### 1. Domain and SSL

#### Domain Configuration

```bash
# DNS Records
A     warungpay.com        -> 1.2.3.4
A     www.warungpay.com    -> 1.2.3.4
CNAME api.warungpay.com    -> cname.vercel-dns.com
CNAME ws.warungpay.com     -> cname.vercel-dns.com
```

#### SSL Certificate

```bash
# Using Let's Encrypt
certbot --nginx -d warungpay.com -d www.warungpay.com
```

### 2. Monitoring Setup

#### Sentry Configuration

```typescript
// sentry.client.config.ts
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
});
```

#### Health Checks

```typescript
// pages/api/health.ts
export default function handler(req, res) {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version
  });
}
```

### 3. Backup Strategy

#### Database Backups

```bash
# Automated daily backups
#!/bin/bash
pg_dump -h $DB_HOST -U $DB_USER -d $DB_NAME > backup_$(date +%Y%m%d).sql
aws s3 cp backup_$(date +%Y%m%d).sql s3://warungpay-backups/
```

#### File Storage Backups

```bash
# Backup uploaded files
aws s3 sync /app/uploads s3://warungpay-files-backup/
```

## Performance Optimization

### 1. Caching Strategy

#### Redis Configuration

```bash
# Redis configuration
maxmemory 256mb
maxmemory-policy allkeys-lru
save 900 1
save 300 10
save 60 10000
```

#### CDN Setup

```typescript
// next.config.js
module.exports = {
  images: {
    domains: ['cdn.warungpay.com'],
  },
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=60, s-maxage=60',
          },
        ],
      },
    ];
  },
};
```

### 2. Database Optimization

#### Indexes

```sql
-- Performance indexes
CREATE INDEX CONCURRENTLY idx_transactions_merchant_status 
ON transactions(merchant_id, status);

CREATE INDEX CONCURRENTLY idx_transactions_created_at 
ON transactions(created_at DESC);

CREATE INDEX CONCURRENTLY idx_merchants_wallet_address 
ON merchants(wallet_address);
```

#### Connection Pooling

```typescript
// Database connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
```

## Security Configuration

### 1. Firewall Rules

```bash
# UFW configuration
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw deny 3000/tcp
ufw enable
```

### 2. Security Headers

```typescript
// middleware.ts
export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Strict-Transport-Security', 'max-age=31536000');
  
  return response;
}
```

## Deployment Checklist

### Pre-Deployment

- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] SSL certificates installed
- [ ] Domain DNS configured
- [ ] Monitoring tools set up
- [ ] Backup procedures tested

### Post-Deployment

- [ ] Health checks passing
- [ ] SSL certificate valid
- [ ] Performance metrics normal
- [ ] Error rates acceptable
- [ ] User acceptance testing completed
- [ ] Documentation updated

## Rollback Procedures

### Web Application

```bash
# Vercel rollback
vercel rollback [deployment-url]

# Docker rollback
docker-compose down
docker-compose up -d --scale web=0
docker-compose up -d --scale web=1
```

### Database Rollback

```bash
# Restore from backup
psql -h $DB_HOST -U $DB_USER -d $DB_NAME < backup_$(date +%Y%m%d).sql
```

## Troubleshooting

### Common Issues

1. **Build Failures**
   - Check Node.js version compatibility
   - Verify all dependencies are installed
   - Review build logs for specific errors

2. **Database Connection Issues**
   - Verify connection string format
   - Check firewall rules
   - Confirm database server is running

3. **SSL Certificate Problems**
   - Verify domain ownership
   - Check certificate expiration
   - Ensure proper chain of trust

### Log Analysis

```bash
# Application logs
docker-compose logs -f web

# Nginx logs
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log

# Database logs
tail -f /var/log/postgresql/postgresql-14-main.log
```

## Support

For deployment support:
- Email: devops@warungpay.com
- Documentation: https://docs.warungpay.com/deployment
- Status Page: https://status.warungpay.com
