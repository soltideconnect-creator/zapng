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
