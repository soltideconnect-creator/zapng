import { supabase } from './supabase';
import type {
  Profile,
  Wallet,
  Transaction,
  DataPlan,
  CablePlan,
  ProfitMargin,
  ServiceConfig,
  TransactionType,
  PaymentGateway,
  NetworkProvider,
  ElectricityProvider,
  CableTVProvider,
  BettingProvider
} from '@/types/types';

// Profile APIs
export const getProfile = async (userId: string): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const getCurrentUserProfile = async (): Promise<Profile | null> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  return getProfile(user.id);
};

export const updateProfile = async (userId: string, updates: Partial<Profile>): Promise<Profile> => {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error('Profile not found');
  return data;
};

export const getAllProfiles = async (): Promise<Profile[]> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

// Wallet APIs
export const getWallet = async (userId: string): Promise<Wallet | null> => {
  const { data, error } = await supabase
    .from('wallets')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const getCurrentUserWallet = async (): Promise<Wallet | null> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  return getWallet(user.id);
};

export const getWalletBalance = async (): Promise<number> => {
  const wallet = await getCurrentUserWallet();
  return wallet?.balance || 0;
};

export const updateWalletBalance = async (
  userId: string,
  amount: number,
  operation: 'add' | 'subtract'
): Promise<{ success: boolean; new_balance?: number; error?: string }> => {
  const { data, error } = await supabase.rpc('update_wallet_balance', {
    p_user_id: userId,
    p_amount: amount,
    p_operation: operation
  });

  if (error) throw error;
  return data;
};

// Transaction APIs
export const createTransaction = async (transaction: {
  user_id: string;
  type: TransactionType;
  amount: number;
  fee?: number;
  total_amount: number;
  reference: string;
  payment_gateway?: PaymentGateway;
  recipient?: string;
  provider?: string;
  metadata?: Record<string, any>;
}): Promise<Transaction> => {
  const { data, error } = await supabase
    .from('transactions')
    .insert({
      ...transaction,
      fee: transaction.fee || 0
    })
    .select()
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error('Failed to create transaction');
  return data;
};

export const getTransaction = async (id: string): Promise<Transaction | null> => {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const getTransactionByReference = async (reference: string): Promise<Transaction | null> => {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('reference', reference)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const getUserTransactions = async (
  userId: string,
  limit: number = 50,
  offset: number = 0
): Promise<Transaction[]> => {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const getCurrentUserTransactions = async (
  limit: number = 50,
  offset: number = 0
): Promise<Transaction[]> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];
  return getUserTransactions(user.id, limit, offset);
};

export const getAllTransactions = async (
  limit: number = 100,
  offset: number = 0
): Promise<Transaction[]> => {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const updateTransactionStatus = async (
  id: string,
  status: 'pending' | 'completed' | 'failed'
): Promise<Transaction> => {
  const { data, error } = await supabase
    .from('transactions')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error('Transaction not found');
  return data;
};

// Data Plans APIs
export const getDataPlans = async (provider?: NetworkProvider): Promise<DataPlan[]> => {
  let query = supabase
    .from('data_plans')
    .select('*')
    .eq('is_active', true)
    .order('price', { ascending: true });

  if (provider) {
    query = query.eq('provider', provider);
  }

  const { data, error } = await query;

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const getDataPlanByCode = async (planCode: string): Promise<DataPlan | null> => {
  const { data, error } = await supabase
    .from('data_plans')
    .select('*')
    .eq('plan_code', planCode)
    .maybeSingle();

  if (error) throw error;
  return data;
};

// Cable Plans APIs
export const getCablePlans = async (provider?: CableTVProvider): Promise<CablePlan[]> => {
  let query = supabase
    .from('cable_plans')
    .select('*')
    .eq('is_active', true)
    .order('price', { ascending: true });

  if (provider) {
    query = query.eq('provider', provider);
  }

  const { data, error } = await query;

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const getCablePlanByCode = async (planCode: string): Promise<CablePlan | null> => {
  const { data, error } = await supabase
    .from('cable_plans')
    .select('*')
    .eq('plan_code', planCode)
    .maybeSingle();

  if (error) throw error;
  return data;
};

// Profit Margins APIs
export const getProfitMargins = async (): Promise<ProfitMargin[]> => {
  const { data, error } = await supabase
    .from('profit_margins')
    .select('*')
    .order('service_type', { ascending: true });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const getProfitMargin = async (
  serviceType: TransactionType,
  provider?: string
): Promise<ProfitMargin | null> => {
  let query = supabase
    .from('profit_margins')
    .select('*')
    .eq('service_type', serviceType);

  if (provider) {
    query = query.eq('provider', provider);
  } else {
    query = query.is('provider', null);
  }

  const { data, error } = await query.maybeSingle();

  if (error) throw error;
  return data;
};

export const updateProfitMargin = async (
  id: string,
  marginPercentage: number
): Promise<ProfitMargin> => {
  const { data, error } = await supabase
    .from('profit_margins')
    .update({ margin_percentage: marginPercentage, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error('Profit margin not found');
  return data;
};

// Service Configs APIs
export const getServiceConfigs = async (): Promise<ServiceConfig[]> => {
  const { data, error } = await supabase
    .from('service_configs')
    .select('*')
    .order('service_type', { ascending: true });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const getServiceConfig = async (
  serviceType: TransactionType,
  provider: string
): Promise<ServiceConfig | null> => {
  const { data, error } = await supabase
    .from('service_configs')
    .select('*')
    .eq('service_type', serviceType)
    .eq('provider', provider)
    .maybeSingle();

  if (error) throw error;
  return data;
};

// Utility function to generate unique transaction reference
export const generateTransactionReference = (): string => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000000);
  return `TXN-${timestamp}-${random}`;
};

// Calculate price with profit margin
export const calculatePriceWithMargin = async (
  basePrice: number,
  serviceType: TransactionType,
  provider?: string
): Promise<number> => {
  const margin = await getProfitMargin(serviceType, provider);
  if (!margin) return basePrice;

  const marginAmount = (basePrice * margin.margin_percentage) / 100;
  return Math.ceil(basePrice + marginAmount);
};

// API Access APIs
export const generateAPICredentials = async (userId: string): Promise<{
  api_key: string;
  api_secret: string;
}> => {
  const { generateAPIKey, generateAPISecret, hashAPISecret } = await import('@/lib/api-utils');
  
  const apiKey = generateAPIKey();
  const apiSecret = generateAPISecret();
  const apiSecretHash = await hashAPISecret(apiSecret);

  const { error } = await supabase
    .from('profiles')
    .update({
      api_key: apiKey,
      api_secret_hash: apiSecretHash,
      is_api_user: true,
      api_enabled_at: new Date().toISOString()
    })
    .eq('id', userId);

  if (error) throw error;

  return { api_key: apiKey, api_secret: apiSecret };
};

export const regenerateAPICredentials = async (userId: string): Promise<{
  api_key: string;
  api_secret: string;
}> => {
  return generateAPICredentials(userId);
};

export const revokeAPIAccess = async (userId: string): Promise<void> => {
  const { error } = await supabase
    .from('profiles')
    .update({
      api_key: null,
      api_secret_hash: null,
      is_api_user: false,
      webhook_url: null
    })
    .eq('id', userId);

  if (error) throw error;
};

export const updateWebhookURL = async (userId: string, webhookUrl: string | null): Promise<void> => {
  const { error } = await supabase
    .from('profiles')
    .update({ webhook_url: webhookUrl })
    .eq('id', userId);

  if (error) throw error;
};

export const getAPIStats = async (userId: string): Promise<{
  total_requests: number;
  requests_today: number;
  requests_this_hour: number;
  success_rate: number;
  most_used_endpoint: string | null;
}> => {
  const { data, error } = await supabase
    .rpc('get_api_stats', { p_user_id: userId });

  if (error) throw error;
  
  return data?.[0] || {
    total_requests: 0,
    requests_today: 0,
    requests_this_hour: 0,
    success_rate: 0,
    most_used_endpoint: null
  };
};

export const getAPIRequests = async (
  userId: string,
  limit: number = 100
): Promise<any[]> => {
  const { data, error } = await supabase
    .from('api_requests')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const checkRateLimit = async (userId: string): Promise<boolean> => {
  const { data, error } = await supabase
    .rpc('check_rate_limit', { p_user_id: userId, p_limit: 500 });

  if (error) throw error;
  return data === true;
};

export const logAPIRequest = async (
  userId: string,
  endpoint: string,
  method: string,
  statusCode: number,
  ipAddress?: string,
  userAgent?: string
): Promise<string> => {
  const { data, error } = await supabase
    .rpc('log_api_request', {
      p_user_id: userId,
      p_endpoint: endpoint,
      p_method: method,
      p_status_code: statusCode,
      p_ip_address: ipAddress || null,
      p_user_agent: userAgent || null
    });

  if (error) throw error;
  return data;
};

export const createWebhook = async (
  userId: string,
  transactionId: string,
  webhookUrl: string,
  payload: Record<string, any>
): Promise<string> => {
  const { data, error} = await supabase
    .rpc('create_webhook', {
      p_user_id: userId,
      p_transaction_id: transactionId,
      p_webhook_url: webhookUrl,
      p_payload: payload
    });

  if (error) throw error;
  return data;
};

export const authenticateAPIUser = async (apiKey: string, apiSecret: string): Promise<Profile | null> => {
  const { hashAPISecret } = await import('@/lib/api-utils');
  
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('api_key', apiKey)
    .eq('is_api_user', true)
    .maybeSingle();

  if (error || !data) return null;

  const secretHash = await hashAPISecret(apiSecret);
  if (secretHash !== data.api_secret_hash) return null;

  return data;
};
