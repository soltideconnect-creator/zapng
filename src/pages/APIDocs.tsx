import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Copy, ExternalLink, Code2, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function APIDocs() {
  const { toast } = useToast();
  const [selectedLanguage, setSelectedLanguage] = useState<'php' | 'nodejs' | 'python' | 'laravel'>('nodejs');

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({
      title: 'Copied!',
      description: 'Code copied to clipboard'
    });
  };

  const codeExamples = {
    authentication: {
      nodejs: `const axios = require('axios');

const apiKey = 'zapng_live_your_api_key';
const apiSecret = 'your_api_secret';

const headers = {
  'Authorization': \`Bearer \${apiKey}:\${apiSecret}\`,
  'Content-Type': 'application/json'
};

// Make authenticated request
const response = await axios.get('https://api.zapng.com/v1/balance', { headers });
console.log(response.data);`,
      
      php: `<?php
$apiKey = 'zapng_live_your_api_key';
$apiSecret = 'your_api_secret';

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, 'https://api.zapng.com/v1/balance');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Authorization: Bearer ' . $apiKey . ':' . $apiSecret,
    'Content-Type: application/json'
]);

$response = curl_exec($ch);
curl_close($ch);

$data = json_decode($response, true);
print_r($data);
?>`,
      
      python: `import requests

api_key = 'zapng_live_your_api_key'
api_secret = 'your_api_secret'

headers = {
    'Authorization': f'Bearer {api_key}:{api_secret}',
    'Content-Type': 'application/json'
}

response = requests.get('https://api.zapng.com/v1/balance', headers=headers)
data = response.json()
print(data)`,
      
      laravel: `<?php
// In your .env file:
// ZAPNG_API_KEY=zapng_live_your_api_key
// ZAPNG_API_SECRET=your_api_secret

use Illuminate\\Support\\Facades\\Http;

$apiKey = config('services.zapng.api_key');
$apiSecret = config('services.zapng.api_secret');

$response = Http::withHeaders([
    'Authorization' => "Bearer {$apiKey}:{$apiSecret}",
])->get('https://api.zapng.com/v1/balance');

$data = $response->json();
return $data;
?>`
    },
    
    airtime: {
      nodejs: `const axios = require('axios');

const purchaseAirtime = async () => {
  const response = await axios.post(
    'https://api.zapng.com/v1/airtime',
    {
      network: 'mtn',
      phone: '08012345678',
      amount: 100
    },
    {
      headers: {
        'Authorization': \`Bearer \${apiKey}:\${apiSecret}\`,
        'Content-Type': 'application/json'
      }
    }
  );
  
  return response.data;
};

purchaseAirtime()
  .then(data => console.log('Success:', data))
  .catch(error => console.error('Error:', error.response.data));`,
      
      php: `<?php
$data = [
    'network' => 'mtn',
    'phone' => '08012345678',
    'amount' => 100
];

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, 'https://api.zapng.com/v1/airtime');
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Authorization: Bearer ' . $apiKey . ':' . $apiSecret,
    'Content-Type: application/json'
]);

$response = curl_exec($ch);
curl_close($ch);

$result = json_decode($response, true);
print_r($result);
?>`,
      
      python: `import requests

data = {
    'network': 'mtn',
    'phone': '08012345678',
    'amount': 100
}

response = requests.post(
    'https://api.zapng.com/v1/airtime',
    json=data,
    headers=headers
)

result = response.json()
print(result)`,
      
      laravel: `<?php
use Illuminate\\Support\\Facades\\Http;

$response = Http::withHeaders([
    'Authorization' => "Bearer {$apiKey}:{$apiSecret}",
])->post('https://api.zapng.com/v1/airtime', [
    'network' => 'mtn',
    'phone' => '08012345678',
    'amount' => 100
]);

return $response->json();
?>`
    },
    
    data: {
      nodejs: `const axios = require('axios');

const purchaseData = async () => {
  const response = await axios.post(
    'https://api.zapng.com/v1/data',
    {
      network: 'mtn',
      phone: '08012345678',
      plan_code: 'MTN_1GB_30DAYS'
    },
    {
      headers: {
        'Authorization': \`Bearer \${apiKey}:\${apiSecret}\`,
        'Content-Type': 'application/json'
      }
    }
  );
  
  return response.data;
};`,
      
      php: `<?php
$data = [
    'network' => 'mtn',
    'phone' => '08012345678',
    'plan_code' => 'MTN_1GB_30DAYS'
];

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, 'https://api.zapng.com/v1/data');
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Authorization: Bearer ' . $apiKey . ':' . $apiSecret,
    'Content-Type: application/json'
]);

$response = curl_exec($ch);
curl_close($ch);
?>`,
      
      python: `import requests

data = {
    'network': 'mtn',
    'phone': '08012345678',
    'plan_code': 'MTN_1GB_30DAYS'
}

response = requests.post(
    'https://api.zapng.com/v1/data',
    json=data,
    headers=headers
)`,
      
      laravel: `<?php
use Illuminate\\Support\\Facades\\Http;

$response = Http::withHeaders([
    'Authorization' => "Bearer {$apiKey}:{$apiSecret}",
])->post('https://api.zapng.com/v1/data', [
    'network' => 'mtn',
    'phone' => '08012345678',
    'plan_code' => 'MTN_1GB_30DAYS'
]);
?>`
    },

    webhook: {
      nodejs: `const express = require('express');
const crypto = require('crypto');

const app = express();
app.use(express.json());

app.post('/webhook', (req, res) => {
  const signature = req.headers['x-zapng-signature'];
  const payload = JSON.stringify(req.body);
  
  // Verify signature
  const expectedSignature = crypto
    .createHash('sha256')
    .update(payload + apiSecret)
    .digest('hex');
  
  if (signature !== expectedSignature) {
    return res.status(401).json({ error: 'Invalid signature' });
  }
  
  // Process webhook
  const { transaction_id, status, amount } = req.body;
  console.log('Transaction update:', { transaction_id, status, amount });
  
  res.json({ success: true });
});

app.listen(3000);`,
      
      php: `<?php
$payload = file_get_contents('php://input');
$signature = $_SERVER['HTTP_X_ZAPNG_SIGNATURE'] ?? '';

// Verify signature
$expectedSignature = hash('sha256', $payload . $apiSecret);

if ($signature !== $expectedSignature) {
    http_response_code(401);
    echo json_encode(['error' => 'Invalid signature']);
    exit;
}

// Process webhook
$data = json_decode($payload, true);
$transactionId = $data['transaction_id'];
$status = $data['status'];
$amount = $data['amount'];

// Update your database
// ...

echo json_encode(['success' => true]);
?>`,
      
      python: `from flask import Flask, request, jsonify
import hashlib

app = Flask(__name__)

@app.route('/webhook', methods=['POST'])
def webhook():
    signature = request.headers.get('X-Zapng-Signature')
    payload = request.get_data(as_text=True)
    
    # Verify signature
    expected_signature = hashlib.sha256(
        (payload + api_secret).encode()
    ).hexdigest()
    
    if signature != expected_signature:
        return jsonify({'error': 'Invalid signature'}), 401
    
    # Process webhook
    data = request.json
    transaction_id = data['transaction_id']
    status = data['status']
    amount = data['amount']
    
    # Update your database
    # ...
    
    return jsonify({'success': True})

if __name__ == '__main__':
    app.run(port=3000)`,
      
      laravel: `<?php
namespace App\\Http\\Controllers;

use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\Log;

class WebhookController extends Controller
{
    public function handle(Request $request)
    {
        $signature = $request->header('X-Zapng-Signature');
        $payload = $request->getContent();
        
        // Verify signature
        $expectedSignature = hash('sha256', $payload . config('services.zapng.api_secret'));
        
        if ($signature !== $expectedSignature) {
            return response()->json(['error' => 'Invalid signature'], 401);
        }
        
        // Process webhook
        $data = $request->all();
        Log::info('ZapNG Webhook:', $data);
        
        // Update your database
        // ...
        
        return response()->json(['success' => true]);
    }
}
?>`
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground py-16">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="flex items-center gap-3 mb-4">
            <Zap className="h-10 w-10" />
            <h1 className="text-4xl font-bold">ZapNG API Documentation</h1>
          </div>
          <p className="text-xl opacity-90 mb-6">
            Integrate VTU services into your application - Free Forever!
          </p>
          <div className="flex gap-4">
            <Button variant="secondary" size="lg" asChild>
              <a href="/login">Get API Keys</a>
            </Button>
            <Button variant="outline" size="lg" className="bg-transparent border-white text-white hover:bg-white/10">
              <Code2 className="mr-2 h-4 w-4" />
              Quick Start
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-12 max-w-6xl">
        {/* Overview */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold mb-4">Overview</h2>
          <p className="text-muted-foreground mb-6">
            The ZapNG API allows you to integrate airtime, data bundles, electricity bills, and cable TV subscriptions
            into your application. Our API is RESTful, returns JSON responses, and uses standard HTTP response codes.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Base URL</CardTitle>
              </CardHeader>
              <CardContent>
                <code className="text-sm bg-muted p-2 rounded block">
                  https://api.zapng.com/v1
                </code>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Rate Limit</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">500</p>
                <p className="text-sm text-muted-foreground">requests per hour</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Response Format</CardTitle>
              </CardHeader>
              <CardContent>
                <Badge variant="secondary">JSON</Badge>
              </CardContent>
            </Card>
          </div>

          <Alert>
            <AlertDescription>
              <strong>Free Tier Pricing:</strong> Airtime (₦2-₦5 profit), Data (₦10-₦30 profit), Bills (₦20-₦50 profit).
              You keep 70-90% of the profit margin!
            </AlertDescription>
          </Alert>
        </section>

        {/* Authentication */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold mb-4">Authentication</h2>
          <p className="text-muted-foreground mb-6">
            All API requests require authentication using your API key and secret. Include them in the Authorization header
            using Bearer authentication.
          </p>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Authentication Header</CardTitle>
            </CardHeader>
            <CardContent>
              <code className="text-sm bg-muted p-3 rounded block">
                Authorization: Bearer zapng_live_your_api_key:your_api_secret
              </code>
            </CardContent>
          </Card>

          <div className="mb-4">
            <div className="flex gap-2 mb-4">
              {(['nodejs', 'php', 'python', 'laravel'] as const).map((lang) => (
                <Button
                  key={lang}
                  variant={selectedLanguage === lang ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedLanguage(lang)}
                >
                  {lang === 'nodejs' ? 'Node.js' : lang.charAt(0).toUpperCase() + lang.slice(1)}
                </Button>
              ))}
            </div>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Example Code</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyCode(codeExamples.authentication[selectedLanguage])}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent>
                <pre className="bg-muted p-4 rounded-lg overflow-x-auto">
                  <code className="text-sm">{codeExamples.authentication[selectedLanguage]}</code>
                </pre>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Endpoints */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold mb-6">API Endpoints</h2>

          <Tabs defaultValue="airtime" className="space-y-4">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="airtime">Airtime</TabsTrigger>
              <TabsTrigger value="data">Data</TabsTrigger>
              <TabsTrigger value="electricity">Electricity</TabsTrigger>
              <TabsTrigger value="cable">Cable TV</TabsTrigger>
              <TabsTrigger value="balance">Balance</TabsTrigger>
            </TabsList>

            <TabsContent value="airtime" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Purchase Airtime</CardTitle>
                    <Badge>POST</Badge>
                  </div>
                  <CardDescription>/v1/airtime</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Request Body</h4>
                    <pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
{`{
  "network": "mtn",      // mtn, airtel, glo, 9mobile
  "phone": "08012345678",
  "amount": 100          // Minimum: ₦50
}`}
                    </pre>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Response</h4>
                    <pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
{`{
  "success": true,
  "message": "Airtime purchase successful",
  "data": {
    "transaction_id": "uuid",
    "reference": "API_1234567890_ABCD",
    "status": "completed",
    "amount": 100,
    "fee": 2,
    "total_amount": 102,
    "recipient": "08012345678",
    "created_at": "2025-11-27T10:30:00Z"
  }
}`}
                    </pre>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Code Example</h4>
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-base">{selectedLanguage === 'nodejs' ? 'Node.js' : selectedLanguage.charAt(0).toUpperCase() + selectedLanguage.slice(1)}</CardTitle>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyCode(codeExamples.airtime[selectedLanguage])}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </CardHeader>
                      <CardContent>
                        <pre className="bg-muted p-4 rounded-lg overflow-x-auto">
                          <code className="text-sm">{codeExamples.airtime[selectedLanguage]}</code>
                        </pre>
                      </CardContent>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="data" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Purchase Data Bundle</CardTitle>
                    <Badge>POST</Badge>
                  </div>
                  <CardDescription>/v1/data</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Request Body</h4>
                    <pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
{`{
  "network": "mtn",           // mtn, airtel, glo, 9mobile
  "phone": "08012345678",
  "plan_code": "MTN_1GB_30DAYS"
}`}
                    </pre>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Available Plans</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="bg-muted p-2 rounded">
                        <strong>MTN:</strong> MTN_1GB_30DAYS, MTN_2GB_30DAYS, MTN_5GB_30DAYS
                      </div>
                      <div className="bg-muted p-2 rounded">
                        <strong>Airtel:</strong> AIRTEL_1GB_30DAYS, AIRTEL_2GB_30DAYS
                      </div>
                      <div className="bg-muted p-2 rounded">
                        <strong>Glo:</strong> GLO_1GB_30DAYS, GLO_2GB_30DAYS
                      </div>
                      <div className="bg-muted p-2 rounded">
                        <strong>9mobile:</strong> 9MOBILE_1GB_30DAYS, 9MOBILE_2GB_30DAYS
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Code Example</h4>
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-base">{selectedLanguage === 'nodejs' ? 'Node.js' : selectedLanguage.charAt(0).toUpperCase() + selectedLanguage.slice(1)}</CardTitle>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyCode(codeExamples.data[selectedLanguage])}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </CardHeader>
                      <CardContent>
                        <pre className="bg-muted p-4 rounded-lg overflow-x-auto">
                          <code className="text-sm">{codeExamples.data[selectedLanguage]}</code>
                        </pre>
                      </CardContent>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="electricity" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Pay Electricity Bill</CardTitle>
                    <Badge>POST</Badge>
                  </div>
                  <CardDescription>/v1/electricity</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Request Body</h4>
                    <pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
{`{
  "disco": "ikeja_electric",  // See supported DISCOs below
  "meter_number": "1234567890",
  "amount": 5000,
  "meter_type": "prepaid"      // prepaid or postpaid
}`}
                    </pre>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Supported DISCOs</h4>
                    <div className="flex flex-wrap gap-2">
                      {['ikeja_electric', 'eedc', 'phcn', 'abuja', 'kaduna', 'eko', 'ibadan', 'jos', 'kano', 'portharcourt'].map(disco => (
                        <Badge key={disco} variant="secondary">{disco}</Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="cable" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Pay Cable TV Subscription</CardTitle>
                    <Badge>POST</Badge>
                  </div>
                  <CardDescription>/v1/cable</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Request Body</h4>
                    <pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
{`{
  "provider": "dstv",          // dstv, gotv, startimes
  "smartcard_number": "1234567890",
  "plan_code": "DSTV_COMPACT"
}`}
                    </pre>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="balance" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Check Wallet Balance</CardTitle>
                    <Badge variant="secondary">GET</Badge>
                  </div>
                  <CardDescription>/v1/balance</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Response</h4>
                    <pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
{`{
  "success": true,
  "message": "Balance retrieved successfully",
  "data": {
    "balance": 50000,
    "currency": "NGN"
  }
}`}
                    </pre>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Get Transaction History</CardTitle>
                    <Badge variant="secondary">GET</Badge>
                  </div>
                  <CardDescription>/v1/transactions?limit=50&page=1</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Query Parameters</h4>
                    <ul className="list-disc list-inside text-sm space-y-1">
                      <li><code>limit</code> - Number of transactions per page (default: 50, max: 100)</li>
                      <li><code>page</code> - Page number (default: 1)</li>
                      <li><code>status</code> - Filter by status (pending, completed, failed)</li>
                      <li><code>type</code> - Filter by type (airtime, data, electricity, cable_tv)</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </section>

        {/* Webhooks */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold mb-4">Webhooks</h2>
          <p className="text-muted-foreground mb-6">
            Configure a webhook URL to receive real-time transaction status updates. We'll send a POST request to your
            webhook URL whenever a transaction status changes.
          </p>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Webhook Payload</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
{`{
  "event": "transaction.completed",
  "transaction_id": "uuid",
  "reference": "API_1234567890_ABCD",
  "status": "completed",
  "type": "airtime",
  "amount": 100,
  "fee": 2,
  "total_amount": 102,
  "recipient": "08012345678",
  "created_at": "2025-11-27T10:30:00Z",
  "completed_at": "2025-11-27T10:30:05Z"
}`}
              </pre>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Webhook Handler Example</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyCode(codeExamples.webhook[selectedLanguage])}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-lg overflow-x-auto">
                <code className="text-sm">{codeExamples.webhook[selectedLanguage]}</code>
              </pre>
            </CardContent>
          </Card>
        </section>

        {/* Error Codes */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold mb-4">Error Codes</h2>
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-3">
                {[
                  { code: 200, message: 'Success', description: 'Request completed successfully' },
                  { code: 400, message: 'Bad Request', description: 'Invalid request parameters' },
                  { code: 401, message: 'Unauthorized', description: 'Invalid or missing API credentials' },
                  { code: 402, message: 'Payment Required', description: 'Insufficient wallet balance' },
                  { code: 429, message: 'Too Many Requests', description: 'Rate limit exceeded' },
                  { code: 500, message: 'Internal Server Error', description: 'Something went wrong on our end' }
                ].map(error => (
                  <div key={error.code} className="flex items-start gap-3 p-3 border rounded">
                    <Badge variant={error.code === 200 ? 'default' : 'destructive'}>
                      {error.code}
                    </Badge>
                    <div>
                      <div className="font-semibold">{error.message}</div>
                      <div className="text-sm text-muted-foreground">{error.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Get Started */}
        <section className="mb-12">
          <Card className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground">
            <CardHeader>
              <CardTitle className="text-2xl">Ready to Get Started?</CardTitle>
              <CardDescription className="text-primary-foreground/80">
                Sign up now and get your API keys instantly - 100% free forever!
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="secondary" size="lg" asChild>
                <a href="/login">
                  Get API Keys Now
                  <ExternalLink className="ml-2 h-4 w-4" />
                </a>
              </Button>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
