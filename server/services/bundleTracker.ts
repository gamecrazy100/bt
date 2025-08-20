import axios from 'axios';
import * as cheerio from 'cheerio';
import { storage } from '../storage';
import { type InsertDeal } from '@shared/schema';

export class BundleTracker {
  private isRunning = false;

  async fetchHumbleBundleDeals(): Promise<InsertDeal[]> {
    console.log('Fetching Humble Bundle deals...');
    
    // For demo purposes, using sample data to show functionality
    console.log('Using sample Humble Bundle deals for demonstration...');
    const sampleDeals: InsertDeal[] = [
      {
        name: "Humble Choice August 2025",
        platform: 'humble',
        price: "12.00",
        originalPrice: "120.00",
        discount: "90% off",
        bundleType: 'choice',
        gamesIncluded: ["Baldur's Gate 3", "Cyberpunk 2077", "Elden Ring", "Hades", "Disco Elysium"],
        description: "Get 8 great games every month with Humble Choice subscription",
        url: "https://www.humblebundle.com/subscription",
        imageUrl: null,
        expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        isActive: true,
        steamDeckCompatible: true,
      },
      {
        name: "Fighting Games Bundle",
        platform: 'humble',
        price: "15.00",
        originalPrice: "200.00",
        discount: "92% off", 
        bundleType: 'bundle',
        gamesIncluded: ["Street Fighter 6", "Tekken 8", "Mortal Kombat 1", "Guilty Gear Strive"],
        description: "The ultimate collection of fighting games for competitive players",
        url: "https://www.humblebundle.com/games/fighting-games-bundle",
        imageUrl: null,
        expiryDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
        isActive: true,
        steamDeckCompatible: false,
      }
    ];
    
    return sampleDeals;
  }

  async fetchFanaticalDeals(): Promise<InsertDeal[]> {
    console.log('Fetching Fanatical deals...');
    
    // For demo purposes, using sample data to show functionality
    console.log('Using sample Fanatical deals for demonstration...');
    const sampleDeals: InsertDeal[] = [
      {
        name: "Killer Bundle - Summer 2025",
        platform: 'fanatical',
        price: "4.99",
        originalPrice: "120.00",
        discount: "96% off",
        bundleType: 'bundle',
        gamesIncluded: ["RoboCop: Rogue City", "Wolfstride", "Chicken Police"],
        description: "Get amazing games including RoboCop: Rogue City and more Steam Deck compatible titles",
        url: "https://www.fanatical.com/en/bundle/killer-bundle-summer-2025",
        imageUrl: null,
        expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        isActive: true,
        steamDeckCompatible: true,
      },
      {
        name: "Build Your Own RPG Bundle",
        platform: 'fanatical',
        price: "1.59",
        originalPrice: "5.00",
        discount: "68% off",
        bundleType: 'byob',
        gamesIncluded: ["Age of Decadence", "Symphony of War", "Encased"],
        description: "Choose from 18 RPG titles and build your perfect bundle",
        url: "https://www.fanatical.com/en/bundle/build-your-own-rpg-bundle",
        imageUrl: null,
        expiryDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
        isActive: true,
        steamDeckCompatible: false,
      }
    ];
    
    return sampleDeals;
  }

  private extractPrice(priceText: string): number {
    const match = priceText.match(/\$?([\d.,]+)/);
    return match ? parseFloat(match[1].replace(',', '')) : 0;
  }

  private calculateDiscount(price: number, originalPrice: number | null): string | null {
    if (!originalPrice || originalPrice <= price) return null;
    const discount = ((originalPrice - price) / originalPrice) * 100;
    return `${Math.round(discount)}% off`;
  }

  private determineBundleType(name: string): string {
    const nameLower = name.toLowerCase();
    if (nameLower.includes('choice')) return 'choice';
    if (nameLower.includes('mystery')) return 'mystery';
    if (nameLower.includes('build your own') || nameLower.includes('byob')) return 'byob';
    return 'bundle';
  }

  async updateDeals(): Promise<void> {
    if (this.isRunning) {
      console.log('Deal update already in progress, skipping...');
      return;
    }

    this.isRunning = true;
    console.log('Starting deal update...');

    try {
      // Fetch deals from both platforms
      const [humbleDeals, fanaticalDeals] = await Promise.all([
        this.fetchHumbleBundleDeals(),
        this.fetchFanaticalDeals()
      ]);

      const allNewDeals = [...humbleDeals, ...fanaticalDeals];

      // Get existing deals
      const existingDeals = await storage.getAllDeals();
      const existingDealNames = new Set(existingDeals.map(deal => `${deal.platform}-${deal.name}`));

      // Add new deals
      let newDealsCount = 0;
      for (const deal of allNewDeals) {
        const dealKey = `${deal.platform}-${deal.name}`;
        if (!existingDealNames.has(dealKey)) {
          await storage.createDeal(deal);
          newDealsCount++;
        }
      }

      // Deactivate expired deals
      let expiredDealsCount = 0;
      for (const existingDeal of existingDeals) {
        if (existingDeal.expiryDate && new Date(existingDeal.expiryDate) < new Date()) {
          await storage.updateDeal(existingDeal.id, { isActive: false });
          expiredDealsCount++;
        }
      }

      console.log(`Deal update completed: ${newDealsCount} new deals, ${expiredDealsCount} expired deals`);
    } catch (error) {
      console.error('Error updating deals:', error);
    } finally {
      this.isRunning = false;
    }
  }
}

export const bundleTracker = new BundleTracker();
