import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, Bell } from "lucide-react";
import { useNotifications } from "@/hooks/useNotifications";

export function NotificationBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const { requestPermission, permission } = useNotifications();

  useEffect(() => {
    // Show banner after 3 seconds if notifications are not enabled
    const timer = setTimeout(() => {
      if (permission === 'default') {
        setIsVisible(true);
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [permission]);

  const handleEnable = async () => {
    await requestPermission();
    setIsVisible(false);
  };

  const handleDismiss = () => {
    setIsVisible(false);
  };

  if (!isVisible || permission !== 'default') {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-primary text-primary-foreground p-4 rounded-lg shadow-lg max-w-sm z-50">
      <div className="flex items-start space-x-3">
        <Bell className="w-5 h-5 mt-0.5" />
        <div className="flex-1">
          <p className="font-medium">Enable Browser Notifications</p>
          <p className="text-sm opacity-90 mt-1">
            Get instant alerts for high-impact market events
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDismiss}
          className="text-primary-foreground hover:bg-primary-foreground/20 p-1"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
      <div className="flex space-x-2 mt-3">
        <Button
          onClick={handleEnable}
          variant="secondary"
          size="sm"
          className="text-xs"
        >
          Enable
        </Button>
        <Button
          onClick={handleDismiss}
          variant="ghost"
          size="sm"
          className="text-xs text-primary-foreground hover:bg-primary-foreground/20"
        >
          Not Now
        </Button>
      </div>
    </div>
  );
}
