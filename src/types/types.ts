// Database Types for Nigerian VTU & Bills Payment Platform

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
