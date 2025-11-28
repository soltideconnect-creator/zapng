/**
 * API Utilities for ZapNG Public API
 * Handles API key generation, authentication, and rate limiting
 */

/**
 * Generate a random API key
 * Format: zapng_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
 */
export function generateAPIKey(): string {
  const array = new Uint8Array(24);
  crypto.getRandomValues(array);
  const randomPart = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  return `zapng_live_${randomPart}`;
}

/**
 * Generate a random API secret
 * Format: 64-character hex string
 */
export function generateAPISecret(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Hash API secret for secure storage
 * Uses SHA-256 hashing
 */
export async function hashAPISecret(secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(secret);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Verify API secret against stored hash
 */
export async function verifyAPISecret(secret: string, hash: string): Promise<boolean> {
  const secretHash = await hashAPISecret(secret);
  return secretHash === hash;
}

/**
 * Generate webhook signature for verification
 * Uses SHA-256
 */
export async function generateWebhookSignature(payload: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(payload + secret);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Verify webhook signature
 */
export async function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): Promise<boolean> {
  const expectedSignature = await generateWebhookSignature(payload, secret);
  return signature === expectedSignature;
}

/**
 * Calculate tier-3 pricing with platform profit
 * Platform takes small profit, rest goes to reseller
 */
export interface PricingCalculation {
  cost: number;
  platformProfit: number;
  resellerPrice: number;
  resellerProfit: number;
}

export function calculateTier3Pricing(
  serviceType: string,
  baseCost: number,
  resellerMargin: number
): PricingCalculation {
  let platformProfit = 0;

  // Platform profit based on service type
  switch (serviceType) {
    case 'airtime':
      platformProfit = Math.min(5, resellerMargin * 0.3); // ₦2-₦5 or 30% of margin
      break;
    case 'data':
      platformProfit = Math.min(30, resellerMargin * 0.3); // ₦10-₦30 or 30% of margin
      break;
    case 'electricity':
    case 'cable_tv':
      platformProfit = Math.min(50, resellerMargin * 0.3); // ₦20-₦50 or 30% of margin
      break;
    default:
      platformProfit = resellerMargin * 0.3;
  }

  const resellerProfit = resellerMargin - platformProfit;
  const resellerPrice = baseCost + resellerMargin;

  return {
    cost: baseCost,
    platformProfit,
    resellerPrice,
    resellerProfit
  };
}

/**
 * Format API error response
 */
export function formatAPIError(message: string, code?: string): {
  success: false;
  error: string;
  code?: string;
} {
  return {
    success: false,
    error: message,
    ...(code && { code })
  };
}

/**
 * Format API success response
 */
export function formatAPISuccess<T>(data: T, message: string = 'Success'): {
  success: true;
  message: string;
  data: T;
} {
  return {
    success: true,
    message,
    data
  };
}

/**
 * Parse Authorization header
 * Expected format: Bearer <api_key>:<api_secret>
 */
export function parseAuthHeader(authHeader: string | null): {
  apiKey: string;
  apiSecret: string;
} | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7); // Remove 'Bearer '
  const [apiKey, apiSecret] = token.split(':');

  if (!apiKey || !apiSecret) {
    return null;
  }

  return { apiKey, apiSecret };
}

/**
 * Generate transaction reference
 */
export function generateTransactionReference(prefix: string = 'API'): string {
  const timestamp = Date.now();
  const array = new Uint8Array(4);
  crypto.getRandomValues(array);
  const random = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
  return `${prefix}_${timestamp}_${random}`;
}

/**
 * Validate Nigerian phone number
 */
export function validateNigerianPhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, '');
  
  if (cleaned.length === 11 && cleaned.startsWith('0')) {
    return true;
  }
  
  if (cleaned.length === 13 && cleaned.startsWith('234')) {
    return true;
  }
  
  if (cleaned.length === 10 && !cleaned.startsWith('0')) {
    return true;
  }
  
  return false;
}

/**
 * Format Nigerian phone number to standard format (234XXXXXXXXXX)
 */
export function formatNigerianPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  
  if (cleaned.startsWith('234')) {
    return cleaned;
  }
  
  if (cleaned.startsWith('0')) {
    return '234' + cleaned.substring(1);
  }
  
  return '234' + cleaned;
}
