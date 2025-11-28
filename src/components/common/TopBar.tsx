import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/db/supabase';
import { getCurrentUserProfile, getWalletBalance } from '@/db/api';
import type { Profile } from '@/types/types';
import { LogOut, AlertCircle } from 'lucide-react';

const TopBar = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
    
    // Refresh balance every 30 seconds
    const interval = setInterval(loadBalance, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [profileData, balanceData] = await Promise.all([
        getCurrentUserProfile(),
        getWalletBalance()
      ]);
      setProfile(profileData);
      setBalance(balanceData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const loadBalance = async () => {
    try {
      const balanceData = await getWalletBalance();
      setBalance(balanceData);
    } catch (error) {
      console.error('Error loading balance:', error);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const isLowBalance = balance < 5000;
  const firstName = profile?.full_name?.split(' ')[0] || 'User';

  return (
    <>
      {/* Low Balance Banner */}
      {isLowBalance && (
        <Alert className="sticky top-0 z-50 rounded-none border-0 border-b bg-destructive text-destructive-foreground">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between w-full">
            <span className="font-medium">
              ⚠️ Low Balance Alert: Your wallet balance is below ₦5,000. Please top up to continue transactions.
            </span>
            <Button
              size="sm"
              variant="outline"
              className="ml-4 bg-white text-destructive hover:bg-white/90"
              onClick={() => navigate('/wallet')}
            >
              Top Up Now
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Top Bar */}
      <div className="hidden xl:flex items-center justify-between px-6 py-4 bg-sidebar-background border-b border-sidebar-border">
        <div className="flex-1" />
        
        <div className="flex items-center gap-6">
          {/* Greeting & Balance */}
          <div className="text-right">
            <p className="text-sm text-muted-foreground">
              Hello, <span className="font-semibold text-foreground">{firstName}</span>
            </p>
            <p className="text-lg font-bold text-secondary">
              {formatCurrency(balance)}
            </p>
          </div>

          {/* Logout Button */}
          <Button
            onClick={handleLogout}
            variant="destructive"
            size="sm"
            className="gap-2"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    </>
  );
};

export default TopBar;
