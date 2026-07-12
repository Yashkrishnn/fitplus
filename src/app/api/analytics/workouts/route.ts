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

    const userId = session.user.id;
    const currentYear = new Date().getFullYear();
    const startDate = new Date(currentYear, 0, 1);
    const endDate = new Date(currentYear, 11, 31, 23, 59, 59);

    const workouts = await prisma.workout.findMany({
      where: {
        userId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        date: true,
        duration: true,
      },
    });

    // Group by YYYY-MM-DD
    const dailyMap = new Map<string, number>();
    workouts.forEach((w) => {
      const dateStr = w.date.toISOString().split('T')[0];
      const prev = dailyMap.get(dateStr) || 0;
      dailyMap.set(dateStr, prev + w.duration);
    });

    const result: { date: string; value: number }[] = [];
    dailyMap.forEach((value, date) => {
      result.push({ date, value });
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Workouts analytics error:', error);
    return NextResponse.json(
      { error: 'An error occurred fetching workout analytics' },
      { status: 500 }
    );
  }
}
