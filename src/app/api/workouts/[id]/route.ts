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
  duration: z.number().int().positive().nullable().optional(),
});

const workoutUpdateSchema = z.object({
  name: z.string().min(1, 'Workout name is required'),
  type: z.string(),
  duration: z.number().int().positive(),
  caloriesBurned: z.number().int().nonnegative(),
  intensity: z.enum(['low', 'medium', 'high', 'extreme']),
  notes: z.string().optional(),
  date: z.string().transform((val) => new Date(val)),
  exercises: z.array(exerciseLogSchema).optional(),
});

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const workout = await prisma.workout.findUnique({
      where: { id },
      include: {
        exercises: {
          include: {
            exercise: true,
          },
        },
      },
    });

    if (!workout) {
      return NextResponse.json({ error: 'Workout not found' }, { status: 404 });
    }

    if (workout.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json(workout);
  } catch (error) {
    console.error('Fetch workout error:', error);
    return NextResponse.json(
      { error: 'An error occurred fetching workout details' },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const body = await req.json();
    const result = workoutUpdateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    // Verify ownership
    const existingWorkout = await prisma.workout.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!existingWorkout) {
      return NextResponse.json({ error: 'Workout not found' }, { status: 404 });
    }

    if (existingWorkout.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { name, type, duration, caloriesBurned, intensity, notes, date, exercises = [] } = result.data;

    const updatedWorkout = await prisma.$transaction(async (tx) => {
      // 1. Update the base workout
      const workout = await tx.workout.update({
        where: { id },
        data: {
          name,
          type,
          duration,
          caloriesBurned,
          intensity,
          notes,
          date,
        },
      });

      // 2. Delete existing exercises
      await tx.workoutExercise.deleteMany({
        where: { workoutId: id },
      });

      // 3. Create new exercises
      if (exercises.length > 0) {
        await Promise.all(
          exercises.map((item) =>
            tx.workoutExercise.create({
              data: {
                workoutId: id,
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
          action: 'update_workout',
          details: `Updated workout: ${name}`,
        },
      });

      return workout;
    });

    return NextResponse.json(updatedWorkout);
  } catch (error) {
    console.error('Update workout error:', error);
    return NextResponse.json(
      { error: 'An error occurred updating the workout' },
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
    const workout = await prisma.workout.findUnique({
      where: { id },
      select: { userId: true, name: true },
    });

    if (!workout) {
      return NextResponse.json({ error: 'Workout not found' }, { status: 404 });
    }

    if (workout.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await prisma.$transaction(async (tx) => {
      // Delete exercises first
      await tx.workoutExercise.deleteMany({
        where: { workoutId: id },
      });

      // Delete workout
      await tx.workout.delete({
        where: { id },
      });

      // Log activity
      await tx.activityLog.create({
        data: {
          userId: session.user.id,
          action: 'delete_workout',
          details: `Deleted workout: ${workout.name}`,
        },
      });
    });

    return NextResponse.json({ message: 'Workout deleted successfully' });
  } catch (error) {
    console.error('Delete workout error:', error);
    return NextResponse.json(
      { error: 'An error occurred deleting the workout' },
      { status: 500 }
    );
  }
}
