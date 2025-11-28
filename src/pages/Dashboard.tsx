import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getCurrentUserWallet, getCurrentUserTransactions } from '@/db/api';
import type { Wallet, Transaction } from '@/types/types';
import { useToast } from '@/hooks/use-toast';
import WhatsAppButton from '@/components/common/WhatsAppButton';
import { AIPricingBanner } from '@/components/ai/AIPricingBanner';
import { PredictiveAnalyticsWidget } from '@/components/ai/PredictiveAnalyticsWidget';
import { SmartPortRoutingIndicator } from '@/components/ai/SmartPortRoutingIndicator';
import {
  Smartphone,
  Wifi,
  Zap,
  Tv,
  DollarSign,
  GraduationCap,
  ArrowUpRight,
  TrendingUp,
  Activity,
  Wallet as WalletIcon,
  RefreshCw,
  CheckCircle,
  Users,
  BarChart3
} from 'lucide-react';

export default function Dashboard() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadDashboardData();
    
    // Auto-refresh every 10 seconds
    const interval = setInterval(() => {
      loadDashboardData(true);
    }, 10000);
    
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async (silent = false) => {
    if (!silent) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }

    try {
      const [walletData, transactionsData] = await Promise.all([
        getCurrentUserWallet(),
        getCurrentUserTransactions(5)
      ]);

      setWallet(walletData);
      setTransactions(transactionsData);
    } catch (error: any) {
      if (!silent) {
        toast({
          title: 'Error loading dashboard',
          description: error.message,
          variant: 'destructive'
        });
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const services = [
    {
      title: 'Airtime',
      description: 'MTN, Airtel, Glo, 9mobile',
      icon: Smartphone,
      path: '/airtime',
      gradient: 'from-blue-500 to-blue-600'
    },
    {
      title: 'Data Bundles',
      description: 'SME & CG data plans',
      icon: Wifi,
      path: '/data',
      gradient: 'from-purple-500 to-purple-600'
    },
    {
      title: 'Electricity',
      description: 'Pay your power bills',
      icon: Zap,
      path: '/electricity',
      gradient: 'from-yellow-500 to-yellow-600'
    },
    {
      title: 'Cable TV',
      description: 'DSTV, GOTV, Startimes',
      icon: Tv,
      path: '/cable-tv',
      gradient: 'from-green-500 to-green-600'
    },
    {
      title: 'Betting',
      description: 'Top up betting wallets',
      icon: DollarSign,
      path: '/betting',
      gradient: 'from-red-500 to-red-600'
    },
    {
      title: 'Exam Pins',
      description: 'WAEC, NECO, NABTEB, JAMB',
      icon: GraduationCap,
      path: '/exam-pins',
      gradient: 'from-indigo-500 to-indigo-600'
    }
  ];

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
      airtime: 'Airtime',
      data: 'Data Bundle',
      electricity: 'Electricity',
      cable_tv: 'Cable TV',
      betting: 'Betting'
    };
    return labels[type] || type;
  };

  // Calculate stats
  const todayTransactions = transactions.filter(t => {
    const today = new Date().toDateString();
    const txDate = new Date(t.created_at).toDateString();
    return today === txDate && t.status === 'completed';
  });

  const todaySales = todayTransactions.reduce((sum, t) => sum + Number(t.total_amount), 0);

  const thisMonthTransactions = transactions.filter(t => {
    const now = new Date();
    const txDate = new Date(t.created_at);
    return txDate.getMonth() === now.getMonth() && 
           txDate.getFullYear() === now.getFullYear() &&
           t.status === 'completed';
  });

  const thisMonthSales = thisMonthTransactions.reduce((sum, t) => sum + Number(t.total_amount), 0);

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
      {/* WhatsApp Floating Button */}
      <WhatsAppButton />

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white">
        <div className="container mx-auto px-4 xl:px-8 py-12 xl:py-16">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-sm">
              <Zap className="h-4 w-4" />
              <span>Nigeria's #1 VTU Platform</span>
            </div>
            
            <h1 className="text-3xl xl:text-5xl font-bold leading-tight">
              ZapNG — Nigeria's Fastest VTU & Bills API ⚡
            </h1>
            
            <p className="text-lg xl:text-xl text-white/90 max-w-2xl mx-auto">
              Power your website with FREE VTU API forever
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <Link to="/api/docs">
                <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                  <Zap className="mr-2 h-5 w-5" />
                  Get Free API Access
                </Button>
              </Link>
              <Link to="/services">
                <Button size="lg" variant="outline" className="w-full sm:w-auto bg-white/10 hover:bg-white/20 text-white border-white/30">
                  Browse Services
                  <ArrowUpRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 border-t border-white/20 mt-8">
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-white" />
                  <span className="text-2xl font-bold">10,000+</span>
                </div>
                <p className="text-sm text-white/80">Transactions Daily</p>
              </div>
              
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-white" />
                  <span className="text-2xl font-bold">100%</span>
                </div>
                <p className="text-sm text-white/80">Uptime (SIM Gateway)</p>
              </div>
              
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-white" />
                  <span className="text-2xl font-bold">500+</span>
                </div>
                <p className="text-sm text-white/80">Active Resellers</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto p-4 xl:p-8 space-y-6 xl:space-y-8">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between xl:gap-4">
          <div>
            <h1 className="text-2xl xl:text-4xl font-bold gradient-text">Dashboard</h1>
            <p className="text-sm xl:text-base text-muted-foreground mt-1">
              Manage your VTU services
              {isRefreshing && (
                <span className="ml-2 inline-flex items-center gap-1 text-xs">
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  Updating...
                </span>
              )}
            </p>
          </div>
          <Link to="/wallet" className="w-full xl:w-auto">
            <Button size="lg" className="w-full xl:w-auto">
              <WalletIcon className="mr-2 h-4 w-4 xl:h-5 xl:w-5" />
              Top Up Wallet
            </Button>
          </Link>
        </div>

        {/* Stats Cards with Glow Effect */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 xl:gap-6">
          <Card className="shadow-elegant hover:shadow-glow transition-all duration-300 bg-gradient-to-br from-secondary/10 to-secondary/5">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Sales</CardTitle>
              <TrendingUp className="h-4 w-4 text-secondary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-secondary">{formatCurrency(todaySales)}</div>
              <p className="text-xs text-muted-foreground mt-1">{todayTransactions.length} transactions</p>
            </CardContent>
          </Card>

          <Card className="shadow-elegant hover:shadow-glow transition-all duration-300 bg-gradient-to-br from-primary/10 to-primary/5">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Month</CardTitle>
              <Activity className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{formatCurrency(thisMonthSales)}</div>
              <p className="text-xs text-muted-foreground mt-1">{thisMonthTransactions.length} transactions</p>
            </CardContent>
          </Card>

          <Card className="shadow-elegant hover:shadow-glow transition-all duration-300 bg-gradient-to-br from-green-500/10 to-green-500/5">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Wallet Balance</CardTitle>
              <WalletIcon className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{formatCurrency(wallet?.balance || 0)}</div>
              <p className="text-xs text-muted-foreground mt-1">Available balance</p>
            </CardContent>
          </Card>

          <Card className="shadow-elegant hover:shadow-glow transition-all duration-300 bg-gradient-to-br from-orange-500/10 to-orange-500/5">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Activity className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">1</div>
              <p className="text-xs text-muted-foreground mt-1">Active account</p>
            </CardContent>
          </Card>
        </div>

        {/* AI Features Section */}
        <div className="space-y-6">
          {/* AI Pricing Alerts */}
          <AIPricingBanner />

          {/* AI Widgets Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <PredictiveAnalyticsWidget />
            <SmartPortRoutingIndicator />
          </div>
        </div>

        {/* Quick Services */}
        <div>
          <h2 className="text-xl xl:text-2xl font-bold mb-4 xl:mb-6">Quick Services</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 xl:gap-6">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <Link key={service.path} to={service.path}>
                  <Card className="shadow-elegant hover:shadow-glow transition-all duration-300 cursor-pointer group overflow-hidden">
                    <div className={`h-2 bg-gradient-to-r ${service.gradient}`} />
                    <CardHeader>
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${service.gradient} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                          <Icon className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{service.title}</CardTitle>
                          <CardDescription className="text-xs">{service.description}</CardDescription>
                        </div>
                      </div>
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

        {/* Recent Transactions - Real-time Feed */}
        <Card className="shadow-elegant">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  Recent Transactions
                  {isRefreshing && <RefreshCw className="h-4 w-4 animate-spin text-muted-foreground" />}
                </CardTitle>
                <CardDescription>Last 5 transactions (auto-updates every 10s)</CardDescription>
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
              <div className="space-y-3">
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
                            ? 'bg-green-100 text-green-700'
                            : transaction.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-red-100 text-red-700'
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

