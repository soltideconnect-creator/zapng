import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getCurrentUserWallet, createTransaction, generateTransactionReference, updateWalletBalance, calculatePriceWithMargin } from '@/db/api';
import { sendAirtime } from '@/lib/gateway';
import { supabase } from '@/db/supabase';
import type { Wallet, NetworkProvider } from '@/types/types';
import { useToast } from '@/hooks/use-toast';
import { Smartphone, Loader2, CheckCircle2 } from 'lucide-react';

export default function AirtimePage() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [network, setNetwork] = useState<NetworkProvider>('mtn');
  const [phone, setPhone] = useState('');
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

  const validateNigerianPhone = (phoneNumber: string): boolean => {
    const cleaned = phoneNumber.replace(/\D/g, '');
    
    if (cleaned.startsWith('234') && cleaned.length === 13) {
      return true;
    }
    
    if (cleaned.startsWith('0') && cleaned.length === 11) {
      return true;
    }
    
    if (cleaned.length === 10 && !cleaned.startsWith('0')) {
      return true;
    }
    
    return false;
  };

  const normalizePhoneNumber = (phoneNumber: string): string => {
    const cleaned = phoneNumber.replace(/\D/g, '');
    
    if (cleaned.startsWith('234')) {
      return '0' + cleaned.substring(3);
    }
    
    if (cleaned.startsWith('0')) {
      return cleaned;
    }
    
    return '0' + cleaned;
  };

  const handlePurchase = async () => {
    if (!validateNigerianPhone(phone)) {
      toast({
        title: 'Invalid phone number',
        description: 'Please enter a valid Nigerian phone number',
        variant: 'destructive'
      });
      return;
    }

    const amountValue = parseFloat(amount);
    if (!amountValue || amountValue < 50) {
      toast({
        title: 'Invalid amount',
        description: 'Minimum airtime amount is ₦50',
        variant: 'destructive'
      });
      return;
    }

    if (amountValue > 50000) {
      toast({
        title: 'Invalid amount',
        description: 'Maximum airtime amount is ₦50,000',
        variant: 'destructive'
      });
      return;
    }

    setIsProcessing(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const finalPrice = await calculatePriceWithMargin(amountValue, 'airtime', network);

      if (!wallet || wallet.balance < finalPrice) {
        throw new Error('Insufficient wallet balance');
      }

      const reference = generateTransactionReference();
      const normalizedPhone = normalizePhoneNumber(phone);

      const transaction = await createTransaction({
        user_id: user.id,
        type: 'airtime',
        amount: amountValue,
        fee: finalPrice - amountValue,
        total_amount: finalPrice,
        reference,
        recipient: normalizedPhone,
        provider: network,
        metadata: {
          network,
          phone: normalizedPhone
        }
      });

      const deductResult = await updateWalletBalance(user.id, finalPrice, 'subtract');
      if (!deductResult.success) {
        throw new Error(deductResult.error || 'Failed to deduct from wallet');
      }

      const gatewayResult = await sendAirtime(network, normalizedPhone, amountValue);

      if (gatewayResult.success) {
        toast({
          title: 'Airtime sent successfully',
          description: `₦${amountValue} airtime sent to ${normalizedPhone}`,
          duration: 5000
        });

        setPhone('');
        setAmount('');
        await loadWallet();
      } else {
        throw new Error(gatewayResult.error || 'Failed to send airtime');
      }

    } catch (error: any) {
      toast({
        title: 'Purchase failed',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const networks = [
    { value: 'mtn', label: 'MTN', color: 'bg-yellow-500' },
    { value: 'airtel', label: 'Airtel', color: 'bg-red-600' },
    { value: 'glo', label: 'Glo', color: 'bg-green-600' },
    { value: '9mobile', label: '9mobile', color: 'bg-emerald-600' }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="container mx-auto p-4 xl:p-8 space-y-6 xl:space-y-8">
        <div>
          <h1 className="text-2xl xl:text-4xl font-bold gradient-text">Airtime Recharge</h1>
          <p className="text-sm xl:text-base text-muted-foreground mt-1">Buy airtime for all Nigerian networks</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 xl:gap-6">
          <Card className="shadow-elegant">
            <CardHeader>
              <CardTitle>Wallet Balance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(wallet?.balance || 0)}</div>
            </CardContent>
          </Card>

          <Card className="xl:col-span-2 shadow-elegant">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="h-5 w-5" />
                Purchase Airtime
              </CardTitle>
              <CardDescription>Select network and enter phone number</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="network">Network Provider</Label>
                <Select value={network} onValueChange={(value) => setNetwork(value as NetworkProvider)}>
                  <SelectTrigger id="network">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {networks.map((net) => (
                      <SelectItem key={net.value} value={net.value}>
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${net.color}`}></div>
                          {net.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="08012345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={isProcessing}
                />
                <p className="text-xs text-muted-foreground">
                  Enter Nigerian phone number (e.g., 08012345678)
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">Amount (₦)</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="50"
                  max="50000"
                  step="50"
                  disabled={isProcessing}
                />
                <p className="text-xs text-muted-foreground">
                  Minimum: ₦50 | Maximum: ₦50,000
                </p>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[100, 200, 500, 1000].map((preset) => (
                  <Button
                    key={preset}
                    variant="outline"
                    size="sm"
                    onClick={() => setAmount(preset.toString())}
                    disabled={isProcessing}
                  >
                    ₦{preset}
                  </Button>
                ))}
              </div>

              <Button
                onClick={handlePurchase}
                disabled={isProcessing || !phone || !amount}
                className="w-full"
                size="lg"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="mr-2 h-5 w-5" />
                    Purchase Airtime
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-elegant bg-muted/50">
          <CardHeader>
            <CardTitle>Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>• Airtime is delivered instantly to the recipient</p>
            <p>• Supported networks: MTN, Airtel, Glo, 9mobile</p>
            <p>• Minimum amount: ₦50 | Maximum amount: ₦50,000</p>
            <p>• Service fee applies based on admin profit margin settings</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
