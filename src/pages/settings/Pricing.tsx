import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { getCurrentUserProfile } from '@/db/api';
import { supabase } from '@/db/supabase';
import type { Profile } from '@/types/types';
import { DollarSign, Loader2, TrendingUp } from 'lucide-react';

export default function PricingSettings() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const [margins, setMargins] = useState({
    airtime: 0,
    data: 0,
    electricity: 0,
    cable_tv: 0,
    betting: 0
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await getCurrentUserProfile();
      setProfile(data);
      
      // Load existing margins
      setMargins({
        airtime: data.margin_airtime || 0,
        data: data.margin_data || 0,
        electricity: data.margin_electricity || 0,
        cable_tv: data.margin_cable_tv || 0,
        betting: data.margin_betting || 0
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate margins (₦2 - ₦20)
    const invalidMargins = Object.entries(margins).filter(
      ([_, value]) => value < 2 || value > 20
    );

    if (invalidMargins.length > 0) {
      toast({
        title: 'Error',
        description: 'All margins must be between ₦2 and ₦20',
        variant: 'destructive'
      });
      return;
    }

    setIsSaving(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          margin_airtime: margins.airtime,
          margin_data: margins.data,
          margin_electricity: margins.electricity,
          margin_cable_tv: margins.cable_tv,
          margin_betting: margins.betting
        })
        .eq('id', profile?.id);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Pricing margins updated successfully'
      });

      await loadProfile();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="container mx-auto p-4 xl:p-8 max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl xl:text-3xl font-bold gradient-text">My Pricing / Margins</h1>
          <p className="text-sm xl:text-base text-muted-foreground mt-1">
            Set your profit margins for each service (₦2 - ₦20 per transaction)
          </p>
        </div>

        <Card className="shadow-elegant bg-gradient-to-br from-secondary/10 to-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-secondary" />
              Tier-3 Reseller Pricing
            </CardTitle>
            <CardDescription>
              Add your markup to each service. Your customers will pay the base price + your margin.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-muted p-4 rounded-lg mb-6">
              <p className="text-sm">
                <strong>How it works:</strong> Set your profit margin for each service type. 
                When your customers make a purchase, they pay the base price plus your margin, 
                and you keep the difference as profit.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="airtime">Airtime Margin</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₦</span>
                    <Input
                      id="airtime"
                      type="number"
                      min="2"
                      max="20"
                      value={margins.airtime}
                      onChange={(e) => setMargins({ ...margins, airtime: parseInt(e.target.value) || 0 })}
                      className="pl-8"
                      required
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Example: ₦100 airtime = {formatCurrency(100 + margins.airtime)} to customer
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="data">Data Bundle Margin</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₦</span>
                    <Input
                      id="data"
                      type="number"
                      min="2"
                      max="20"
                      value={margins.data}
                      onChange={(e) => setMargins({ ...margins, data: parseInt(e.target.value) || 0 })}
                      className="pl-8"
                      required
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Example: ₦500 data = {formatCurrency(500 + margins.data)} to customer
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="electricity">Electricity Margin</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₦</span>
                    <Input
                      id="electricity"
                      type="number"
                      min="2"
                      max="20"
                      value={margins.electricity}
                      onChange={(e) => setMargins({ ...margins, electricity: parseInt(e.target.value) || 0 })}
                      className="pl-8"
                      required
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Example: ₦1000 units = {formatCurrency(1000 + margins.electricity)} to customer
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cable_tv">Cable TV Margin</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₦</span>
                    <Input
                      id="cable_tv"
                      type="number"
                      min="2"
                      max="20"
                      value={margins.cable_tv}
                      onChange={(e) => setMargins({ ...margins, cable_tv: parseInt(e.target.value) || 0 })}
                      className="pl-8"
                      required
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Example: ₦2000 sub = {formatCurrency(2000 + margins.cable_tv)} to customer
                  </p>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="betting">Betting Wallet Margin</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₦</span>
                    <Input
                      id="betting"
                      type="number"
                      min="2"
                      max="20"
                      value={margins.betting}
                      onChange={(e) => setMargins({ ...margins, betting: parseInt(e.target.value) || 0 })}
                      className="pl-8"
                      required
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Example: ₦500 topup = {formatCurrency(500 + margins.betting)} to customer
                  </p>
                </div>
              </div>

              <div className="bg-secondary/10 p-4 rounded-lg border border-secondary/20">
                <div className="flex items-start gap-3">
                  <DollarSign className="h-5 w-5 text-secondary mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-secondary mb-1">Profit Calculator</h4>
                    <p className="text-sm text-muted-foreground">
                      With these margins, if you process ₦10,000 worth of transactions daily:
                    </p>
                    <ul className="text-sm mt-2 space-y-1">
                      <li>• Airtime (₦3,000): <strong className="text-secondary">{formatCurrency(3000 * margins.airtime / 100)}</strong> profit</li>
                      <li>• Data (₦4,000): <strong className="text-secondary">{formatCurrency(4000 * margins.data / 100)}</strong> profit</li>
                      <li>• Electricity (₦3,000): <strong className="text-secondary">{formatCurrency(3000 * margins.electricity / 100)}</strong> profit</li>
                    </ul>
                    <p className="text-sm font-bold text-secondary mt-2">
                      Estimated Daily Profit: {formatCurrency(
                        (3000 * margins.airtime / 100) + 
                        (4000 * margins.data / 100) + 
                        (3000 * margins.electricity / 100)
                      )}
                    </p>
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={isSaving}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Pricing Margins'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
