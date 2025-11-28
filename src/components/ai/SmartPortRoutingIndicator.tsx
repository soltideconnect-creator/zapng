import { useEffect, useState } from 'react';
import { Activity, CheckCircle2, AlertCircle, Zap } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { getAllPortStats } from '@/db/api';
import type { PortStats } from '@/types/types';

export function SmartPortRoutingIndicator() {
  const [ports, setPorts] = useState<PortStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPortStats();
    const interval = setInterval(loadPortStats, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const loadPortStats = async () => {
    try {
      const data = await getAllPortStats();
      setPorts(data);
    } catch (error) {
      console.error('Failed to load port stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (successRate: number) => {
    if (successRate >= 98) return 'text-green-600';
    if (successRate >= 95) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStatusIcon = (successRate: number) => {
    if (successRate >= 98) return <CheckCircle2 className="h-4 w-4" />;
    return <AlertCircle className="h-4 w-4" />;
  };

  const groupedPorts = ports.reduce((acc, port) => {
    if (!acc[port.network]) acc[port.network] = [];
    acc[port.network].push(port);
    return acc;
  }, {} as Record<string, PortStats[]>);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            Smart Port Routing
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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-primary" />
          Smart Port Routing
        </CardTitle>
        <CardDescription>
          AI automatically selects the best performing port for each transaction
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {Object.entries(groupedPorts).map(([network, networkPorts]) => (
          <div key={network} className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-sm">{network}</h4>
              <Badge variant="outline" className="text-xs">
                {networkPorts.length} ports
              </Badge>
            </div>

            <div className="space-y-2">
              {networkPorts.map((port) => (
                <div
                  key={port.id}
                  className="flex items-center gap-3 p-3 rounded-lg border bg-muted/30"
                >
                  <div className={getStatusColor(port.last_100_success_rate)}>
                    {getStatusIcon(port.last_100_success_rate)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium">{port.port_name}</p>
                      <p className={`text-sm font-bold ${getStatusColor(port.last_100_success_rate)}`}>
                        {port.last_100_success_rate.toFixed(1)}%
                      </p>
                    </div>
                    <Progress
                      value={port.last_100_success_rate}
                      className="h-1.5"
                    />
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-xs text-muted-foreground">
                        {port.successful_transactions}/{port.total_transactions} success
                      </p>
                      {port.status === 'active' && port.last_100_success_rate >= 98 && (
                        <Badge variant="default" className="text-xs">
                          <Activity className="h-3 w-3 mr-1" />
                          Preferred
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="pt-4 border-t">
          <div className="flex items-start gap-2 text-xs text-muted-foreground">
            <Activity className="h-4 w-4 flex-shrink-0 mt-0.5 text-primary" />
            <p>
              AI automatically routes transactions to ports with &gt;98% success rate in the last 100 transactions. 
              Fallback chain ensures 99.9% transaction success.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
