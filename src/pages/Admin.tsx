import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getAllProfiles, getProfitMargins, updateProfitMargin, getAllTransactions } from '@/db/api';
import { getCurrentUserProfile } from '@/db/api';
import type { Profile, ProfitMargin, Transaction } from '@/types/types';
import { useToast } from '@/hooks/use-toast';
import { Shield, Users, TrendingUp, Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AdminPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [users, setUsers] = useState<Profile[]>([]);
  const [margins, setMargins] = useState<ProfitMargin[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      const currentProfile = await getCurrentUserProfile();
      
      if (!currentProfile || currentProfile.role !== 'admin') {
        toast({
          title: 'Access denied',
          description: 'You do not have admin privileges',
          variant: 'destructive'
        });
        navigate('/');
        return;
      }

      setProfile(currentProfile);

      const [usersData, marginsData, transactionsData] = await Promise.all([
        getAllProfiles(),
        getProfitMargins(),
        getAllTransactions(50)
      ]);

      setUsers(usersData);
      setMargins(marginsData);
      setTransactions(transactionsData);
    } catch (error: any) {
      toast({
        title: 'Error loading admin data',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateMargin = async (marginId: string, newValue: number) => {
    if (newValue < 5 || newValue > 30) {
      toast({
        title: 'Invalid margin',
        description: 'Profit margin must be between 5% and 30%',
        variant: 'destructive'
      });
      return;
    }

    try {
      await updateProfitMargin(marginId, newValue);
      toast({
        title: 'Margin updated',
        description: 'Profit margin updated successfully'
      });
      await loadAdminData();
    } catch (error: any) {
      toast({
        title: 'Update failed',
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

  const getServiceTypeLabel = (type: string) => {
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
          <p className="text-muted-foreground">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="container mx-auto p-4 xl:p-8 space-y-6 xl:space-y-8">
        <div className="flex items-center gap-3">
          <Shield className="h-6 w-6 xl:h-8 xl:w-8 text-primary" />
          <div>
            <h1 className="text-2xl xl:text-4xl font-bold gradient-text">Admin Dashboard</h1>
            <p className="text-sm xl:text-base text-muted-foreground mt-1">Manage platform settings and users</p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 xl:gap-6">
          <Card className="shadow-elegant">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.length}</div>
            </CardContent>
          </Card>

          <Card className="shadow-elegant">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{transactions.length}</div>
            </CardContent>
          </Card>

          <Card className="shadow-elegant">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(
                  transactions
                    .filter(t => t.status === 'completed')
                    .reduce((sum, t) => sum + Number(t.fee), 0)
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle>Profit Margin Settings</CardTitle>
            <CardDescription>Configure profit margins for each service (5% - 30%)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {margins.map((margin) => (
                <div key={margin.id} className="flex flex-col xl:flex-row xl:items-center gap-4 p-4 border rounded-lg">
                  <div className="flex-1">
                    <p className="font-semibold">{getServiceTypeLabel(margin.service_type)}</p>
                    <p className="text-sm text-muted-foreground">
                      Current margin: {margin.margin_percentage}%
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min="5"
                      max="30"
                      step="0.5"
                      defaultValue={margin.margin_percentage}
                      className="w-24"
                      id={`margin-${margin.id}`}
                    />
                    <Button
                      onClick={() => {
                        const input = document.getElementById(`margin-${margin.id}`) as HTMLInputElement;
                        handleUpdateMargin(margin.id, parseFloat(input.value));
                      }}
                      size="sm"
                    >
                      Update
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle>Registered Users</CardTitle>
            <CardDescription>All platform users</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {users.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-semibold">{user.full_name || 'N/A'}</p>
                    <p className="text-sm text-muted-foreground">{user.email || user.phone}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Joined: {new Date(user.created_at).toLocaleDateString('en-NG')}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs ${
                      user.role === 'admin'
                        ? 'bg-primary/10 text-primary'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {user.role}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
