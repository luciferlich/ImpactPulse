import emailjs from '@emailjs/nodejs';
import { Alert } from '@shared/schema';

export class EmailJSService {
  private serviceId: string;
  private templateId: string;
  private publicKey: string;
  private privateKey: string;

  constructor() {
    this.serviceId = process.env.EMAILJS_SERVICE_ID || '';
    this.templateId = process.env.EMAILJS_TEMPLATE_ID || '';
    this.publicKey = process.env.EMAILJS_PUBLIC_KEY || '';
    this.privateKey = process.env.EMAILJS_PRIVATE_KEY || '';
    
    if (!this.serviceId || !this.templateId || !this.publicKey || !this.privateKey) {
      console.warn('EmailJS credentials not found - email notifications will be disabled');
    }
  }

  isConfigured(): boolean {
    return !!(this.serviceId && this.templateId && this.publicKey && this.privateKey);
  }

  async sendAlert(alert: Alert, recipientEmail: string): Promise<void> {
    if (!this.isConfigured()) {
      throw new Error('EmailJS not configured');
    }

    const sentimentEmoji = alert.sentiment === 'bullish' ? '📈' : alert.sentiment === 'bearish' ? '📉' : '📊';
    const impactBadge = alert.impact === 'high' ? '🔴 HIGH IMPACT' : alert.impact === 'medium' ? '🟡 MEDIUM' : '🟢 LOW';
    
    const templateParams = {
      to_email: recipientEmail,
      subject: `${impactBadge} ${alert.sentiment.toUpperCase()} - ${alert.title}`,
      alert_title: alert.title,
      alert_content: alert.content,
      sentiment: alert.sentiment,
      sentiment_emoji: sentimentEmoji,
      impact: alert.impact,
      impact_badge: impactBadge,
      assets: alert.assets.join(', '),
      source: alert.source.toUpperCase(),
      timestamp: new Date(alert.timestamp).toLocaleString(),
      app_name: 'μ.a² Financial Intelligence'
    };

    try {
      await emailjs.send(
        this.serviceId,
        this.templateId,
        templateParams,
        {
          publicKey: this.publicKey,
          privateKey: this.privateKey,
        }
      );
      console.log(`EmailJS notification sent for alert: ${alert.title}`);
    } catch (error) {
      console.error('EmailJS send failed:', error);
      throw error;
    }
  }

  async sendTestEmail(recipientEmail: string): Promise<void> {
    const testAlert: Alert = {
      id: 'test',
      title: 'EmailJS Configuration Test',
      content: 'This is a test email to verify your μ.a² EmailJS notification setup is working correctly.',
      source: 'news',
      sourceId: 'test',
      sentiment: 'neutral',
      impact: 'low',
      assets: ['USD'],
      timestamp: new Date(),
      processed: false,
      createdAt: new Date(),
    };

    await this.sendAlert(testAlert, recipientEmail);
  }
}