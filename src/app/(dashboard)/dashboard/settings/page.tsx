'use strict';

'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Shield, User, Heart } from 'lucide-react';
import Card from '@/components/ui/card';
import Input from '@/components/ui/input';
import Button from '@/components/ui/button';

const settingsSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  dailyCalorieGoal: z.number().int().positive('Goal must be positive'),
  dailyWaterGoal: z.number().int().positive('Goal must be positive'),
  weeklyWorkoutGoal: z.number().int().positive('Goal must be positive'),
  unitSystem: z.enum(['metric', 'imperial']),
});

type SettingsValues = z.infer<typeof settingsSchema>;

export default function SettingsPage() {
  const queryClient = useQueryClient();

  // Fetch current settings
  const { data: user, isLoading } = useQuery({
    queryKey: ['user-settings'],
    queryFn: async () => {
      const res = await fetch('/api/user/settings');
      if (!res.ok) throw new Error('Failed to fetch settings');
      return res.json();
    },
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
  });

  // Populate values when loaded
  useEffect(() => {
    if (user) {
      setValue('name', user.name);
      setValue('dailyCalorieGoal', user.dailyCalorieGoal);
      setValue('dailyWaterGoal', user.dailyWaterGoal);
      setValue('weeklyWorkoutGoal', user.weeklyWorkoutGoal);
      setValue('unitSystem', user.unitSystem);
    }
  }, [user, setValue]);

  const mutation = useMutation({
    mutationFn: async (data: SettingsValues) => {
      const res = await fetch('/api/user/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update settings');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-settings'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      toast.success('Settings updated successfully! ⚙️');
    },
    onError: () => {
      toast.error('Failed to save settings changes');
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

  const onSubmit = (data: SettingsValues) => {
    mutation.mutate(data);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      {/* Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Profile Settings</h1>
          <p className="page-description">Configure your fitness targets, personal details, and app preferences.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 'var(--space-6)' }} className="grid-2">
        {/* Navigation Sidebar panel */}
        <Card style={{ height: 'fit-content' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: 'var(--space-3) var(--space-4)',
                borderRadius: 'var(--border-radius-md)',
                background: 'var(--bg-hover)',
                fontWeight: 600,
                color: 'var(--accent-primary)',
              }}
            >
              <User size={18} />
              <span>Personal Targets</span>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: 'var(--space-3) var(--space-4)',
                borderRadius: 'var(--border-radius-md)',
                color: 'var(--text-secondary)',
              }}
            >
              <Shield size={18} />
              <span>Security</span>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: 'var(--space-3) var(--space-4)',
                borderRadius: 'var(--border-radius-md)',
                color: 'var(--text-secondary)',
              }}
            >
              <Heart size={18} />
              <span>Integrations</span>
            </div>
          </div>
        </Card>

        {/* Main Settings Form */}
        <Card>
          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600 }}>Personal Info</h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }} className="grid-2">
              <Input
                label="Full Name"
                error={errors.name?.message}
                disabled={mutation.isPending}
                {...register('name')}
              />

              <div>
                <label className="input-label" style={{ marginBottom: 'var(--space-2)', display: 'block' }}>Email Address</label>
                <input
                  type="email"
                  className="input-field"
                  disabled
                  value={user?.email || ''}
                  style={{ opacity: 0.5, cursor: 'not-allowed', width: '100%' }}
                />
              </div>
            </div>

            <div className="dropdown-divider" />
            <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600 }}>Fitness Goals & Targets</h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-4)' }} className="grid-3">
              <Input
                label="Daily Calorie Goal (kcal)"
                type="number"
                error={errors.dailyCalorieGoal?.message}
                disabled={mutation.isPending}
                {...register('dailyCalorieGoal', { valueAsNumber: true })}
              />

              <Input
                label="Daily Water Goal (glasses)"
                type="number"
                error={errors.dailyWaterGoal?.message}
                disabled={mutation.isPending}
                {...register('dailyWaterGoal', { valueAsNumber: true })}
              />

              <Input
                label="Weekly Workout Goal (frequency)"
                type="number"
                error={errors.weeklyWorkoutGoal?.message}
                disabled={mutation.isPending}
                {...register('weeklyWorkoutGoal', { valueAsNumber: true })}
              />
            </div>

            <div className="dropdown-divider" />
            <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600 }}>App Preferences</h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }} className="grid-2">
              <div>
                <label className="input-label" style={{ marginBottom: 'var(--space-2)', display: 'block' }}>Unit System</label>
                <select
                  className="input-field"
                  style={{ width: '100%' }}
                  disabled={mutation.isPending}
                  {...register('unitSystem')}
                >
                  <option value="metric">Metric (kg, cm, km)</option>
                  <option value="imperial">Imperial (lbs, in, miles)</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--space-4)' }}>
              <Button type="submit" variant="primary" isLoading={mutation.isPending}>
                Save Changes
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
