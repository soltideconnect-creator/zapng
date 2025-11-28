import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Wallet,
  Phone,
  History,
  Settings
} from 'lucide-react';
import { cn } from '@/lib/utils';

const MobileNav = () => {
  const location = useLocation();

  const mobileMenuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Home' },
    { path: '/wallet', icon: Wallet, label: 'Wallet' },
    { path: '/airtime', icon: Phone, label: 'Services' },
    { path: '/transactions', icon: History, label: 'History' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="xl:hidden fixed bottom-0 left-0 right-0 bg-sidebar-background border-t border-sidebar-border z-50">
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
                  ? 'text-secondary'
                  : 'text-sidebar-foreground/70 hover:text-sidebar-foreground'
              )}
            >
              <Icon className={cn(
                'h-5 w-5',
                isActive && 'text-secondary'
              )} />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default MobileNav;
