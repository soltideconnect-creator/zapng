import { useEffect, useState } from 'react';
import { TrendingUp, AlertTriangle, Clock, Wallet, Sparkles } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { calculateWalletPrediction } from '@/db/api';
import { supabase } from '@/db/supabase';
import { toast } from 'sonner';
import type { WalletPrediction } from '@/types/types';

export function PredictiveAnalyticsWidget() {
  const [prediction, setPrediction] = useState<WalletPrediction | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPrediction();
  }, []);

  const loadPrediction = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const data = await calculateWalletPrediction(user.id);
      setPrediction(data);
    } catch (error) {
      console.error('Failed to load wallet prediction:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <Card className="border-2 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Wallet Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!prediction) return null;

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical':
        return 'text-red-600';
      case 'high':
        return 'text-orange-600';
      case 'medium':
        return 'text-yellow-600';
      default:
        return 'text-green-600';
    }
  };

  const getUrgencyIcon = (urgency: string) => {
    switch (urgency) {
      case 'critical':
      case 'high':
        return <AlertTriangle className="h-5 w-5" />;
      case 'medium':
        return <Clock className="h-5 w-5" />;
      default:
        return <TrendingUp className="h-5 w-5" />;
    }
  };

  const getUrgencyMessage = () => {
    if (!prediction.predicted_runout_hours) {
      return "You're all set! Your wallet has sufficient funds.";
    }

    const hours = prediction.predicted_runout_hours;
    if (hours < 6) {
      return `⚠️ Critical: You'll run out of wallet in ${hours.toFixed(1)} hours!`;
    } else if (hours < 24) {
      return `⚠️ Warning: You'll run out of wallet in ${hours.toFixed(1)} hours`;
    } else if (hours < 72) {
      return `ℹ️ Notice: You'll run out of wallet in ${(hours / 24).toFixed(1)} days`;
    } else {
      return `✅ Good: You have ${(hours / 24).toFixed(0)} days of wallet remaining`;
    }
  };

  const getProgressValue = () => {
    if (!prediction.predicted_runout_hours) return 100;
    const maxHours = 168; // 7 days
    return Math.min((prediction.predicted_runout_hours / maxHours) * 100, 100);
  };

  return (
    <Card className="border-2 border-primary/20 bg-gradient-to-br from-background to-primary/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          AI Wallet Insights
        </CardTitle>
        <CardDescription>
          Predictive analytics based on your last 30 days
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50">
          <div className={`${getUrgencyColor(prediction.urgency)}`}>
            {getUrgencyIcon(prediction.urgency)}
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">{getUrgencyMessage()}</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Wallet Health</span>
            <span className={`font-semibold ${getUrgencyColor(prediction.urgency)}`}>
              {prediction.urgency.toUpperCase()}
            </span>
          </div>
          <Progress value={getProgressValue()} className="h-2" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Current Balance</p>
            <p className="text-lg font-bold">
              ₦{prediction.current_balance.toLocaleString()}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Daily Avg Spend</p>
            <p className="text-lg font-bold">
              ₦{prediction.daily_average_spend.toLocaleString()}
            </p>
          </div>
        </div>

        {prediction.urgency !== 'low' && (
          <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
            <div className="flex items-start gap-3">
              <Wallet className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-primary mb-1">
                  Recommended Top-up
                </p>
                <p className="text-2xl font-bold mb-2">
                  ₦{prediction.recommended_topup.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground mb-3">
                  This will cover approximately 3 days of transactions
                </p>
                <Button
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    toast.info('Redirecting to fund wallet...');
                    window.location.href = '/wallet';
                  }}
                >
                  Fund Wallet Now
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="text-xs text-muted-foreground text-center pt-2 border-t">
          <p>AI prediction updates every hour</p>
        </div>
      </CardContent>
    </Card>
  );
}
