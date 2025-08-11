import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Activity } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export function SystemStatus() {
  const { data: status } = useQuery({
    queryKey: ["/api/status"],
    refetchInterval: 30000,
  });

  const getStatusClass = (statusValue: string) => {
    switch (statusValue) {
      case 'connected':
      case 'ready':
        return 'status-connected';
      case 'disconnected':
      case 'not_configured':
        return 'status-error';
      default:
        return 'status-warning';
    }
  };

  const getStatusText = (statusValue: string) => {
    switch (statusValue) {
      case 'connected': return 'Connected';
      case 'ready': return 'Ready';
      case 'disconnected': return 'Disconnected';
      case 'not_configured': return 'Not Configured';
      default: return statusValue;
    }
  };

  return (
    <Card className="glass">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Activity className="w-5 h-5 text-amber-400" />
          <span>System Status</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {status ? (
          <>
            <div className="flex items-center justify-between">
              <span className="text-sm">News API</span>
              <div className="flex items-center space-x-2">
                <div className={`status-indicator ${getStatusClass(status.newsApi)}`}></div>
                <span className="text-xs text-muted-foreground">
                  {getStatusText(status.newsApi)}
                </span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm">Gold Price API</span>
              <div className="flex items-center space-x-2">
                <div className={`status-indicator ${getStatusClass(status.goldApi)}`}></div>
                <span className="text-xs text-muted-foreground">
                  {getStatusText(status.goldApi)}
                </span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm">Email Service</span>
              <div className="flex items-center space-x-2">
                <div className={`status-indicator ${getStatusClass(status.emailJS)}`}></div>
                <span className="text-xs text-muted-foreground">
                  {getStatusText(status.emailJS)}
                </span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm">Gmail SMTP</span>
              <div className="flex items-center space-x-2">
                <div className={`status-indicator ${getStatusClass(status.emailSmtp)}`}></div>
                <span className="text-xs text-muted-foreground">
                  {getStatusText(status.emailSmtp)}
                </span>
              </div>
            </div>
            
            <div className="pt-2 border-t border-border space-y-1">
              <div className="text-xs text-muted-foreground">
                Last Scan:{" "}
                {status.lastScan ? (
                  formatDistanceToNow(new Date(status.lastScan), { addSuffix: true })
                ) : (
                  "Never"
                )}
              </div>
              <div className="text-xs text-muted-foreground">
                Next Scan:{" "}
                {status.nextScan ? (
                  formatDistanceToNow(new Date(status.nextScan))
                ) : (
                  "Unknown"
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="text-center text-muted-foreground">
            Loading status...
          </div>
        )}
      </CardContent>
    </Card>
  );
}
