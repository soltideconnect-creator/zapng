import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { getCurrentUserProfile, getWalletBalance } from '@/db/api';
import { supabase } from '@/db/supabase';
import type { Profile } from '@/types/types';
import { GraduationCap, Loader2, AlertCircle } from 'lucide-react';

const examBoards = [
  { value: 'waec', label: 'WAEC', color: 'bg-blue-600', logo: '📚' },
  { value: 'neco', label: 'NECO', color: 'bg-green-600', logo: '📖' },
  { value: 'nabteb', label: 'NABTEB', color: 'bg-purple-600', logo: '📝' },
  { value: 'jamb', label: 'JAMB', color: 'bg-red-600', logo: '🎓' }
];

const examTypes: Record<string, { value: string; label: string; price: number }[]> = {
  waec: [
    { value: 'waec_registration', label: 'WAEC Registration PIN', price: 14500 },
    { value: 'waec_result_checker', label: 'WAEC Result Checker', price: 2500 }
  ],
  neco: [
    { value: 'neco_registration', label: 'NECO Registration PIN', price: 12000 },
    { value: 'neco_result_checker', label: 'NECO Result Checker', price: 1000 }
  ],
  nabteb: [
    { value: 'nabteb_registration', label: 'NABTEB Registration PIN', price: 10000 },
    { value: 'nabteb_result_checker', label: 'NABTEB Result Checker', price: 1000 }
  ],
  jamb: [
    { value: 'jamb_registration', label: 'JAMB Registration PIN', price: 4700 },
    { value: 'jamb_result_checker', label: 'JAMB Result Checker', price: 1000 }
  ]
};

export default function ExamPins() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    examBoard: '',
    examType: '',
    quantity: '1',
    pin: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [profileData, balanceData] = await Promise.all([
        getCurrentUserProfile(),
        getWalletBalance()
      ]);
      setProfile(profileData);
      setBalance(balanceData);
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

  const getSelectedExamType = () => {
    if (!formData.examBoard || !formData.examType) return null;
    return examTypes[formData.examBoard]?.find(t => t.value === formData.examType);
  };

  const getTotalAmount = () => {
    const examType = getSelectedExamType();
    if (!examType) return 0;
    return examType.price * parseInt(formData.quantity || '1');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.examBoard || !formData.examType || !formData.quantity) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive'
      });
      return;
    }

    const quantity = parseInt(formData.quantity);
    if (quantity < 1 || quantity > 10) {
      toast({
        title: 'Error',
        description: 'Quantity must be between 1 and 10',
        variant: 'destructive'
      });
      return;
    }

    const totalAmount = getTotalAmount();
    if (totalAmount > balance) {
      toast({
        title: 'Insufficient Balance',
        description: 'Please top up your wallet to continue',
        variant: 'destructive'
      });
      return;
    }

    if (profile?.transaction_pin && formData.pin !== profile.transaction_pin) {
      toast({
        title: 'Error',
        description: 'Invalid transaction PIN',
        variant: 'destructive'
      });
      return;
    }

    setIsProcessing(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const reference = `EXAM-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const examType = getSelectedExamType();
      
      const { data: txData, error: txError } = await supabase
        .from('transactions')
        .insert({
          user_id: user.id,
          type: 'exam_pin',
          amount: totalAmount,
          fee: 0,
          total_amount: totalAmount,
          status: 'completed',
          reference: reference,
          recipient: formData.examBoard.toUpperCase(),
          provider: formData.examBoard,
          metadata: {
            exam_board: formData.examBoard,
            exam_type: formData.examType,
            exam_type_label: examType?.label,
            quantity: quantity
          }
        })
        .select()
        .single();

      if (txError) throw txError;

      const { error: walletError } = await supabase.rpc('deduct_from_wallet', {
        p_user_id: user.id,
        p_amount: totalAmount
      });

      if (walletError) throw walletError;

      toast({
        title: 'Success! 🎓',
        description: `${quantity} ${examType?.label} purchased successfully!`
      });

      // Navigate to success page
      if (txData?.id) {
        navigate(`/success/${txData.id}`);
      }

      setFormData({
        examBoard: '',
        examType: '',
        quantity: '1',
        pin: ''
      });

      await loadData();
    } catch (error: any) {
      toast({
        title: 'Transaction Failed',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setIsProcessing(false);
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
      <div className="container mx-auto p-4 xl:p-8 max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl xl:text-3xl font-bold gradient-text">Examination Pins</h1>
          <p className="text-sm xl:text-base text-muted-foreground mt-1">
            Purchase WAEC, NECO, NABTEB, and JAMB exam pins
          </p>
        </div>

        {/* Balance Card */}
        <Card className="shadow-elegant bg-gradient-to-br from-green-500/10 to-green-500/5">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Wallet Balance</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(balance)}</p>
              </div>
              <GraduationCap className="h-12 w-12 text-green-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        {/* Exam Board Selection */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Select Examination Board</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {examBoards.map((board) => (
              <button
                key={board.value}
                onClick={() => setFormData({ ...formData, examBoard: board.value, examType: '' })}
                className={`p-6 rounded-xl border-4 transition-all transform hover:scale-105 ${
                  formData.examBoard === board.value
                    ? 'border-primary bg-primary/10 shadow-glow'
                    : 'border-border hover:border-primary/30'
                }`}
              >
                <div className={`w-16 h-16 rounded-full ${board.color} mx-auto mb-3 flex items-center justify-center text-3xl shadow-lg`}>
                  {board.logo}
                </div>
                <p className="text-sm font-bold text-center">{board.label}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Purchase Form */}
        {formData.examBoard && (
          <Card className="shadow-elegant">
            <CardHeader className={`bg-gradient-to-r ${examBoards.find(b => b.value === formData.examBoard)?.color}/10`}>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Purchase {examBoards.find(b => b.value === formData.examBoard)?.label} Exam Pin
              </CardTitle>
              <CardDescription>
                Select exam type and quantity
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="examType">Exam Type</Label>
                  <Select
                    value={formData.examType}
                    onValueChange={(value) => setFormData({ ...formData, examType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose exam type" />
                    </SelectTrigger>
                    <SelectContent>
                      {examTypes[formData.examBoard]?.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label} - {formatCurrency(type.price)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity (Max: 10)</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    max="10"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    required
                  />
                </div>

                {formData.examType && (
                  <div className="bg-muted p-4 rounded-lg space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Unit Price:</span>
                      <span className="font-semibold">{formatCurrency(getSelectedExamType()?.price || 0)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Quantity:</span>
                      <span className="font-semibold">{formData.quantity}</span>
                    </div>
                    <div className="border-t pt-2 flex justify-between">
                      <span className="font-medium">Total Amount:</span>
                      <span className="text-lg font-bold text-primary">
                        {formatCurrency(getTotalAmount())}
                      </span>
                    </div>
                  </div>
                )}

                {profile?.transaction_pin && (
                  <div className="space-y-2">
                    <Label htmlFor="pin">Transaction PIN</Label>
                    <Input
                      id="pin"
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={formData.pin}
                      onChange={(e) => setFormData({ ...formData, pin: e.target.value.replace(/\D/g, '') })}
                      placeholder="Enter 4-digit PIN"
                      required
                    />
                  </div>
                )}

                {!profile?.transaction_pin && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-2">
                    <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-yellow-800">
                      You haven't set up a transaction PIN yet. Go to Settings → Transaction PIN to create one.
                    </p>
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={isProcessing || !profile?.transaction_pin || !formData.examType}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <GraduationCap className="mr-2 h-4 w-4" />
                      Purchase Now
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Info Card */}
        <Card className="bg-muted/50">
          <CardContent className="pt-6">
            <h3 className="font-semibold mb-2">Important Information</h3>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>Exam pins are delivered instantly after payment</li>
              <li>Keep your PIN and serial number safe</li>
              <li>Pins are non-refundable once purchased</li>
              <li>Maximum of 10 pins per transaction</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
