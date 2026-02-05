// Core data types for VC Sourcing Dashboard

export type DealStage =
  | 'identified'      // Just found the deal
  | 'researching'     // Doing initial research
  | 'reaching_out'    // Attempting to connect
  | 'in_conversation' // Active dialogue
  | 'passed'          // Decided not to pursue
  | 'invested';       // Made investment

export type DealSource =
  | 'linkedin'
  | 'twitter'
  | 'referral'
  | 'news'
  | 'crunchbase'
  | 'pitchbook'
  | 'conference'
  | 'cold_inbound'
  | 'other';

export type ConnectionDegree = 1 | 2 | 3 | 'none';

export type SignalStrength = 'high' | 'medium' | 'low';

export interface Investor {
  id: string;
  name: string;
  firm: string;
  isKnown: boolean;        // Do you know this investor personally?
  tier: 1 | 2 | 3;         // 1 = top tier, 2 = good, 3 = other
  linkedinUrl?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Founder {
  id: string;
  name: string;
  linkedinUrl?: string;
  twitterUrl?: string;
  email?: string;
  company?: string;
  role?: string;
  connectionDegree: ConnectionDegree;
  mutualConnections?: string[];  // Names of mutual connections
  notes?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface FundingRound {
  amount: number;           // In USD
  roundType: 'pre-seed' | 'seed' | 'series-a' | 'series-b' | 'other';
  date: string;             // ISO date string
  leadInvestors: string[];  // Investor names
  otherInvestors?: string[];
  source?: string;          // Where you found this info
  sourceUrl?: string;
}

export interface DealSignal {
  type: 'investor_quality' | 'funding_size' | 'network_connection' | 'founder_background' | 'market_timing' | 'traction' | 'other';
  strength: SignalStrength;
  description: string;
}

export interface Deal {
  id: string;
  companyName: string;
  description?: string;
  website?: string;
  sector?: string;
  location?: string;

  // Funding info
  fundingRounds: FundingRound[];
  totalRaised?: number;

  // People
  founders: Founder[];

  // Sourcing metadata
  source: DealSource;
  sourceUrl?: string;
  sourceContact?: string;   // Who referred you

  // Signals & prioritization
  signals: DealSignal[];
  priorityScore?: number;   // Calculated score 0-100

  // Status
  stage: DealStage;
  notes?: string;
  tags?: string[];

  // Timestamps
  createdAt: string;
  updatedAt: string;
  lastContactDate?: string;
}

// Filters for the deal list
export interface DealFilters {
  stage?: DealStage[];
  source?: DealSource[];
  minFunding?: number;
  maxFunding?: number;
  hasNetworkConnection?: boolean;
  minPriorityScore?: number;
  sector?: string[];
  searchQuery?: string;
  dateRange?: {
    start: string;
    end: string;
  };
}

// Dashboard stats
export interface DashboardStats {
  totalDeals: number;
  dealsByStage: Record<DealStage, number>;
  dealsBySource: Record<DealSource, number>;
  avgPriorityScore: number;
  dealsThisMonth: number;
  networkConnectedDeals: number;
}
