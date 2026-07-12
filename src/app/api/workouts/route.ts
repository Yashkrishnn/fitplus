'use strict';

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { z } from 'zod';

const exerciseLogSchema = z.object({
  exerciseId: z.string(),
  sets: z.number().int().positive().nullable().optional(),
  reps: z.number().int().positive().nullable().optional(),
  weight: z.number().positive().nullable().optional(),
  duration: z.number().int().positive().nullable().optional(), // in seconds
});

const workoutCreateSchema = z.object({
  name: z.string().min(1, 'Workout name is required'),
  type: z.string(),
  duration: z.number().int().positive('Duration must be positive'),
  caloriesBurned: z.number().int().nonnegative('Calories burned must be non-negative'),
  intensity: z.enum(['low', 'medium', 'high', 'extreme']),
  notes: z.string().optional(),
  date: z.string().transform((val) => new Date(val)),
  exercises: z.array(exerciseLogSchema).optional(),
});

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const workouts = await prisma.workout.findMany({
      where: { userId: session.user.id },
      include: {
        exercises: {
          include: {
            exercise: true,
          },
        },
      },
      orderBy: { date: 'desc' },
    });

    return NextResponse.json(workouts);
  } catch (error) {
    console.error('Fetch workouts error:', error);
    return NextResponse.json(
      { error: 'An error occurred fetching workouts' },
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
    const result = workoutCreateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { name, type, duration, caloriesBurned, intensity, notes, date, exercises = [] } = result.data;

    // Run transaction
    const newWorkout = await prisma.$transaction(async (tx) => {
      const workout = await tx.workout.create({
        data: {
          userId: session.user.id,
          name,
          type,
          duration,
          caloriesBurned,
          intensity,
          notes,
          date,
        },
      });

      if (exercises.length > 0) {
        await Promise.all(
          exercises.map((item) =>
            tx.workoutExercise.create({
              data: {
                workoutId: workout.id,
                exerciseId: item.exerciseId,
                sets: item.sets,
                reps: item.reps,
                weight: item.weight,
                duration: item.duration,
              },
            })
          )
        );
      }

      // Log activity
      await tx.activityLog.create({
        data: {
          userId: session.user.id,
          action: 'create_workout',
          details: `Logged workout: ${name} (${duration} mins, ${caloriesBurned} kcal)`,
        },
      });

      return workout;
    });

    return NextResponse.json(newWorkout, { status: 201 });
  } catch (error) {
    console.error('Create workout error:', error);
    return NextResponse.json(
      { error: 'An error occurred logging your workout' },
      { status: 500 }
    );
  }
}
