import { supabase } from '@/db/supabase';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

/**
 * Call AI Chat Edge Function
 * Sends a message to the AI chat assistant and returns the response
 */
export const callAIChat = async (message: string, userId: string): Promise<{
  response: string;
  intent?: string;
  error?: string;
}> => {
  try {
    const { data, error } = await supabase.functions.invoke('ai-chat', {
      body: JSON.stringify({
        message,
        userId
      })
    });

    if (error) {
      const errorMsg = await error?.context?.text();
      console.error('Edge function error in <ai-chat>:', errorMsg);
      throw new Error(errorMsg || 'Failed to get AI response');
    }

    return data;
  } catch (error) {
    console.error('AI Chat error:', error);
    throw error;
  }
};

/**
 * Call Pricing Oracle Edge Function
 * Triggers price monitoring and alert creation
 */
export const callPricingOracle = async (): Promise<{
  success: boolean;
  alerts_created?: number;
  error?: string;
}> => {
  try {
    const { data, error } = await supabase.functions.invoke('pricing-oracle');

    if (error) {
      const errorMsg = await error?.context?.text();
      console.error('Edge function error in <pricing-oracle>:', errorMsg);
      throw new Error(errorMsg || 'Failed to run pricing oracle');
    }

    return data;
  } catch (error) {
    console.error('Pricing Oracle error:', error);
    throw error;
  }
};

/**
 * Generic Edge Function caller
 * Can be used to call any Edge Function
 */
export const callEdgeFunction = async <T = any>(
  functionName: string,
  body?: Record<string, any>,
  options?: {
    method?: 'POST' | 'GET';
    headers?: Record<string, string>;
  }
): Promise<T> => {
  try {
    const { data, error } = await supabase.functions.invoke(functionName, {
      body: body ? JSON.stringify(body) : undefined,
      ...options
    });

    if (error) {
      const errorMsg = await error?.context?.text();
      console.error(`Edge function error in <${functionName}>:`, errorMsg);
      throw new Error(errorMsg || `Failed to call ${functionName}`);
    }

    return data;
  } catch (error) {
    console.error(`${functionName} error:`, error);
    throw error;
  }
};

/**
 * Alternative: Direct fetch call to Edge Functions
 * Use this if you need more control over the request
 */
export const fetchEdgeFunction = async <T = any>(
  functionName: string,
  options?: {
    method?: 'POST' | 'GET';
    body?: Record<string, any>;
    headers?: Record<string, string>;
  }
): Promise<T> => {
  const { data: { session } } = await supabase.auth.getSession();
  
  const response = await fetch(`${SUPABASE_URL}/functions/v1/${functionName}`, {
    method: options?.method || 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session?.access_token || import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      ...options?.headers
    },
    body: options?.body ? JSON.stringify(options.body) : undefined
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `Failed to call ${functionName}`);
  }

  return response.json();
};
