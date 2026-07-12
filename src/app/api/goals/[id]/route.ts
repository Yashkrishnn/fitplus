'use strict';

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { z } from 'zod';

const goalUpdateSchema = z.object({
  currentValue: z.number().nonnegative().optional(),
  status: z.enum(['active', 'completed', 'paused', 'failed']).optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  targetValue: z.number().positive().optional(),
  unit: z.string().optional(),
});

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const body = await req.json();
    const result = goalUpdateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    // Verify ownership
    const existingGoal = await prisma.goal.findUnique({
      where: { id },
      select: { userId: true, title: true, status: true },
    });

    if (!existingGoal) {
      return NextResponse.json({ error: 'Goal not found' }, { status: 404 });
    }

    if (existingGoal.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const data = result.data;

    // If new currentValue matches or exceeds targetValue, check completion
    let updatedStatus = data.status;
    if (data.currentValue !== undefined && !updatedStatus) {
      const fullGoal = await prisma.goal.findUnique({
        where: { id },
        select: { targetValue: true },
      });
      if (fullGoal && data.currentValue >= fullGoal.targetValue) {
        updatedStatus = 'completed';
      }
    }

    const updatedGoal = await prisma.goal.update({
      where: { id },
      data: {
        ...data,
        status: updatedStatus,
      },
    });

    // If goal status changed to completed, trigger achievement check/notification!
    if (updatedStatus === 'completed' && existingGoal.status !== 'completed') {
      await prisma.notification.create({
        data: {
          userId: session.user.id,
          title: 'Goal Achieved! 🎉',
          message: `Congratulations! You completed your goal: "${existingGoal.title}"`,
          type: 'goal_milestone',
        },
      });
    }

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId: session.user.id,
        action: 'update_goal',
        details: `Updated goal: ${existingGoal.title} (${data.currentValue !== undefined ? `value: ${data.currentValue}` : `status: ${updatedStatus}`})`,
      },
    });

    return NextResponse.json(updatedGoal);
  } catch (error) {
    console.error('Update goal error:', error);
    return NextResponse.json(
      { error: 'An error occurred updating your goal' },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;

    // Verify ownership
    const goal = await prisma.goal.findUnique({
      where: { id },
      select: { userId: true, title: true },
    });

    if (!goal) {
      return NextResponse.json({ error: 'Goal not found' }, { status: 404 });
    }

    if (goal.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await prisma.goal.delete({
      where: { id },
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId: session.user.id,
        action: 'delete_goal',
        details: `Deleted goal: ${goal.title}`,
      },
    });

    return NextResponse.json({ message: 'Goal deleted successfully' });
  } catch (error) {
    console.error('Delete goal error:', error);
    return NextResponse.json(
      { error: 'An error occurred deleting the goal' },
      { status: 500 }
    );
  }
}
