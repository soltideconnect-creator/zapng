import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  generateAPICredentials, 
  regenerateAPICredentials, 
  revokeAPIAccess,
  updateWebhookURL,
  getAPIStats,
  getAPIRequests,
  getCurrentUserProfile
} from '@/db/api';
import { Copy, Key, RefreshCw, Trash2, ExternalLink, Activity, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import type { Profile, APIStats } from '@/types/types';

export default function APIAccess() {
  const { toast } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [apiKey, setApiKey] = useState<string>('');
  const [apiSecret, setApiSecret] = useState<string>('');
  const [webhookUrl, setWebhookUrl] = useState<string>('');
  const [showSecret, setShowSecret] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [stats, setStats] = useState<APIStats | null>(null);
  const [requests, setRequests] = useState<any[]>([]);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setPageLoading(true);
      const data = await getCurrentUserProfile();
      if (data) {
        setProfile(data);
        setApiKey(data.api_key || '');
        setWebhookUrl(data.webhook_url || '');
        
        if (data.is_api_user) {
          loadAPIStats();
          loadAPIRequests();
        }
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      toast({
        title: 'Error',
        description: 'Failed to load profile. Please refresh the page.',
        variant: 'destructive'
      });
    } finally {
      setPageLoading(false);
    }
  };

  const loadAPIStats = async () => {
    try {
      const data = await getAPIStats(profile?.id || '');
      setStats(data);
    } catch (error) {
      console.error('Error loading API stats:', error);
    }
  };

  const loadAPIRequests = async () => {
    try {
      const data = await getAPIRequests(profile?.id || '', 50);
      setRequests(data);
    } catch (error) {
      console.error('Error loading API requests:', error);
    }
  };

  const handleGenerateKeys = async () => {
    if (!profile?.id) {
      toast({
        title: 'Error',
        description: 'User profile not loaded. Please refresh the page.',
        variant: 'destructive'
      });
      return;
    }
    
    setLoading(true);
    try {
      console.log('Generating API keys for user:', profile.id);
      const credentials = await generateAPICredentials(profile.id);
      console.log('API keys generated successfully:', credentials.api_key);
      
      setApiKey(credentials.api_key);
      setApiSecret(credentials.api_secret);
      setShowSecret(true);
      
      toast({
        title: 'API Keys Generated! 🎉',
        description: 'Your API credentials have been generated successfully. Save the secret now - it won\'t be shown again!'
      });
      
      // Reload profile to update is_api_user flag
      setTimeout(() => {
        loadProfile();
      }, 500);
    } catch (error: any) {
      console.error('Error generating API keys:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to generate API keys. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerateKeys = async () => {
    if (!profile) return;
    
    if (!confirm('Are you sure? This will invalidate your current API keys and all existing integrations will stop working.')) {
      return;
    }
    
    setLoading(true);
    try {
      const credentials = await regenerateAPICredentials(profile.id);
      setApiKey(credentials.api_key);
      setApiSecret(credentials.api_secret);
      setShowSecret(true);
      
      toast({
        title: 'API Keys Regenerated',
        description: 'New API credentials generated. Update your integrations immediately!'
      });
      
      await loadProfile();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to regenerate API keys',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRevokeAccess = async () => {
    if (!profile) return;
    
    if (!confirm('Are you sure you want to revoke API access? This will permanently delete your API keys.')) {
      return;
    }
    
    setLoading(true);
    try {
      await revokeAPIAccess(profile.id);
      setApiKey('');
      setApiSecret('');
      setWebhookUrl('');
      setShowSecret(false);
      
      toast({
        title: 'API Access Revoked',
        description: 'Your API access has been revoked successfully'
      });
      
      await loadProfile();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to revoke API access',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateWebhook = async () => {
    if (!profile) return;
    
    setLoading(true);
    try {
      await updateWebhookURL(profile.id, webhookUrl || null);
      
      toast({
        title: 'Webhook Updated',
        description: 'Your webhook URL has been updated successfully'
      });
      
      await loadProfile();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update webhook URL',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: 'Copied!',
      description: `${label} copied to clipboard`
    });
  };

  const remainingRequests = stats ? 500 - (stats.requests_this_hour || 0) : 500;
  const usagePercentage = stats ? ((stats.requests_this_hour || 0) / 500) * 100 : 0;

  if (pageLoading) {
    return (
      <div className="container mx-auto p-6 max-w-6xl">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading API Access...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 xl:p-6 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-2xl xl:text-3xl font-bold gradient-text mb-2">API Access</h1>
        <p className="text-sm xl:text-base text-muted-foreground">
          Integrate ZapNG services into your application - Free Forever! 🎉
        </p>
      </div>

      {!profile?.is_api_user ? (
        <Card>
          <CardHeader>
            <CardTitle>Enable API Access</CardTitle>
            <CardDescription>
              Get instant access to our public API and start integrating VTU services into your application.
              Perfect for developers and tier-3 resellers!
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>100% Free Forever!</strong> No hidden charges. You pay only for the services you use with small profit margins.
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold mb-2">⚡ Airtime</h3>
                <p className="text-sm text-muted-foreground">Cost + ₦2-₦5 profit</p>
              </div>
              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold mb-2">📱 Data</h3>
                <p className="text-sm text-muted-foreground">Cost + ₦10-₦30 profit</p>
              </div>
              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold mb-2">💡 Bills</h3>
                <p className="text-sm text-muted-foreground">Cost + ₦20-₦50 profit</p>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold">What you get:</h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                <li>500 API requests per hour (free tier)</li>
                <li>Full access to all VTU services</li>
                <li>Webhook support for real-time updates</li>
                <li>Comprehensive API documentation</li>
                <li>Code samples in PHP, Node.js, Python, Laravel</li>
              </ul>
            </div>

            <Button onClick={handleGenerateKeys} disabled={loading} className="w-full">
              <Key className="mr-2 h-4 w-4" />
              {loading ? 'Generating...' : 'Generate API Keys'}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="credentials" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="credentials">Credentials</TabsTrigger>
            <TabsTrigger value="usage">Usage & Stats</TabsTrigger>
            <TabsTrigger value="logs">Request Logs</TabsTrigger>
          </TabsList>

          <TabsContent value="credentials" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>API Credentials</CardTitle>
                <CardDescription>
                  Use these credentials to authenticate your API requests
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>API Key</Label>
                  <div className="flex gap-2">
                    <Input value={apiKey} readOnly className="font-mono text-sm" />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => copyToClipboard(apiKey, 'API Key')}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {showSecret && apiSecret && (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Save your API Secret now!</strong> It won't be shown again.
                      <div className="flex gap-2 mt-2">
                        <Input value={apiSecret} readOnly className="font-mono text-sm" />
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => copyToClipboard(apiSecret, 'API Secret')}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </AlertDescription>
                  </Alert>
                )}

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={handleRegenerateKeys}
                    disabled={loading}
                  >
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Regenerate Keys
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleRevokeAccess}
                    disabled={loading}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Revoke Access
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Webhook Configuration</CardTitle>
                <CardDescription>
                  Receive real-time transaction status updates
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Webhook URL</Label>
                  <Input
                    value={webhookUrl}
                    onChange={(e) => setWebhookUrl(e.target.value)}
                    placeholder="https://your-domain.com/webhook"
                  />
                  <p className="text-xs text-muted-foreground">
                    We'll send POST requests to this URL when transaction status changes
                  </p>
                </div>

                <Button onClick={handleUpdateWebhook} disabled={loading}>
                  Update Webhook URL
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>API Documentation</CardTitle>
                <CardDescription>
                  Learn how to integrate ZapNG API into your application
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full" asChild>
                  <a href="/api/docs" target="_blank">
                    <ExternalLink className="mr-2 h-4 w-4" />
                    View API Documentation
                  </a>
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="usage" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.total_requests || 0}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Today</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.requests_today || 0}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">This Hour</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.requests_this_hour || 0}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {remainingRequests} remaining
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.success_rate || 0}%</div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Rate Limit Status</CardTitle>
                <CardDescription>
                  Free tier: 500 requests per hour
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Usage</span>
                    <span>{stats?.requests_this_hour || 0} / 500</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary rounded-full h-2 transition-all"
                      style={{ width: `${Math.min(usagePercentage, 100)}%` }}
                    />
                  </div>
                </div>

                {usagePercentage > 80 && (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      You're approaching your rate limit. Consider upgrading to a higher tier for more requests.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            {stats?.most_used_endpoint && (
              <Card>
                <CardHeader>
                  <CardTitle>Most Used Endpoint</CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge variant="secondary" className="font-mono">
                    {stats.most_used_endpoint}
                  </Badge>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="logs" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Recent API Requests</CardTitle>
                <CardDescription>
                  Last 50 API requests to your account
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {requests.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      No API requests yet. Start making requests to see logs here.
                    </p>
                  ) : (
                    requests.map((request) => (
                      <div
                        key={request.id}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          {request.status_code >= 200 && request.status_code < 300 ? (
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-red-500" />
                          )}
                          <div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="font-mono text-xs">
                                {request.method}
                              </Badge>
                              <span className="font-mono text-sm">{request.endpoint}</span>
                            </div>
                            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              {new Date(request.created_at).toLocaleString()}
                            </div>
                          </div>
                        </div>
                        <Badge
                          variant={
                            request.status_code >= 200 && request.status_code < 300
                              ? 'default'
                              : 'destructive'
                          }
                        >
                          {request.status_code}
                        </Badge>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
