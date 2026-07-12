'use strict';

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { z } from 'zod';

const goalCreateSchema = z.object({
  type: z.enum(['weight', 'workout_frequency', 'calorie', 'water', 'custom']),
  title: z.string().min(1, 'Goal title is required'),
  description: z.string().optional(),
  targetValue: z.number().positive('Target must be positive'),
  currentValue: z.number().nonnegative().optional().default(0),
  unit: z.string().min(1, 'Unit is required'),
  deadline: z.string().optional().nullable().transform((val) => (val ? new Date(val) : null)),
});

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const goals = await prisma.goal.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(goals);
  } catch (error) {
    console.error('Fetch goals error:', error);
    return NextResponse.json(
      { error: 'An error occurred fetching goals' },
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
    const result = goalCreateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { type, title, description, targetValue, currentValue, unit, deadline } = result.data;

    const newGoal = await prisma.goal.create({
      data: {
        userId: session.user.id,
        type,
        title,
        description,
        targetValue,
        currentValue,
        unit,
        deadline,
        status: 'active',
      },
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId: session.user.id,
        action: 'create_goal',
        details: `Set goal: ${title} (target: ${targetValue} ${unit})`,
      },
    });

    return NextResponse.json(newGoal, { status: 201 });
  } catch (error) {
    console.error('Create goal error:', error);
    return NextResponse.json(
      { error: 'An error occurred setting your goal' },
      { status: 500 }
    );
  }
}
