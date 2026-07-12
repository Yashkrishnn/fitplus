'use strict';

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { z } from 'zod';

const mealItemSchema = z.object({
  foodId: z.string(),
  quantity: z.number().positive('Quantity must be positive'),
});

const mealCreateSchema = z.object({
  type: z.enum(['breakfast', 'lunch', 'dinner', 'snack']),
  date: z.string().transform((val) => new Date(val)),
  notes: z.string().optional(),
  items: z.array(mealItemSchema).min(1, 'At least one food item must be added'),
});

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const dateParam = searchParams.get('date');
    
    const whereClause: {
      userId: string;
      date?: {
        gte: Date;
        lt: Date;
      };
    } = { userId: session.user.id };

    if (dateParam) {
      const targetDate = new Date(dateParam);
      targetDate.setHours(0, 0, 0, 0);

      const nextDay = new Date(targetDate);
      nextDay.setDate(nextDay.getDate() + 1);

      whereClause.date = {
        gte: targetDate,
        lt: nextDay,
      };
    }

    const meals = await prisma.meal.findMany({
      where: whereClause,
      include: {
        items: {
          include: {
            food: true,
          },
        },
      },
      orderBy: { date: 'desc' },
    });

    return NextResponse.json(meals);
  } catch (error) {
    console.error('Fetch meals error:', error);
    return NextResponse.json(
      { error: 'An error occurred fetching meal logs' },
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
    const result = mealCreateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { type, date, notes, items } = result.data;

    const newMeal = await prisma.$transaction(async (tx) => {
      const meal = await tx.meal.create({
        data: {
          userId: session.user.id,
          type,
          date,
          notes,
        },
      });

      await Promise.all(
        items.map((item) =>
          tx.mealItem.create({
            data: {
              mealId: meal.id,
              foodId: item.foodId,
              quantity: item.quantity,
            },
          })
        )
      );

      // Fetch food details for total calories sum
      const foodIds = items.map((i) => i.foodId);
      const foods = await tx.food.findMany({
        where: { id: { in: foodIds } },
      });

      let totalCalories = 0;
      items.forEach((item) => {
        const food = foods.find((f) => f.id === item.foodId);
        if (food) {
          totalCalories += food.calories * item.quantity;
        }
      });

      // Log activity
      await tx.activityLog.create({
        data: {
          userId: session.user.id,
          action: 'create_meal',
          details: `Logged meal: ${type} (${Math.round(totalCalories)} kcal)`,
        },
      });

      return tx.meal.findUnique({
        where: { id: meal.id },
        include: {
          items: {
            include: {
              food: true,
            },
          },
        },
      });
    });

    return NextResponse.json(newMeal, { status: 201 });
  } catch (error) {
    console.error('Create meal error:', error);
    return NextResponse.json(
      { error: 'An error occurred logging your meal' },
      { status: 500 }
    );
  }
}
