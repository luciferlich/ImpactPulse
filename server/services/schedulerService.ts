import cron from 'node-cron';
import { NewsService } from './newsService';
import { GoldService } from './goldService';
import { SentimentService } from './sentimentService';
import { EmailService } from './emailService';
import { EmailJSService } from './emailJSService';
import { storage } from '../storage';

export class SchedulerService {
  private newsService: NewsService;
  private goldService: GoldService;
  private sentimentService: SentimentService;
  private emailService: EmailService;
  private emailJSService: EmailJSService;
  private isRunning = false;

  constructor() {
    this.newsService = new NewsService();
    this.goldService = new GoldService();
    this.sentimentService = new SentimentService();
    this.emailService = new EmailService();
    this.emailJSService = new EmailJSService();
  }

  start() {
    if (this.isRunning) {
      return;
    }

    console.log('Starting μ.a² scheduler service...');
    
    // Run every 15 minutes
    cron.schedule('*/15 * * * *', async () => {
      console.log('Running scheduled news and tweet scan...');
      await this.scanAndProcessAlerts();
    });

    // Run initial scan
    setTimeout(() => {
      this.scanAndProcessAlerts();
    }, 5000);

    this.isRunning = true;
  }

  stop() {
    console.log('Stopping scheduler service...');
    this.isRunning = false;
  }

  async scanAndProcessAlerts(): Promise<void> {
    try {
      const settings = await storage.getSettings();
      if (!settings) {
        console.log('Settings not initialized, skipping scan');
        return;
      }

      // Update last scan time
      await storage.updateSettings({ lastScanTime: new Date() });

      // Get news articles
      const newsArticles = await this.newsService.getHighImpactNews();
      console.log(`Found ${newsArticles.length} news articles`);

      for (const article of newsArticles) {
        // Skip if we've already processed this article
        if (await storage.alertExists(article.id, 'news')) {
          continue;
        }

        // Only process high-impact news
        if (!this.newsService.isHighImpact(article.title, article.description)) {
          continue;
        }

        const sentiment = this.sentimentService.analyzeSentiment(article.title, article.description);
        const impact = this.sentimentService.calculateImpact(article.title, article.description, 'news');
        const assets = this.newsService.getRelevantAssets(article.title, article.description);

        // Filter by enabled assets
        const relevantAssets = assets.filter(asset => settings.assetsEnabled[asset]);
        if (relevantAssets.length === 0) {
          continue;
        }

        const alert = await storage.createAlert({
          title: article.title,
          content: article.description,
          source: 'news',
          sourceId: article.id,
          sentiment,
          impact,
          assets: relevantAssets,
          timestamp: new Date(article.publishedAt),
        });

        console.log(`Created news alert: ${alert.title} (${alert.sentiment}, ${alert.impact})`);

        // Send notifications
        await this.sendNotifications(alert, settings);
      }

      // Monitor gold prices
      const currentGoldPrice = await this.goldService.getCurrentGoldPrice();
      if (currentGoldPrice && settings.assetsEnabled.GOLD) {
        // Check for significant price movements
        const lastGoldAlert = await storage.getLastAlertBySource('gold');
        let shouldCreateAlert = false;
        
        if (!lastGoldAlert) {
          shouldCreateAlert = true; // First time checking
        } else {
          // Extract previous price from last alert content
          const prevPriceMatch = lastGoldAlert.content.match(/\$([0-9,]+\.?[0-9]*)/);
          const previousPrice = prevPriceMatch ? parseFloat(prevPriceMatch[1].replace(',', '')) : 0;
          
          if (this.goldService.isSignificantPriceMove(currentGoldPrice.price, previousPrice)) {
            shouldCreateAlert = true;
          }
        }

        if (shouldCreateAlert) {
          const sentiment = this.goldService.analyzePriceMovement(currentGoldPrice.change);
          const impact = this.goldService.calculateImpact(currentGoldPrice.changePercent);
          
          const alert = await storage.createAlert({
            title: `Gold Price Alert: $${currentGoldPrice.price.toFixed(2)}/oz`,
            content: `Gold price: $${currentGoldPrice.price.toFixed(2)} (${currentGoldPrice.change > 0 ? '+' : ''}${currentGoldPrice.change.toFixed(2)}, ${currentGoldPrice.changePercent > 0 ? '+' : ''}${currentGoldPrice.changePercent.toFixed(2)}%)`,
            source: 'gold',
            sourceId: currentGoldPrice.id,
            sentiment,
            impact,
            assets: ['GOLD'],
            timestamp: currentGoldPrice.timestamp,
          });

          console.log(`Created gold alert: ${alert.title} (${alert.sentiment}, ${alert.impact})`);

          // Send notifications
          await this.sendNotifications(alert, settings);
        }
      }

    } catch (error) {
      console.error('Error in scheduled scan:', error);
    }
  }

  private async sendNotifications(alert: any, settings: any): Promise<void> {
    try {
      // Send email notification via EmailJS or Gmail
      if (settings.emailEnabled) {
        if (this.emailJSService.isConfigured() && settings.emailAddress) {
          // Use EmailJS if configured
          await this.emailJSService.sendAlert(alert, settings.emailAddress);
          console.log(`EmailJS notification sent for alert: ${alert.title}`);
        } else if (settings.emailAddress && settings.emailPassword) {
          // Fallback to Gmail SMTP
          this.emailService.updateCredentials(settings.emailAddress, settings.emailPassword);
          await this.emailService.sendAlert(alert);
          console.log(`Email notification sent for alert: ${alert.title}`);
        }
      }

      await storage.markAlertProcessed(alert.id);
    } catch (error) {
      console.error('Error sending notifications:', error);
    }
  }

  async forceScan(): Promise<void> {
    console.log('Force scanning news and tweets...');
    await this.scanAndProcessAlerts();
  }
}
