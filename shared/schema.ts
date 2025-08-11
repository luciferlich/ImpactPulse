import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const alerts = pgTable("alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content").notNull(),
  source: text("source").notNull(), // "news" | "twitter"
  sourceId: text("source_id").notNull(), // unique identifier from source
  sentiment: text("sentiment").notNull(), // "bullish" | "bearish" | "neutral"
  impact: text("impact").notNull(), // "high" | "medium" | "low"
  assets: jsonb("assets").notNull().$type<string[]>(), // ["USD", "BTC", "ETH"]
  timestamp: timestamp("timestamp").notNull(),
  processed: boolean("processed").default(false),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

export const settings = pgTable("settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  emailEnabled: boolean("email_enabled").default(true),
  browserEnabled: boolean("browser_enabled").default(false),
  emailAddress: text("email_address"),
  emailPassword: text("email_password"),
  assetsEnabled: jsonb("assets_enabled").notNull().$type<Record<string, boolean>>().default({"USD": true, "BTC": true, "ETH": true, "GOLD": true}),
  lastScanTime: timestamp("last_scan_time"),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

export const insertAlertSchema = createInsertSchema(alerts).omit({
  id: true,
  createdAt: true,
});

export const insertSettingsSchema = createInsertSchema(settings).omit({
  id: true,
  updatedAt: true,
});

export const updateSettingsSchema = insertSettingsSchema.partial();

export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type Alert = typeof alerts.$inferSelect;
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type UpdateSettings = z.infer<typeof updateSettingsSchema>;
export type Settings = typeof settings.$inferSelect;
