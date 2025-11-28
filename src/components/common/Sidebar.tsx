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
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

const Sidebar = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [collapsed, setCollapsed] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const location = useLocation();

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
  ];

  const settingsItems = [
    { path: '/settings/profile', label: 'Profile' },
    { path: '/settings/password', label: 'Password' },
    { path: '/settings/pin', label: 'Transaction PIN' },
    { path: '/settings/pricing', label: 'My Pricing' },
  ];

  return (
    <div
      className={cn(
        'hidden xl:flex bg-sidebar-background border-r border-sidebar-border h-screen sticky top-0 flex-col transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Header */}
      <div className="p-4 border-b border-sidebar-border flex items-center justify-between">
        {!collapsed && (
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
              <Zap className="w-6 h-6 text-secondary-foreground" />
            </div>
            <span className="text-xl font-bold text-sidebar-foreground">
              ZapNG
            </span>
          </Link>
        )}
        {collapsed && (
          <Link to="/" className="flex items-center justify-center w-full">
            <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
              <Zap className="w-6 h-6 text-secondary-foreground" />
            </div>
          </Link>
        )}
      </div>

      {/* User Info & Balance */}
      {profile && (
        <div className="p-4 border-b border-sidebar-border">
          {!collapsed ? (
            <>
              <div className="mb-2">
                <p className="text-sm font-medium text-sidebar-foreground truncate">
                  {profile.full_name || 'User'}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {profile.email || profile.phone}
                </p>
              </div>
              <div className="bg-sidebar-accent rounded-lg p-3">
                <p className="text-xs text-muted-foreground mb-1">Wallet Balance</p>
                <p className={cn(
                  'text-lg font-bold',
                  isLowBalance ? 'text-warning' : 'text-sidebar-foreground'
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
            </>
          ) : (
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 rounded-full bg-sidebar-accent flex items-center justify-center">
                <span className="text-sm font-bold text-sidebar-foreground">
                  {profile.full_name?.charAt(0) || 'U'}
                </span>
              </div>
            </div>
          )}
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
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors',
                  isActive
                    ? 'bg-secondary text-secondary-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-secondary',
                  collapsed && 'justify-center'
                )}
                title={collapsed ? item.label : undefined}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                {!collapsed && (
                  <span className="text-sm font-medium">{item.label}</span>
                )}
              </Link>
            );
          })}

          {/* Settings Dropdown */}
          {!collapsed && (
            <div>
              <button
                onClick={() => setSettingsOpen(!settingsOpen)}
                className={cn(
                  'w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg transition-colors',
                  location.pathname.startsWith('/settings')
                    ? 'bg-secondary text-secondary-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-secondary'
                )}
              >
                <div className="flex items-center gap-3">
                  <Settings className="h-5 w-5 flex-shrink-0" />
                  <span className="text-sm font-medium">Settings</span>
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
                          'block px-3 py-2 rounded-lg text-sm transition-colors',
                          isActive
                            ? 'bg-secondary/50 text-secondary-foreground font-medium'
                            : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-secondary'
                        )}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {collapsed && (
            <Link
              to="/settings/profile"
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors justify-center',
                location.pathname.startsWith('/settings')
                  ? 'bg-secondary text-secondary-foreground'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-secondary'
              )}
              title="Settings"
            >
              <Settings className="h-5 w-5 flex-shrink-0" />
            </Link>
          )}
        </div>
      </nav>

      {/* Collapse Toggle */}
      <div className="p-2 border-t border-sidebar-border">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center p-2 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="h-5 w-5" />
          ) : (
            <ChevronLeft className="h-5 w-5" />
          )}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;

