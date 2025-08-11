import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AlertCard } from "./AlertCard";
import { Button } from "@/components/ui/button";
import { RefreshCw, Rss } from "lucide-react";
import { useState } from "react";

export function LiveAlerts() {
  const [limit, setLimit] = useState(20);

  const { data: alerts, refetch, isLoading } = useQuery({
    queryKey: ["/api/alerts", limit],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const loadMore = () => {
    setLimit(prev => prev + 20);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <Card className="glass xl:col-span-2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Rss className="w-5 h-5 text-red-400" />
              <span>Live Alerts</span>
            </CardTitle>
            <div className="flex items-center space-x-2">
              {alerts?.some((alert: any) => alert.impact === 'high') && (
                <span className="impact-badge impact-high">HIGH IMPACT</span>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => refetch()}
                disabled={isLoading}
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading && !alerts ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-24 bg-muted rounded-lg"></div>
                </div>
              ))}
            </div>
          ) : alerts && alerts.length > 0 ? (
            <div className="space-y-4">
              {alerts.map((alert: any) => (
                <AlertCard key={alert.id} alert={alert} />
              ))}
              {alerts.length >= limit && (
                <div className="pt-4 border-t">
                  <Button
                    variant="ghost"
                    onClick={loadMore}
                    className="w-full"
                  >
                    Load More Alerts
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-muted-foreground">
                <Rss className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>No alerts available</p>
                <p className="text-sm">Waiting for high-impact events...</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
