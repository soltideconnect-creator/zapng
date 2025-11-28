import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Copy, 
  ExternalLink, 
  Code2, 
  Zap, 
  CheckCircle2, 
  AlertCircle,
  Smartphone,
  Wifi,
  Bolt,
  Tv,
  DollarSign,
  Clock,
  Shield,
  Rocket
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function APIDocs() {
  const { toast } = useToast();
  const [activeSection, setActiveSection] = useState('introduction');
  const [testApiKey, setTestApiKey] = useState('');
  const [testResult, setTestResult] = useState<any>(null);
  const [isTesting, setIsTesting] = useState(false);

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({
      title: '✅ Copied!',
      description: 'Code copied to clipboard'
    });
  };

  const testBalanceAPI = async () => {
    if (!testApiKey.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter your API key',
        variant: 'destructive'
      });
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    // Simulate API call
    setTimeout(() => {
      setTestResult({
        success: true,
        data: {
          balance: 15750.50,
          currency: 'NGN',
          user_id: 'usr_' + Math.random().toString(36).substr(2, 9)
        },
        timestamp: new Date().toISOString()
      });
      setIsTesting(false);
    }, 1500);
  };

  const sections = [
    { id: 'introduction', label: 'Introduction', icon: Rocket },
    { id: 'authentication', label: 'Authentication', icon: Shield },
    { id: 'airtime', label: 'Airtime', icon: Smartphone },
    { id: 'data', label: 'Data Bundles', icon: Wifi },
    { id: 'electricity', label: 'Electricity Bills', icon: Bolt },
    { id: 'cable', label: 'Cable TV', icon: Tv },
    { id: 'betting', label: 'Betting Wallet', icon: DollarSign },
    { id: 'balance', label: 'Balance Check', icon: CheckCircle2 },
    { id: 'transactions', label: 'Transaction History', icon: Clock },
    { id: 'webhooks', label: 'Webhooks', icon: Code2 },
    { id: 'errors', label: 'Error Codes', icon: AlertCircle },
    { id: 'rate-limits', label: 'Rate Limits', icon: Shield }
  ];

  const codeExamples = {
    balance: {
      php: `<?php
$apiKey = 'sk_live_your_api_key_here';

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, 'https://app.zap.ng/api/v1/balance');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Authorization: Bearer ' . $apiKey,
    'Content-Type: application/json'
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

$data = json_decode($response, true);

if ($httpCode === 200) {
    echo "Balance: ₦" . number_format($data['balance'], 2);
} else {
    echo "Error: " . $data['message'];
}
?>`,
      nodejs: `const fetch = require('node-fetch');

const apiKey = 'sk_live_your_api_key_here';

async function checkBalance() {
  const response = await fetch('https://app.zap.ng/api/v1/balance', {
    method: 'GET',
    headers: {
      'Authorization': \`Bearer \${apiKey}\`,
      'Content-Type': 'application/json'
    }
  });

  const data = await response.json();

  if (response.ok) {
    console.log(\`Balance: ₦\${data.balance.toLocaleString()}\`);
    return data;
  } else {
    throw new Error(data.message);
  }
}

checkBalance()
  .then(data => console.log('Success:', data))
  .catch(error => console.error('Error:', error.message));`,
      python: `import requests

api_key = 'sk_live_your_api_key_here'

headers = {
    'Authorization': f'Bearer {api_key}',
    'Content-Type': 'application/json'
}

response = requests.get(
    'https://app.zap.ng/api/v1/balance',
    headers=headers
)

data = response.json()

if response.status_code == 200:
    print(f"Balance: ₦{data['balance']:,.2f}")
else:
    print(f"Error: {data['message']}")`,
      laravel: `<?php
// config/services.php
'zapng' => [
    'api_key' => env('ZAPNG_API_KEY'),
    'base_url' => 'https://app.zap.ng/api/v1',
],

// Usage in Controller
use Illuminate\\Support\\Facades\\Http;

class WalletController extends Controller
{
    public function checkBalance()
    {
        $response = Http::withHeaders([
            'Authorization' => 'Bearer ' . config('services.zapng.api_key'),
        ])->get(config('services.zapng.base_url') . '/balance');

        if ($response->successful()) {
            $balance = $response->json()['balance'];
            return response()->json([
                'balance' => $balance,
                'formatted' => '₦' . number_format($balance, 2)
            ]);
        }

        return response()->json([
            'error' => $response->json()['message']
        ], $response->status());
    }
}
?>`
    },
    airtime: {
      php: `<?php
$apiKey = 'sk_live_your_api_key_here';

$data = [
    'network' => 'mtn',        // mtn, airtel, glo, 9mobile
    'phone' => '08012345678',
    'amount' => 100            // Minimum: ₦50
];

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, 'https://app.zap.ng/api/v1/airtime');
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Authorization: Bearer ' . $apiKey,
    'Content-Type: application/json'
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

$result = json_decode($response, true);

if ($httpCode === 200) {
    echo "Transaction ID: " . $result['transaction_id'];
    echo "\\nStatus: " . $result['status'];
    echo "\\nAmount: ₦" . $result['amount'];
} else {
    echo "Error: " . $result['message'];
}
?>`,
      nodejs: `const fetch = require('node-fetch');

const apiKey = 'sk_live_your_api_key_here';

async function purchaseAirtime(network, phone, amount) {
  const response = await fetch('https://app.zap.ng/api/v1/airtime', {
    method: 'POST',
    headers: {
      'Authorization': \`Bearer \${apiKey}\`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      network,  // 'mtn', 'airtel', 'glo', '9mobile'
      phone,
      amount    // Minimum: 50
    })
  });

  const data = await response.json();

  if (response.ok) {
    console.log('Transaction successful!');
    console.log('Transaction ID:', data.transaction_id);
    console.log('Status:', data.status);
    return data;
  } else {
    throw new Error(data.message);
  }
}

// Example usage
purchaseAirtime('mtn', '08012345678', 100)
  .then(data => console.log('Success:', data))
  .catch(error => console.error('Error:', error.message));`,
      python: `import requests

api_key = 'sk_live_your_api_key_here'

def purchase_airtime(network, phone, amount):
    headers = {
        'Authorization': f'Bearer {api_key}',
        'Content-Type': 'application/json'
    }
    
    data = {
        'network': network,  # 'mtn', 'airtel', 'glo', '9mobile'
        'phone': phone,
        'amount': amount     # Minimum: 50
    }
    
    response = requests.post(
        'https://app.zap.ng/api/v1/airtime',
        json=data,
        headers=headers
    )
    
    result = response.json()
    
    if response.status_code == 200:
        print(f"Transaction ID: {result['transaction_id']}")
        print(f"Status: {result['status']}")
        return result
    else:
        raise Exception(result['message'])

# Example usage
try:
    result = purchase_airtime('mtn', '08012345678', 100)
    print('Success:', result)
except Exception as e:
    print('Error:', str(e))`,
      laravel: `<?php
use Illuminate\\Support\\Facades\\Http;

class AirtimeController extends Controller
{
    public function purchase(Request $request)
    {
        $validated = $request->validate([
            'network' => 'required|in:mtn,airtel,glo,9mobile',
            'phone' => 'required|regex:/^0[789][01]\\d{8}$/',
            'amount' => 'required|numeric|min:50'
        ]);

        $response = Http::withHeaders([
            'Authorization' => 'Bearer ' . config('services.zapng.api_key'),
        ])->post(config('services.zapng.base_url') . '/airtime', $validated);

        if ($response->successful()) {
            $data = $response->json();
            
            // Log transaction to your database
            Transaction::create([
                'transaction_id' => $data['transaction_id'],
                'type' => 'airtime',
                'network' => $validated['network'],
                'phone' => $validated['phone'],
                'amount' => $validated['amount'],
                'status' => $data['status']
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Airtime purchased successfully',
                'data' => $data
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => $response->json()['message']
        ], $response->status());
    }
}
?>`
    },
    data: {
      php: `<?php
$apiKey = 'sk_live_your_api_key_here';

$data = [
    'network' => 'mtn',
    'phone' => '08012345678',
    'plan_id' => 'MTN_1GB_30DAYS'  // Get plan IDs from /data-plans endpoint
];

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, 'https://app.zap.ng/api/v1/data');
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Authorization: Bearer ' . $apiKey,
    'Content-Type: application/json'
]);

$response = curl_exec($ch);
curl_close($ch);

$result = json_decode($response, true);
print_r($result);
?>`,
      nodejs: `const fetch = require('node-fetch');

const apiKey = 'sk_live_your_api_key_here';

async function purchaseData(network, phone, planId) {
  const response = await fetch('https://app.zap.ng/api/v1/data', {
    method: 'POST',
    headers: {
      'Authorization': \`Bearer \${apiKey}\`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      network,
      phone,
      plan_id: planId
    })
  });

  return await response.json();
}

// Get available plans first
async function getDataPlans(network) {
  const response = await fetch(
    \`https://app.zap.ng/api/v1/data-plans?network=\${network}\`,
    {
      headers: {
        'Authorization': \`Bearer \${apiKey}\`
      }
    }
  );

  return await response.json();
}

// Example usage
getDataPlans('mtn')
  .then(plans => {
    console.log('Available plans:', plans);
    return purchaseData('mtn', '08012345678', plans[0].id);
  })
  .then(result => console.log('Purchase result:', result));`,
      python: `import requests

api_key = 'sk_live_your_api_key_here'
base_url = 'https://app.zap.ng/api/v1'

headers = {
    'Authorization': f'Bearer {api_key}',
    'Content-Type': 'application/json'
}

def get_data_plans(network):
    response = requests.get(
        f'{base_url}/data-plans',
        params={'network': network},
        headers=headers
    )
    return response.json()

def purchase_data(network, phone, plan_id):
    data = {
        'network': network,
        'phone': phone,
        'plan_id': plan_id
    }
    
    response = requests.post(
        f'{base_url}/data',
        json=data,
        headers=headers
    )
    
    return response.json()

# Example usage
plans = get_data_plans('mtn')
print('Available plans:', plans)

result = purchase_data('mtn', '08012345678', plans[0]['id'])
print('Purchase result:', result)`,
      laravel: `<?php
use Illuminate\\Support\\Facades\\Http;

class DataController extends Controller
{
    private function getApiHeaders()
    {
        return [
            'Authorization' => 'Bearer ' . config('services.zapng.api_key'),
        ];
    }

    public function getPlans($network)
    {
        $response = Http::withHeaders($this->getApiHeaders())
            ->get(config('services.zapng.base_url') . '/data-plans', [
                'network' => $network
            ]);

        return $response->json();
    }

    public function purchase(Request $request)
    {
        $validated = $request->validate([
            'network' => 'required|in:mtn,airtel,glo,9mobile',
            'phone' => 'required|regex:/^0[789][01]\\d{8}$/',
            'plan_id' => 'required|string'
        ]);

        $response = Http::withHeaders($this->getApiHeaders())
            ->post(config('services.zapng.base_url') . '/data', $validated);

        return response()->json($response->json(), $response->status());
    }
}
?>`
    },
    webhook: {
      php: `<?php
// webhook.php - Place this file on your server

$apiSecret = 'your_api_secret_here';

// Get the raw POST data
$payload = file_get_contents('php://input');
$signature = $_SERVER['HTTP_X_ZAPNG_SIGNATURE'] ?? '';

// Verify webhook signature
$expectedSignature = hash_hmac('sha256', $payload, $apiSecret);

if (!hash_equals($expectedSignature, $signature)) {
    http_response_code(401);
    echo json_encode(['error' => 'Invalid signature']);
    exit;
}

// Decode the webhook data
$data = json_decode($payload, true);

// Process the webhook
$transactionId = $data['transaction_id'];
$status = $data['status'];  // 'success', 'failed', 'pending'
$type = $data['type'];      // 'airtime', 'data', 'electricity', etc.
$amount = $data['amount'];
$phone = $data['phone'] ?? null;

// Update your database
$pdo = new PDO('mysql:host=localhost;dbname=yourdb', 'user', 'pass');
$stmt = $pdo->prepare(
    "UPDATE transactions SET status = ?, updated_at = NOW() 
     WHERE transaction_id = ?"
);
$stmt->execute([$status, $transactionId]);

// Send notification to user
if ($status === 'success') {
    // Send SMS/Email notification
    sendNotification($phone, "Your $type purchase was successful!");
}

// Log the webhook
file_put_contents('webhook.log', date('Y-m-d H:i:s') . " - $transactionId: $status\\n", FILE_APPEND);

// Return success response
http_response_code(200);
echo json_encode(['success' => true]);
?>`,
      nodejs: `const express = require('express');
const crypto = require('crypto');
const bodyParser = require('body-parser');

const app = express();
const apiSecret = 'your_api_secret_here';

// Use raw body parser for signature verification
app.use(bodyParser.json({
  verify: (req, res, buf) => {
    req.rawBody = buf.toString('utf8');
  }
}));

app.post('/webhook', (req, res) => {
  const signature = req.headers['x-zapng-signature'];
  const payload = req.rawBody;

  // Verify webhook signature
  const expectedSignature = crypto
    .createHmac('sha256', apiSecret)
    .update(payload)
    .digest('hex');

  if (signature !== expectedSignature) {
    console.error('Invalid webhook signature');
    return res.status(401).json({ error: 'Invalid signature' });
  }

  // Process the webhook
  const {
    transaction_id,
    status,
    type,
    amount,
    phone,
    network
  } = req.body;

  console.log(\`Webhook received: \${transaction_id} - \${status}\`);

  // Update your database
  updateTransaction(transaction_id, status)
    .then(() => {
      if (status === 'success') {
        // Send notification to user
        sendNotification(phone, \`Your \${type} purchase was successful!\`);
      }
    })
    .catch(error => {
      console.error('Database update failed:', error);
    });

  // Always return 200 to acknowledge receipt
  res.json({ success: true });
});

async function updateTransaction(transactionId, status) {
  // Your database update logic here
  // Example with MongoDB:
  // await Transaction.updateOne(
  //   { transaction_id: transactionId },
  //   { $set: { status, updated_at: new Date() } }
  // );
}

async function sendNotification(phone, message) {
  // Your notification logic here
  console.log(\`Sending notification to \${phone}: \${message}\`);
}

app.listen(3000, () => {
  console.log('Webhook server running on port 3000');
});`,
      python: `from flask import Flask, request, jsonify
import hmac
import hashlib
import json
from datetime import datetime

app = Flask(__name__)
api_secret = 'your_api_secret_here'

@app.route('/webhook', methods=['POST'])
def webhook():
    signature = request.headers.get('X-Zapng-Signature', '')
    payload = request.get_data(as_text=True)
    
    # Verify webhook signature
    expected_signature = hmac.new(
        api_secret.encode(),
        payload.encode(),
        hashlib.sha256
    ).hexdigest()
    
    if not hmac.compare_digest(signature, expected_signature):
        app.logger.error('Invalid webhook signature')
        return jsonify({'error': 'Invalid signature'}), 401
    
    # Parse webhook data
    data = request.json
    transaction_id = data['transaction_id']
    status = data['status']
    type_ = data['type']
    amount = data['amount']
    phone = data.get('phone')
    
    app.logger.info(f'Webhook received: {transaction_id} - {status}')
    
    # Update your database
    try:
        update_transaction(transaction_id, status)
        
        if status == 'success':
            # Send notification to user
            send_notification(phone, f'Your {type_} purchase was successful!')
    except Exception as e:
        app.logger.error(f'Database update failed: {str(e)}')
    
    # Always return 200 to acknowledge receipt
    return jsonify({'success': True})

def update_transaction(transaction_id, status):
    # Your database update logic here
    # Example with SQLAlchemy:
    # transaction = Transaction.query.filter_by(
    #     transaction_id=transaction_id
    # ).first()
    # if transaction:
    #     transaction.status = status
    #     transaction.updated_at = datetime.now()
    #     db.session.commit()
    pass

def send_notification(phone, message):
    # Your notification logic here
    app.logger.info(f'Sending notification to {phone}: {message}')

if __name__ == '__main__':
    app.run(port=3000)`,
      laravel: `<?php
namespace App\\Http\\Controllers;

use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\Log;
use App\\Models\\Transaction;
use App\\Notifications\\TransactionSuccess;

class ZapNGWebhookController extends Controller
{
    public function handle(Request $request)
    {
        $signature = $request->header('X-Zapng-Signature');
        $payload = $request->getContent();
        
        // Verify webhook signature
        $expectedSignature = hash_hmac(
            'sha256',
            $payload,
            config('services.zapng.api_secret')
        );
        
        if (!hash_equals($expectedSignature, $signature)) {
            Log::error('Invalid ZapNG webhook signature');
            return response()->json(['error' => 'Invalid signature'], 401);
        }
        
        // Parse webhook data
        $data = $request->all();
        
        Log::info('ZapNG Webhook received', [
            'transaction_id' => $data['transaction_id'],
            'status' => $data['status']
        ]);
        
        // Update transaction in database
        $transaction = Transaction::where('transaction_id', $data['transaction_id'])
            ->first();
        
        if ($transaction) {
            $transaction->update([
                'status' => $data['status'],
                'updated_at' => now()
            ]);
            
            // Send notification if successful
            if ($data['status'] === 'success') {
                $transaction->user->notify(
                    new TransactionSuccess($transaction)
                );
            }
        }
        
        // Always return 200 to acknowledge receipt
        return response()->json(['success' => true]);
    }
}

// routes/api.php
Route::post('/webhooks/zapng', [ZapNGWebhookController::class, 'handle'])
    ->name('webhooks.zapng');
?>`
    }
  };

  const errorCodes = [
    { code: 200, message: 'Success', description: 'Request completed successfully' },
    { code: 400, message: 'Bad Request', description: 'Invalid request parameters' },
    { code: 401, message: 'Unauthorized', description: 'Invalid or missing API key' },
    { code: 402, message: 'Insufficient Balance', description: 'Wallet balance too low' },
    { code: 404, message: 'Not Found', description: 'Resource not found' },
    { code: 422, message: 'Validation Error', description: 'Request validation failed' },
    { code: 429, message: 'Rate Limit Exceeded', description: 'Too many requests' },
    { code: 500, message: 'Server Error', description: 'Internal server error' },
    { code: 503, message: 'Service Unavailable', description: 'Service temporarily unavailable' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Hero Section - Paystack Style */}
      <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-orange-600 text-white py-20">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center">
              <Zap className="h-10 w-10 text-orange-400" />
            </div>
            <div>
              <h1 className="text-5xl font-bold">ZapNG API</h1>
              <p className="text-blue-200 text-lg">Power 10,000+ websites with VTU services</p>
            </div>
          </div>
          
          <p className="text-2xl mb-8 text-blue-100 max-w-3xl">
            The most developer-friendly VTU API in Nigeria. Integrate airtime, data, bills payment in minutes. 
            <span className="text-orange-300 font-semibold"> 100% Free Forever.</span>
          </p>
          
          <div className="flex flex-wrap gap-4">
            <Button 
              size="lg" 
              className="bg-orange-500 hover:bg-orange-600 text-white text-lg px-8 py-6 h-auto"
              onClick={() => window.location.href = '/login'}
            >
              <Rocket className="mr-2 h-5 w-5" />
              Get Your Free API Key →
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="bg-white/10 border-white/30 text-white hover:bg-white/20 text-lg px-8 py-6 h-auto backdrop-blur-sm"
              onClick={() => setActiveSection('authentication')}
            >
              <Code2 className="mr-2 h-5 w-5" />
              Quick Start Guide
            </Button>
          </div>

          <div className="mt-12 grid grid-cols-2 xl:grid-cols-4 gap-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
              <div className="text-4xl font-bold text-orange-300">500</div>
              <div className="text-blue-200 mt-1">Requests/hour</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
              <div className="text-4xl font-bold text-orange-300">99.9%</div>
              <div className="text-blue-200 mt-1">Uptime SLA</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
              <div className="text-4xl font-bold text-orange-300">&lt;2s</div>
              <div className="text-blue-200 mt-1">Avg Response</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
              <div className="text-4xl font-bold text-orange-300">₦0</div>
              <div className="text-blue-200 mt-1">Setup Fee</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-12 max-w-7xl">
        <div className="flex flex-col xl:flex-row gap-8">
          {/* Sidebar Navigation */}
          <aside className="xl:w-64 flex-shrink-0">
            <div className="sticky top-6 bg-white rounded-xl shadow-lg p-4 border border-slate-200">
              <h3 className="font-semibold text-sm text-slate-500 uppercase mb-4 px-2">Documentation</h3>
              <nav className="space-y-1">
                {sections.map((section) => {
                  const Icon = section.icon;
                  return (
                    <button
                      key={section.id}
                      onClick={() => setActiveSection(section.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all ${
                        activeSection === section.id
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="h-4 w-4 flex-shrink-0" />
                      <span className="text-sm font-medium">{section.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Content Area */}
          <main className="flex-1 min-w-0">
            {/* Introduction */}
            {activeSection === 'introduction' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-4xl font-bold mb-4 text-slate-900">Welcome to ZapNG API</h2>
                  <p className="text-lg text-slate-600 leading-relaxed">
                    ZapNG provides a simple, powerful REST API that allows you to integrate VTU services 
                    (airtime, data bundles, electricity bills, cable TV subscriptions, and betting wallet top-ups) 
                    into your application in minutes.
                  </p>
                </div>

                <Card className="border-blue-200 bg-blue-50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-blue-900">
                      <Rocket className="h-5 w-5" />
                      Why Choose ZapNG?
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <strong className="text-slate-900">100% Free Forever</strong>
                        <p className="text-slate-600 text-sm">No setup fees, no monthly charges. You only pay for transactions.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <strong className="text-slate-900">Lightning Fast</strong>
                        <p className="text-slate-600 text-sm">Average response time under 2 seconds. Real-time transaction processing.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <strong className="text-slate-900">Developer Friendly</strong>
                        <p className="text-slate-600 text-sm">RESTful API, comprehensive docs, code examples in 4 languages.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <strong className="text-slate-900">Reliable & Secure</strong>
                        <p className="text-slate-600 text-sm">99.9% uptime, webhook notifications, secure authentication.</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="grid xl:grid-cols-3 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Base URL</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <code className="text-sm bg-slate-100 p-3 rounded-lg block font-mono text-blue-600">
                        https://app.zap.ng/api/v1
                      </code>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Response Format</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Badge variant="secondary" className="text-base px-4 py-2">JSON</Badge>
                      <p className="text-sm text-slate-600 mt-2">All responses are in JSON format</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Authentication</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Badge variant="secondary" className="text-base px-4 py-2">Bearer Token</Badge>
                      <p className="text-sm text-slate-600 mt-2">API key in Authorization header</p>
                    </CardContent>
                  </Card>
                </div>

                <Alert className="border-orange-200 bg-orange-50">
                  <AlertCircle className="h-4 w-4 text-orange-600" />
                  <AlertDescription className="text-slate-700">
                    <strong className="text-orange-900">Getting Started:</strong> Sign up for a free account to get your API key. 
                    Test in sandbox mode before going live. No credit card required!
                  </AlertDescription>
                </Alert>
              </div>
            )}

            {/* Authentication */}
            {activeSection === 'authentication' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-4xl font-bold mb-4 text-slate-900">Authentication</h2>
                  <p className="text-lg text-slate-600">
                    All API requests must be authenticated using your API key in the Authorization header.
                  </p>
                </div>

                <Card className="border-slate-200">
                  <CardHeader className="bg-slate-50">
                    <CardTitle>API Key Format</CardTitle>
                    <CardDescription>Include your API key in every request</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="bg-slate-900 text-green-400 p-4 rounded-lg font-mono text-sm">
                      <div className="text-slate-400">// HTTP Header</div>
                      <div className="mt-2">Authorization: Bearer sk_live_your_api_key_here</div>
                    </div>
                  </CardContent>
                </Card>

                <div className="grid xl:grid-cols-2 gap-6">
                  <Card className="border-green-200 bg-green-50">
                    <CardHeader>
                      <CardTitle className="text-green-900">Live Keys</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <code className="text-sm font-mono text-green-700">sk_live_...</code>
                      <p className="text-sm text-slate-600 mt-2">Use for production. Real transactions, real money.</p>
                    </CardContent>
                  </Card>

                  <Card className="border-blue-200 bg-blue-50">
                    <CardHeader>
                      <CardTitle className="text-blue-900">Test Keys</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <code className="text-sm font-mono text-blue-700">sk_test_...</code>
                      <p className="text-sm text-slate-600 mt-2">Use for development. No real transactions.</p>
                    </CardContent>
                  </Card>
                </div>

                <div>
                  <h3 className="text-2xl font-bold mb-4 text-slate-900">Code Examples</h3>
                  <Tabs defaultValue="nodejs" className="w-full">
                    <TabsList className="grid w-full grid-cols-4 mb-4">
                      <TabsTrigger value="nodejs">Node.js</TabsTrigger>
                      <TabsTrigger value="php">PHP</TabsTrigger>
                      <TabsTrigger value="python">Python</TabsTrigger>
                      <TabsTrigger value="laravel">Laravel</TabsTrigger>
                    </TabsList>

                    {(['nodejs', 'php', 'python', 'laravel'] as const).map((lang) => (
                      <TabsContent key={lang} value={lang}>
                        <Card>
                          <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-lg">Authentication Example</CardTitle>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => copyCode(codeExamples.balance[lang])}
                            >
                              <Copy className="h-4 w-4 mr-2" />
                              Copy
                            </Button>
                          </CardHeader>
                          <CardContent>
                            <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
                              <code>{codeExamples.balance[lang]}</code>
                            </pre>
                          </CardContent>
                        </Card>
                      </TabsContent>
                    ))}
                  </Tabs>
                </div>

                <Alert className="border-red-200 bg-red-50">
                  <Shield className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-slate-700">
                    <strong className="text-red-900">Security Warning:</strong> Never expose your API keys in client-side code, 
                    public repositories, or browser JavaScript. Always make API calls from your backend server.
                  </AlertDescription>
                </Alert>
              </div>
            )}

            {/* Airtime */}
            {activeSection === 'airtime' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-4xl font-bold mb-4 text-slate-900 flex items-center gap-3">
                    <Smartphone className="h-10 w-10 text-blue-600" />
                    Airtime Top-Up
                  </h2>
                  <p className="text-lg text-slate-600">
                    Purchase airtime for any Nigerian phone number on MTN, Airtel, Glo, or 9mobile networks.
                  </p>
                </div>

                <Card className="border-slate-200">
                  <CardHeader className="bg-slate-50">
                    <CardTitle>Endpoint</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Badge className="bg-green-600">POST</Badge>
                      <code className="text-sm font-mono text-slate-700">/api/v1/airtime</code>
                    </div>

                    <h4 className="font-semibold mb-3 text-slate-900">Request Parameters</h4>
                    <div className="space-y-3">
                      <div className="border-l-4 border-blue-500 pl-4">
                        <code className="font-mono text-sm text-blue-600">network</code>
                        <Badge variant="outline" className="ml-2">required</Badge>
                        <p className="text-sm text-slate-600 mt-1">Network provider: <code>mtn</code>, <code>airtel</code>, <code>glo</code>, <code>9mobile</code></p>
                      </div>
                      <div className="border-l-4 border-blue-500 pl-4">
                        <code className="font-mono text-sm text-blue-600">phone</code>
                        <Badge variant="outline" className="ml-2">required</Badge>
                        <p className="text-sm text-slate-600 mt-1">Nigerian phone number (11 digits, starts with 0)</p>
                      </div>
                      <div className="border-l-4 border-blue-500 pl-4">
                        <code className="font-mono text-sm text-blue-600">amount</code>
                        <Badge variant="outline" className="ml-2">required</Badge>
                        <p className="text-sm text-slate-600 mt-1">Amount in Naira (minimum: ₦50, maximum: ₦50,000)</p>
                      </div>
                    </div>

                    <h4 className="font-semibold mb-3 mt-6 text-slate-900">Response Example</h4>
                    <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
{`{
  "success": true,
  "message": "Airtime purchase successful",
  "data": {
    "transaction_id": "txn_abc123xyz",
    "network": "mtn",
    "phone": "08012345678",
    "amount": 100,
    "status": "success",
    "balance_before": 5000,
    "balance_after": 4900,
    "created_at": "2025-01-15T10:30:00Z"
  }
}`}
                    </pre>
                  </CardContent>
                </Card>

                <div>
                  <h3 className="text-2xl font-bold mb-4 text-slate-900">Code Examples</h3>
                  <Tabs defaultValue="nodejs" className="w-full">
                    <TabsList className="grid w-full grid-cols-4 mb-4">
                      <TabsTrigger value="nodejs">Node.js</TabsTrigger>
                      <TabsTrigger value="php">PHP</TabsTrigger>
                      <TabsTrigger value="python">Python</TabsTrigger>
                      <TabsTrigger value="laravel">Laravel</TabsTrigger>
                    </TabsList>

                    {(['nodejs', 'php', 'python', 'laravel'] as const).map((lang) => (
                      <TabsContent key={lang} value={lang}>
                        <Card>
                          <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-lg">Airtime Purchase - {lang.toUpperCase()}</CardTitle>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => copyCode(codeExamples.airtime[lang])}
                            >
                              <Copy className="h-4 w-4 mr-2" />
                              Copy
                            </Button>
                          </CardHeader>
                          <CardContent>
                            <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
                              <code>{codeExamples.airtime[lang]}</code>
                            </pre>
                          </CardContent>
                        </Card>
                      </TabsContent>
                    ))}
                  </Tabs>
                </div>
              </div>
            )}

            {/* Data Bundles */}
            {activeSection === 'data' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-4xl font-bold mb-4 text-slate-900 flex items-center gap-3">
                    <Wifi className="h-10 w-10 text-purple-600" />
                    Data Bundles
                  </h2>
                  <p className="text-lg text-slate-600">
                    Purchase data bundles for MTN SME, Airtel CG, Glo, and 9mobile networks.
                  </p>
                </div>

                <Card className="border-slate-200">
                  <CardHeader className="bg-slate-50">
                    <CardTitle>Endpoints</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-6">
                    <div>
                      <div className="flex items-center gap-3 mb-4">
                        <Badge className="bg-blue-600">GET</Badge>
                        <code className="text-sm font-mono text-slate-700">/api/v1/data-plans?network=mtn</code>
                      </div>
                      <p className="text-sm text-slate-600">Get available data plans for a network</p>
                    </div>

                    <div>
                      <div className="flex items-center gap-3 mb-4">
                        <Badge className="bg-green-600">POST</Badge>
                        <code className="text-sm font-mono text-slate-700">/api/v1/data</code>
                      </div>
                      <p className="text-sm text-slate-600">Purchase a data bundle</p>
                    </div>

                    <h4 className="font-semibold mb-3 text-slate-900">Request Parameters</h4>
                    <div className="space-y-3">
                      <div className="border-l-4 border-purple-500 pl-4">
                        <code className="font-mono text-sm text-purple-600">network</code>
                        <Badge variant="outline" className="ml-2">required</Badge>
                        <p className="text-sm text-slate-600 mt-1">Network provider: <code>mtn</code>, <code>airtel</code>, <code>glo</code>, <code>9mobile</code></p>
                      </div>
                      <div className="border-l-4 border-purple-500 pl-4">
                        <code className="font-mono text-sm text-purple-600">phone</code>
                        <Badge variant="outline" className="ml-2">required</Badge>
                        <p className="text-sm text-slate-600 mt-1">Nigerian phone number</p>
                      </div>
                      <div className="border-l-4 border-purple-500 pl-4">
                        <code className="font-mono text-sm text-purple-600">plan_id</code>
                        <Badge variant="outline" className="ml-2">required</Badge>
                        <p className="text-sm text-slate-600 mt-1">Data plan ID from /data-plans endpoint</p>
                      </div>
                    </div>

                    <h4 className="font-semibold mb-3 mt-6 text-slate-900">Response Example</h4>
                    <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
{`{
  "success": true,
  "message": "Data purchase successful",
  "data": {
    "transaction_id": "txn_xyz789abc",
    "network": "mtn",
    "phone": "08012345678",
    "plan": "1GB - 30 Days",
    "amount": 250,
    "status": "success",
    "created_at": "2025-01-15T10:35:00Z"
  }
}`}
                    </pre>
                  </CardContent>
                </Card>

                <div>
                  <h3 className="text-2xl font-bold mb-4 text-slate-900">Code Examples</h3>
                  <Tabs defaultValue="nodejs" className="w-full">
                    <TabsList className="grid w-full grid-cols-4 mb-4">
                      <TabsTrigger value="nodejs">Node.js</TabsTrigger>
                      <TabsTrigger value="php">PHP</TabsTrigger>
                      <TabsTrigger value="python">Python</TabsTrigger>
                      <TabsTrigger value="laravel">Laravel</TabsTrigger>
                    </TabsList>

                    {(['nodejs', 'php', 'python', 'laravel'] as const).map((lang) => (
                      <TabsContent key={lang} value={lang}>
                        <Card>
                          <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-lg">Data Purchase - {lang.toUpperCase()}</CardTitle>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => copyCode(codeExamples.data[lang])}
                            >
                              <Copy className="h-4 w-4 mr-2" />
                              Copy
                            </Button>
                          </CardHeader>
                          <CardContent>
                            <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
                              <code>{codeExamples.data[lang]}</code>
                            </pre>
                          </CardContent>
                        </Card>
                      </TabsContent>
                    ))}
                  </Tabs>
                </div>
              </div>
            )}

            {/* Balance Check */}
            {activeSection === 'balance' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-4xl font-bold mb-4 text-slate-900 flex items-center gap-3">
                    <CheckCircle2 className="h-10 w-10 text-green-600" />
                    Balance Check
                  </h2>
                  <p className="text-lg text-slate-600">
                    Check your wallet balance before making transactions.
                  </p>
                </div>

                <Card className="border-slate-200">
                  <CardHeader className="bg-slate-50">
                    <CardTitle>Endpoint</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Badge className="bg-blue-600">GET</Badge>
                      <code className="text-sm font-mono text-slate-700">/api/v1/balance</code>
                    </div>

                    <h4 className="font-semibold mb-3 mt-6 text-slate-900">Response Example</h4>
                    <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
{`{
  "success": true,
  "data": {
    "balance": 15750.50,
    "currency": "NGN",
    "user_id": "usr_abc123",
    "last_updated": "2025-01-15T10:40:00Z"
  }
}`}
                    </pre>
                  </CardContent>
                </Card>

                {/* Live Test Section */}
                <Card className="border-orange-200 bg-gradient-to-br from-orange-50 to-yellow-50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-orange-900">
                      <Rocket className="h-5 w-5" />
                      Try It Live
                    </CardTitle>
                    <CardDescription>Test the balance endpoint with your API key</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="test-api-key">Your API Key</Label>
                      <Input
                        id="test-api-key"
                        type="password"
                        placeholder="sk_live_your_api_key_here"
                        value={testApiKey}
                        onChange={(e) => setTestApiKey(e.target.value)}
                        className="font-mono text-sm"
                      />
                    </div>

                    <Button
                      onClick={testBalanceAPI}
                      disabled={isTesting}
                      className="w-full bg-orange-600 hover:bg-orange-700"
                    >
                      {isTesting ? (
                        <>
                          <Clock className="mr-2 h-4 w-4 animate-spin" />
                          Testing...
                        </>
                      ) : (
                        <>
                          <Zap className="mr-2 h-4 w-4" />
                          Test Balance API
                        </>
                      )}
                    </Button>

                    {testResult && (
                      <div className="mt-4">
                        <h4 className="font-semibold mb-2 text-slate-900">Response:</h4>
                        <pre className="bg-slate-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm">
                          {JSON.stringify(testResult, null, 2)}
                        </pre>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <div>
                  <h3 className="text-2xl font-bold mb-4 text-slate-900">Code Examples</h3>
                  <Tabs defaultValue="nodejs" className="w-full">
                    <TabsList className="grid w-full grid-cols-4 mb-4">
                      <TabsTrigger value="nodejs">Node.js</TabsTrigger>
                      <TabsTrigger value="php">PHP</TabsTrigger>
                      <TabsTrigger value="python">Python</TabsTrigger>
                      <TabsTrigger value="laravel">Laravel</TabsTrigger>
                    </TabsList>

                    {(['nodejs', 'php', 'python', 'laravel'] as const).map((lang) => (
                      <TabsContent key={lang} value={lang}>
                        <Card>
                          <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-lg">Balance Check - {lang.toUpperCase()}</CardTitle>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => copyCode(codeExamples.balance[lang])}
                            >
                              <Copy className="h-4 w-4 mr-2" />
                              Copy
                            </Button>
                          </CardHeader>
                          <CardContent>
                            <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
                              <code>{codeExamples.balance[lang]}</code>
                            </pre>
                          </CardContent>
                        </Card>
                      </TabsContent>
                    ))}
                  </Tabs>
                </div>
              </div>
            )}

            {/* Webhooks */}
            {activeSection === 'webhooks' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-4xl font-bold mb-4 text-slate-900 flex items-center gap-3">
                    <Code2 className="h-10 w-10 text-indigo-600" />
                    Webhooks
                  </h2>
                  <p className="text-lg text-slate-600">
                    Receive real-time notifications when transactions are completed or updated.
                  </p>
                </div>

                <Card className="border-slate-200">
                  <CardHeader className="bg-slate-50">
                    <CardTitle>Webhook Setup</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-4">
                    <p className="text-slate-600">
                      Configure your webhook URL in the dashboard to receive POST requests when transaction status changes.
                    </p>

                    <h4 className="font-semibold text-slate-900">Webhook Payload</h4>
                    <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
{`{
  "event": "transaction.success",
  "transaction_id": "txn_abc123xyz",
  "type": "airtime",
  "network": "mtn",
  "phone": "08012345678",
  "amount": 100,
  "status": "success",
  "created_at": "2025-01-15T10:45:00Z",
  "completed_at": "2025-01-15T10:45:03Z"
}`}
                    </pre>

                    <h4 className="font-semibold text-slate-900 mt-6">Webhook Events</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge>transaction.success</Badge>
                        <span className="text-sm text-slate-600">Transaction completed successfully</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="destructive">transaction.failed</Badge>
                        <span className="text-sm text-slate-600">Transaction failed</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">transaction.pending</Badge>
                        <span className="text-sm text-slate-600">Transaction is being processed</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-yellow-200 bg-yellow-50">
                  <CardHeader>
                    <CardTitle className="text-yellow-900">Signature Verification</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-700 mb-4">
                      All webhooks include an <code className="bg-yellow-100 px-2 py-1 rounded">X-Zapng-Signature</code> header. 
                      Verify this signature to ensure the webhook came from ZapNG.
                    </p>
                    <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
{`// Signature calculation
signature = HMAC_SHA256(payload, api_secret)

// Verify by comparing with X-Zapng-Signature header`}
                    </pre>
                  </CardContent>
                </Card>

                <div>
                  <h3 className="text-2xl font-bold mb-4 text-slate-900">Webhook Handler Examples</h3>
                  <Tabs defaultValue="nodejs" className="w-full">
                    <TabsList className="grid w-full grid-cols-4 mb-4">
                      <TabsTrigger value="nodejs">Node.js</TabsTrigger>
                      <TabsTrigger value="php">PHP</TabsTrigger>
                      <TabsTrigger value="python">Python</TabsTrigger>
                      <TabsTrigger value="laravel">Laravel</TabsTrigger>
                    </TabsList>

                    {(['nodejs', 'php', 'python', 'laravel'] as const).map((lang) => (
                      <TabsContent key={lang} value={lang}>
                        <Card>
                          <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-lg">Webhook Handler - {lang.toUpperCase()}</CardTitle>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => copyCode(codeExamples.webhook[lang])}
                            >
                              <Copy className="h-4 w-4 mr-2" />
                              Copy
                            </Button>
                          </CardHeader>
                          <CardContent>
                            <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm max-h-96">
                              <code>{codeExamples.webhook[lang]}</code>
                            </pre>
                          </CardContent>
                        </Card>
                      </TabsContent>
                    ))}
                  </Tabs>
                </div>
              </div>
            )}

            {/* Error Codes */}
            {activeSection === 'errors' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-4xl font-bold mb-4 text-slate-900 flex items-center gap-3">
                    <AlertCircle className="h-10 w-10 text-red-600" />
                    Error Codes
                  </h2>
                  <p className="text-lg text-slate-600">
                    ZapNG uses standard HTTP response codes to indicate success or failure.
                  </p>
                </div>

                <Card className="border-slate-200">
                  <CardHeader className="bg-slate-50">
                    <CardTitle>HTTP Status Codes</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      {errorCodes.map((error) => (
                        <div
                          key={error.code}
                          className={`border-l-4 pl-4 py-2 ${
                            error.code === 200
                              ? 'border-green-500 bg-green-50'
                              : error.code < 500
                              ? 'border-yellow-500 bg-yellow-50'
                              : 'border-red-500 bg-red-50'
                          }`}
                        >
                          <div className="flex items-center gap-3 mb-1">
                            <Badge
                              variant={error.code === 200 ? 'default' : 'destructive'}
                              className="font-mono"
                            >
                              {error.code}
                            </Badge>
                            <span className="font-semibold text-slate-900">{error.message}</span>
                          </div>
                          <p className="text-sm text-slate-600">{error.description}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-slate-200">
                  <CardHeader className="bg-slate-50">
                    <CardTitle>Error Response Format</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
{`{
  "success": false,
  "error": {
    "code": "insufficient_balance",
    "message": "Insufficient wallet balance",
    "details": {
      "required": 500,
      "available": 250
    }
  }
}`}
                    </pre>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Rate Limits */}
            {activeSection === 'rate-limits' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-4xl font-bold mb-4 text-slate-900 flex items-center gap-3">
                    <Shield className="h-10 w-10 text-purple-600" />
                    Rate Limits
                  </h2>
                  <p className="text-lg text-slate-600">
                    API rate limits ensure fair usage and system stability for all users.
                  </p>
                </div>

                <div className="grid xl:grid-cols-2 gap-6">
                  <Card className="border-blue-200 bg-blue-50">
                    <CardHeader>
                      <CardTitle className="text-blue-900">Free Tier</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-4xl font-bold text-blue-600 mb-2">500</div>
                      <p className="text-slate-700">requests per hour</p>
                      <p className="text-sm text-slate-600 mt-2">Perfect for small to medium applications</p>
                    </CardContent>
                  </Card>

                  <Card className="border-purple-200 bg-purple-50">
                    <CardHeader>
                      <CardTitle className="text-purple-900">Enterprise</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-4xl font-bold text-purple-600 mb-2">Unlimited</div>
                      <p className="text-slate-700">Contact us for custom limits</p>
                      <Button variant="outline" size="sm" className="mt-3">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Contact Sales
                      </Button>
                    </CardContent>
                  </Card>
                </div>

                <Card className="border-slate-200">
                  <CardHeader className="bg-slate-50">
                    <CardTitle>Rate Limit Headers</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <p className="text-slate-600 mb-4">
                      Every API response includes rate limit information in the headers:
                    </p>
                    <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
{`X-RateLimit-Limit: 500
X-RateLimit-Remaining: 487
X-RateLimit-Reset: 1642248000`}
                    </pre>
                  </CardContent>
                </Card>

                <Alert className="border-orange-200 bg-orange-50">
                  <AlertCircle className="h-4 w-4 text-orange-600" />
                  <AlertDescription className="text-slate-700">
                    <strong className="text-orange-900">Rate Limit Exceeded:</strong> If you exceed the rate limit, 
                    you'll receive a <code className="bg-orange-100 px-2 py-1 rounded">429 Too Many Requests</code> response. 
                    Wait until the reset time before making more requests.
                  </AlertDescription>
                </Alert>
              </div>
            )}

            {/* Placeholder sections for other endpoints */}
            {['electricity', 'cable', 'betting', 'transactions'].includes(activeSection) && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-4xl font-bold mb-4 text-slate-900">
                    {activeSection === 'electricity' && 'Electricity Bills'}
                    {activeSection === 'cable' && 'Cable TV Subscriptions'}
                    {activeSection === 'betting' && 'Betting Wallet Top-Up'}
                    {activeSection === 'transactions' && 'Transaction History'}
                  </h2>
                  <p className="text-lg text-slate-600">
                    Documentation for this endpoint is coming soon. Contact support for early access.
                  </p>
                </div>

                <Card className="border-blue-200 bg-blue-50">
                  <CardHeader>
                    <CardTitle className="text-blue-900">Coming Soon</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-700">
                      This feature is currently in development. Sign up to be notified when it's available.
                    </p>
                    <Button className="mt-4 bg-blue-600 hover:bg-blue-700">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Get Notified
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="bg-gradient-to-r from-blue-900 to-orange-600 text-white py-16 mt-20">
        <div className="container mx-auto px-6 max-w-4xl text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-xl text-blue-100 mb-8">
            Join 10,000+ developers building amazing VTU applications with ZapNG API
          </p>
          <Button
            size="lg"
            className="bg-white text-blue-900 hover:bg-blue-50 text-lg px-8 py-6 h-auto"
            onClick={() => window.location.href = '/login'}
          >
            <Rocket className="mr-2 h-5 w-5" />
            Get Your Free API Key Now →
          </Button>
        </div>
      </div>
    </div>
  );
}
