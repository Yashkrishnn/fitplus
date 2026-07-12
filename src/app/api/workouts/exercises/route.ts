'use strict';

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const exercises = await prisma.exercise.findMany({
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(exercises);
  } catch (error) {
    console.error('Fetch exercises error:', error);
    return NextResponse.json(
      { error: 'An error occurred fetching the exercise library' },
      { status: 500 }
    );
  }
}
