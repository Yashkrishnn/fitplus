'use strict';

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;

    // Verify ownership
    const meal = await prisma.meal.findUnique({
      where: { id },
      select: { userId: true, type: true },
    });

    if (!meal) {
      return NextResponse.json({ error: 'Meal log not found' }, { status: 404 });
    }

    if (meal.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await prisma.$transaction(async (tx) => {
      // 1. Delete associated items
      await tx.mealItem.deleteMany({
        where: { mealId: id },
      });

      // 2. Delete base meal
      await tx.meal.delete({
        where: { id },
      });

      // Log activity
      await tx.activityLog.create({
        data: {
          userId: session.user.id,
          action: 'delete_meal',
          details: `Deleted meal: ${meal.type}`,
        },
      });
    });

    return NextResponse.json({ message: 'Meal log deleted successfully' });
  } catch (error) {
    console.error('Delete meal error:', error);
    return NextResponse.json(
      { error: 'An error occurred deleting the meal' },
      { status: 500 }
    );
  }
}
