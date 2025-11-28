import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getCurrentUserWallet, getDataPlans, createTransaction, generateTransactionReference, updateWalletBalance, calculatePriceWithMargin } from '@/db/api';
import { sendData } from '@/lib/gateway';
import { supabase } from '@/db/supabase';
import type { Wallet, NetworkProvider, DataPlan } from '@/types/types';
import { useToast } from '@/hooks/use-toast';
import { Wifi, Loader2, CheckCircle2 } from 'lucide-react';

export default function DataPage() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [network, setNetwork] = useState<NetworkProvider>('mtn');
  const [phone, setPhone] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<DataPlan | null>(null);
  const [plans, setPlans] = useState<DataPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    loadPlans();
  }, [network]);

  const loadData = async () => {
    try {
      const walletData = await getCurrentUserWallet();
      setWallet(walletData);
    } catch (error: any) {
      toast({
        title: 'Error loading data',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadPlans = async () => {
    try {
      const plansData = await getDataPlans(network);
      setPlans(plansData);
      setSelectedPlan(null);
    } catch (error: any) {
      toast({
        title: 'Error loading plans',
        description: error.message,
        variant: 'destructive'
      });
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
    return (cleaned.startsWith('234') && cleaned.length === 13) ||
           (cleaned.startsWith('0') && cleaned.length === 11) ||
           (cleaned.length === 10 && !cleaned.startsWith('0'));
  };

  const normalizePhoneNumber = (phoneNumber: string): string => {
    const cleaned = phoneNumber.replace(/\D/g, '');
    if (cleaned.startsWith('234')) return '0' + cleaned.substring(3);
    if (cleaned.startsWith('0')) return cleaned;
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

    if (!selectedPlan) {
      toast({
        title: 'No plan selected',
        description: 'Please select a data plan',
        variant: 'destructive'
      });
      return;
    }

    setIsProcessing(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const finalPrice = await calculatePriceWithMargin(Number(selectedPlan.price), 'data', network);

      if (!wallet || wallet.balance < finalPrice) {
        throw new Error('Insufficient wallet balance');
      }

      const reference = generateTransactionReference();
      const normalizedPhone = normalizePhoneNumber(phone);

      await createTransaction({
        user_id: user.id,
        type: 'data',
        amount: Number(selectedPlan.price),
        fee: finalPrice - Number(selectedPlan.price),
        total_amount: finalPrice,
        reference,
        recipient: normalizedPhone,
        provider: network,
        metadata: {
          network,
          phone: normalizedPhone,
          plan_code: selectedPlan.plan_code,
          plan_name: selectedPlan.plan_name,
          data_amount: selectedPlan.data_amount
        }
      });

      const deductResult = await updateWalletBalance(user.id, finalPrice, 'subtract');
      if (!deductResult.success) {
        throw new Error(deductResult.error || 'Failed to deduct from wallet');
      }

      const gatewayResult = await sendData(network, normalizedPhone, selectedPlan.plan_code);

      if (gatewayResult.success) {
        toast({
          title: 'Data bundle sent successfully',
          description: `${selectedPlan.data_amount} sent to ${normalizedPhone}`,
          duration: 5000
        });

        setPhone('');
        setSelectedPlan(null);
        await loadData();
      } else {
        throw new Error(gatewayResult.error || 'Failed to send data');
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
    { 
      value: 'mtn', 
      label: 'MTN SME', 
      color: 'bg-yellow-500',
      logo: 'https://miaoda-site-img.s3cdn.medo.dev/images/1d60e1df-4eb4-4144-9550-60bd94d82559.jpg'
    },
    { 
      value: 'airtel', 
      label: 'Airtel CG', 
      color: 'bg-red-600',
      logo: 'https://miaoda-site-img.s3cdn.medo.dev/images/d18ac962-8885-434e-b581-2ab38ac3ffcb.jpg'
    },
    { 
      value: 'glo', 
      label: 'Glo', 
      color: 'bg-green-600',
      logo: 'https://miaoda-site-img.s3cdn.medo.dev/images/fd9d2d17-763a-408a-b210-8d16203f921d.jpg'
    },
    { 
      value: '9mobile', 
      label: '9mobile', 
      color: 'bg-emerald-600',
      logo: 'https://miaoda-site-img.s3cdn.medo.dev/images/6d31b462-812a-4856-8e72-3f0057a0886a.jpg'
    }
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
          <h1 className="text-2xl xl:text-4xl font-bold gradient-text">Data Bundles</h1>
          <p className="text-sm xl:text-base text-muted-foreground mt-1">Buy data for all Nigerian networks</p>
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
                <Wifi className="h-5 w-5" />
                Purchase Data Bundle
              </CardTitle>
              <CardDescription>Select network and data plan</CardDescription>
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
                          <img 
                            src={net.logo} 
                            alt={net.label}
                            className="w-6 h-6 object-contain rounded"
                          />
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
              </div>

              <div className="space-y-2">
                <Label>Select Data Plan</Label>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                  {plans.map((plan) => (
                    <Card
                      key={plan.id}
                      className={`cursor-pointer transition-all ${
                        selectedPlan?.id === plan.id
                          ? 'border-primary shadow-md'
                          : 'hover:border-primary/50'
                      }`}
                      onClick={() => setSelectedPlan(plan)}
                    >
                      <CardContent className="p-4">
                        <div className="font-semibold">{plan.data_amount}</div>
                        <div className="text-sm text-muted-foreground">{plan.validity}</div>
                        <div className="text-lg font-bold mt-2">{formatCurrency(Number(plan.price))}</div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <Button
                onClick={handlePurchase}
                disabled={isProcessing || !phone || !selectedPlan}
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
                    Purchase Data Bundle
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
