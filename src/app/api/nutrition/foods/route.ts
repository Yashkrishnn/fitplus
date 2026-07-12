'use strict';

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q') || '';

    const foods = await prisma.food.findMany({
      where: {
        name: {
          contains: query,
        },
      },
      take: 10,
    });

    return NextResponse.json(foods);
  } catch (error) {
    console.error('Search foods error:', error);
    return NextResponse.json(
      { error: 'An error occurred searching the food database' },
      { status: 500 }
    );
  }
}
