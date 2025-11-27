# Payment Gateway Webhooks

This directory contains webhook handlers for payment gateways. These webhooks are called by payment providers when a payment is completed.

## Implementation Guide

### 1. Monnify Webhook
**Endpoint**: `/api/webhooks/monnify`
**Method**: POST

```typescript
// Example implementation
export async function POST(request: Request) {
  const payload = await request.json();
  
  // Verify webhook signature
  // Update transaction status
  // Credit user wallet
  
  return new Response(JSON.stringify({ success: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
```

### 2. Paystack Webhook
**Endpoint**: `/api/webhooks/paystack`
**Method**: POST

```typescript
// Verify signature using x-paystack-signature header
const signature = request.headers.get('x-paystack-signature');
```

### 3. Flutterwave Webhook
**Endpoint**: `/api/webhooks/flutterwave`
**Method**: POST

```typescript
// Verify signature using verif-hash header
const hash = request.headers.get('verif-hash');
```

### 4. Squad Webhook
**Endpoint**: `/api/webhooks/squad`
**Method**: POST

## Webhook Security

1. Always verify webhook signatures
2. Use HTTPS in production
3. Validate transaction references
4. Implement idempotency to prevent duplicate processing
5. Log all webhook events

## Testing Webhooks

Use tools like:
- Postman
- ngrok for local testing
- Payment gateway test environments

## Database Updates

When a webhook is received:
1. Find transaction by reference
2. Update transaction status to 'completed'
3. Credit user wallet using `update_wallet_balance` RPC
4. Send notification to user (optional)

## Example Flow

```
1. User initiates payment → Transaction created with status 'pending'
2. User completes payment on gateway
3. Gateway calls webhook → Verify signature
4. Update transaction status → 'completed'
5. Credit wallet → Call update_wallet_balance RPC
6. Return success response
```
