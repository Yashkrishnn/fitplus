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

    // Get user details
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        dailyCalorieGoal: true,
        dailyWaterGoal: true,
        weeklyWorkoutGoal: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const startOfWeek = new Date(today);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    startOfWeek.setDate(diff);
    startOfWeek.setHours(0, 0, 0, 0);

    // 1. Fetch Today's Water
    const waterLogsToday = await prisma.waterLog.findMany({
      where: {
        userId,
        date: {
          gte: today,
          lt: tomorrow,
        },
      },
    });
    const waterToday = waterLogsToday.reduce((sum, log) => sum + log.glasses, 0);

    // 2. Fetch Today's Sleep
    const sleepLogsToday = await prisma.sleepLog.findFirst({
      where: {
        userId,
        date: {
          gte: today,
          lt: tomorrow,
        },
      },
    });
    const sleepToday = sleepLogsToday ? sleepLogsToday.hours : 0;

    // 3. Fetch Workouts this week
    const workoutsThisWeek = await prisma.workout.findMany({
      where: {
        userId,
        date: {
          gte: startOfWeek,
          lt: tomorrow,
        },
      },
    });
    const workoutCountThisWeek = workoutsThisWeek.length;
    const caloriesBurnedThisWeek = workoutsThisWeek.reduce((sum, w) => sum + w.caloriesBurned, 0);

    // 4. Fetch Meals logged today
    const mealsToday = await prisma.meal.findMany({
      where: {
        userId,
        date: {
          gte: today,
          lt: tomorrow,
        },
      },
      include: {
        items: {
          include: {
            food: true,
          },
        },
      },
    });

    let caloriesConsumedToday = 0;
    let proteinToday = 0;
    let carbsToday = 0;
    let fatToday = 0;

    mealsToday.forEach((meal) => {
      meal.items.forEach((item) => {
        const factor = item.quantity;
        caloriesConsumedToday += item.food.calories * factor;
        proteinToday += item.food.protein * factor;
        carbsToday += item.food.carbs * factor;
        fatToday += item.food.fat * factor;
      });
    });

    // 5. Weight Trend
    const latestWeight = await prisma.bodyMetric.findFirst({
      where: { userId },
      orderBy: { date: 'desc' },
      select: { weight: true },
    });

    // 6. Recent Activity Feed (merged logs)
    const recentWorkouts = await prisma.workout.findMany({
      where: { userId },
      take: 3,
      orderBy: { date: 'desc' },
    });

    const recentMeals = await prisma.meal.findMany({
      where: { userId },
      take: 3,
      orderBy: { date: 'desc' },
      include: {
        items: {
          include: {
            food: true,
          },
        },
      },
    });

    const recentMetrics = await prisma.bodyMetric.findMany({
      where: { userId },
      take: 2,
      orderBy: { date: 'desc' },
    });

    const activityFeed: {
      id: string;
      type: string;
      title: string;
      subtitle: string;
      date: Date;
    }[] = [];
    recentWorkouts.forEach((w) => {
      activityFeed.push({
        id: w.id,
        type: 'workout',
        title: `Completed ${w.name}`,
        subtitle: `${w.duration} mins • ${w.caloriesBurned} kcal burned`,
        date: w.date,
      });
    });

    recentMeals.forEach((m) => {
      const cals = m.items.reduce((sum, item) => sum + item.food.calories * item.quantity, 0);
      activityFeed.push({
        id: m.id,
        type: 'meal',
        title: `Logged ${m.type.charAt(0).toUpperCase() + m.type.slice(1)}`,
        subtitle: `${Math.round(cals)} kcal consumed`,
        date: m.date,
      });
    });

    recentMetrics.forEach((me) => {
      if (me.weight) {
        activityFeed.push({
          id: me.id,
          type: 'metric',
          title: `Updated Weight`,
          subtitle: `${me.weight} kg logged`,
          date: me.date,
        });
      }
    });

    activityFeed.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const finalFeed = activityFeed.slice(0, 5);

    // 7. Weekly Calorie Burn Trends (Last 7 Days)
    const last7Days: { name: string; burned: number; consumed: number; dateStr: string }[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dayStart = new Date(date);
      const dayEnd = new Date(date);
      dayEnd.setDate(dayEnd.getDate() + 1);

      const wLogs = await prisma.workout.findMany({
        where: {
          userId,
          date: {
            gte: dayStart,
            lt: dayEnd,
          },
        },
      });

      const mLogs = await prisma.meal.findMany({
        where: {
          userId,
          date: {
            gte: dayStart,
            lt: dayEnd,
          },
        },
        include: {
          items: {
            include: {
              food: true,
            },
          },
        },
      });

      const burned = wLogs.reduce((sum, w) => sum + w.caloriesBurned, 0);
      let consumed = 0;
      mLogs.forEach((meal) => {
        meal.items.forEach((item) => {
          consumed += item.food.calories * item.quantity;
        });
      });

      last7Days.push({
        name: date.toLocaleDateString(undefined, { weekday: 'short' }),
        burned,
        consumed: Math.round(consumed),
        dateStr: date.toISOString().split('T')[0],
      });
    }

    // 8. Streak calculation
    const allActivityDates = await prisma.workout.findMany({
      where: { userId },
      select: { date: true },
      orderBy: { date: 'desc' },
    });

    let streak = 0;
    if (allActivityDates.length > 0) {
      streak = 1;
      const lastDate = new Date(allActivityDates[0].date);
      lastDate.setHours(0, 0, 0, 0);

      const checkDate = new Date(today);
      const diffTime = Math.abs(checkDate.getTime() - lastDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      // Streak active if user logged something today or yesterday
      if (diffDays <= 1) {
        let prevDate = lastDate;
        for (let idx = 1; idx < allActivityDates.length; idx++) {
          const currDate = new Date(allActivityDates[idx].date);
          currDate.setHours(0, 0, 0, 0);

          const timeGap = prevDate.getTime() - currDate.getTime();
          const dayGap = Math.round(timeGap / (1000 * 60 * 60 * 24));

          if (dayGap === 1) {
            streak++;
            prevDate = currDate;
          } else if (dayGap > 1) {
            break;
          }
        }
      } else {
        streak = 0;
      }
    }

    return NextResponse.json({
      summary: {
        workoutsCount: workoutCountThisWeek,
        workoutsGoal: user.weeklyWorkoutGoal,
        caloriesBurned: caloriesBurnedThisWeek,
        caloriesConsumedToday: Math.round(caloriesConsumedToday),
        caloriesGoal: user.dailyCalorieGoal,
        waterToday,
        waterGoal: user.dailyWaterGoal,
        sleepToday,
        sleepGoal: 8, // Target 8 hours
        weight: latestWeight ? latestWeight.weight : null,
        streak,
      },
      macros: {
        protein: Math.round(proteinToday),
        carbs: Math.round(carbsToday),
        fat: Math.round(fatToday),
      },
      weeklyTrend: last7Days,
      activityFeed: finalFeed,
    });
  } catch (error) {
    console.error('Dashboard analytics error:', error);
    return NextResponse.json(
      { error: 'An error occurred fetching dashboard statistics' },
      { status: 500 }
    );
  }
}
