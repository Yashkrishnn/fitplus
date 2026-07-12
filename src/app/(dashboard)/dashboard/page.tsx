'use strict';

'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import {
  Flame,
  Plus,
  Dumbbell,
  Apple,
  Droplet,
  TrendingUp,
  Activity,
  PlusCircle,
} from 'lucide-react';
import { toast } from 'sonner';

import Card from '@/components/ui/card';
import Button from '@/components/ui/button';
import AreaChart from '@/components/charts/area-chart';
import DonutChart from '@/components/charts/donut-chart';

import LogWeightModal from '@/components/features/dashboard/log-weight-modal';
import LogMealModal from '@/components/features/dashboard/log-meal-modal';
import LogWorkoutModal from '@/components/features/dashboard/log-workout-modal';

interface DashboardStats {
  summary: {
    workoutsCount: number;
    workoutsGoal: number;
    caloriesBurned: number;
    caloriesConsumedToday: number;
    caloriesGoal: number;
    waterToday: number;
    waterGoal: number;
    sleepToday: number;
    sleepGoal: number;
    weight: number | null;
    streak: number;
  };
  macros: {
    protein: number;
    carbs: number;
    fat: number;
  };
  weeklyTrend: {
    name: string;
    burned: number;
    consumed: number;
    dateStr: string;
  }[];
  activityFeed: {
    id: string;
    type: 'workout' | 'meal' | 'metric';
    title: string;
    subtitle: string;
    date: string;
  }[];
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  // Modal open states
  const [isWeightOpen, setIsWeightOpen] = useState(false);
  const [isMealOpen, setIsMealOpen] = useState(false);
  const [isWorkoutOpen, setIsWorkoutOpen] = useState(false);

  // Fetch dashboard stats
  const { data, isLoading, error } = useQuery<DashboardStats>({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const res = await fetch('/api/analytics/dashboard');
      if (!res.ok) throw new Error('Failed to fetch dashboard stats');
      return res.json();
    },
  });

  // Log water quick action
  const incrementWaterMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/nutrition/water', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ glasses: 1 }),
      });
      if (!res.ok) throw new Error('Failed to log water');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      toast.success('Logged 1 glass of water! 💧');
    },
    onError: () => {
      toast.error('Failed to log water intake');
    },
  });

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <div className="skeleton" style={{ height: '80px', width: '300px' }} />
        <div className="grid-4">
          <div className="skeleton skeleton-card" style={{ height: '140px' }} />
          <div className="skeleton skeleton-card" style={{ height: '140px' }} />
          <div className="skeleton skeleton-card" style={{ height: '140px' }} />
          <div className="skeleton skeleton-card" style={{ height: '140px' }} />
        </div>
        <div className="grid-2">
          <div className="skeleton skeleton-card" style={{ height: '360px' }} />
          <div className="skeleton skeleton-card" style={{ height: '360px' }} />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
        <h2 className="status-danger">Error loading dashboard</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
          Please try refreshing the page or check your connection.
        </p>
      </div>
    );
  }

  const { summary, macros, weeklyTrend, activityFeed } = data;

  const macroData = [
    { name: 'Protein', value: macros.protein },
    { name: 'Carbs', value: macros.carbs },
    { name: 'Fat', value: macros.fat },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      {/* Header Row */}
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Hello, {session?.user?.name || 'Athlete'}</h1>
          <p className="page-description">Here is your health & fitness overview for today.</p>
        </div>

        {/* Quick Actions Panel */}
        <div className="page-header-right">
          <Button variant="secondary" leftIcon={<PlusCircle size={16} />} onClick={() => setIsWeightOpen(true)}>
            Log Metrics
          </Button>
          <Button variant="secondary" leftIcon={<Apple size={16} />} onClick={() => setIsMealOpen(true)}>
            Log Meal
          </Button>
          <Button variant="primary" leftIcon={<Dumbbell size={16} />} onClick={() => setIsWorkoutOpen(true)}>
            Log Workout
          </Button>
        </div>
      </div>

      {/* Summary Cards Grid */}
      <div className="grid-4">
        {/* Streak Card */}
        <Card className="stat-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="stat-card-icon" style={{ background: 'var(--accent-amber-light)', color: 'var(--accent-amber)' }}>
            <Flame size={24} />
          </div>
          <span className="stat-card-value">{summary.streak} Days</span>
          <span className="stat-card-label">Current Active Streak</span>
          {summary.streak > 0 && (
            <div className="stat-card-change positive">Keep it up! 🔥</div>
          )}
        </Card>

        {/* Workouts logged this week */}
        <Card className="stat-card">
          <div className="stat-card-icon" style={{ background: 'var(--accent-primary-light)', color: 'var(--accent-primary)' }}>
            <Dumbbell size={24} />
          </div>
          <span className="stat-card-value">
            {summary.workoutsCount} / {summary.workoutsGoal}
          </span>
          <span className="stat-card-label">Weekly Workouts Completed</span>
          <div style={{ marginTop: 'var(--space-3)' }}>
            <div className="progress-bar">
              <div
                className="progress-bar-fill"
                style={{
                  width: `${Math.min(100, (summary.workoutsCount / summary.workoutsGoal) * 100)}%`,
                }}
              />
            </div>
          </div>
        </Card>

        {/* Calorie Progress Card */}
        <Card className="stat-card">
          <div className="stat-card-icon" style={{ background: 'var(--accent-rose-light)', color: 'var(--accent-rose)' }}>
            <TrendingUp size={24} />
          </div>
          <span className="stat-card-value">
            {summary.caloriesConsumedToday} / {summary.caloriesGoal}
          </span>
          <span className="stat-card-label">Daily Calorie Balance (kcal)</span>
          <div style={{ marginTop: 'var(--space-3)' }}>
            <div className="progress-bar">
              <div
                className={`progress-bar-fill ${
                  summary.caloriesConsumedToday > summary.caloriesGoal ? 'danger' : 'success'
                }`}
                style={{
                  width: `${Math.min(100, (summary.caloriesConsumedToday / summary.caloriesGoal) * 100)}%`,
                }}
              />
            </div>
          </div>
        </Card>

        {/* Water Logged Card */}
        <Card className="stat-card">
          <div
            style={{
              position: 'absolute',
              top: 'var(--space-4)',
              right: 'var(--space-4)',
            }}
          >
            <button
              onClick={() => incrementWaterMutation.mutate()}
              disabled={incrementWaterMutation.isPending}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--accent-primary)',
                cursor: 'pointer',
              }}
            >
              <Plus size={16} />
            </button>
          </div>

          <div className="stat-card-icon" style={{ background: 'rgba(6, 182, 212, 0.15)', color: 'var(--accent-cyan)' }}>
            <Droplet size={24} />
          </div>
          <span className="stat-card-value">
            {summary.waterToday} / {summary.waterGoal}
          </span>
          <span className="stat-card-label">Glasses of Water Logged</span>
          <div style={{ marginTop: 'var(--space-3)' }}>
            <div className="progress-bar">
              <div
                className="progress-bar-fill"
                style={{
                  background: 'var(--accent-cyan)',
                  width: `${Math.min(100, (summary.waterToday / summary.waterGoal) * 100)}%`,
                }}
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Main Grid: Weekly Trends and Macro Splits */}
      <div className="grid-2">
        {/* Weekly Trend Chart */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-6)' }}>
            <div>
              <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600 }}>Weekly Trends</h3>
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
                Compare calorie intake vs burned calories
              </p>
            </div>
            <div style={{ display: 'flex', gap: '16px', fontSize: 'var(--font-size-xs)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3B82F6' }} />
                <span>Consumed</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981' }} />
                <span>Burned</span>
              </div>
            </div>
          </div>
          <AreaChart
            data={weeklyTrend}
            dataKey="consumed"
            category="Consumed"
            xAxisKey="name"
            colors={['#3B82F6', '#06B6D4']}
            valueFormatter={(val) => `${val} kcal`}
          />
        </Card>

        {/* Macro Distribution Donut Chart */}
        <Card style={{ display: 'flex', flexDirection: 'column' }}>
          <div>
            <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600 }}>Daily Macronutrients</h3>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
              Protein, carbs, and fat split logged today
            </p>
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '260px' }}>
            {macros.protein === 0 && macros.carbs === 0 && macros.fat === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)' }}>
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

      {/* Row 3: Recent Activity Feed and Metrics Details */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-6)' }} className="grid-2">
        {/* Activity Feed */}
        <Card>
          <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600, marginBottom: 'var(--space-6)' }}>
            Recent Activity
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {activityFeed.length === 0 ? (
              <div
                style={{
                  padding: 'var(--space-8)',
                  textAlign: 'center',
                  color: 'var(--text-tertiary)',
                  fontSize: 'var(--font-size-sm)',
                }}
              >
                No logged activity yet. Go log a workout or meal!
              </div>
            ) : (
              activityFeed.map((activity) => (
                <div
                  key={activity.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: 'var(--space-3) var(--space-4)',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--border-radius-md)',
                    transition: 'all var(--transition-fast)',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--border-color-hover)')}
                  onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border-color)')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: 'var(--border-radius-md)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background:
                          activity.type === 'workout'
                            ? 'var(--accent-primary-light)'
                            : activity.type === 'meal'
                            ? 'var(--accent-emerald-light)'
                            : 'rgba(245, 158, 11, 0.15)',
                        color:
                          activity.type === 'workout'
                            ? 'var(--accent-primary)'
                            : activity.type === 'meal'
                            ? 'var(--accent-emerald)'
                            : 'var(--accent-amber)',
                      }}
                    >
                      {activity.type === 'workout' ? (
                        <Dumbbell size={18} />
                      ) : activity.type === 'meal' ? (
                        <Apple size={18} />
                      ) : (
                        <Activity size={18} />
                      )}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>{activity.title}</div>
                      <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
                        {activity.subtitle}
                      </div>
                    </div>
                  </div>

                  <span style={{ fontSize: '10px', color: 'var(--text-tertiary)' }}>
                    {new Date(activity.date).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Static Health Insights */}
        <Card style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
            Health Insights
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', flex: 1 }}>
            {summary.weight && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: 'var(--space-3) 0',
                  borderBottom: '1px solid var(--border-color)',
                }}
              >
                <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>Current Weight</span>
                <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600 }}>{summary.weight} kg</span>
              </div>
            )}

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: 'var(--space-3) 0',
                borderBottom: '1px solid var(--border-color)',
              }}
            >
              <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>Sleep Quality</span>
              <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, color: 'var(--accent-emerald)' }}>
                {summary.sleepToday >= 7 ? 'Optimal' : 'Needs Focus'}
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: 'var(--space-3) 0',
              }}
            >
              <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>Hydration Status</span>
              <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, color: 'var(--accent-cyan)' }}>
                {summary.waterToday >= summary.waterGoal ? 'Excellent' : 'Incomplete'}
              </span>
            </div>

            <div
              style={{
                background: 'var(--bg-input)',
                borderRadius: 'var(--border-radius-md)',
                padding: 'var(--space-4)',
                fontSize: 'var(--font-size-xs)',
                lineHeight: 1.5,
                color: 'var(--text-secondary)',
                marginTop: 'var(--space-4)',
                borderLeft: '3px solid var(--accent-primary)',
              }}
            >
              <strong>Tip of the Day:</strong> Consuming adequate protein within 2 hours after your strength workouts
              aids muscle tissue repair and speeds up recovery.
            </div>
          </div>
        </Card>
      </div>

      {/* Logging Modals */}
      <LogWeightModal isOpen={isWeightOpen} onClose={() => setIsWeightOpen(false)} />
      <LogMealModal isOpen={isMealOpen} onClose={() => setIsMealOpen(false)} />
      <LogWorkoutModal isOpen={isWorkoutOpen} onClose={() => setIsWorkoutOpen(false)} />
    </div>
  );
}
