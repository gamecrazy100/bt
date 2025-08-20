import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { bundleTracker } from "./services/bundleTracker";
import cron from "node-cron";

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize bundle tracking
  console.log("Starting initial deal fetch...");
  await bundleTracker.updateDeals();

  // Schedule updates every 30 minutes
  cron.schedule('*/30 * * * *', () => {
    console.log('Running scheduled deal update...');
    bundleTracker.updateDeals().catch(console.error);
  });

  // Get all active deals
  app.get("/api/deals", async (req, res) => {
    try {
      const { platform, search } = req.query;
      
      let deals;
      if (search && typeof search === 'string') {
        deals = await storage.searchDeals(search);
      } else if (platform && typeof platform === 'string') {
        deals = await storage.getActiveDealsByPlatform(platform);
      } else {
        deals = await storage.getActiveDealsByPlatform();
      }

      res.json(deals);
    } catch (error) {
      console.error('Error fetching deals:', error);
      res.status(500).json({ message: "Failed to fetch deals" });
    }
  });

  // Get deal by ID
  app.get("/api/deals/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deal = await storage.getDealById(id);
      
      if (!deal) {
        return res.status(404).json({ message: "Deal not found" });
      }
      
      res.json(deal);
    } catch (error) {
      console.error('Error fetching deal:', error);
      res.status(500).json({ message: "Failed to fetch deal" });
    }
  });

  // Get deals expiring soon
  app.get("/api/deals/expiring/soon", async (req, res) => {
    try {
      const hours = req.query.hours ? parseInt(req.query.hours as string) : 72;
      const deals = await storage.getExpiringSoonDeals(hours);
      res.json(deals);
    } catch (error) {
      console.error('Error fetching expiring deals:', error);
      res.status(500).json({ message: "Failed to fetch expiring deals" });
    }
  });

  // Manual refresh deals
  app.post("/api/deals/refresh", async (req, res) => {
    try {
      await bundleTracker.updateDeals();
      res.json({ message: "Deals refreshed successfully" });
    } catch (error) {
      console.error('Error refreshing deals:', error);
      res.status(500).json({ message: "Failed to refresh deals" });
    }
  });

  // Get stats
  app.get("/api/stats", async (req, res) => {
    try {
      const allDeals = await storage.getAllDeals();
      const activeDeals = await storage.getActiveDealsByPlatform();
      const expiringSoon = await storage.getExpiringSoonDeals(72);
      
      const humbleDeals = activeDeals.filter(d => d.platform === 'humble').length;
      const fanaticalDeals = activeDeals.filter(d => d.platform === 'fanatical').length;
      
      const totalSavings = activeDeals.reduce((sum, deal) => {
        const originalPrice = parseFloat(deal.originalPrice || '0');
        const currentPrice = parseFloat(deal.price);
        return sum + (originalPrice - currentPrice);
      }, 0);

      res.json({
        totalDeals: activeDeals.length,
        humbleBundleCount: humbleDeals,
        fanaticalCount: fanaticalDeals,
        expiringSoonCount: expiringSoon.length,
        newDealsCount: activeDeals.filter(d => {
          const createdAt = new Date(d.createdAt || Date.now());
          const oneDayAgo = new Date();
          oneDayAgo.setDate(oneDayAgo.getDate() - 1);
          return createdAt > oneDayAgo;
        }).length,
        totalSavings: Math.round(totalSavings),
        lastUpdated: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
