import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/db/supabase';
import type { Transaction } from '@/types/types';
import { CheckCircle, Home, Share2, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function TransactionSuccess() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadTransaction(id);
    }
  }, [id]);

  const loadTransaction = async (txId: string) => {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('id', txId)
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error('Transaction not found');

      setTransaction(data);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
      navigate('/');
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getTransactionTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      wallet_topup: 'Wallet Top-up',
      airtime: 'Airtime Purchase',
      data: 'Data Bundle',
      electricity: 'Electricity Payment',
      cable_tv: 'Cable TV Subscription',
      betting: 'Betting Wallet Top-up'
    };
    return labels[type] || type;
  };

  const handleShareWhatsApp = () => {
    if (!transaction) return;

    const message = `✅ Transaction Successful!\n\n` +
      `Type: ${getTransactionTypeLabel(transaction.type)}\n` +
      `Amount: ${formatCurrency(Number(transaction.total_amount))}\n` +
      `Reference: ${transaction.reference}\n` +
      `${transaction.recipient ? `Recipient: ${transaction.recipient}\n` : ''}` +
      `Date: ${new Date(transaction.created_at).toLocaleString('en-NG')}\n\n` +
      `Powered by ZapNG 🚀`;

    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading transaction details...</p>
        </div>
      </div>
    );
  }

  if (!transaction) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-500/5 via-background to-green-500/10 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-6">
        {/* Success Icon */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-green-100 mb-4 animate-bounce">
            <CheckCircle className="h-16 w-16 text-green-600" />
          </div>
          <h1 className="text-3xl xl:text-4xl font-bold text-green-600 mb-2">
            Transaction Successful! 🎉
          </h1>
          <p className="text-muted-foreground">
            Your transaction has been completed successfully
          </p>
        </div>

        {/* Transaction Details Card */}
        <Card className="shadow-elegant">
          <CardHeader className="bg-gradient-to-r from-green-500/10 to-green-500/5">
            <CardTitle className="text-center">Transaction Details</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Transaction Type</p>
                <p className="font-semibold">{getTransactionTypeLabel(transaction.type)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700">
                  {transaction.status}
                </span>
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Amount</p>
                  <p className="font-semibold">{formatCurrency(Number(transaction.amount))}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Fee</p>
                  <p className="font-semibold">{formatCurrency(Number(transaction.fee))}</p>
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="bg-primary/5 p-4 rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">Total Amount Paid</p>
                <p className="text-2xl font-bold text-primary">
                  {formatCurrency(Number(transaction.total_amount))}
                </p>
              </div>
            </div>

            {transaction.recipient && (
              <div className="border-t pt-4">
                <p className="text-sm text-muted-foreground">Recipient</p>
                <p className="font-semibold">{transaction.recipient}</p>
              </div>
            )}

            {transaction.provider && (
              <div className="border-t pt-4">
                <p className="text-sm text-muted-foreground">Provider</p>
                <p className="font-semibold uppercase">{transaction.provider}</p>
              </div>
            )}

            <div className="border-t pt-4">
              <p className="text-sm text-muted-foreground">Reference Number</p>
              <p className="font-mono text-sm font-semibold">{transaction.reference}</p>
            </div>

            <div className="border-t pt-4">
              <p className="text-sm text-muted-foreground">Date & Time</p>
              <p className="font-semibold">
                {new Date(transaction.created_at).toLocaleString('en-NG', {
                  dateStyle: 'full',
                  timeStyle: 'short'
                })}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button
            onClick={() => navigate('/')}
            size="lg"
            className="w-full"
          >
            <Home className="mr-2 h-5 w-5" />
            Back to Dashboard
          </Button>
          <Button
            onClick={handleShareWhatsApp}
            size="lg"
            variant="outline"
            className="w-full"
          >
            <Share2 className="mr-2 h-5 w-5" />
            Share on WhatsApp
          </Button>
        </div>

        {/* Additional Info */}
        <Card className="bg-muted/50">
          <CardContent className="pt-6">
            <p className="text-sm text-center text-muted-foreground">
              Keep this reference number for your records. You can view all your transactions in the Transaction History page.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
