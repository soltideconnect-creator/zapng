import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Wallet,
  ShoppingBag,
  History,
  Settings
} from 'lucide-react';
import { cn } from '@/lib/utils';

const MobileNav = () => {
  const location = useLocation();

  const mobileMenuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Home' },
    { path: '/services', icon: ShoppingBag, label: 'Services' },
    { path: '/wallet', icon: Wallet, label: 'Wallet' },
    { path: '/transactions', icon: History, label: 'History' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="xl:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50 shadow-lg">
      <nav className="flex justify-around items-center h-16 px-2">
        {mobileMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition-colors flex-1',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className={cn(
                'h-5 w-5',
                isActive && 'text-primary'
              )} />
              <span className={cn(
                'text-xs font-medium',
                isActive && 'text-primary'
              )}>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default MobileNav;
