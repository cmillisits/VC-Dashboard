import { NextRequest, NextResponse } from 'next/server';
import { getDeals, createDeal, filterDeals } from '@/lib/storage';
import { DealFilters } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Build filters from query params
    const filters: DealFilters = {};

    const stage = searchParams.get('stage');
    if (stage) {
      filters.stage = stage.split(',') as DealFilters['stage'];
    }

    const source = searchParams.get('source');
    if (source) {
      filters.source = source.split(',') as DealFilters['source'];
    }

    const minFunding = searchParams.get('minFunding');
    if (minFunding) {
      filters.minFunding = parseInt(minFunding);
    }

    const maxFunding = searchParams.get('maxFunding');
    if (maxFunding) {
      filters.maxFunding = parseInt(maxFunding);
    }

    const hasNetworkConnection = searchParams.get('hasNetworkConnection');
    if (hasNetworkConnection === 'true') {
      filters.hasNetworkConnection = true;
    }

    const minPriorityScore = searchParams.get('minPriorityScore');
    if (minPriorityScore) {
      filters.minPriorityScore = parseInt(minPriorityScore);
    }

    const sector = searchParams.get('sector');
    if (sector) {
      filters.sector = sector.split(',');
    }

    const searchQuery = searchParams.get('q');
    if (searchQuery) {
      filters.searchQuery = searchQuery;
    }

    // If no filters, return all deals
    const hasFilters = Object.keys(filters).length > 0;
    const deals = hasFilters ? await filterDeals(filters) : await getDeals();

    // Sort by priority score by default
    deals.sort((a, b) => (b.priorityScore || 0) - (a.priorityScore || 0));

    return NextResponse.json(deals);
  } catch (error) {
    console.error('Error fetching deals:', error);
    return NextResponse.json({ error: 'Failed to fetch deals' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate required fields
    if (!body.companyName) {
      return NextResponse.json({ error: 'Company name is required' }, { status: 400 });
    }

    const deal = await createDeal({
      companyName: body.companyName,
      description: body.description || '',
      website: body.website || '',
      sector: body.sector || '',
      location: body.location || '',
      fundingRounds: body.fundingRounds || [],
      totalRaised: body.totalRaised,
      founders: body.founders || [],
      source: body.source || 'other',
      sourceUrl: body.sourceUrl || '',
      sourceContact: body.sourceContact || '',
      signals: body.signals || [],
      stage: body.stage || 'identified',
      notes: body.notes || '',
      tags: body.tags || [],
    });

    return NextResponse.json(deal, { status: 201 });
  } catch (error) {
    console.error('Error creating deal:', error);
    return NextResponse.json({ error: 'Failed to create deal' }, { status: 500 });
  }
}
