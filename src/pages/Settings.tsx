import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { getCurrentUserProfile, updateProfile } from '@/db/api';
import { supabase } from '@/db/supabase';
import { useNavigate } from 'react-router-dom';
import type { Profile } from '@/types/types';
import { User, Lock, Key, DollarSign, LogOut, Save, Eye, EyeOff } from 'lucide-react';

export default function Settings() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  // Profile form
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);

  // Transaction PIN form
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setPageLoading(true);
      const data = await getCurrentUserProfile();
      if (data) {
        setProfile(data);
        setFullName(data.full_name || '');
        setPhone(data.phone || '');
        setBankName(data.bank_name || '');
        setAccountNumber(data.account_number || '');
        setAccountName(data.account_name || '');
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setPageLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    if (!profile) return;

    setLoading(true);
    try {
      await updateProfile(profile.id, {
        full_name: fullName,
        phone,
        bank_name: bankName,
        account_number: accountNumber,
        account_name: accountName
      });

      toast({
        title: 'Profile Updated',
        description: 'Your profile has been updated successfully'
      });

      await loadProfile();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update profile',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!newPassword || !confirmPassword) {
      toast({
        title: 'Error',
        description: 'Please fill in all password fields',
        variant: 'destructive'
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: 'Error',
        description: 'New passwords do not match',
        variant: 'destructive'
      });
      return;
    }

    if (newPassword.length < 8) {
      toast({
        title: 'Error',
        description: 'Password must be at least 8 characters long',
        variant: 'destructive'
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) throw error;

      toast({
        title: 'Password Changed',
        description: 'Your password has been changed successfully'
      });

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to change password',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChangePin = async () => {
    if (!newPin || !confirmPin) {
      toast({
        title: 'Error',
        description: 'Please fill in all PIN fields',
        variant: 'destructive'
      });
      return;
    }

    if (newPin !== confirmPin) {
      toast({
        title: 'Error',
        description: 'New PINs do not match',
        variant: 'destructive'
      });
      return;
    }

    if (!/^\d{4}$/.test(newPin)) {
      toast({
        title: 'Error',
        description: 'PIN must be exactly 4 digits',
        variant: 'destructive'
      });
      return;
    }

    setLoading(true);
    try {
      if (!profile) throw new Error('Profile not loaded');

      await updateProfile(profile.id, {
        transaction_pin: newPin
      });

      toast({
        title: 'PIN Changed',
        description: 'Your transaction PIN has been changed successfully'
      });

      setCurrentPin('');
      setNewPin('');
      setConfirmPin('');
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to change PIN',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  if (pageLoading) {
    return (
      <div className="container mx-auto p-6 max-w-4xl">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading Settings...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 xl:p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl xl:text-3xl font-bold gradient-text mb-2">Settings</h1>
        <p className="text-sm xl:text-base text-muted-foreground">
          Manage your account settings and preferences
        </p>
      </div>

      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 xl:grid-cols-4">
          <TabsTrigger value="profile" className="text-xs xl:text-sm">
            <User className="h-3 w-3 xl:h-4 xl:w-4 mr-1 xl:mr-2" />
            <span className="hidden sm:inline">Profile</span>
            <span className="sm:hidden">Profile</span>
          </TabsTrigger>
          <TabsTrigger value="password" className="text-xs xl:text-sm">
            <Lock className="h-3 w-3 xl:h-4 xl:w-4 mr-1 xl:mr-2" />
            <span className="hidden sm:inline">Password</span>
            <span className="sm:hidden">Pass</span>
          </TabsTrigger>
          <TabsTrigger value="pin" className="text-xs xl:text-sm">
            <Key className="h-3 w-3 xl:h-4 xl:w-4 mr-1 xl:mr-2" />
            PIN
          </TabsTrigger>
          <TabsTrigger value="pricing" className="text-xs xl:text-sm">
            <DollarSign className="h-3 w-3 xl:h-4 xl:w-4 mr-1 xl:mr-2" />
            <span className="hidden sm:inline">Pricing</span>
            <span className="sm:hidden">Price</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>
                Update your personal information and bank details for withdrawals
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="08012345678"
                />
              </div>

              <div className="border-t pt-4 mt-4">
                <h3 className="text-lg font-semibold mb-4">Bank Details (For Withdrawals)</h3>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="bankName">Bank Name</Label>
                    <Input
                      id="bankName"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      placeholder="e.g., GTBank, Access Bank"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="accountNumber">Account Number</Label>
                    <Input
                      id="accountNumber"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      placeholder="0123456789"
                      maxLength={10}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="accountName">Account Name</Label>
                    <Input
                      id="accountName"
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                      placeholder="Account holder name"
                    />
                  </div>
                </div>
              </div>

              <Button onClick={handleUpdateProfile} disabled={loading} className="w-full">
                <Save className="mr-2 h-4 w-4" />
                {loading ? 'Saving...' : 'Save Changes'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="password">
          <Card>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>
                Update your account password. Must be at least 8 characters.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <div className="relative">
                  <Input
                    id="newPassword"
                    type={showPasswords ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0"
                    onClick={() => setShowPasswords(!showPasswords)}
                  >
                    {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                <Input
                  id="confirmPassword"
                  type={showPasswords ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                />
              </div>

              <Button onClick={handleChangePassword} disabled={loading} className="w-full">
                <Lock className="mr-2 h-4 w-4" />
                {loading ? 'Changing...' : 'Change Password'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pin">
          <Card>
            <CardHeader>
              <CardTitle>Transaction PIN</CardTitle>
              <CardDescription>
                Set or change your 4-digit transaction PIN. Required for all purchases.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {profile?.transaction_pin && (
                <div className="space-y-2">
                  <Label htmlFor="currentPin">Current PIN</Label>
                  <Input
                    id="currentPin"
                    type="password"
                    value={currentPin}
                    onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="Enter current PIN"
                    maxLength={4}
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="newPin">New PIN</Label>
                <Input
                  id="newPin"
                  type="password"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="Enter 4-digit PIN"
                  maxLength={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPin">Confirm New PIN</Label>
                <Input
                  id="confirmPin"
                  type="password"
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="Confirm 4-digit PIN"
                  maxLength={4}
                />
              </div>

              <Button onClick={handleChangePin} disabled={loading} className="w-full">
                <Key className="mr-2 h-4 w-4" />
                {loading ? 'Changing...' : profile?.transaction_pin ? 'Change PIN' : 'Set PIN'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pricing">
          <Card>
            <CardHeader>
              <CardTitle>My Pricing & Margins</CardTitle>
              <CardDescription>
                View your profit margins on each service. Contact admin to adjust margins.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <h3 className="font-semibold mb-2">⚡ Airtime</h3>
                  <p className="text-sm text-muted-foreground mb-2">Your profit per transaction</p>
                  <p className="text-2xl font-bold text-primary">₦2 - ₦5</p>
                </div>

                <div className="p-4 border rounded-lg">
                  <h3 className="font-semibold mb-2">📱 Data Bundles</h3>
                  <p className="text-sm text-muted-foreground mb-2">Your profit per transaction</p>
                  <p className="text-2xl font-bold text-primary">₦10 - ₦30</p>
                </div>

                <div className="p-4 border rounded-lg">
                  <h3 className="font-semibold mb-2">💡 Electricity</h3>
                  <p className="text-sm text-muted-foreground mb-2">Your profit per transaction</p>
                  <p className="text-2xl font-bold text-primary">₦20 - ₦50</p>
                </div>

                <div className="p-4 border rounded-lg">
                  <h3 className="font-semibold mb-2">📺 Cable TV</h3>
                  <p className="text-sm text-muted-foreground mb-2">Your profit per transaction</p>
                  <p className="text-2xl font-bold text-primary">₦20 - ₦50</p>
                </div>
              </div>

              <div className="bg-muted p-4 rounded-lg">
                <p className="text-sm">
                  <strong>Note:</strong> These are tier-3 reseller margins. Platform keeps 30% of the margin, you keep 70%.
                  For custom pricing or higher margins, contact support.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card className="mt-6">
        <CardContent className="pt-6">
          <Button onClick={handleLogout} variant="destructive" className="w-full">
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
