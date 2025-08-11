import { useState, useEffect } from 'react';
import { Alert } from '@shared/schema';

export function useNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = async (): Promise<NotificationPermission> => {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications');
      return 'denied';
    }

    const result = await Notification.requestPermission();
    setPermission(result);
    return result;
  };

  const sendNotification = (alert: Alert) => {
    if (permission !== 'granted') {
      return;
    }

    const sentimentEmoji = alert.sentiment === 'bullish' ? '📈' : alert.sentiment === 'bearish' ? '📉' : '📊';
    const impactText = alert.impact === 'high' ? '🔴 HIGH IMPACT' : alert.impact === 'medium' ? '🟡 MEDIUM' : '🟢 LOW';
    
    const notification = new Notification(`μ.a² ${sentimentEmoji} ${alert.title}`, {
      body: `${impactText} - ${alert.content.substring(0, 100)}${alert.content.length > 100 ? '...' : ''}`,
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      tag: alert.id,
      requireInteraction: alert.impact === 'high',
      silent: false,
    });

    notification.onclick = () => {
      window.focus();
      notification.close();
    };

    // Auto-close after 10 seconds for non-high impact alerts
    if (alert.impact !== 'high') {
      setTimeout(() => {
        notification.close();
      }, 10000);
    }

    return notification;
  };

  return {
    permission,
    requestPermission,
    sendNotification,
    isSupported: 'Notification' in window,
  };
}
