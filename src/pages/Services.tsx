import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Smartphone, Wifi, Zap, Tv, DollarSign, GraduationCap } from 'lucide-react';

const services = [
  {
    title: 'Airtime Top-Up',
    description: 'Recharge MTN, Airtel, Glo, 9mobile instantly',
    icon: Smartphone,
    path: '/airtime',
    color: 'from-blue-500 to-blue-600',
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600'
  },
  {
    title: 'Data Bundles',
    description: 'Buy data plans for all networks',
    icon: Wifi,
    path: '/data',
    color: 'from-purple-500 to-purple-600',
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-600'
  },
  {
    title: 'Electricity Bills',
    description: 'Pay for IKEJA, EEDC, YEDC, and more',
    icon: Zap,
    path: '/electricity',
    color: 'from-yellow-500 to-yellow-600',
    iconBg: 'bg-yellow-100',
    iconColor: 'text-yellow-600'
  },
  {
    title: 'Cable TV',
    description: 'Subscribe to DSTV, GOTV, Startimes',
    icon: Tv,
    path: '/cable-tv',
    color: 'from-red-500 to-red-600',
    iconBg: 'bg-red-100',
    iconColor: 'text-red-600'
  },
  {
    title: 'Betting Wallet',
    description: 'Fund Bet9ja, Sportybet, and more',
    icon: DollarSign,
    path: '/betting',
    color: 'from-green-500 to-green-600',
    iconBg: 'bg-green-100',
    iconColor: 'text-green-600'
  },
  {
    title: 'Examination Pins',
    description: 'WAEC, NECO, NABTEB, JAMB pins',
    icon: GraduationCap,
    path: '/exam-pins',
    color: 'from-indigo-500 to-indigo-600',
    iconBg: 'bg-indigo-100',
    iconColor: 'text-indigo-600'
  }
];

export default function Services() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="container mx-auto p-4 xl:p-8 max-w-7xl space-y-6">
        <div>
          <h1 className="text-3xl xl:text-4xl font-bold gradient-text">Our Services</h1>
          <p className="text-base xl:text-lg text-muted-foreground mt-2">
            Choose a service to get started
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <Card
                key={service.path}
                className="shadow-elegant hover:shadow-glow transition-all duration-300 cursor-pointer group border-2 hover:border-primary"
                onClick={() => navigate(service.path)}
              >
                <CardHeader>
                  <div className={`w-16 h-16 rounded-full ${service.iconBg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className={`h-8 w-8 ${service.iconColor}`} />
                  </div>
                  <CardTitle className="text-xl">{service.title}</CardTitle>
                  <CardDescription className="text-base">
                    {service.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className={`h-2 rounded-full bg-gradient-to-r ${service.color} opacity-60 group-hover:opacity-100 transition-opacity`} />
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Quick Stats */}
        <Card className="shadow-elegant bg-gradient-to-br from-primary/10 to-secondary/10">
          <CardHeader>
            <CardTitle>Why Choose ZapNG?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">⚡</div>
                <h3 className="font-semibold mb-1">Instant Processing</h3>
                <p className="text-sm text-muted-foreground">
                  All transactions are processed instantly
                </p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">💰</div>
                <h3 className="font-semibold mb-1">Best Rates</h3>
                <p className="text-sm text-muted-foreground">
                  Competitive pricing for all services
                </p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">🔒</div>
                <h3 className="font-semibold mb-1">100% Secure</h3>
                <p className="text-sm text-muted-foreground">
                  Your transactions are safe and secure
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
