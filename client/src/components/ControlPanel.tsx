import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { SystemStatus } from "./SystemStatus";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { useState } from "react";
import { Bell, Filter, Zap, Settings } from "lucide-react";

export function ControlPanel() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [emailAddress, setEmailAddress] = useState("");
  const [emailPassword, setEmailPassword] = useState("");

  const { data: settings } = useQuery({
    queryKey: ["/api/settings"],
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
    refetchInterval: 30000,
  });

  const updateSettingsMutation = useMutation({
    mutationFn: (data: any) => api.put("/api/settings", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({ description: "Settings updated successfully" });
    },
    onError: () => {
      toast({ 
        description: "Failed to update settings",
        variant: "destructive" 
      });
    },
  });

  const testEmailMutation = useMutation({
    mutationFn: (data: { emailAddress: string; emailPassword: string }) =>
      api.post("/api/test-email", data),
    onSuccess: () => {
      toast({ description: "Test email sent successfully!" });
    },
    onError: (error: any) => {
      toast({
        description: error.response?.data?.message || "Failed to send test email",
        variant: "destructive"
      });
    },
  });

  const forceScanMutation = useMutation({
    mutationFn: () => api.post("/api/force-scan"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
      toast({ description: "Force scan completed!" });
    },
    onError: () => {
      toast({
        description: "Force scan failed",
        variant: "destructive"
      });
    },
  });

  if (!settings) return <div>Loading...</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Notification Settings */}
      <Card className="glass">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Bell className="w-5 h-5 text-blue-400" />
            <span>Notification Settings</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Email Alerts</Label>
              <p className="text-xs text-muted-foreground">Gmail SMTP delivery</p>
            </div>
            <Switch
              checked={settings.emailEnabled}
              onCheckedChange={(checked) =>
                updateSettingsMutation.mutate({ emailEnabled: checked })
              }
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Browser Push</Label>
              <p className="text-xs text-muted-foreground">Real-time notifications</p>
            </div>
            <Switch
              checked={settings.browserEnabled}
              onCheckedChange={(checked) =>
                updateSettingsMutation.mutate({ browserEnabled: checked })
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Asset Filters */}
      <Card className="glass">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-emerald-400" />
            <span>Asset Filters</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {Object.entries(settings.assetsEnabled).map(([asset, enabled]) => (
            <div key={asset} className="flex items-center space-x-3">
              <Checkbox
                checked={enabled}
                onCheckedChange={(checked) =>
                  updateSettingsMutation.mutate({
                    assetsEnabled: {
                      ...settings.assetsEnabled,
                      [asset]: checked,
                    },
                  })
                }
              />
              <span className="text-sm">{asset} Events</span>
              {enabled && (
                <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                  Active
                </span>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* System Status */}
      <SystemStatus />

      {/* Email Configuration */}
      <Card className="glass lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="w-5 h-5 text-green-400" />
            <span>Email Configuration</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="email">Gmail Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="your.email@gmail.com"
                value={emailAddress}
                onChange={(e) => setEmailAddress(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="password">App Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••••••••••"
                value={emailPassword}
                onChange={(e) => setEmailPassword(e.target.value)}
              />
            </div>
          </div>
          <div className="flex space-x-2">
            <Button
              onClick={() => {
                if (emailAddress && emailPassword) {
                  testEmailMutation.mutate({ emailAddress, emailPassword });
                  // Update settings with new credentials
                  updateSettingsMutation.mutate({ 
                    emailAddress, 
                    emailPassword 
                  });
                }
              }}
              disabled={!emailAddress || !emailPassword || testEmailMutation.isPending}
              className="flex-1"
            >
              {testEmailMutation.isPending ? "Testing..." : "Test Configuration"}
            </Button>
            <Button
              onClick={() => forceScanMutation.mutate()}
              disabled={forceScanMutation.isPending}
              variant="outline"
            >
              <Zap className="w-4 h-4 mr-2" />
              {forceScanMutation.isPending ? "Scanning..." : "Force Scan"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Analytics */}
      <Card className="glass">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <span>Daily Analytics</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded"></div>
              <span className="text-sm">High Impact</span>
            </div>
            <span className="text-sm font-semibold">{stats?.highImpactCount || 0}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-amber-500 rounded"></div>
              <span className="text-sm">Medium Impact</span>
            </div>
            <span className="text-sm font-semibold">{stats?.mediumImpactCount || 0}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-emerald-500 rounded"></div>
              <span className="text-sm">Bullish Sentiment</span>
            </div>
            <span className="text-sm font-semibold">{stats?.bullishCount || 0}%</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded"></div>
              <span className="text-sm">Bearish Sentiment</span>
            </div>
            <span className="text-sm font-semibold">{stats?.bearishCount || 0}%</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
