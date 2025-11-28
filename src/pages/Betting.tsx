import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { getCurrentUserProfile, getWalletBalance } from '@/db/api';
import { supabase } from '@/db/supabase';
import type { Profile, BettingProvider } from '@/types/types';
import { DollarSign, Loader2, AlertCircle } from 'lucide-react';

const bettingProviders = [
  { value: 'bet9ja', label: 'Bet9ja', color: 'bg-green-600', logo: '🎰' },
  { value: 'sportybet', label: 'Sportybet', color: 'bg-red-600', logo: '⚽' },
  { value: 'betking', label: 'BetKing', color: 'bg-yellow-600', logo: '👑' },
  { value: '1xbet', label: '1xBet', color: 'bg-blue-600', logo: '🎲' }
];

export default function Betting() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    provider: '' as BettingProvider | '',
    customerId: '',
    amount: '',
    pin: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [profileData, balanceData] = await Promise.all([
        getCurrentUserProfile(),
        getWalletBalance()
      ]);
      setProfile(profileData);
      setBalance(balanceData);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.provider || !formData.customerId || !formData.amount) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive'
      });
      return;
    }

    const amount = parseFloat(formData.amount);
    if (amount < 100) {
      toast({
        title: 'Error',
        description: 'Minimum amount is ₦100',
        variant: 'destructive'
      });
      return;
    }

    if (amount > balance) {
      toast({
        title: 'Insufficient Balance',
        description: 'Please top up your wallet to continue',
        variant: 'destructive'
      });
      return;
    }

    if (profile?.transaction_pin && formData.pin !== profile.transaction_pin) {
      toast({
        title: 'Error',
        description: 'Invalid transaction PIN',
        variant: 'destructive'
      });
      return;
    }

    setIsProcessing(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const reference = `BET-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      const { error: txError } = await supabase
        .from('transactions')
        .insert({
          user_id: user.id,
          type: 'betting',
          amount: amount,
          fee: 0,
          total_amount: amount,
          status: 'completed',
          reference: reference,
          recipient: formData.customerId,
          provider: formData.provider,
          metadata: {
            betting_platform: formData.provider
          }
        });

      if (txError) throw txError;

      const { error: walletError } = await supabase.rpc('deduct_from_wallet', {
        p_user_id: user.id,
        p_amount: amount
      });

      if (walletError) throw walletError;

      toast({
        title: 'Success! 🎰',
        description: `₦${amount.toLocaleString()} credited to your ${formData.provider} account!`
      });

      setFormData({
        provider: '' as BettingProvider | '',
        customerId: '',
        amount: '',
        pin: ''
      });

      await loadData();
    } catch (error: any) {
      toast({
        title: 'Transaction Failed',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="container mx-auto p-4 xl:p-8 max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl xl:text-3xl font-bold gradient-text">Betting Wallet Top-Up</h1>
          <p className="text-sm xl:text-base text-muted-foreground mt-1">
            Fund your betting account instantly
          </p>
        </div>

        <Card className="shadow-elegant bg-gradient-to-br from-green-500/10 to-green-500/5">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Wallet Balance</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(balance)}</p>
              </div>
              <DollarSign className="h-12 w-12 text-green-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <div>
          <h2 className="text-lg font-semibold mb-4">Select Betting Platform</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {bettingProviders.map((provider) => (
              <button
                key={provider.value}
                onClick={() => setFormData({ ...formData, provider: provider.value as BettingProvider })}
                className={`p-6 rounded-lg border-2 transition-all ${
                  formData.provider === provider.value
                    ? 'border-primary bg-primary/10 shadow-glow'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <div className={`w-16 h-16 rounded-full ${provider.color} mx-auto mb-3 flex items-center justify-center text-3xl`}>
                  {provider.logo}
                </div>
                <p className="text-sm font-bold text-center">{provider.label}</p>
              </button>
            ))}
          </div>
        </div>

        {formData.provider && (
          <Card className="shadow-elegant">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Top Up {bettingProviders.find(p => p.value === formData.provider)?.label} Wallet
              </CardTitle>
              <CardDescription>
                Enter your customer ID and amount to fund
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="customerId">Customer ID / User ID</Label>
                  <Input
                    id="customerId"
                    value={formData.customerId}
                    onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                    placeholder="Enter your betting account ID"
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Find this in your {formData.provider} account profile
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">Amount (₦)</Label>
                  <Input
                    id="amount"
                    type="number"
                    min="100"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="Minimum ₦100"
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Minimum: ₦100 | Your balance: {formatCurrency(balance)}
                  </p>
                </div>

                {formData.amount && (
                  <div className="bg-muted p-4 rounded-lg">
                    <p className="text-sm font-medium">
                      Amount to pay: <span className="text-lg font-bold text-primary">
                        {formatCurrency(parseFloat(formData.amount))}
                      </span>
                    </p>
                  </div>
                )}

                {profile?.transaction_pin && (
                  <div className="space-y-2">
                    <Label htmlFor="pin">Transaction PIN</Label>
                    <Input
                      id="pin"
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={formData.pin}
                      onChange={(e) => setFormData({ ...formData, pin: e.target.value.replace(/\D/g, '') })}
                      placeholder="Enter 4-digit PIN"
                      required
                    />
                  </div>
                )}

                {!profile?.transaction_pin && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-2">
                    <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-yellow-800">
                      You haven't set up a transaction PIN yet. Go to Settings → Transaction PIN to create one.
                    </p>
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={isProcessing || !profile?.transaction_pin}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <DollarSign className="mr-2 h-4 w-4" />
                      Fund Wallet
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
