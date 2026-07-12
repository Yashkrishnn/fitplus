'use strict';

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { z } from 'zod';

const waterCreateSchema = z.object({
  glasses: z.number().int().positive('Glasses must be a positive integer'),
});

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const logs = await prisma.waterLog.findMany({
      where: {
        userId: session.user.id,
        date: {
          gte: today,
          lt: tomorrow,
        },
      },
    });

    const totalGlasses = logs.reduce((sum, log) => sum + log.glasses, 0);

    return NextResponse.json({ totalGlasses });
  } catch (error) {
    console.error('Fetch water error:', error);
    return NextResponse.json(
      { error: 'An error occurred fetching water logs' },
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
    const result = waterCreateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { glasses } = result.data;
    const today = new Date();
    today.setHours(12, 0, 0, 0); // Log middle of the day

    const newLog = await prisma.waterLog.create({
      data: {
        userId: session.user.id,
        glasses,
        date: today,
      },
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId: session.user.id,
        action: 'log_water',
        details: `Logged ${glasses} glass(es) of water`,
      },
    });

    return NextResponse.json(newLog, { status: 201 });
  } catch (error) {
    console.error('Log water error:', error);
    return NextResponse.json(
      { error: 'An error occurred logging water intake' },
      { status: 500 }
    );
  }
}
