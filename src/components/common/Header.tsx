import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { supabase } from '@/db/supabase';
import { getCurrentUserProfile, getWalletBalance } from '@/db/api';
import type { Profile } from '@/types/types';
import { Zap, User, LogOut, Shield, Menu, X, Wallet, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import routes from '../../routes';

const Header = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const navigation = routes.filter((route) => route.visible !== false);

  useEffect(() => {
    loadProfile();
    loadBalance();
    
    // Refresh balance every 30 seconds
    const interval = setInterval(loadBalance, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadProfile = async () => {
    try {
      const profileData = await getCurrentUserProfile();
      setProfile(profileData);
    } catch (error) {
      console.error('Error loading profile:', error);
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

  return (
    <>
      {isLowBalance && balance > 0 && (
        <Alert className="rounded-none border-x-0 border-t-0 bg-warning/10 border-warning">
          <AlertCircle className="h-4 w-4 text-warning" />
          <AlertDescription className="text-warning">
            <strong>Low Balance Warning:</strong> Your wallet balance is below ₦5,000. 
            <Link to="/wallet" className="underline ml-2 font-semibold">Fund Wallet</Link>
          </AlertDescription>
        </Alert>
      )}
      
      <header className="bg-sidebar-background border-b border-sidebar-border sticky top-0 z-50 shadow-sm">
        <nav className="container mx-auto px-4 xl:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                <Zap className="w-6 h-6 text-secondary-foreground" />
              </div>
              <span className="text-xl font-bold text-sidebar-foreground hidden xl:inline">
                ZapNG
              </span>
            </Link>

            <div className="hidden xl:flex items-center gap-6">
              {navigation.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    location.pathname === item.path
                      ? 'text-secondary bg-secondary/10'
                      : 'text-sidebar-foreground hover:text-secondary hover:bg-sidebar-accent'
                  }`}
                >
                  {item.name}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-4">
              {profile && (
                <>
                  <Link to="/wallet" className="hidden xl:flex items-center gap-2 px-4 py-2 bg-sidebar-accent rounded-lg hover:bg-sidebar-accent/80 transition-colors">
                    <Wallet className="h-4 w-4 text-sidebar-foreground" />
                    <span className={`font-semibold ${isLowBalance ? 'text-warning' : 'text-sidebar-foreground'}`}>
                      {formatCurrency(balance)}
                    </span>
                  </Link>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="rounded-full text-sidebar-foreground hover:text-secondary hover:bg-sidebar-accent">
                        <User className="h-5 w-5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <DropdownMenuLabel>
                        <div className="flex flex-col space-y-1">
                          <p className="text-sm font-medium">{profile.full_name || 'User'}</p>
                          <p className="text-xs text-muted-foreground">{profile.email || profile.phone}</p>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {profile.role === 'admin' && (
                        <DropdownMenuItem onClick={() => navigate('/admin')}>
                          <Shield className="mr-2 h-4 w-4" />
                          Admin Panel
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => navigate('/settings')}>
                        <User className="mr-2 h-4 w-4" />
                        Settings
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              )}

              <Button
                variant="ghost"
                size="icon"
                className="xl:hidden text-sidebar-foreground"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          {isMenuOpen && (
            <div className="xl:hidden py-4 space-y-2">
              {profile && (
                <div className="px-3 py-2 mb-2 bg-sidebar-accent rounded-md">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-sidebar-foreground">Balance:</span>
                    <span className={`font-semibold ${isLowBalance ? 'text-warning' : 'text-sidebar-foreground'}`}>
                      {formatCurrency(balance)}
                    </span>
                  </div>
                </div>
              )}
              {navigation.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`block px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    location.pathname === item.path
                      ? 'text-secondary bg-secondary/10'
                      : 'text-sidebar-foreground hover:text-secondary hover:bg-sidebar-accent'
                  }`}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          )}
        </nav>
      </header>
    </>
  );
};

export default Header;
