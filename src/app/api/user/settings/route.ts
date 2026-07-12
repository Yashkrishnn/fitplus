'use strict';

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { z } from 'zod';

const settingsUpdateSchema = z.object({
  name: z.string().min(1, 'Name is required').optional(),
  dailyCalorieGoal: z.number().int().positive('Goal must be positive').optional(),
  dailyWaterGoal: z.number().int().positive('Goal must be positive').optional(),
  weeklyWorkoutGoal: z.number().int().positive('Goal must be positive').optional(),
  unitSystem: z.enum(['metric', 'imperial']).optional(),
  theme: z.enum(['dark', 'light']).optional(),
});

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        name: true,
        email: true,
        dailyCalorieGoal: true,
        dailyWaterGoal: true,
        weeklyWorkoutGoal: true,
        unitSystem: true,
        theme: true,
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error('Fetch settings error:', error);
    return NextResponse.json(
      { error: 'An error occurred fetching settings' },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const result = settingsUpdateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: result.data,
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId: session.user.id,
        action: 'update_settings',
        details: 'Updated profile targets/settings',
      },
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error('Update settings error:', error);
    return NextResponse.json(
      { error: 'An error occurred updating settings' },
      { status: 500 }
    );
  }
}
