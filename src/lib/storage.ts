import { Deal, Founder, Investor, DealFilters, DashboardStats, DealStage, DealSource } from '@/types';
import { calculatePriorityScore } from './scoring';
import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const DEALS_FILE = path.join(DATA_DIR, 'deals.json');
const FOUNDERS_FILE = path.join(DATA_DIR, 'founders.json');
const INVESTORS_FILE = path.join(DATA_DIR, 'investors.json');

// Ensure data directory exists
async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
}

// Generic read/write helpers
async function readJsonFile<T>(filePath: string, defaultValue: T): Promise<T> {
  await ensureDataDir();
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch {
    return defaultValue;
  }
}

async function writeJsonFile<T>(filePath: string, data: T): Promise<void> {
  await ensureDataDir();
  await fs.writeFile(filePath, JSON.stringify(data, null, 2));
}

// Deal operations
export async function getDeals(): Promise<Deal[]> {
  return readJsonFile<Deal[]>(DEALS_FILE, []);
}

export async function getDealById(id: string): Promise<Deal | null> {
  const deals = await getDeals();
  return deals.find(d => d.id === id) || null;
}

export async function createDeal(deal: Omit<Deal, 'id' | 'createdAt' | 'updatedAt' | 'priorityScore'>): Promise<Deal> {
  const deals = await getDeals();
  const investors = await getInvestors();

  const newDeal: Deal = {
    ...deal,
    id: generateId(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // Calculate priority score
  newDeal.priorityScore = calculatePriorityScore(newDeal, investors);

  deals.push(newDeal);
  await writeJsonFile(DEALS_FILE, deals);
  return newDeal;
}

export async function updateDeal(id: string, updates: Partial<Deal>): Promise<Deal | null> {
  const deals = await getDeals();
  const index = deals.findIndex(d => d.id === id);

  if (index === -1) return null;

  const investors = await getInvestors();
  const updatedDeal: Deal = {
    ...deals[index],
    ...updates,
    id, // Ensure ID doesn't change
    updatedAt: new Date().toISOString(),
  };

  // Recalculate priority score
  updatedDeal.priorityScore = calculatePriorityScore(updatedDeal, investors);

  deals[index] = updatedDeal;
  await writeJsonFile(DEALS_FILE, deals);
  return updatedDeal;
}

export async function deleteDeal(id: string): Promise<boolean> {
  const deals = await getDeals();
  const filtered = deals.filter(d => d.id !== id);

  if (filtered.length === deals.length) return false;

  await writeJsonFile(DEALS_FILE, filtered);
  return true;
}

export async function filterDeals(filters: DealFilters): Promise<Deal[]> {
  let deals = await getDeals();

  if (filters.stage?.length) {
    deals = deals.filter(d => filters.stage!.includes(d.stage));
  }

  if (filters.source?.length) {
    deals = deals.filter(d => filters.source!.includes(d.source));
  }

  if (filters.minFunding !== undefined) {
    deals = deals.filter(d => {
      const latest = d.fundingRounds[d.fundingRounds.length - 1];
      return latest && latest.amount >= filters.minFunding!;
    });
  }

  if (filters.maxFunding !== undefined) {
    deals = deals.filter(d => {
      const latest = d.fundingRounds[d.fundingRounds.length - 1];
      return latest && latest.amount <= filters.maxFunding!;
    });
  }

  if (filters.hasNetworkConnection) {
    deals = deals.filter(d =>
      d.founders.some(f => f.connectionDegree === 1 || f.connectionDegree === 2)
    );
  }

  if (filters.minPriorityScore !== undefined) {
    deals = deals.filter(d => (d.priorityScore || 0) >= filters.minPriorityScore!);
  }

  if (filters.sector?.length) {
    deals = deals.filter(d => d.sector && filters.sector!.includes(d.sector));
  }

  if (filters.searchQuery) {
    const query = filters.searchQuery.toLowerCase();
    deals = deals.filter(d =>
      d.companyName.toLowerCase().includes(query) ||
      d.description?.toLowerCase().includes(query) ||
      d.founders.some(f => f.name.toLowerCase().includes(query))
    );
  }

  if (filters.dateRange) {
    const start = new Date(filters.dateRange.start);
    const end = new Date(filters.dateRange.end);
    deals = deals.filter(d => {
      const latest = d.fundingRounds[d.fundingRounds.length - 1];
      if (!latest) return false;
      const date = new Date(latest.date);
      return date >= start && date <= end;
    });
  }

  // Sort by priority score descending
  deals.sort((a, b) => (b.priorityScore || 0) - (a.priorityScore || 0));

  return deals;
}

// Founder operations
export async function getFounders(): Promise<Founder[]> {
  return readJsonFile<Founder[]>(FOUNDERS_FILE, []);
}

export async function getFounderById(id: string): Promise<Founder | null> {
  const founders = await getFounders();
  return founders.find(f => f.id === id) || null;
}

export async function createFounder(founder: Omit<Founder, 'id' | 'createdAt' | 'updatedAt'>): Promise<Founder> {
  const founders = await getFounders();

  const newFounder: Founder = {
    ...founder,
    id: generateId(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  founders.push(newFounder);
  await writeJsonFile(FOUNDERS_FILE, founders);
  return newFounder;
}

export async function updateFounder(id: string, updates: Partial<Founder>): Promise<Founder | null> {
  const founders = await getFounders();
  const index = founders.findIndex(f => f.id === id);

  if (index === -1) return null;

  const updatedFounder: Founder = {
    ...founders[index],
    ...updates,
    id,
    updatedAt: new Date().toISOString(),
  };

  founders[index] = updatedFounder;
  await writeJsonFile(FOUNDERS_FILE, founders);
  return updatedFounder;
}

export async function deleteFounder(id: string): Promise<boolean> {
  const founders = await getFounders();
  const filtered = founders.filter(f => f.id !== id);

  if (filtered.length === founders.length) return false;

  await writeJsonFile(FOUNDERS_FILE, filtered);
  return true;
}

// Investor operations
export async function getInvestors(): Promise<Investor[]> {
  return readJsonFile<Investor[]>(INVESTORS_FILE, []);
}

export async function getInvestorById(id: string): Promise<Investor | null> {
  const investors = await getInvestors();
  return investors.find(i => i.id === id) || null;
}

export async function createInvestor(investor: Omit<Investor, 'id' | 'createdAt' | 'updatedAt'>): Promise<Investor> {
  const investors = await getInvestors();

  const newInvestor: Investor = {
    ...investor,
    id: generateId(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  investors.push(newInvestor);
  await writeJsonFile(INVESTORS_FILE, investors);
  return newInvestor;
}

export async function updateInvestor(id: string, updates: Partial<Investor>): Promise<Investor | null> {
  const investors = await getInvestors();
  const index = investors.findIndex(i => i.id === id);

  if (index === -1) return null;

  const updatedInvestor: Investor = {
    ...investors[index],
    ...updates,
    id,
    updatedAt: new Date().toISOString(),
  };

  investors[index] = updatedInvestor;
  await writeJsonFile(INVESTORS_FILE, investors);
  return updatedInvestor;
}

// Dashboard stats
export async function getDashboardStats(): Promise<DashboardStats> {
  const deals = await getDeals();

  const dealsByStage: Record<DealStage, number> = {
    identified: 0,
    researching: 0,
    reaching_out: 0,
    in_conversation: 0,
    passed: 0,
    invested: 0,
  };

  const dealsBySource: Record<DealSource, number> = {
    linkedin: 0,
    twitter: 0,
    referral: 0,
    news: 0,
    crunchbase: 0,
    pitchbook: 0,
    conference: 0,
    cold_inbound: 0,
    other: 0,
  };

  let totalPriority = 0;
  let dealsThisMonth = 0;
  let networkConnectedDeals = 0;

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  for (const deal of deals) {
    dealsByStage[deal.stage]++;
    dealsBySource[deal.source]++;
    totalPriority += deal.priorityScore || 0;

    if (new Date(deal.createdAt) >= monthStart) {
      dealsThisMonth++;
    }

    if (deal.founders.some(f => f.connectionDegree === 1 || f.connectionDegree === 2)) {
      networkConnectedDeals++;
    }
  }

  return {
    totalDeals: deals.length,
    dealsByStage,
    dealsBySource,
    avgPriorityScore: deals.length > 0 ? Math.round(totalPriority / deals.length) : 0,
    dealsThisMonth,
    networkConnectedDeals,
  };
}

// Utility functions
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Recalculate all priority scores (useful after updating investor data)
export async function recalculateAllScores(): Promise<void> {
  const deals = await getDeals();
  const investors = await getInvestors();

  for (const deal of deals) {
    deal.priorityScore = calculatePriorityScore(deal, investors);
    deal.updatedAt = new Date().toISOString();
  }

  await writeJsonFile(DEALS_FILE, deals);
}
