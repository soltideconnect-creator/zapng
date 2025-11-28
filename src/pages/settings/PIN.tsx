import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { getCurrentUserProfile } from '@/db/api';
import { supabase } from '@/db/supabase';
import type { Profile } from '@/types/types';
import { Key, Loader2 } from 'lucide-react';

export default function PINSettings() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    currentPin: '',
    newPin: '',
    confirmPin: ''
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await getCurrentUserProfile();
      setProfile(data);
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

    // Validate PIN format
    if (!/^\d{4}$/.test(formData.newPin)) {
      toast({
        title: 'Error',
        description: 'PIN must be exactly 4 digits',
        variant: 'destructive'
      });
      return;
    }

    if (formData.newPin !== formData.confirmPin) {
      toast({
        title: 'Error',
        description: 'PINs do not match',
        variant: 'destructive'
      });
      return;
    }

    // If user has existing PIN, verify current PIN
    if (profile?.transaction_pin && formData.currentPin !== profile.transaction_pin) {
      toast({
        title: 'Error',
        description: 'Current PIN is incorrect',
        variant: 'destructive'
      });
      return;
    }

    setIsSaving(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          transaction_pin: formData.newPin
        })
        .eq('id', profile?.id);

      if (error) throw error;

      toast({
        title: 'Success',
        description: profile?.transaction_pin 
          ? 'Transaction PIN updated successfully'
          : 'Transaction PIN created successfully'
      });

      setFormData({
        currentPin: '',
        newPin: '',
        confirmPin: ''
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
          <h1 className="text-2xl xl:text-3xl font-bold gradient-text">Transaction PIN</h1>
          <p className="text-sm xl:text-base text-muted-foreground mt-1">
            {profile?.transaction_pin 
              ? 'Change your 4-digit transaction PIN'
              : 'Create a 4-digit transaction PIN for secure transactions'
            }
          </p>
        </div>

        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="h-5 w-5" />
              {profile?.transaction_pin ? 'Change Transaction PIN' : 'Create Transaction PIN'}
            </CardTitle>
            <CardDescription>
              Your PIN is required to authorize all transactions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {profile?.transaction_pin && (
                <div className="space-y-2">
                  <Label htmlFor="currentPin">Current PIN</Label>
                  <Input
                    id="currentPin"
                    type="password"
                    inputMode="numeric"
                    value={formData.currentPin}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 4);
                      setFormData({ ...formData, currentPin: value });
                    }}
                    placeholder="Enter current 4-digit PIN"
                    maxLength={4}
                    required
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="newPin">New PIN</Label>
                <Input
                  id="newPin"
                  type="password"
                  inputMode="numeric"
                  value={formData.newPin}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 4);
                    setFormData({ ...formData, newPin: value });
                  }}
                  placeholder="Enter new 4-digit PIN"
                  maxLength={4}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  PIN must be exactly 4 digits (numbers only)
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPin">Confirm New PIN</Label>
                <Input
                  id="confirmPin"
                  type="password"
                  inputMode="numeric"
                  value={formData.confirmPin}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 4);
                    setFormData({ ...formData, confirmPin: value });
                  }}
                  placeholder="Confirm new 4-digit PIN"
                  maxLength={4}
                  required
                />
              </div>

              <div className="bg-muted p-4 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  <strong>Important:</strong> Keep your PIN secure and never share it with anyone. 
                  You will need this PIN to authorize all transactions.
                </p>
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
                  profile?.transaction_pin ? 'Update PIN' : 'Create PIN'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
