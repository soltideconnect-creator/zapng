import { useEffect, useState } from 'react';
import { X, TrendingDown, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { getUserNotifications, markNotificationAsRead } from '@/db/api';
import { supabase } from '@/db/supabase';
import type { AINotification } from '@/types/types';

export function AIPricingBanner() {
  const [priceAlerts, setPriceAlerts] = useState<AINotification[]>([]);
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<number>>(new Set());

  useEffect(() => {
    loadPriceAlerts();

    const channel = supabase
      .channel('price-alerts')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'ai_notifications',
          filter: 'notification_type=eq.price_drop',
        },
        (payload) => {
          setPriceAlerts((prev) => [payload.new as AINotification, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const loadPriceAlerts = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const notifications = await getUserNotifications(user.id);
      const alerts = notifications.filter(
        (n) => n.notification_type === 'price_drop' && !n.is_read
      );
      setPriceAlerts(alerts);
    } catch (error) {
      console.error('Failed to load price alerts:', error);
    }
  };

  const handleDismiss = async (alertId: number) => {
    try {
      await markNotificationAsRead(alertId);
      setDismissedAlerts((prev) => new Set(prev).add(alertId));
      setPriceAlerts((prev) => prev.filter((a) => a.id !== alertId));
    } catch (error) {
      console.error('Failed to dismiss alert:', error);
    }
  };

  const visibleAlerts = priceAlerts.filter((alert) => !dismissedAlerts.has(alert.id));

  if (visibleAlerts.length === 0) return null;

  return (
    <div className="space-y-2">
      {visibleAlerts.slice(0, 3).map((alert) => (
        <Alert
          key={alert.id}
          className="border-2 border-primary/30 bg-gradient-to-r from-primary/5 to-primary-glow/5"
        >
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-0.5">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                <TrendingDown className="h-4 w-4 text-primary" />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <AlertTitle className="flex items-center gap-2 text-base font-semibold">
                <Sparkles className="h-4 w-4 text-primary" />
                {alert.title}
              </AlertTitle>
              <AlertDescription className="mt-1 text-sm">
                {alert.message}
              </AlertDescription>
              {alert.metadata && (
                <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                  <span>
                    Old: ₦{Number(alert.metadata.old_price).toFixed(0)}
                  </span>
                  <span className="text-primary font-semibold">
                    New: ₦{Number(alert.metadata.new_price).toFixed(0)}
                  </span>
                  <span className="text-green-600 font-semibold">
                    Save ₦{Number(alert.metadata.price_drop).toFixed(0)} (
                    {Number(alert.metadata.percentage_drop).toFixed(1)}% off)
                  </span>
                </div>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleDismiss(alert.id)}
              className="flex-shrink-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </Alert>
      ))}
    </div>
  );
}
