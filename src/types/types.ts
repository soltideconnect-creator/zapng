// Database Types for ZapNG Platform

export type UserRole = 'user' | 'admin';

export type TransactionType = 
  | 'wallet_topup' 
  | 'airtime' 
  | 'data' 
  | 'electricity' 
  | 'cable_tv' 
  | 'betting';

export type TransactionStatus = 'pending' | 'completed' | 'failed';

export type PaymentGateway = 'monnify' | 'paystack' | 'flutterwave' | 'squad';

export type NetworkProvider = 'mtn' | 'airtel' | 'glo' | '9mobile';

export type ElectricityProvider = 
  | 'ikeja_electric' 
  | 'eedc' 
  | 'phcn' 
  | 'abuja' 
  | 'kaduna'
  | 'eko'
  | 'ibadan'
  | 'jos'
  | 'kano'
  | 'portharcourt';

export type CableTVProvider = 'dstv' | 'gotv' | 'startimes';

export type BettingProvider = 'bet9ja' | 'sportybet' | 'betking' | '1xbet';

export interface Profile {
  id: string;
  email: string | null;
  phone: string | null;
  full_name: string | null;
  role: UserRole;
  bank_name: string | null;
  account_number: string | null;
  account_name: string | null;
  transaction_pin: string | null;
  margin_airtime: number;
  margin_data: number;
  margin_electricity: number;
  margin_cable_tv: number;
  margin_betting: number;
  api_key: string | null;
  api_secret_hash: string | null;
  is_api_user: boolean;
  webhook_url: string | null;
  api_enabled_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Wallet {
  id: string;
  user_id: string;
  balance: number;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: TransactionType;
  amount: number;
  fee: number;
  total_amount: number;
  status: TransactionStatus;
  reference: string;
  payment_gateway: PaymentGateway | null;
  recipient: string | null;
  provider: string | null;
  metadata: Record<string, any> | null;
  created_at: string;
  updated_at: string;
}

export interface ServiceConfig {
  id: string;
  service_type: TransactionType;
  provider: string;
  is_active: boolean;
  metadata: Record<string, any> | null;
  created_at: string;
  updated_at: string;
}

export interface ProfitMargin {
  id: string;
  service_type: TransactionType;
  provider: string | null;
  margin_percentage: number;
  created_at: string;
  updated_at: string;
}

export interface DataPlan {
  id: string;
  provider: NetworkProvider;
  plan_name: string;
  data_amount: string;
  validity: string;
  price: number;
  plan_code: string;
  is_active: boolean;
  created_at: string;
}

export interface CablePlan {
  id: string;
  provider: CableTVProvider;
  plan_name: string;
  price: number;
  plan_code: string;
  is_active: boolean;
  created_at: string;
}

// API-related types
export type WebhookStatus = 'pending' | 'delivered' | 'failed';

export interface APIRequest {
  id: string;
  user_id: string;
  endpoint: string;
  method: string;
  status_code: number | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

export interface APIWebhook {
  id: string;
  user_id: string;
  transaction_id: string;
  webhook_url: string;
  payload: Record<string, any>;
  status: WebhookStatus;
  attempts: number;
  last_attempt_at: string | null;
  delivered_at: string | null;
  error_message: string | null;
  created_at: string;
}

export interface APIStats {
  total_requests: number;
  requests_today: number;
  requests_this_hour: number;
  success_rate: number;
  most_used_endpoint: string | null;
}

export interface APICredentials {
  api_key: string;
  api_secret: string;
}

// API Request/Response types
export interface APIAirtimeRequest {
  network: NetworkProvider;
  phone: string;
  amount: number;
}

export interface APIDataRequest {
  network: NetworkProvider;
  phone: string;
  plan_code: string;
}

export interface APIElectricityRequest {
  disco: ElectricityProvider;
  meter_number: string;
  amount: number;
  meter_type: 'prepaid' | 'postpaid';
}

export interface APICableRequest {
  provider: CableTVProvider;
  smartcard_number: string;
  plan_code: string;
}

export interface APIResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface APITransactionResponse {
  transaction_id: string;
  reference: string;
  status: TransactionStatus;
  amount: number;
  fee: number;
  total_amount: number;
  recipient: string;
  created_at: string;
}

// AI Features Types

export type NotificationSeverity = 'info' | 'warning' | 'critical';
export type PortStatus = 'active' | 'maintenance' | 'disabled';

export interface PriceHistory {
  id: number;
  network: string;
  product_type: string;
  product_name: string;
  price: number;
  cost_price: number | null;
  created_at: string;
}

export interface PortStats {
  id: number;
  port_number: number;
  port_name: string;
  network: string;
  total_transactions: number;
  successful_transactions: number;
  failed_transactions: number;
  success_rate: number;
  last_100_success_rate: number;
  status: PortStatus;
  last_transaction_at: string | null;
  updated_at: string;
}

export interface AINotification {
  id: number;
  user_id: string | null;
  notification_type: string;
  title: string;
  message: string;
  severity: NotificationSeverity;
  is_read: boolean;
  metadata: Record<string, any> | null;
  created_at: string;
}

export interface ChatHistory {
  id: number;
  user_id: string;
  message: string;
  response: string;
  intent: string | null;
  action_taken: Record<string, any> | null;
  created_at: string;
}

export interface WalletAnalytics {
  id: number;
  user_id: string;
  daily_average_spend: number;
  weekly_average_spend: number;
  monthly_average_spend: number;
  predicted_runout_hours: number | null;
  recommended_topup: number | null;
  last_calculated_at: string;
  updated_at: string;
}

export interface TransactionLog {
  id: number;
  user_id: string;
  transaction_type: string;
  amount: number;
  port_number: number | null;
  status: TransactionStatus;
  response_time_ms: number | null;
  error_message: string | null;
  created_at: string;
}

// AI Chat Types
export interface AIChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AIChatIntent {
  intent: string;
  confidence: number;
  parameters: Record<string, any>;
}

// Price Alert Types
export interface PriceAlert {
  network: string;
  product_name: string;
  old_price: number;
  new_price: number;
  price_drop: number;
  percentage_drop: number;
}

// Wallet Prediction Types
export interface WalletPrediction {
  current_balance: number;
  daily_average_spend: number;
  predicted_runout_hours: number | null;
  recommended_topup: number;
  urgency: 'low' | 'medium' | 'high' | 'critical';
}
