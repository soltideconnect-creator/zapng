import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getCurrentUserProfile, getWalletBalance } from '@/db/api';
import { supabase } from '@/db/supabase';
import type { Profile, NetworkProvider } from '@/types/types';
import { useToast } from '@/hooks/use-toast';
import { Smartphone, Loader2, AlertCircle } from 'lucide-react';

const networks = [
  { 
    value: 'mtn', 
    label: 'MTN', 
    color: 'bg-yellow-500', 
    textColor: 'text-yellow-600', 
    borderColor: 'border-yellow-500', 
    logo: 'https://miaoda-site-img.s3cdn.medo.dev/images/1d60e1df-4eb4-4144-9550-60bd94d82559.jpg'
  },
  { 
    value: 'airtel', 
    label: 'Airtel', 
    color: 'bg-red-500', 
    textColor: 'text-red-600', 
    borderColor: 'border-red-500', 
    logo: 'https://miaoda-site-img.s3cdn.medo.dev/images/d18ac962-8885-434e-b581-2ab38ac3ffcb.jpg'
  },
  { 
    value: 'glo', 
    label: 'Glo', 
    color: 'bg-green-500', 
    textColor: 'text-green-600', 
    borderColor: 'border-green-500', 
    logo: 'https://miaoda-site-img.s3cdn.medo.dev/images/fd9d2d17-763a-408a-b210-8d16203f921d.jpg'
  },
  { 
    value: '9mobile', 
    label: '9mobile', 
    color: 'bg-green-600', 
    textColor: 'text-green-700', 
    borderColor: 'border-green-600', 
    logo: 'https://miaoda-site-img.s3cdn.medo.dev/images/6d31b462-812a-4856-8e72-3f0057a0886a.jpg'
  }
];

export default function Airtime() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    network: '' as NetworkProvider | '',
    phone: '',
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

  const validateNigerianPhone = (phone: string): boolean => {
    const cleaned = phone.replace(/\D/g, '');
    return /^(0|\+?234)?[789]\d{9}$/.test(cleaned);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.network || !formData.phone || !formData.amount) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive'
      });
      return;
    }

    if (!validateNigerianPhone(formData.phone)) {
      toast({
        title: 'Error',
        description: 'Please enter a valid Nigerian phone number',
        variant: 'destructive'
      });
      return;
    }

    const amount = parseFloat(formData.amount);
    if (amount < 50) {
      toast({
        title: 'Error',
        description: 'Minimum amount is ₦50',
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

      const reference = `AIR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      const { data: txData, error: txError } = await supabase
        .from('transactions')
        .insert({
          user_id: user.id,
          type: 'airtime',
          amount: amount,
          fee: 0,
          total_amount: amount,
          status: 'completed',
          reference: reference,
          recipient: formData.phone,
          provider: formData.network,
          metadata: {
            network: formData.network
          }
        })
        .select()
        .single();

      if (txError) throw txError;

      const { error: walletError } = await supabase.rpc('deduct_from_wallet', {
        p_user_id: user.id,
        p_amount: amount
      });

      if (walletError) throw walletError;

      toast({
        title: 'Success! 📱',
        description: `₦${amount.toLocaleString()} airtime sent to ${formData.phone}`
      });

      // Navigate to success page
      if (txData?.id) {
        navigate(`/success/${txData.id}`);
      }

      setFormData({
        network: '' as NetworkProvider | '',
        phone: '',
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
      <div className="container mx-auto p-4 xl:p-8 max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl xl:text-3xl font-bold gradient-text">Airtime Top-Up</h1>
          <p className="text-sm xl:text-base text-muted-foreground mt-1">
            Recharge any Nigerian network instantly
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
              <Smartphone className="h-12 w-12 text-green-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        {/* Network Selection - Big Branded Cards */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Select Network</h2>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            {networks.map((network) => (
              <button
                key={network.value}
                onClick={() => setFormData({ ...formData, network: network.value as NetworkProvider })}
                className={`p-6 rounded-xl border-4 transition-all transform hover:scale-105 ${
                  formData.network === network.value
                    ? `${network.borderColor} bg-gradient-to-br from-${network.color}/20 to-${network.color}/10 shadow-glow`
                    : 'border-border hover:border-primary/30'
                }`}
              >
                <div className="w-20 h-20 rounded-full bg-white mx-auto mb-3 flex items-center justify-center shadow-lg overflow-hidden p-2">
                  <img 
                    src={network.logo} 
                    alt={`${network.label} logo`}
                    className="w-full h-full object-contain"
                  />
                </div>
                <p className={`text-lg font-bold text-center ${formData.network === network.value ? network.textColor : ''}`}>
                  {network.label}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Purchase Form */}
        {formData.network && (
          <Card className="shadow-elegant">
            <CardHeader className={`bg-gradient-to-r ${networks.find(n => n.value === formData.network)?.color}/10`}>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="h-5 w-5" />
                Buy {networks.find(n => n.value === formData.network)?.label} Airtime
              </CardTitle>
              <CardDescription>
                Enter phone number and amount
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="08012345678"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">Amount (₦)</Label>
                  <Input
                    id="amount"
                    type="number"
                    min="50"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="Minimum ₦50"
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Minimum: ₦50 | Your balance: {formatCurrency(balance)}
                  </p>
                </div>

                {/* Quick Amount Buttons */}
                <div className="grid grid-cols-4 gap-2">
                  {[100, 200, 500, 1000].map((amt) => (
                    <Button
                      key={amt}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setFormData({ ...formData, amount: amt.toString() })}
                    >
                      ₦{amt}
                    </Button>
                  ))}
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
                      <Smartphone className="mr-2 h-4 w-4" />
                      Buy Airtime {formData.amount && `- ₦${parseFloat(formData.amount).toLocaleString()}`}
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
