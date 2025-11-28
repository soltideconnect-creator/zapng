import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getCurrentUserWallet, getCurrentUserTransactions } from '@/db/api';
import type { Wallet, Transaction } from '@/types/types';
import { useToast } from '@/hooks/use-toast';
import {
  Smartphone,
  Wifi,
  Zap,
  Tv,
  DollarSign,
  ArrowUpRight,
  TrendingUp,
  Activity,
  Wallet as WalletIcon
} from 'lucide-react';

export default function Dashboard() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [walletData, transactionsData] = await Promise.all([
        getCurrentUserWallet(),
        getCurrentUserTransactions(5)
      ]);

      setWallet(walletData);
      setTransactions(transactionsData);
    } catch (error: any) {
      toast({
        title: 'Error loading dashboard',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const services = [
    {
      title: 'Airtime',
      description: 'MTN, Airtel, Glo, 9mobile',
      icon: Smartphone,
      path: '/airtime',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Data Bundles',
      description: 'SME & CG data plans',
      icon: Wifi,
      path: '/data',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      title: 'Electricity',
      description: 'Pay your power bills',
      icon: Zap,
      path: '/electricity',
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50'
    },
    {
      title: 'Cable TV',
      description: 'DSTV, GOTV, Startimes',
      icon: Tv,
      path: '/cable-tv',
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Betting',
      description: 'Top up betting wallets',
      icon: DollarSign,
      path: '/betting',
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    }
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2
    }).format(amount);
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="container mx-auto p-4 xl:p-8 space-y-6 xl:space-y-8">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between xl:gap-4">
          <div>
            <h1 className="text-2xl xl:text-4xl font-bold gradient-text">Dashboard</h1>
            <p className="text-sm xl:text-base text-muted-foreground mt-1">Manage your VTU services</p>
          </div>
          <Link to="/wallet" className="w-full xl:w-auto">
            <Button size="lg" className="w-full xl:w-auto">
              <WalletIcon className="mr-2 h-4 w-4 xl:h-5 xl:w-5" />
              Top Up Wallet
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 xl:gap-6">
          <Card className="shadow-elegant">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Wallet Balance</CardTitle>
              <WalletIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(wallet?.balance || 0)}</div>
              <p className="text-xs text-muted-foreground mt-1">Available balance</p>
            </CardContent>
          </Card>

          <Card className="shadow-elegant">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{transactions.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Recent activities</p>
            </CardContent>
          </Card>

          <Card className="shadow-elegant">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Month</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(
                  transactions
                    .filter(t => t.status === 'completed')
                    .reduce((sum, t) => sum + Number(t.total_amount), 0)
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Total spent</p>
            </CardContent>
          </Card>
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-6">Quick Services</h2>
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <Link key={service.path} to={service.path}>
                  <Card className="shadow-elegant hover:shadow-glow transition-all duration-300 cursor-pointer group">
                    <CardHeader>
                      <div className={`w-12 h-12 rounded-lg ${service.bgColor} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                        <Icon className={`h-6 w-6 ${service.color}`} />
                      </div>
                      <CardTitle>{service.title}</CardTitle>
                      <CardDescription>{service.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button variant="ghost" className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        Get Started
                        <ArrowUpRight className="ml-2 h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>

        <Card className="shadow-elegant">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>Your latest activities</CardDescription>
              </div>
              <Link to="/transactions">
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {transactions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No transactions yet</p>
                <p className="text-sm mt-1">Start using our services to see your transaction history</p>
              </div>
            ) : (
              <div className="space-y-4">
                {transactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1">
                      <p className="font-medium">{getTransactionTypeLabel(transaction.type)}</p>
                      <p className="text-sm text-muted-foreground">
                        {transaction.recipient || transaction.reference}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(transaction.created_at).toLocaleString('en-NG')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{formatCurrency(Number(transaction.total_amount))}</p>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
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
