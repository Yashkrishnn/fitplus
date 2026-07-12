'use strict';

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { z } from 'zod';

const bodyMetricSchema = z.object({
  weight: z.number().positive('Weight must be positive').optional().nullable(),
  bodyFat: z.number().positive().min(1).max(70).optional().nullable(),
  bmi: z.number().positive().optional().nullable(),
  waist: z.number().positive().optional().nullable(),
  chest: z.number().positive().optional().nullable(),
  arms: z.number().positive().optional().nullable(),
  hips: z.number().positive().optional().nullable(),
  thighs: z.number().positive().optional().nullable(),
  date: z.string().transform((val) => new Date(val)),
});

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const metrics = await prisma.bodyMetric.findMany({
      where: { userId: session.user.id },
      orderBy: { date: 'desc' },
    });

    return NextResponse.json(metrics);
  } catch (error) {
    console.error('Fetch metrics error:', error);
    return NextResponse.json(
      { error: 'An error occurred fetching body metrics' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const result = bodyMetricSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { weight, bodyFat, bmi, waist, chest, arms, hips, thighs, date } = result.data;

    const newMetric = await prisma.bodyMetric.create({
      data: {
        userId: session.user.id,
        weight,
        bodyFat,
        bmi,
        waist,
        chest,
        arms,
        hips,
        thighs,
        date,
      },
    });

    // Log activity
    let detailMsg = 'Logged new body metrics';
    if (weight) detailMsg = `Logged weight: ${weight} kg`;
    await prisma.activityLog.create({
      data: {
        userId: session.user.id,
        action: 'log_metrics',
        details: detailMsg,
      },
    });

    return NextResponse.json(newMetric, { status: 201 });
  } catch (error) {
    console.error('Create metric error:', error);
    return NextResponse.json(
      { error: 'An error occurred logging your body metrics' },
      { status: 500 }
    );
  }
}
