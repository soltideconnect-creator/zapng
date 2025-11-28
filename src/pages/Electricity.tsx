import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { getCurrentUserProfile, getWalletBalance } from '@/db/api';
import { supabase } from '@/db/supabase';
import type { Profile, ElectricityProvider } from '@/types/types';
import { Zap, Loader2, AlertCircle } from 'lucide-react';

const electricityProviders = [
  { value: 'ikeja_electric', label: 'IKEJA Electric', color: 'bg-yellow-500' },
  { value: 'eedc', label: 'EEDC (Enugu)', color: 'bg-blue-500' },
  { value: 'eko', label: 'Eko Electricity', color: 'bg-green-500' },
  { value: 'abuja', label: 'AEDC (Abuja)', color: 'bg-red-500' },
  { value: 'kaduna', label: 'KAEDCO (Kaduna)', color: 'bg-purple-500' },
  { value: 'phcn', label: 'PHCN', color: 'bg-orange-500' },
  { value: 'ibadan', label: 'IBEDC (Ibadan)', color: 'bg-teal-500' },
  { value: 'jos', label: 'JED (Jos)', color: 'bg-indigo-500' },
  { value: 'kano', label: 'KEDCO (Kano)', color: 'bg-pink-500' },
  { value: 'portharcourt', label: 'PHED (Port Harcourt)', color: 'bg-cyan-500' },
  { value: 'yola', label: 'YEDC (Yola)', color: 'bg-lime-500' }
];

export default function Electricity() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    provider: '' as ElectricityProvider | '',
    meterNumber: '',
    meterType: 'prepaid' as 'prepaid' | 'postpaid',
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

    if (!formData.provider || !formData.meterNumber || !formData.amount) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive'
      });
      return;
    }

    const amount = parseFloat(formData.amount);
    if (amount < 500) {
      toast({
        title: 'Error',
        description: 'Minimum amount is ₦500',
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

      // Create transaction
      const reference = `ELEC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      const { error: txError } = await supabase
        .from('transactions')
        .insert({
          user_id: user.id,
          type: 'electricity',
          amount: amount,
          fee: 0,
          total_amount: amount,
          status: 'completed',
          reference: reference,
          recipient: formData.meterNumber,
          provider: formData.provider,
          metadata: {
            meter_type: formData.meterType,
            disco: formData.provider
          }
        });

      if (txError) throw txError;

      // Deduct from wallet
      const { error: walletError } = await supabase.rpc('deduct_from_wallet', {
        p_user_id: user.id,
        p_amount: amount
      });

      if (walletError) throw walletError;

      toast({
        title: 'Success! ⚡',
        description: `Electricity payment of ₦${amount.toLocaleString()} successful!`
      });

      // Reset form
      setFormData({
        provider: '' as ElectricityProvider | '',
        meterNumber: '',
        meterType: 'prepaid',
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
          <h1 className="text-2xl xl:text-3xl font-bold gradient-text">Electricity Payment</h1>
          <p className="text-sm xl:text-base text-muted-foreground mt-1">
            Pay your electricity bills instantly
          </p>
        </div>

        {/* Balance Card */}
        <Card className="shadow-elegant bg-gradient-to-br from-green-500/10 to-green-500/5">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Wallet Balance</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(balance)}</p>
              </div>
              <Zap className="h-12 w-12 text-green-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        {/* Provider Selection */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Select Your Electricity Provider</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
            {electricityProviders.map((provider) => (
              <button
                key={provider.value}
                onClick={() => setFormData({ ...formData, provider: provider.value as ElectricityProvider })}
                className={`p-4 rounded-lg border-2 transition-all ${
                  formData.provider === provider.value
                    ? 'border-primary bg-primary/10 shadow-glow'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <div className={`w-12 h-12 rounded-full ${provider.color} mx-auto mb-2 flex items-center justify-center`}>
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <p className="text-xs font-medium text-center">{provider.label}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Payment Form */}
        {formData.provider && (
          <Card className="shadow-elegant">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Pay Electricity Bill
              </CardTitle>
              <CardDescription>
                Enter your meter details to complete payment
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="meterType">Meter Type</Label>
                  <Select
                    value={formData.meterType}
                    onValueChange={(value: 'prepaid' | 'postpaid') => 
                      setFormData({ ...formData, meterType: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="prepaid">Prepaid Meter</SelectItem>
                      <SelectItem value="postpaid">Postpaid Meter</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="meterNumber">Meter Number</Label>
                  <Input
                    id="meterNumber"
                    value={formData.meterNumber}
                    onChange={(e) => setFormData({ ...formData, meterNumber: e.target.value })}
                    placeholder="Enter meter number"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">Amount (₦)</Label>
                  <Input
                    id="amount"
                    type="number"
                    min="500"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="Minimum ₦500"
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Minimum: ₦500 | Your balance: {formatCurrency(balance)}
                  </p>
                </div>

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
                      <Zap className="mr-2 h-4 w-4" />
                      Pay {formData.amount && `₦${parseFloat(formData.amount).toLocaleString()}`}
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
