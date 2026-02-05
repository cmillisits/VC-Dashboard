import { NextRequest, NextResponse } from 'next/server';
import { getFounders, createFounder } from '@/lib/storage';

export async function GET() {
  try {
    const founders = await getFounders();
    return NextResponse.json(founders);
  } catch (error) {
    console.error('Error fetching founders:', error);
    return NextResponse.json({ error: 'Failed to fetch founders' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const founder = await createFounder({
      name: body.name,
      linkedinUrl: body.linkedinUrl || '',
      twitterUrl: body.twitterUrl || '',
      email: body.email || '',
      company: body.company || '',
      role: body.role || '',
      connectionDegree: body.connectionDegree || 'none',
      mutualConnections: body.mutualConnections || [],
      notes: body.notes || '',
      tags: body.tags || [],
    });

    return NextResponse.json(founder, { status: 201 });
  } catch (error) {
    console.error('Error creating founder:', error);
    return NextResponse.json({ error: 'Failed to create founder' }, { status: 500 });
  }
}
