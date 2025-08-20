import { type User, type InsertUser, type Deal, type InsertDeal } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Deal methods
  getAllDeals(): Promise<Deal[]>;
  getActiveDealsByPlatform(platform?: string): Promise<Deal[]>;
  getDealById(id: string): Promise<Deal | undefined>;
  createDeal(deal: InsertDeal): Promise<Deal>;
  updateDeal(id: string, deal: Partial<InsertDeal>): Promise<Deal | undefined>;
  deleteDeal(id: string): Promise<boolean>;
  searchDeals(query: string): Promise<Deal[]>;
  getExpiringSoonDeals(hours: number): Promise<Deal[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private deals: Map<string, Deal>;

  constructor() {
    this.users = new Map();
    this.deals = new Map();
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Deal methods
  async getAllDeals(): Promise<Deal[]> {
    return Array.from(this.deals.values());
  }

  async getActiveDealsByPlatform(platform?: string): Promise<Deal[]> {
    const allDeals = Array.from(this.deals.values());
    return allDeals.filter(deal => {
      const isActive = deal.isActive && (!deal.expiryDate || new Date(deal.expiryDate) > new Date());
      return platform ? isActive && deal.platform === platform : isActive;
    });
  }

  async getDealById(id: string): Promise<Deal | undefined> {
    return this.deals.get(id);
  }

  async createDeal(insertDeal: InsertDeal): Promise<Deal> {
    const id = randomUUID();
    const now = new Date();
    const deal: Deal = { 
      ...insertDeal,
      description: insertDeal.description || null,
      originalPrice: insertDeal.originalPrice || null,
      discount: insertDeal.discount || null,
      bundleType: insertDeal.bundleType || null,
      gamesIncluded: Array.isArray(insertDeal.gamesIncluded) ? insertDeal.gamesIncluded as string[] : null,
      id, 
      createdAt: now, 
      updatedAt: now 
    };
    this.deals.set(id, deal);
    return deal;
  }

  async updateDeal(id: string, updateDeal: Partial<InsertDeal>): Promise<Deal | undefined> {
    const existingDeal = this.deals.get(id);
    if (!existingDeal) return undefined;

    const updatedDeal: Deal = {
      ...existingDeal,
      ...updateDeal,
      description: updateDeal.description !== undefined ? updateDeal.description || null : existingDeal.description,
      gamesIncluded: updateDeal.gamesIncluded !== undefined && Array.isArray(updateDeal.gamesIncluded) ? updateDeal.gamesIncluded as string[] : existingDeal.gamesIncluded,
      updatedAt: new Date(),
    };
    this.deals.set(id, updatedDeal);
    return updatedDeal;
  }

  async deleteDeal(id: string): Promise<boolean> {
    return this.deals.delete(id);
  }

  async searchDeals(query: string): Promise<Deal[]> {
    const searchTerm = query.toLowerCase();
    return Array.from(this.deals.values()).filter(deal => {
      return deal.name.toLowerCase().includes(searchTerm) ||
             deal.description?.toLowerCase().includes(searchTerm) ||
             deal.gamesIncluded?.some(game => game.toLowerCase().includes(searchTerm));
    });
  }

  async getExpiringSoonDeals(hours: number = 72): Promise<Deal[]> {
    const cutoffTime = new Date();
    cutoffTime.setHours(cutoffTime.getHours() + hours);
    
    return Array.from(this.deals.values()).filter(deal => {
      return deal.isActive && 
             deal.expiryDate && 
             new Date(deal.expiryDate) <= cutoffTime &&
             new Date(deal.expiryDate) > new Date();
    });
  }
}

export const storage = new MemStorage();
