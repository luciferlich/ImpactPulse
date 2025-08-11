import { type Alert, type InsertAlert, type Settings, type InsertSettings, type UpdateSettings } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Alerts
  getAlerts(): Promise<Alert[]>;
  getRecentAlerts(limit?: number): Promise<Alert[]>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  alertExists(sourceId: string, source: string): Promise<boolean>;
  markAlertProcessed(id: string): Promise<void>;
  getLastAlertBySource(source: string): Promise<Alert | null>;
  
  // Settings
  getSettings(): Promise<Settings | undefined>;
  updateSettings(settings: UpdateSettings): Promise<Settings>;
  initializeSettings(): Promise<Settings>;
}

export class MemStorage implements IStorage {
  private alerts: Map<string, Alert>;
  private settings: Settings | undefined;

  constructor() {
    this.alerts = new Map();
    this.settings = undefined;
  }

  async getAlerts(): Promise<Alert[]> {
    return Array.from(this.alerts.values()).sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  async getRecentAlerts(limit: number = 50): Promise<Alert[]> {
    const alerts = await this.getAlerts();
    return alerts.slice(0, limit);
  }

  async createAlert(insertAlert: InsertAlert): Promise<Alert> {
    const id = randomUUID();
    const alert: Alert = {
      ...insertAlert,
      id,
      processed: false,
      createdAt: new Date(),
    };
    this.alerts.set(id, alert);
    return alert;
  }

  async alertExists(sourceId: string, source: string): Promise<boolean> {
    return Array.from(this.alerts.values()).some(
      alert => alert.sourceId === sourceId && alert.source === source
    );
  }

  async markAlertProcessed(id: string): Promise<void> {
    const alert = this.alerts.get(id);
    if (alert) {
      alert.processed = true;
      this.alerts.set(id, alert);
    }
  }

  async getLastAlertBySource(source: string): Promise<Alert | null> {
    const alerts = Array.from(this.alerts.values())
      .filter(alert => alert.source === source)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    
    return alerts.length > 0 ? alerts[0] : null;
  }

  async getSettings(): Promise<Settings | undefined> {
    if (!this.settings) {
      return this.initializeSettings();
    }
    return this.settings;
  }

  async updateSettings(updateSettings: UpdateSettings): Promise<Settings> {
    const currentSettings = await this.getSettings();
    if (!currentSettings) {
      throw new Error("Settings not initialized");
    }

    this.settings = {
      ...currentSettings,
      ...updateSettings,
      updatedAt: new Date(),
    };
    return this.settings;
  }

  async initializeSettings(): Promise<Settings> {
    if (!this.settings) {
      const id = randomUUID();
      this.settings = {
        id,
        emailEnabled: true,
        browserEnabled: false,
        emailAddress: null,
        emailPassword: null,
        assetsEnabled: { "USD": true, "BTC": true, "ETH": true, "GOLD": true },
        lastScanTime: null,
        updatedAt: new Date(),
      };
    }
    return this.settings;
  }
}

export const storage = new MemStorage();
