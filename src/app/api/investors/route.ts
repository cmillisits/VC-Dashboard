import { NextRequest, NextResponse } from 'next/server';
import { getInvestors, createInvestor, recalculateAllScores } from '@/lib/storage';

export async function GET() {
  try {
    const investors = await getInvestors();
    return NextResponse.json(investors);
  } catch (error) {
    console.error('Error fetching investors:', error);
    return NextResponse.json({ error: 'Failed to fetch investors' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.name || !body.firm) {
      return NextResponse.json({ error: 'Name and firm are required' }, { status: 400 });
    }

    const investor = await createInvestor({
      name: body.name,
      firm: body.firm,
      isKnown: body.isKnown || false,
      tier: body.tier || 3,
      linkedinUrl: body.linkedinUrl || '',
      notes: body.notes || '',
    });

    // Recalculate deal scores when adding a known investor
    if (body.isKnown) {
      await recalculateAllScores();
    }

    return NextResponse.json(investor, { status: 201 });
  } catch (error) {
    console.error('Error creating investor:', error);
    return NextResponse.json({ error: 'Failed to create investor' }, { status: 500 });
  }
}
