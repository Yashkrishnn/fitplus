'use strict';

'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Apple, Plus, Trash, Coffee, Utensils, HelpCircle } from 'lucide-react';
import { toast } from 'sonner';
import Button from '@/components/ui/button';
import Card from '@/components/ui/card';
import LogMealModal from '@/components/features/dashboard/log-meal-modal';
import DonutChart from '@/components/charts/donut-chart';

interface Food {
  name: string;
  category: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize: string;
}

interface MealItem {
  id: string;
  quantity: number;
  food: Food;
}

interface Meal {
  id: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  date: string;
  notes: string | null;
  items: MealItem[];
}

export default function NutritionPage() {
  const queryClient = useQueryClient();
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [selectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Fetch meals logged for today
  const { data: meals = [], isLoading, error } = useQuery<Meal[]>({
    queryKey: ['meals-list', selectedDate],
    queryFn: async () => {
      const res = await fetch(`/api/nutrition/meals?date=${selectedDate}`);
      if (!res.ok) throw new Error('Failed to fetch meals');
      return res.json();
    },
  });

  // Delete meal mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/nutrition/meals/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete meal');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meals-list'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      toast.success('Meal deleted successfully');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to delete meal');
    },
  });

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <div className="skeleton" style={{ height: '80px', width: '300px' }} />
        <div className="skeleton skeleton-card" style={{ height: '240px' }} />
        <div className="skeleton skeleton-card" style={{ height: '240px' }} />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
        <h2 className="status-danger">Error loading nutrition details</h2>
      </div>
    );
  }

  // Calculate stats
  let totalCalories = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;

  meals.forEach((meal) => {
    meal.items.forEach((item) => {
      totalCalories += item.food.calories * item.quantity;
      totalProtein += item.food.protein * item.quantity;
      totalCarbs += item.food.carbs * item.quantity;
      totalFat += item.food.fat * item.quantity;
    });
  });

  const macroData = [
    { name: 'Protein', value: Math.round(totalProtein) },
    { name: 'Carbs', value: Math.round(totalCarbs) },
    { name: 'Fat', value: Math.round(totalFat) },
  ];

  const getMealIcon = (type: string) => {
    switch (type) {
      case 'breakfast':
        return <Coffee size={18} />;
      case 'lunch':
        return <Utensils size={18} />;
      case 'dinner':
        return <Utensils size={18} />;
      case 'snack':
        return <Apple size={18} />;
      default:
        return <HelpCircle size={18} />;
    }
  };

  const getMealHeaderColor = (type: string) => {
    switch (type) {
      case 'breakfast':
        return 'rgba(6, 182, 212, 0.15)';
      case 'lunch':
        return 'var(--accent-primary-light)';
      case 'dinner':
        return 'var(--accent-purple-light)';
      case 'snack':
        return 'var(--accent-emerald-light)';
      default:
        return 'var(--bg-elevated)';
    }
  };

  const getMealTextColor = (type: string) => {
    switch (type) {
      case 'breakfast':
        return 'var(--accent-cyan)';
      case 'lunch':
        return 'var(--accent-primary)';
      case 'dinner':
        return 'var(--accent-purple)';
      case 'snack':
        return 'var(--accent-emerald)';
      default:
        return 'var(--text-primary)';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Nutrition Tracker</h1>
          <p className="page-description">Log your daily meals, manage macro goals, and keep track of calories.</p>
        </div>
        <div className="page-header-right">
          <Button variant="primary" leftIcon={<Plus size={16} />} onClick={() => setIsLogOpen(true)}>
            Log Meal
          </Button>
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid-2">
        {/* Calories Progress Card */}
        <Card style={{ display: 'flex', flexDirection: 'column' }}>
          <div>
            <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600 }}>Daily Calories</h3>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
              Summary of calories consumed today
            </p>
          </div>
          <div style={{ margin: 'var(--space-8) 0', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--accent-primary)', lineHeight: 1 }}>
              {Math.round(totalCalories)}
            </div>
            <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', marginTop: '4px' }}>
              kcal consumed today
            </div>
          </div>
          <div
            style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--border-radius-md)',
              padding: 'var(--space-4)',
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              textAlign: 'center',
            }}
          >
            <div>
              <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Protein</span>
              <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, color: 'var(--accent-cyan)' }}>
                {Math.round(totalProtein)}g
              </div>
            </div>
            <div>
              <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Carbs</span>
              <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, color: 'var(--accent-amber)' }}>
                {Math.round(totalCarbs)}g
              </div>
            </div>
            <div>
              <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Fat</span>
              <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, color: 'var(--accent-rose)' }}>
                {Math.round(totalFat)}g
              </div>
            </div>
          </div>
        </Card>

        {/* Macros Chart */}
        <Card style={{ display: 'flex', flexDirection: 'column' }}>
          <div>
            <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600 }}>Macronutrient Ratio</h3>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
              Macro breakdown of logged food
            </p>
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '220px' }}>
            {totalCalories === 0 ? (
              <div style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)' }}>
                No meals logged today. Log a meal to see macro splits.
              </div>
            ) : (
              <DonutChart
                data={macroData}
                colors={['#06B6D4', '#F59E0B', '#F43F5E']}
                valueFormatter={(val) => `${val}g`}
              />
            )}
          </div>
        </Card>
      </div>

      {/* Logged Meals details */}
      <Card>
        <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600, marginBottom: 'var(--space-6)' }}>
          Meals History
        </h3>

        {meals.length === 0 ? (
          <div
            style={{
              padding: 'var(--space-12)',
              textAlign: 'center',
              color: 'var(--text-tertiary)',
              fontSize: 'var(--font-size-sm)',
              border: '1px dashed var(--border-color)',
              borderRadius: 'var(--border-radius-lg)',
            }}
          >
            No meals logged for today. Click &ldquo;Log Meal&rdquo; above to log your breakfast, lunch, or snack.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            {meals.map((meal) => {
              const mealCals = meal.items.reduce((sum, item) => sum + item.food.calories * item.quantity, 0);

              return (
                <div
                  key={meal.id}
                  style={{
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--border-radius-lg)',
                    overflow: 'hidden',
                  }}
                >
                  {/* Meal Block Header */}
                  <div
                    style={{
                      background: getMealHeaderColor(meal.type),
                      padding: 'var(--space-3) var(--space-4)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: getMealTextColor(meal.type) }}>
                      {getMealIcon(meal.type)}
                      <span style={{ fontWeight: 600, textTransform: 'capitalize', fontSize: 'var(--font-size-sm)' }}>
                        {meal.type}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {Math.round(mealCals)} kcal
                      </span>
                      <button
                        onClick={() => deleteMutation.mutate(meal.id)}
                        disabled={deleteMutation.isPending}
                        style={{ color: 'var(--accent-rose)', cursor: 'pointer', padding: '2px' }}
                      >
                        <Trash size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Meal Items List */}
                  <div style={{ padding: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                    {meal.items.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: 'var(--font-size-sm)',
                          borderBottom: '1px solid rgba(255, 255, 255, 0.03)',
                          paddingBottom: '8px',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 500 }}>{item.food.name}</div>
                          <div style={{ fontSize: '10px', color: 'var(--text-tertiary)' }}>
                            Qty: {item.quantity} • Serving: {item.food.servingSize}
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '16px', fontSize: 'var(--font-size-xs)' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>
                            {Math.round(item.food.calories * item.quantity)} kcal
                          </span>
                          <span style={{ color: 'var(--text-tertiary)', width: '60px', textAlign: 'right' }}>
                            P: {Math.round(item.food.protein * item.quantity)}g
                          </span>
                          <span style={{ color: 'var(--text-tertiary)', width: '60px', textAlign: 'right' }}>
                            C: {Math.round(item.food.carbs * item.quantity)}g
                          </span>
                          <span style={{ color: 'var(--text-tertiary)', width: '60px', textAlign: 'right' }}>
                            F: {Math.round(item.food.fat * item.quantity)}g
                          </span>
                        </div>
                      </div>
                    ))}
                    {meal.notes && (
                      <div
                        style={{
                          fontSize: '11px',
                          color: 'var(--text-secondary)',
                          background: 'var(--bg-input)',
                          padding: 'var(--space-2) var(--space-3)',
                          borderRadius: 'var(--border-radius-sm)',
                          marginTop: 'var(--space-2)',
                          fontStyle: 'italic',
                        }}
                      >
                        Note: &ldquo;{meal.notes}&rdquo;
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <LogMealModal isOpen={isLogOpen} onClose={() => setIsLogOpen(false)} />
    </div>
  );
}
