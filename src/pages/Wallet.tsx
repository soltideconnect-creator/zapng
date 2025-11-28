import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getCurrentUserWallet, createTransaction, generateTransactionReference } from '@/db/api';
import { supabase } from '@/db/supabase';
import type { Wallet, PaymentGateway } from '@/types/types';
import { useToast } from '@/hooks/use-toast';
import { WalletIcon, CreditCard, Loader2 } from 'lucide-react';

export default function WalletPage() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadWallet();
  }, []);

  const loadWallet = async () => {
    try {
      const walletData = await getCurrentUserWallet();
      setWallet(walletData);
    } catch (error: any) {
      toast({
        title: 'Error loading wallet',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2
    }).format(value);
  };

  const handleTopUp = async (gateway: PaymentGateway) => {
    const amountValue = parseFloat(amount);

    if (!amountValue || amountValue < 100) {
      toast({
        title: 'Invalid amount',
        description: 'Minimum top-up amount is ₦100',
        variant: 'destructive'
      });
      return;
    }

    if (amountValue > 1000000) {
      toast({
        title: 'Invalid amount',
        description: 'Maximum top-up amount is ₦1,000,000',
        variant: 'destructive'
      });
      return;
    }

    setIsProcessing(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const reference = generateTransactionReference();

      await createTransaction({
        user_id: user.id,
        type: 'wallet_topup',
        amount: amountValue,
        total_amount: amountValue,
        reference,
        payment_gateway: gateway,
        metadata: {
          gateway,
          initiated_at: new Date().toISOString()
        }
      });

      toast({
        title: 'Payment initiated',
        description: `Redirecting to ${gateway.toUpperCase()} payment page...`
      });

      setTimeout(() => {
        toast({
          title: 'Demo Mode',
          description: 'Payment gateway integration is in demo mode. Configure webhooks to enable real payments.',
          variant: 'default'
        });
        setIsProcessing(false);
      }, 2000);

    } catch (error: any) {
      toast({
        title: 'Top-up failed',
        description: error.message,
        variant: 'destructive'
      });
      setIsProcessing(false);
    }
  };

  const paymentGateways = [
    {
      name: 'Monnify',
      value: 'monnify' as PaymentGateway,
      description: 'Fast & Secure',
      color: 'bg-blue-600'
    },
    {
      name: 'Paystack',
      value: 'paystack' as PaymentGateway,
      description: 'Trusted by millions',
      color: 'bg-cyan-600'
    },
    {
      name: 'Flutterwave',
      value: 'flutterwave' as PaymentGateway,
      description: 'Global payments',
      color: 'bg-orange-600'
    },
    {
      name: 'Squad',
      value: 'squad' as PaymentGateway,
      description: 'Simple & Easy',
      color: 'bg-purple-600'
    }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading wallet...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="container mx-auto p-4 xl:p-8 space-y-6 xl:space-y-8">
        <div>
          <h1 className="text-2xl xl:text-4xl font-bold gradient-text">Wallet</h1>
          <p className="text-sm xl:text-base text-muted-foreground mt-1">Manage your wallet balance</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 xl:gap-6">
          <Card className="shadow-elegant">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base xl:text-lg">
                <WalletIcon className="h-4 w-4 xl:h-5 xl:w-5" />
                Current Balance
              </CardTitle>
              <CardDescription className="text-sm">Your available wallet balance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl xl:text-4xl font-bold gradient-text">
                {formatCurrency(wallet?.balance || 0)}
              </div>
              <p className="text-xs xl:text-sm text-muted-foreground mt-2">
                Last updated: {wallet ? new Date(wallet.updated_at).toLocaleString('en-NG') : 'N/A'}
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-elegant">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base xl:text-lg">
                <CreditCard className="h-4 w-4 xl:h-5 xl:w-5" />
                Top Up Wallet
              </CardTitle>
              <CardDescription>Add funds to your wallet</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (₦)</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="100"
                  max="1000000"
                  step="100"
                  disabled={isProcessing}
                />
                <p className="text-xs text-muted-foreground">
                  Minimum: ₦100 | Maximum: ₦1,000,000
                </p>
              </div>

              <div className="space-y-3">
                <Label>Select Payment Gateway</Label>
                <div className="grid grid-cols-2 gap-3">
                  {paymentGateways.map((gateway) => (
                    <Button
                      key={gateway.value}
                      onClick={() => handleTopUp(gateway.value)}
                      disabled={isProcessing || !amount}
                      className="h-auto flex-col items-start p-4 text-left"
                      variant="outline"
                    >
                      <div className={`w-8 h-8 rounded ${gateway.color} mb-2`}></div>
                      <div className="font-semibold">{gateway.name}</div>
                      <div className="text-xs text-muted-foreground">{gateway.description}</div>
                    </Button>
                  ))}
                </div>
              </div>

              {isProcessing && (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  <span className="ml-2 text-sm text-muted-foreground">Processing...</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle>Quick Top-Up Amounts</CardTitle>
            <CardDescription>Select a preset amount for quick top-up</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
              {[1000, 2000, 5000, 10000].map((preset) => (
                <Button
                  key={preset}
                  variant="outline"
                  onClick={() => setAmount(preset.toString())}
                  disabled={isProcessing}
                  className="h-16 text-lg font-semibold"
                >
                  {formatCurrency(preset)}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-elegant bg-muted/50">
          <CardHeader>
            <CardTitle>Payment Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>• All payments are processed securely through our payment partners</p>
            <p>• Funds are credited instantly upon successful payment</p>
            <p>• Transaction fees may apply depending on the payment gateway</p>
            <p>• For issues with payments, contact support with your transaction reference</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
