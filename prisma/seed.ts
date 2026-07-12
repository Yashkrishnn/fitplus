import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding FitPulse database...');

  // 1. Clean database
  await prisma.activityLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.goal.deleteMany();
  await prisma.bodyMetric.deleteMany();
  await prisma.waterLog.deleteMany();
  await prisma.sleepLog.deleteMany();
  await prisma.workoutExercise.deleteMany();
  await prisma.workout.deleteMany();
  await prisma.exercise.deleteMany();
  await prisma.mealItem.deleteMany();
  await prisma.meal.deleteMany();
  await prisma.food.deleteMany();
  await prisma.user.deleteMany();

  console.log('Database cleaned.');

  // 2. Create Users
  const passwordHashAdmin = await bcrypt.hash('Admin123!', 10);
  const passwordHashUser = await bcrypt.hash('Demo123!', 10);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@fitpulse.com',
      name: 'Sarah Admin',
      password: passwordHashAdmin,
      role: 'admin',
      fitnessLevel: 'advanced',
      unitSystem: 'metric',
      theme: 'dark',
    },
  });

  const user = await prisma.user.create({
    data: {
      email: 'demo@fitpulse.com',
      name: 'Alex Johnson',
      password: passwordHashUser,
      role: 'user',
      fitnessLevel: 'intermediate',
      unitSystem: 'metric',
      theme: 'dark',
      dailyCalorieGoal: 2200,
      dailyWaterGoal: 8,
      weeklyWorkoutGoal: 4,
      bio: 'Fitness enthusiast working towards building lean muscle and improving cardiovascular health.',
    },
  });

  console.log('Users created: Admin (sarah) & User (alex).');

  // 3. Create Exercises
  const exercisesData = [
    { name: 'Bench Press', category: 'strength', muscleGroup: 'chest', caloriesPerMin: 6.5 },
    { name: 'Squat', category: 'strength', muscleGroup: 'legs', caloriesPerMin: 8.0 },
    { name: 'Deadlift', category: 'strength', muscleGroup: 'back', caloriesPerMin: 9.0 },
    { name: 'Overhead Press', category: 'strength', muscleGroup: 'shoulders', caloriesPerMin: 6.0 },
    { name: 'Pull-up', category: 'strength', muscleGroup: 'back', caloriesPerMin: 7.0 },
    { name: 'Bicep Curl', category: 'strength', muscleGroup: 'arms', caloriesPerMin: 4.5 },
    { name: 'Tricep Pushdown', category: 'strength', muscleGroup: 'arms', caloriesPerMin: 4.5 },
    { name: 'Running (Outdoor)', category: 'cardio', muscleGroup: 'legs', caloriesPerMin: 11.5 },
    { name: 'Cycling (Stationary)', category: 'cardio', muscleGroup: 'legs', caloriesPerMin: 8.5 },
    { name: 'Swimming (Lap)', category: 'cardio', muscleGroup: 'full_body', caloriesPerMin: 10.0 },
    { name: 'HIIT Circuit', category: 'hiit', muscleGroup: 'full_body', caloriesPerMin: 12.0 },
    { name: 'Vinyasa Yoga', category: 'flexibility', muscleGroup: 'full_body', caloriesPerMin: 4.0 },
    { name: 'Plank Hold', category: 'strength', muscleGroup: 'core', caloriesPerMin: 5.0 },
    { name: 'Crunches', category: 'strength', muscleGroup: 'core', caloriesPerMin: 5.5 },
    { name: 'Rowing Machine', category: 'cardio', muscleGroup: 'back', caloriesPerMin: 9.5 },
  ];

  const exercises = await Promise.all(
    exercisesData.map((e) => prisma.exercise.create({ data: e }))
  );
  console.log(`${exercises.length} exercises seeded.`);

  // 4. Create Foods
  const foodsData = [
    { name: 'Whole Egg', category: 'protein', calories: 78, protein: 6.3, carbs: 0.6, fat: 5.3, servingSize: '1 large' },
    { name: 'Chicken Breast (Grilled)', category: 'protein', calories: 165, protein: 31.0, carbs: 0.0, fat: 3.6, servingSize: '100g' },
    { name: 'Salmon Fillet (Baked)', category: 'protein', calories: 208, protein: 22.0, carbs: 0.0, fat: 13.0, servingSize: '100g' },
    { name: 'Whey Protein Powder', category: 'protein', calories: 120, protein: 24.0, carbs: 3.0, fat: 1.5, servingSize: '1 scoop (30g)' },
    { name: 'Brown Rice (Cooked)', category: 'grain', calories: 112, protein: 2.6, carbs: 23.5, fat: 0.9, servingSize: '100g' },
    { name: 'Oatmeal (Cooked)', category: 'grain', calories: 150, protein: 6.0, carbs: 27.0, fat: 3.0, servingSize: '1 cup (234g)' },
    { name: 'White Bread Slice', category: 'grain', calories: 79, protein: 2.7, carbs: 15.0, fat: 1.0, servingSize: '1 slice (29g)' },
    { name: 'Banana', category: 'fruit', calories: 105, protein: 1.3, carbs: 27.0, fat: 0.4, servingSize: '1 medium' },
    { name: 'Apple', category: 'fruit', calories: 95, protein: 0.5, carbs: 25.0, fat: 0.3, servingSize: '1 medium' },
    { name: 'Mixed Berries', category: 'fruit', calories: 70, protein: 1.0, carbs: 17.0, fat: 0.5, servingSize: '1 cup' },
    { name: 'Broccoli (Steamed)', category: 'vegetable', calories: 35, protein: 2.4, carbs: 7.0, fat: 0.4, servingSize: '100g' },
    { name: 'Spinach (Raw)', category: 'vegetable', calories: 7, protein: 0.9, carbs: 1.1, fat: 0.1, servingSize: '1 cup' },
    { name: 'Greek Yogurt (Plain, Low Fat)', category: 'dairy', calories: 100, protein: 17.3, carbs: 3.6, fat: 2.0, servingSize: '150g' },
    { name: 'Skim Milk', category: 'dairy', calories: 83, protein: 8.3, carbs: 12.0, fat: 0.2, servingSize: '1 glass (240ml)' },
    { name: 'Almonds', category: 'fat', calories: 164, protein: 6.0, carbs: 6.1, fat: 14.1, servingSize: '1 oz (28g)' },
    { name: 'Avocado', category: 'fat', calories: 240, protein: 3.0, carbs: 12.0, fat: 22.0, servingSize: '1 medium' },
    { name: 'Olive Oil', category: 'fat', calories: 119, protein: 0.0, carbs: 0.0, fat: 13.5, servingSize: '1 tbsp (13.5g)' },
    { name: 'Dark Chocolate (70%)', category: 'snack', calories: 170, protein: 2.0, carbs: 15.0, fat: 12.0, servingSize: '1 oz (28g)' },
    { name: 'Protein Bar', category: 'snack', calories: 200, protein: 20.0, carbs: 22.0, fat: 6.0, servingSize: '1 bar (60g)' },
    { name: 'Black Coffee', category: 'beverage', calories: 2, protein: 0.3, carbs: 0.0, fat: 0.0, servingSize: '1 cup (240ml)' },
  ];

  const foods = await Promise.all(
    foodsData.map((f) => prisma.food.create({ data: f }))
  );
  console.log(`${foods.length} food items seeded.`);

  // 5. Generate 30 Days of User Tracking Data
  console.log('Generating 30 days of workouts, nutrition, metrics, water, and sleep logs...');
  const now = new Date();
  
  // Base parameters for metric trends
  let baseWeight = 85.2; // gradual weight loss trend
  let baseBodyFat = 22.4; // gradual body fat drop

  for (let i = 29; i >= 0; i--) {
    const logDate = new Date();
    logDate.setDate(now.getDate() - i);
    logDate.setHours(12, 0, 0, 0);

    const isWeekend = logDate.getDay() === 0 || logDate.getDay() === 6;

    // Body Metrics (logged every 3 days)
    if (i % 3 === 0) {
      baseWeight -= 0.12 + Math.random() * 0.1;
      baseBodyFat -= 0.04 + Math.random() * 0.04;
      const heightMeters = 1.78; // 178cm
      const bmi = baseWeight / (heightMeters * heightMeters);

      await prisma.bodyMetric.create({
        data: {
          userId: user.id,
          weight: Math.round(baseWeight * 10) / 10,
          bodyFat: Math.round(baseBodyFat * 10) / 10,
          bmi: Math.round(bmi * 10) / 10,
          waist: Math.round((88 - (29 - i) * 0.1) * 10) / 10,
          chest: 102.5,
          arms: 37.2,
          hips: 98.4,
          thighs: 58.1,
          date: logDate,
        },
      });
    }

    // Water Logs
    await prisma.waterLog.create({
      data: {
        userId: user.id,
        glasses: isWeekend ? 6 + Math.floor(Math.random() * 3) : 8 + Math.floor(Math.random() * 3),
        date: logDate,
      },
    });

    // Sleep Logs
    await prisma.sleepLog.create({
      data: {
        userId: user.id,
        hours: isWeekend ? 7.5 + Math.random() * 1.5 : 6.5 + Math.random() * 1.2,
        quality: isWeekend ? 'good' : (Math.random() > 0.3 ? 'good' : 'fair'),
        date: logDate,
        notes: isWeekend ? 'Slept in, felt rested.' : 'Usual work night.',
      },
    });

    // Meals (Breakfast, Lunch, Dinner, Snack)
    const mealBreakfast = await prisma.meal.create({
      data: { userId: user.id, type: 'breakfast', date: logDate },
    });
    const mealLunch = await prisma.meal.create({
      data: { userId: user.id, type: 'lunch', date: logDate },
    });
    const mealDinner = await prisma.meal.create({
      data: { userId: user.id, type: 'dinner', date: logDate },
    });
    const mealSnack = await prisma.meal.create({
      data: { userId: user.id, type: 'snack', date: logDate },
    });

    // Seed items within meals
    const egg = foods.find((f) => f.name === 'Whole Egg')!;
    const bread = foods.find((f) => f.name === 'White Bread Slice')!;
    const coffee = foods.find((f) => f.name === 'Black Coffee')!;
    const chicken = foods.find((f) => f.name === 'Chicken Breast (Grilled)')!;
    const rice = foods.find((f) => f.name === 'Brown Rice (Cooked)')!;
    const broccoli = foods.find((f) => f.name === 'Broccoli (Steamed)')!;
    const salmon = foods.find((f) => f.name === 'Salmon Fillet (Baked)')!;
    const avocado = foods.find((f) => f.name === 'Avocado')!;
    const whey = foods.find((f) => f.name === 'Whey Protein Powder')!;
    const banana = foods.find((f) => f.name === 'Banana')!;
    const almonds = foods.find((f) => f.name === 'Almonds')!;

    // Add breakfast items
    await prisma.mealItem.create({ data: { mealId: mealBreakfast.id, foodId: egg.id, quantity: 2 } });
    await prisma.mealItem.create({ data: { mealId: mealBreakfast.id, foodId: bread.id, quantity: 2 } });
    await prisma.mealItem.create({ data: { mealId: mealBreakfast.id, foodId: coffee.id, quantity: 1 } });

    // Add lunch items
    await prisma.mealItem.create({ data: { mealId: mealLunch.id, foodId: chicken.id, quantity: 1.5 } }); // 150g
    await prisma.mealItem.create({ data: { mealId: mealLunch.id, foodId: rice.id, quantity: 2 } }); // 200g
    await prisma.mealItem.create({ data: { mealId: mealLunch.id, foodId: broccoli.id, quantity: 1.5 } }); // 150g

    // Add dinner items
    await prisma.mealItem.create({ data: { mealId: mealDinner.id, foodId: salmon.id, quantity: 1.5 } });
    await prisma.mealItem.create({ data: { mealId: mealDinner.id, foodId: avocado.id, quantity: 0.5 } });
    await prisma.mealItem.create({ data: { mealId: mealDinner.id, foodId: broccoli.id, quantity: 1 } });

    // Add snack items
    await prisma.mealItem.create({ data: { mealId: mealSnack.id, foodId: whey.id, quantity: 1 } });
    await prisma.mealItem.create({ data: { mealId: mealSnack.id, foodId: banana.id, quantity: 1 } });
    if (Math.random() > 0.5) {
      await prisma.mealItem.create({ data: { mealId: mealSnack.id, foodId: almonds.id, quantity: 1 } });
    }

    // Workouts (Alex logs workouts 4 times a week: Mon, Wed, Fri, Sat)
    const dayOfWeek = logDate.getDay();
    if (dayOfWeek === 1 || dayOfWeek === 3 || dayOfWeek === 5 || dayOfWeek === 6) {
      let wType = 'strength';
      let wName = 'Upper Body Strength';
      let wDur = 45 + Math.floor(Math.random() * 20);
      let wCal = 300 + Math.floor(Math.random() * 150);
      let wIntensity = 'medium';

      if (dayOfWeek === 3) {
        wType = 'cardio';
        wName = 'Interval Outdoor Run';
        wDur = 35 + Math.floor(Math.random() * 10);
        wCal = 400 + Math.floor(Math.random() * 100);
        wIntensity = 'high';
      } else if (dayOfWeek === 5) {
        wType = 'strength';
        wName = 'Lower Body Squat Day';
        wDur = 50 + Math.floor(Math.random() * 15);
        wCal = 350 + Math.floor(Math.random() * 100);
        wIntensity = 'high';
      } else if (dayOfWeek === 6) {
        wType = 'hiit';
        wName = 'Weekend Full-Body HIIT';
        wDur = 30;
        wCal = 360;
        wIntensity = 'extreme';
      }

      const workout = await prisma.workout.create({
        data: {
          userId: user.id,
          name: wName,
          type: wType,
          duration: wDur,
          caloriesBurned: wCal,
          intensity: wIntensity,
          notes: 'Great workout, felt strong.',
          date: logDate,
        },
      });

      // Add Exercises to the Workout
      if (wType === 'strength') {
        const bp = exercises.find((e) => e.name === 'Bench Press')!;
        const sq = exercises.find((e) => e.name === 'Squat')!;
        const dl = exercises.find((e) => e.name === 'Deadlift')!;

        if (dayOfWeek === 1) {
          // Upper body exercises
          await prisma.workoutExercise.create({
            data: { workoutId: workout.id, exerciseId: bp.id, sets: 4, reps: 10, weight: 70 },
          });
          await prisma.workoutExercise.create({
            data: { workoutId: workout.id, exerciseId: exercises.find((e) => e.name === 'Pull-up')!.id, sets: 3, reps: 8, weight: 0 },
          });
          await prisma.workoutExercise.create({
            data: { workoutId: workout.id, exerciseId: exercises.find((e) => e.name === 'Bicep Curl')!.id, sets: 3, reps: 12, weight: 14 },
          });
        } else {
          // Lower body
          await prisma.workoutExercise.create({
            data: { workoutId: workout.id, exerciseId: sq.id, sets: 4, reps: 8, weight: 90 },
          });
          await prisma.workoutExercise.create({
            data: { workoutId: workout.id, exerciseId: dl.id, sets: 3, reps: 5, weight: 110 },
          });
          await prisma.workoutExercise.create({
            data: { workoutId: workout.id, exerciseId: exercises.find((e) => e.name === 'Plank Hold')!.id, sets: 3, reps: 1, weight: 0, duration: 60 },
          });
        }
      } else if (wType === 'cardio') {
        const run = exercises.find((e) => e.name === 'Running (Outdoor)')!;
        await prisma.workoutExercise.create({
          data: { workoutId: workout.id, exerciseId: run.id, sets: 1, reps: 1, weight: 0, duration: wDur * 60 },
        });
      } else if (wType === 'hiit') {
        const hiit = exercises.find((e) => e.name === 'HIIT Circuit')!;
        await prisma.workoutExercise.create({
          data: { workoutId: workout.id, exerciseId: hiit.id, sets: 3, reps: 15, weight: 0, duration: 30 * 60 },
        });
      }
    }
  }

  console.log('30 days of exercise, meal, sleep and water logs populated.');

  // 6. Create Goals
  await prisma.goal.create({
    data: {
      userId: user.id,
      type: 'weight',
      title: 'Reach 80 kg',
      description: 'Gradual weight loss goal by eating clean and weight training.',
      targetValue: 80.0,
      currentValue: 82.3,
      unit: 'kg',
      status: 'active',
      deadline: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
    },
  });

  await prisma.goal.create({
    data: {
      userId: user.id,
      type: 'workout_frequency',
      title: 'Log 4 workouts/week',
      description: 'Consistency is key. Gym visits on Monday, Wednesday, Friday, Saturday.',
      targetValue: 4,
      currentValue: 4,
      unit: 'workouts',
      status: 'completed',
    },
  });

  console.log('Active and completed goals seeded.');

  // 7. Create Achievements
  await prisma.achievement.create({
    data: {
      userId: user.id,
      type: 'streak',
      name: 'Consistent Champ',
      description: 'Logged meals, workouts, and water for 7 consecutive days.',
      icon: '🔥',
      earnedAt: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.achievement.create({
    data: {
      userId: user.id,
      type: 'pr',
      name: 'Plate Crusher',
      description: 'Hit a personal record of 100kg on Bench Press.',
      icon: '💪',
      earnedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
    },
  });

  console.log('Achievements seeded.');

  // 8. Create Notifications
  await prisma.notification.create({
    data: {
      userId: user.id,
      title: 'Weekly Goal Completed!',
      message: 'Awesome job! You met your goal of logging 4 workouts this week.',
      type: 'goal_milestone',
      read: false,
      createdAt: new Date(now.getTime() - 12 * 60 * 60 * 1000),
    },
  });

  await prisma.notification.create({
    data: {
      userId: user.id,
      title: 'Workout Reminder',
      message: "Time for your Wed leg day. Let's make it count!",
      type: 'workout_reminder',
      read: true,
      createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
    },
  });

  console.log('Notifications seeded.');
  console.log('FitPulse Seeding completed successfully!');
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
