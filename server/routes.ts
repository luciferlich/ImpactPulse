import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { updateSettingsSchema } from "@shared/schema";
import { SchedulerService } from "./services/schedulerService";
import { EmailService } from "./services/emailService";
import { EmailJSService } from "./services/emailJSService";

export async function registerRoutes(app: Express): Promise<Server> {
  const schedulerService = new SchedulerService();
  const emailService = new EmailService();
  const emailJSService = new EmailJSService();

  // Start the scheduler
  schedulerService.start();

  // Get recent alerts
  app.get("/api/alerts", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const alerts = await storage.getRecentAlerts(limit);
      res.json(alerts);
    } catch (error) {
      console.error('Error fetching alerts:', error);
      res.status(500).json({ message: "Failed to fetch alerts" });
    }
  });

  // Get settings
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getSettings();
      if (!settings) {
        const initialized = await storage.initializeSettings();
        res.json(initialized);
      } else {
        res.json(settings);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  // Update settings
  app.put("/api/settings", async (req, res) => {
    try {
      const validatedData = updateSettingsSchema.parse(req.body);
      const updatedSettings = await storage.updateSettings(validatedData);
      res.json(updatedSettings);
    } catch (error) {
      console.error('Error updating settings:', error);
      res.status(500).json({ message: "Failed to update settings" });
    }
  });

  // Test email configuration
  app.post("/api/test-email", async (req, res) => {
    try {
      const { emailAddress, emailPassword } = req.body;
      
      if (!emailAddress) {
        return res.status(400).json({ message: "Email address required" });
      }

      // Try EmailJS first if configured
      if (emailJSService.isConfigured()) {
        await emailJSService.sendTestEmail(emailAddress);
        res.json({ success: true, message: "Test email sent successfully via EmailJS" });
      } else if (emailPassword) {
        // Fallback to Gmail SMTP
        emailService.updateCredentials(emailAddress, emailPassword);
        const isConnected = await emailService.testConnection();
        
        if (isConnected) {
          await emailService.sendTestEmail(emailAddress);
          res.json({ success: true, message: "Test email sent successfully via Gmail" });
        } else {
          res.status(400).json({ success: false, message: "Gmail configuration test failed" });
        }
      } else {
        res.status(400).json({ success: false, message: "EmailJS not configured and no Gmail password provided" });
      }
    } catch (error) {
      console.error('Error testing email:', error);
      res.status(500).json({ success: false, message: "Failed to send test email" });
    }
  });

  // Force scan
  app.post("/api/force-scan", async (req, res) => {
    try {
      await schedulerService.forceScan();
      res.json({ success: true, message: "Forced scan completed" });
    } catch (error) {
      console.error('Error in force scan:', error);
      res.status(500).json({ success: false, message: "Force scan failed" });
    }
  });

  // Get system status
  app.get("/api/status", async (req, res) => {
    try {
      const settings = await storage.getSettings();
      const alerts = await storage.getRecentAlerts(1);
      
      res.json({
        newsApi: process.env.NEWS_API_KEY ? 'connected' : 'disconnected',
        emailSmtp: settings?.emailAddress ? 'ready' : 'not_configured',
        emailJS: process.env.EMAILJS_SERVICE_ID && process.env.EMAILJS_TEMPLATE_ID ? 'connected' : 'disconnected',
        lastScan: settings?.lastScanTime,
        nextScan: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes from now
        recentAlertCount: alerts.length,
      });
    } catch (error) {
      console.error('Error fetching status:', error);
      res.status(500).json({ message: "Failed to fetch status" });
    }
  });

  // Get alert statistics
  app.get("/api/stats", async (req, res) => {
    try {
      const alerts = await storage.getRecentAlerts();
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const todayAlerts = alerts.filter(alert => 
        new Date(alert.createdAt).getTime() >= today.getTime()
      );

      const highImpactCount = todayAlerts.filter(alert => alert.impact === 'high').length;
      const mediumImpactCount = todayAlerts.filter(alert => alert.impact === 'medium').length;
      const bullishCount = Math.round((todayAlerts.filter(alert => alert.sentiment === 'bullish').length / Math.max(todayAlerts.length, 1)) * 100);
      const bearishCount = Math.round((todayAlerts.filter(alert => alert.sentiment === 'bearish').length / Math.max(todayAlerts.length, 1)) * 100);

      res.json({
        highImpactCount,
        mediumImpactCount,
        bullishCount,
        bearishCount,
        totalToday: todayAlerts.length,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
