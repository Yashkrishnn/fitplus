'use strict';

'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Scale, Plus, Calendar, Activity, Info } from 'lucide-react';
import Button from '@/components/ui/button';
import Card from '@/components/ui/card';
import LineChart from '@/components/charts/line-chart';
import LogWeightModal from '@/components/features/dashboard/log-weight-modal';

interface BodyMetric {
  id: string;
  weight: number | null;
  bodyFat: number | null;
  bmi: number | null;
  waist: number | null;
  chest: number | null;
  arms: number | null;
  hips: number | null;
  thighs: number | null;
  date: string;
}

export default function BodyMetricsPage() {
  const [isLogOpen, setIsLogOpen] = useState(false);

  // Fetch metrics history
  const { data: metrics = [], isLoading, error } = useQuery<BodyMetric[]>({
    queryKey: ['body-metrics'],
    queryFn: async () => {
      const res = await fetch('/api/body-metrics');
      if (!res.ok) throw new Error('Failed to fetch body metrics');
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <div className="skeleton" style={{ height: '80px', width: '300px' }} />
        <div className="skeleton skeleton-card" style={{ height: '360px' }} />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
        <h2 className="status-danger">Error loading body metrics</h2>
      </div>
    );
  }

  // Formatting data for Recharts LineChart
  // We reverse the array to show chronological order (left to right)
  const chartData = [...metrics]
    .reverse()
    .filter((m) => m.weight !== null)
    .map((m) => ({
      name: new Date(m.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      Weight: m.weight as number,
      dateVal: m.date,
    }));

  const latest = metrics[0] || null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Body Metrics & Weight Tracker</h1>
          <p className="page-description">Monitor your weight trends, body composition, and body measurements.</p>
        </div>
        <div className="page-header-right">
          <Button variant="primary" leftIcon={<Plus size={16} />} onClick={() => setIsLogOpen(true)}>
            Log Metrics
          </Button>
        </div>
      </div>

      {/* Overview stats cards */}
      {latest && (
        <div className="grid-3">
          {/* Weight Card */}
          <Card className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
            <div className="stat-card-icon" style={{ background: 'var(--accent-primary-light)', color: 'var(--accent-primary)' }}>
              <Scale size={24} />
            </div>
            <div>
              <div className="stat-card-value">{latest.weight ? `${latest.weight} kg` : '--'}</div>
              <div className="stat-card-label">Current Weight</div>
            </div>
          </Card>

          {/* Body Fat Card */}
          <Card className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
            <div className="stat-card-icon" style={{ background: 'var(--accent-rose-light)', color: 'var(--accent-rose)' }}>
              <Activity size={24} />
            </div>
            <div>
              <div className="stat-card-value">{latest.bodyFat ? `${latest.bodyFat} %` : '--'}</div>
              <div className="stat-card-label">Body Fat Percentage</div>
            </div>
          </Card>

          {/* BMI Card */}
          <Card className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
            <div className="stat-card-icon" style={{ background: 'var(--accent-emerald-light)', color: 'var(--accent-emerald)' }}>
              <Info size={24} />
            </div>
            <div>
              <div className="stat-card-value">{latest.bmi ? latest.bmi : '--'}</div>
              <div className="stat-card-label">Body Mass Index (BMI)</div>
            </div>
          </Card>
        </div>
      )}

      {/* Main Grid: Chart and Calculator */}
      <div className="grid-2">
        {/* Weight Progression LineChart */}
        <Card>
          <div style={{ marginBottom: 'var(--space-6)' }}>
            <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600 }}>Weight Trend</h3>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
              Progression line chart of your logged weight
            </p>
          </div>
          {chartData.length === 0 ? (
            <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)' }}>
              Log weight metrics to generate weight charts
            </div>
          ) : (
            <LineChart
              data={chartData}
              dataKey="Weight"
              category="Weight"
              color="#3B82F6"
              valueFormatter={(val) => `${val} kg`}
            />
          )}
        </Card>

        {/* BMI Calculator Details Widget */}
        <Card style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
            BMI Classification
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', flex: 1, justifyContent: 'center' }}>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Body Mass Index (BMI) is a simple calculation using a person&apos;s height and weight. The formula is
              BMI = kg/m², where kg is weight in kilograms and m² is height in meters squared.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', marginTop: 'var(--space-2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--font-size-xs)', padding: 'var(--space-2)', borderRadius: 'var(--border-radius-sm)', background: latest?.bmi && latest.bmi < 18.5 ? 'rgba(59, 130, 246, 0.1)' : 'transparent' }}>
                <span style={{ color: latest?.bmi && latest.bmi < 18.5 ? 'var(--accent-primary)' : 'inherit' }}>Underweight</span>
                <span>&lt; 18.5</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--font-size-xs)', padding: 'var(--space-2)', borderRadius: 'var(--border-radius-sm)', background: latest?.bmi && latest.bmi >= 18.5 && latest.bmi < 25 ? 'rgba(16, 185, 129, 0.1)' : 'transparent' }}>
                <span style={{ color: latest?.bmi && latest.bmi >= 18.5 && latest.bmi < 25 ? 'var(--accent-emerald)' : 'inherit' }}>Normal weight</span>
                <span>18.5 &ndash; 24.9</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--font-size-xs)', padding: 'var(--space-2)', borderRadius: 'var(--border-radius-sm)', background: latest?.bmi && latest.bmi >= 25 && latest.bmi < 30 ? 'rgba(245, 158, 11, 0.1)' : 'transparent' }}>
                <span style={{ color: latest?.bmi && latest.bmi >= 25 && latest.bmi < 30 ? 'var(--accent-amber)' : 'inherit' }}>Overweight</span>
                <span>25.0 &ndash; 29.9</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--font-size-xs)', padding: 'var(--space-2)', borderRadius: 'var(--border-radius-sm)', background: latest?.bmi && latest.bmi >= 30 ? 'rgba(244, 63, 94, 0.1)' : 'transparent' }}>
                <span style={{ color: latest?.bmi && latest.bmi >= 30 ? 'var(--accent-rose)' : 'inherit' }}>Obesity</span>
                <span>&ge; 30.0</span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Historical logs table */}
      <Card>
        <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600, marginBottom: 'var(--space-6)' }}>
          Measurements History
        </h3>

        {metrics.length === 0 ? (
          <div style={{ padding: 'var(--space-8)', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)' }}>
            No metrics logs found. Click &ldquo;Log Metrics&rdquo; above to log your first weight.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Weight (kg)</th>
                  <th>Body Fat (%)</th>
                  <th>BMI</th>
                  <th>Waist (cm)</th>
                  <th>Chest (cm)</th>
                  <th>Arms (cm)</th>
                  <th>Hips (cm)</th>
                  <th>Thighs (cm)</th>
                </tr>
              </thead>
              <tbody>
                {metrics.map((m) => (
                  <tr key={m.id}>
                    <td style={{ fontWeight: 500, whiteSpace: 'nowrap' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Calendar size={14} style={{ color: 'var(--text-tertiary)' }} />
                        {new Date(m.date).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </td>
                    <td>{m.weight ? `${m.weight} kg` : '--'}</td>
                    <td>{m.bodyFat ? `${m.bodyFat} %` : '--'}</td>
                    <td style={{ fontWeight: 600 }}>{m.bmi ? m.bmi : '--'}</td>
                    <td>{m.waist ? `${m.waist} cm` : '--'}</td>
                    <td>{m.chest ? `${m.chest} cm` : '--'}</td>
                    <td>{m.arms ? `${m.arms} cm` : '--'}</td>
                    <td>{m.hips ? `${m.hips} cm` : '--'}</td>
                    <td>{m.thighs ? `${m.thighs} cm` : '--'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <LogWeightModal isOpen={isLogOpen} onClose={() => setIsLogOpen(false)} />
    </div>
  );
}
