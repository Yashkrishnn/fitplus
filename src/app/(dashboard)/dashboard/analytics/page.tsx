'use strict';

'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar } from 'lucide-react';
import Card from '@/components/ui/card';
import Heatmap from '@/components/charts/heatmap';
import DonutChart from '@/components/charts/donut-chart';
import BarChart from '@/components/charts/bar-chart';

interface HeatmapDataItem {
  date: string;
  value: number;
}

interface WorkoutItem {
  id: string;
  type: string;
  duration: number;
}

export default function AnalyticsPage() {
  const currentYear = new Date().getFullYear();

  // Fetch heatmap data
  const { data: heatmapData = [], isLoading: isHeatmapLoading, error: heatmapError } = useQuery<HeatmapDataItem[]>({
    queryKey: ['workouts-analytics-heatmap'],
    queryFn: async () => {
      const res = await fetch('/api/analytics/workouts');
      if (!res.ok) throw new Error('Failed to fetch heatmap data');
      return res.json();
    },
  });

  // Fetch workouts list for breakdown summaries
  const { data: workouts = [], isLoading: isWorkoutsLoading } = useQuery<WorkoutItem[]>({
    queryKey: ['workouts-list'],
    queryFn: async () => {
      const res = await fetch('/api/workouts');
      if (!res.ok) throw new Error('Failed to fetch workouts');
      return res.json();
    },
  });

  const isLoading = isHeatmapLoading || isWorkoutsLoading;

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <div className="skeleton" style={{ height: '80px', width: '300px' }} />
        <div className="skeleton skeleton-card" style={{ height: '320px' }} />
      </div>
    );
  }

  if (heatmapError) {
    return (
      <div style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
        <h2 className="status-danger">Error loading analytics</h2>
      </div>
    );
  }

  // Calculate categorical breakdown
  const workoutTypeCounts = new Map<string, number>();
  const workoutTypeDurations = new Map<string, number>();

  workouts.forEach((w) => {
    const type = w.type.charAt(0).toUpperCase() + w.type.slice(1);
    workoutTypeCounts.set(type, (workoutTypeCounts.get(type) || 0) + 1);
    workoutTypeDurations.set(type, (workoutTypeDurations.get(type) || 0) + w.duration);
  });

  const countBreakdown = Array.from(workoutTypeCounts.entries()).map(([name, value]) => ({
    name,
    value,
  }));

  const durationBreakdown = Array.from(workoutTypeDurations.entries()).map(([name, value]) => ({
    name,
    duration: value,
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      {/* Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Analytics & Insights</h1>
          <p className="page-description">Detailed charts of your workout frequency, intensity splits, and consistency trends.</p>
        </div>
      </div>

      {/* Heatmap Section */}
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-6)' }}>
          <div>
            <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600 }}>Workout Consistency ({currentYear})</h3>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
              Visual contribution map showing days you logged exercise
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
            <Calendar size={14} />
            <span>{heatmapData.length} active days logged</span>
          </div>
        </div>

        <Heatmap data={heatmapData} year={currentYear} />
      </Card>

      {/* Grid: Type Breakdown and Duration Metrics */}
      <div className="grid-2">
        {/* Workout Category Distribution */}
        <Card style={{ display: 'flex', flexDirection: 'column' }}>
          <div>
            <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600 }}>Training Type Breakdown</h3>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
              Number of training sessions by type
            </p>
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '260px' }}>
            {countBreakdown.length === 0 ? (
              <div style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)' }}>
                No training logs available. Log workouts to generate analytics.
              </div>
            ) : (
              <DonutChart data={countBreakdown} valueFormatter={(val) => `${val} workouts`} />
            )}
          </div>
        </Card>

        {/* Workout Durations BarChart */}
        <Card>
          <div style={{ marginBottom: 'var(--space-6)' }}>
            <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600 }}>Total Duration by Type</h3>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
              Cumulative training duration in minutes
            </p>
          </div>
          {durationBreakdown.length === 0 ? (
            <div style={{ height: '260px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)' }}>
              No duration data available.
            </div>
          ) : (
            <BarChart
              data={durationBreakdown}
              dataKey="duration"
              category="Duration"
              color="#06B6D4"
              valueFormatter={(val) => `${val} mins`}
            />
          )}
        </Card>
      </div>
    </div>
  );
}
