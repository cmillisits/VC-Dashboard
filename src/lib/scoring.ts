import { Deal, DealSignal, SignalStrength, FundingRound, Investor } from '@/types';

// Known top-tier investors (can be customized)
const TOP_TIER_INVESTORS = [
  'a16z', 'andreessen horowitz',
  'sequoia', 'sequoia capital',
  'benchmark',
  'greylock',
  'accel',
  'index ventures',
  'founders fund',
  'lightspeed',
  'general catalyst',
  'bessemer',
  'insight partners',
  'khosla ventures',
  'nea',
  'battery ventures',
  'spark capital',
  'first round',
  'union square ventures', 'usv',
  'kleiner perkins',
  'redpoint',
  'ivp',
  'tiger global',
  'coatue',
  'ribbit capital',
];

const GOOD_TIER_INVESTORS = [
  'ggv',
  'felicis',
  'initialized',
  'craft ventures',
  'lowercase',
  'sv angel',
  'floodgate',
  'true ventures',
  'emergence',
  'bain capital ventures',
  'wing',
  'boldstart',
  'lerer hippeau',
  'greycroft',
  'maven ventures',
];

function getSignalStrengthScore(strength: SignalStrength): number {
  switch (strength) {
    case 'high': return 3;
    case 'medium': return 2;
    case 'low': return 1;
  }
}

function getInvestorTier(investorName: string): 1 | 2 | 3 {
  const normalized = investorName.toLowerCase().trim();
  if (TOP_TIER_INVESTORS.some(inv => normalized.includes(inv))) {
    return 1;
  }
  if (GOOD_TIER_INVESTORS.some(inv => normalized.includes(inv))) {
    return 2;
  }
  return 3;
}

export function calculatePriorityScore(deal: Deal, knownInvestors: Investor[] = []): number {
  let score = 0;
  const maxScore = 100;

  // 1. Funding amount scoring (0-25 points)
  // >$3M seed is the sweet spot mentioned
  const latestRound = deal.fundingRounds[deal.fundingRounds.length - 1];
  if (latestRound) {
    const amount = latestRound.amount;
    if (latestRound.roundType === 'seed' || latestRound.roundType === 'pre-seed') {
      if (amount >= 5000000) score += 25;
      else if (amount >= 3000000) score += 22;
      else if (amount >= 2000000) score += 18;
      else if (amount >= 1000000) score += 12;
      else score += 5;
    } else if (latestRound.roundType === 'series-a') {
      if (amount >= 15000000) score += 20;
      else if (amount >= 10000000) score += 18;
      else score += 15;
    }
  }

  // 2. Investor quality scoring (0-25 points)
  if (latestRound) {
    const allInvestors = [...latestRound.leadInvestors, ...(latestRound.otherInvestors || [])];
    let investorScore = 0;

    for (const investorName of allInvestors) {
      // Check if investor is personally known
      const isKnown = knownInvestors.some(
        ki => ki.name.toLowerCase() === investorName.toLowerCase() && ki.isKnown
      );
      if (isKnown) {
        investorScore += 10;
        continue;
      }

      // Check investor tier
      const tier = getInvestorTier(investorName);
      if (tier === 1) investorScore += 8;
      else if (tier === 2) investorScore += 5;
      else investorScore += 1;
    }

    score += Math.min(25, investorScore);
  }

  // 3. Network connection scoring (0-20 points)
  const hasFirstDegree = deal.founders.some(f => f.connectionDegree === 1);
  const hasSecondDegree = deal.founders.some(f => f.connectionDegree === 2);
  const hasThirdDegree = deal.founders.some(f => f.connectionDegree === 3);

  if (hasFirstDegree) score += 20;
  else if (hasSecondDegree) score += 12;
  else if (hasThirdDegree) score += 5;

  // 4. Manual signals scoring (0-20 points)
  if (deal.signals.length > 0) {
    let signalScore = 0;
    for (const signal of deal.signals) {
      signalScore += getSignalStrengthScore(signal.strength) * 2;
    }
    score += Math.min(20, signalScore);
  }

  // 5. Recency scoring (0-10 points)
  if (latestRound) {
    const roundDate = new Date(latestRound.date);
    const now = new Date();
    const monthsAgo = (now.getTime() - roundDate.getTime()) / (1000 * 60 * 60 * 24 * 30);

    if (monthsAgo <= 3) score += 10;
    else if (monthsAgo <= 6) score += 8;
    else if (monthsAgo <= 12) score += 5;
    else if (monthsAgo <= 18) score += 2;
  }

  return Math.min(maxScore, Math.max(0, score));
}

export function generateSignalsFromDeal(deal: Deal, knownInvestors: Investor[] = []): DealSignal[] {
  const signals: DealSignal[] = [];
  const latestRound = deal.fundingRounds[deal.fundingRounds.length - 1];

  // Investor quality signals
  if (latestRound) {
    const allInvestors = [...latestRound.leadInvestors, ...(latestRound.otherInvestors || [])];

    for (const investorName of allInvestors) {
      const isKnown = knownInvestors.some(
        ki => ki.name.toLowerCase() === investorName.toLowerCase() && ki.isKnown
      );
      if (isKnown) {
        signals.push({
          type: 'investor_quality',
          strength: 'high',
          description: `${investorName} is in your network`,
        });
      } else {
        const tier = getInvestorTier(investorName);
        if (tier === 1) {
          signals.push({
            type: 'investor_quality',
            strength: 'high',
            description: `Backed by top-tier investor: ${investorName}`,
          });
        }
      }
    }

    // Funding size signal
    if (latestRound.roundType === 'seed' && latestRound.amount >= 3000000) {
      signals.push({
        type: 'funding_size',
        strength: latestRound.amount >= 5000000 ? 'high' : 'medium',
        description: `Strong seed round: $${(latestRound.amount / 1000000).toFixed(1)}M`,
      });
    }
  }

  // Network connection signals
  const firstDegreeFounder = deal.founders.find(f => f.connectionDegree === 1);
  if (firstDegreeFounder) {
    signals.push({
      type: 'network_connection',
      strength: 'high',
      description: `Direct connection to ${firstDegreeFounder.name}`,
    });
  } else {
    const secondDegreeFounder = deal.founders.find(f => f.connectionDegree === 2);
    if (secondDegreeFounder && secondDegreeFounder.mutualConnections?.length) {
      signals.push({
        type: 'network_connection',
        strength: 'medium',
        description: `2nd degree via ${secondDegreeFounder.mutualConnections[0]}`,
      });
    }
  }

  return signals;
}

export function getPriorityLabel(score: number): { label: string; color: string } {
  if (score >= 80) return { label: 'Very High', color: 'text-green-600 bg-green-100' };
  if (score >= 60) return { label: 'High', color: 'text-blue-600 bg-blue-100' };
  if (score >= 40) return { label: 'Medium', color: 'text-yellow-600 bg-yellow-100' };
  if (score >= 20) return { label: 'Low', color: 'text-orange-600 bg-orange-100' };
  return { label: 'Very Low', color: 'text-gray-600 bg-gray-100' };
}

export { getInvestorTier, TOP_TIER_INVESTORS, GOOD_TIER_INVESTORS };
