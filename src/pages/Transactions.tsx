import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getCurrentUserTransactions } from '@/db/api';
import type { Transaction } from '@/types/types';
import { useToast } from '@/hooks/use-toast';
import { Download, Activity } from 'lucide-react';

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      const data = await getCurrentUserTransactions(100);
      setTransactions(data);
    } catch (error: any) {
      toast({
        title: 'Error loading transactions',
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

  const getTransactionTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      wallet_topup: 'Wallet Top-up',
      airtime: 'Airtime',
      data: 'Data Bundle',
      electricity: 'Electricity',
      cable_tv: 'Cable TV',
      betting: 'Betting'
    };
    return labels[type] || type;
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Type', 'Amount', 'Fee', 'Total', 'Status', 'Reference', 'Recipient'];
    const rows = transactions.map(t => [
      new Date(t.created_at).toLocaleString('en-NG'),
      getTransactionTypeLabel(t.type),
      t.amount,
      t.fee,
      t.total_amount,
      t.status,
      t.reference,
      t.recipient || 'N/A'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: 'Export successful',
      description: 'Transactions exported to CSV'
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading transactions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="container mx-auto p-4 xl:p-8 space-y-6 xl:space-y-8">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between xl:gap-4">
          <div>
            <h1 className="text-2xl xl:text-4xl font-bold gradient-text">Transactions</h1>
            <p className="text-sm xl:text-base text-muted-foreground mt-1">View your transaction history</p>
          </div>
          <Button onClick={exportToCSV} disabled={transactions.length === 0} className="w-full xl:w-auto">
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>

        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle>Transaction History</CardTitle>
            <CardDescription>All your transactions</CardDescription>
          </CardHeader>
          <CardContent>
            {transactions.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Activity className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg">No transactions yet</p>
                <p className="text-sm mt-2">Your transaction history will appear here</p>
              </div>
            ) : (
              <div className="space-y-3">
                {transactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex flex-col xl:flex-row xl:items-center xl:justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors gap-2"
                  >
                    <div className="flex-1">
                      <p className="font-semibold">{getTransactionTypeLabel(transaction.type)}</p>
                      <p className="text-sm text-muted-foreground">
                        {transaction.recipient || transaction.reference}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(transaction.created_at).toLocaleString('en-NG')}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-bold">{formatCurrency(Number(transaction.total_amount))}</p>
                        {transaction.fee > 0 && (
                          <p className="text-xs text-muted-foreground">Fee: {formatCurrency(Number(transaction.fee))}</p>
                        )}
                      </div>
                      <span
                        className={`text-xs px-3 py-1 rounded-full whitespace-nowrap ${
                          transaction.status === 'completed'
                            ? 'bg-success/10 text-success'
                            : transaction.status === 'pending'
                            ? 'bg-yellow-500/10 text-yellow-600'
                            : 'bg-destructive/10 text-destructive'
                        }`}
                      >
                        {transaction.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
