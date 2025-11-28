import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getCurrentUserProfile, getWalletBalance } from '@/db/api';
import type { Profile } from '@/types/types';
import {
  Zap,
  LayoutDashboard,
  Wallet,
  ShoppingBag,
  History,
  Code,
  BookOpen,
  Settings,
  ChevronDown,
  ChevronUp,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

const Sidebar = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    loadProfile();
    loadBalance();
    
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const isLowBalance = balance < 5000;

  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/services', icon: ShoppingBag, label: 'Services' },
    { path: '/wallet', icon: Wallet, label: 'Fund Wallet' },
    { path: '/transactions', icon: History, label: 'Transaction History' },
    { path: '/api-access', icon: Code, label: 'API Access' },
    { path: '/api/docs', icon: BookOpen, label: 'API Documentation' },
  ];

  const settingsItems = [
    { path: '/settings/profile', label: 'Profile' },
    { path: '/settings/password', label: 'Password' },
    { path: '/settings/pin', label: 'Transaction PIN' },
    { path: '/settings/pricing', label: 'My Pricing' },
  ];

  return (
    <div className="hidden xl:flex bg-card border-r border-border h-screen sticky top-0 flex-col transition-all duration-300 shadow-lg w-64 z-40">
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between bg-gradient-to-r from-primary to-primary-glow">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center shadow-lg">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-white">
            ZapNG
          </span>
        </Link>
      </div>

      {/* User Info & Balance */}
      {profile && (
        <div className="p-4 border-b border-border bg-muted/30">
          <div className="mb-2">
            <p className="text-sm font-medium text-foreground truncate">
              {profile.full_name || 'User'}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {profile.email || profile.phone}
            </p>
          </div>
          <div className="bg-gradient-to-br from-green-500/10 to-green-500/5 border border-green-200 rounded-lg p-3">
            <p className="text-xs text-muted-foreground mb-1">Wallet Balance</p>
            <p className={cn(
              'text-lg font-bold',
              isLowBalance ? 'text-warning' : 'text-green-600'
            )}>
              {formatCurrency(balance)}
            </p>
            {isLowBalance && (
              <div className="flex items-center gap-1 mt-2 text-xs text-warning">
                <AlertCircle className="h-3 w-3" />
                <span>Low balance</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Navigation Menu */}
      <nav className="flex-1 overflow-y-auto p-2">
        <div className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all font-medium',
                  isActive
                    ? 'bg-primary text-white shadow-lg'
                    : 'text-foreground hover:bg-muted hover:text-primary'
                )}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                <span className="text-sm">{item.label}</span>
              </Link>
            );
          })}

          {/* Settings Dropdown */}
          <div>
            <button
              onClick={() => setSettingsOpen(!settingsOpen)}
              className={cn(
                'w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg transition-all font-medium',
                location.pathname.startsWith('/settings')
                  ? 'bg-primary text-white shadow-lg'
                  : 'text-foreground hover:bg-muted hover:text-primary'
              )}
            >
              <div className="flex items-center gap-3">
                <Settings className="h-5 w-5 flex-shrink-0" />
                <span className="text-sm">Settings</span>
              </div>
              {settingsOpen ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
            
            {settingsOpen && (
              <div className="ml-8 mt-1 space-y-1">
                {settingsItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={cn(
                        'block px-3 py-2 rounded-lg text-sm transition-all',
                        isActive
                          ? 'bg-primary/20 text-primary font-semibold'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;
