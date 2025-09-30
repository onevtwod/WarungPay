# WarungPay API Documentation

## Overview

The WarungPay API provides endpoints for managing point-of-sale transactions, merchant accounts, analytics, and business features. All API endpoints are RESTful and return JSON responses.

## Base URL

- **Development**: `http://localhost:3000/api`
- **Production**: `https://warungpay.com/api`

## Authentication

Most endpoints require authentication via API key or session token. Include the authentication header:

```
Authorization: Bearer <your-api-key>
```

## Rate Limiting

API requests are rate-limited to 100 requests per 15-minute window per IP address. Rate limit headers are included in responses:

- `X-RateLimit-Limit`: Maximum requests allowed
- `X-RateLimit-Remaining`: Remaining requests in current window
- `X-RateLimit-Reset`: Time when the rate limit resets

## Error Handling

All errors follow a consistent format:

```json
{
  "error": "Error message",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "requestId": "unique-request-id"
}
```

## Endpoints

### Price API

#### GET /api/price

Get current MYR to USDC exchange rate.

**Response:**
```json
{
  "myr": 4.72,
  "usdc": 1,
  "rate": 0.2118,
  "timestamp": 1704067200000
}
```

#### GET /api/price-multi

Get exchange rates for multiple currencies.

**Query Parameters:**
- `currencies` (optional): Comma-separated list of currencies (default: "usdc,usdt,dai")

**Response:**
```json
{
  "rates": {
    "usdc": {
      "myr": 4.72,
      "rate": 0.2118,
      "timestamp": 1704067200000
    },
    "usdt": {
      "myr": 4.71,
      "rate": 0.2123,
      "timestamp": 1704067200000
    }
  }
}
```

### Transaction API

#### POST /api/transaction

Create a new transaction.

**Request Body:**
```json
{
  "merchantId": "merchant-123",
  "amount": 100.50,
  "currency": "MYR",
  "description": "Coffee purchase",
  "customerEmail": "customer@example.com"
}
```

**Response:**
```json
{
  "id": "txn-123",
  "merchantId": "merchant-123",
  "amount": 100.50,
  "usdcAmount": 21.18,
  "currency": "MYR",
  "status": "pending",
  "qrCode": "data:image/png;base64,...",
  "paymentUrl": "solana:...",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

#### GET /api/transactions

Get transactions for a merchant.

**Query Parameters:**
- `merchantId` (required): Merchant ID
- `limit` (optional): Number of transactions to return (default: 50)
- `offset` (optional): Number of transactions to skip (default: 0)
- `status` (optional): Filter by status (pending, completed, failed)
- `startDate` (optional): Start date filter (ISO 8601)
- `endDate` (optional): End date filter (ISO 8601)

**Response:**
```json
{
  "transactions": [
    {
      "id": "txn-123",
      "merchantId": "merchant-123",
      "amount": 100.50,
      "usdcAmount": 21.18,
      "currency": "MYR",
      "status": "completed",
      "description": "Coffee purchase",
      "customerEmail": "customer@example.com",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "completedAt": "2024-01-01T00:01:00.000Z"
    }
  ],
  "total": 1,
  "limit": 50,
  "offset": 0
}
```

### Merchant API

#### POST /api/merchant

Create or update merchant profile.

**Request Body:**
```json
{
  "businessName": "My Coffee Shop",
  "businessType": "restaurant",
  "walletAddress": "ABC123...",
  "contactEmail": "owner@coffeeshop.com",
  "phoneNumber": "+60123456789",
  "address": "123 Main Street, Kuala Lumpur"
}
```

**Response:**
```json
{
  "id": "merchant-123",
  "businessName": "My Coffee Shop",
  "businessType": "restaurant",
  "walletAddress": "ABC123...",
  "contactEmail": "owner@coffeeshop.com",
  "phoneNumber": "+60123456789",
  "address": "123 Main Street, Kuala Lumpur",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

#### GET /api/merchant

Get merchant profile.

**Query Parameters:**
- `id` (required): Merchant ID

**Response:**
```json
{
  "id": "merchant-123",
  "businessName": "My Coffee Shop",
  "businessType": "restaurant",
  "walletAddress": "ABC123...",
  "contactEmail": "owner@coffeeshop.com",
  "phoneNumber": "+60123456789",
  "address": "123 Main Street, Kuala Lumpur",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### Analytics API

#### GET /api/analytics

Get analytics data for a merchant.

**Query Parameters:**
- `merchantId` (required): Merchant ID
- `timeRange` (optional): Time range (1d, 7d, 30d, 90d, 1y)
- `startDate` (optional): Start date (ISO 8601)
- `endDate` (optional): End date (ISO 8601)

**Response:**
```json
{
  "summary": {
    "totalRevenue": 5000.00,
    "totalTransactions": 150,
    "averageTransaction": 33.33,
    "growthRate": 15.5
  },
  "trends": {
    "revenue": [
      { "date": "2024-01-01", "amount": 200.00 },
      { "date": "2024-01-02", "amount": 250.00 }
    ],
    "transactions": [
      { "date": "2024-01-01", "count": 8 },
      { "date": "2024-01-02", "count": 10 }
    ]
  },
  "insights": {
    "peakHours": ["12:00", "18:00"],
    "topProducts": [
      { "name": "Coffee", "revenue": 1000.00, "count": 50 }
    ],
    "customerRetention": 75.5
  }
}
```

### Monitoring API

#### GET /api/monitoring

Get system monitoring data.

**Query Parameters:**
- `action` (required): Action type (health, performance, errors, users, report, export)
- `timeRange` (optional): Time range for report (start,end timestamps)
- `format` (optional): Export format (json, csv)

**Response (health):**
```json
{
  "status": "healthy",
  "metrics": {
    "avgResponseTime": 250,
    "errorRate": 0.5,
    "memoryUsage": 52428800,
    "activeUsers": 25
  },
  "alerts": []
}
```

### Beta Testing API

#### POST /api/beta-testing

Manage beta testing program.

**Request Body:**
```json
{
  "action": "register-tester",
  "data": {
    "email": "tester@example.com",
    "name": "John Doe",
    "businessType": "restaurant"
  }
}
```

**Actions:**
- `register-tester`: Register new beta tester
- `submit-feedback`: Submit feedback
- `start-session`: Start test session
- `end-session`: End test session
- `record-action`: Record test action
- `report-issue`: Report issue

## WebSocket API

### Connection

Connect to WebSocket for real-time updates:

```
wss://warungpay.com/ws
```

### Authentication

Send authentication message after connection:

```json
{
  "type": "auth",
  "token": "your-auth-token"
}
```

### Subscription

Subscribe to merchant-specific updates:

```json
{
  "type": "subscribe",
  "merchantId": "merchant-123"
}
```

### Message Types

#### Payment Confirmation

```json
{
  "type": "payment_confirmed",
  "data": {
    "transactionId": "txn-123",
    "merchantId": "merchant-123",
    "amount": 100.50,
    "usdcAmount": 21.18,
    "timestamp": "2024-01-01T00:01:00.000Z"
  }
}
```

#### System Notification

```json
{
  "type": "notification",
  "data": {
    "title": "System Maintenance",
    "message": "Scheduled maintenance in 1 hour",
    "level": "info",
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

## SDKs

### JavaScript/TypeScript

```typescript
import { WarungPayAPI } from '@warungpay/sdk';

const api = new WarungPayAPI({
  apiKey: 'your-api-key',
  baseUrl: 'https://warungpay.com/api'
});

// Get current price
const price = await api.getPrice();

// Create transaction
const transaction = await api.createTransaction({
  merchantId: 'merchant-123',
  amount: 100.50,
  currency: 'MYR',
  description: 'Coffee purchase'
});
```

### React Native

```typescript
import { WarungPayMobile } from '@warungpay/mobile-sdk';

const mobile = new WarungPayMobile({
  apiKey: 'your-api-key',
  baseUrl: 'https://warungpay.com/api'
});

// Generate QR code
const qrCode = await mobile.generateQRCode({
  amount: 100.50,
  merchantId: 'merchant-123'
});
```

## Error Codes

| Code | Description |
|------|-------------|
| 400 | Bad Request - Invalid parameters |
| 401 | Unauthorized - Invalid or missing authentication |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource not found |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error - Server error |

## Changelog

### v1.0.0 (2024-01-01)
- Initial API release
- Core transaction and merchant endpoints
- Real-time price data
- WebSocket support

### v1.1.0 (2024-01-15)
- Analytics API
- Multi-currency support
- Enhanced error handling

### v1.2.0 (2024-02-01)
- Monitoring API
- Beta testing endpoints
- Performance improvements

## Support

For API support and questions:
- Email: api-support@warungpay.com
- Documentation: https://docs.warungpay.com
- Status Page: https://status.warungpay.com
