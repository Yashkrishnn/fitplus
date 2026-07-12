'use strict';

'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash, CheckCircle2, X } from 'lucide-react';
import { toast } from 'sonner';
import Button from '@/components/ui/button';
import Card from '@/components/ui/card';
import Input from '@/components/ui/input';

interface Goal {
  id: string;
  type: 'weight' | 'workout_frequency' | 'calorie' | 'water' | 'custom';
  title: string;
  description: string | null;
  targetValue: number;
  currentValue: number;
  unit: string;
  deadline: string | null;
  status: 'active' | 'completed' | 'paused' | 'failed';
}

export default function GoalsPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New goal form state
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'weight' | 'workout_frequency' | 'calorie' | 'water' | 'custom'>('custom');
  const [description, setDescription] = useState('');
  const [targetValue, setTargetValue] = useState('');
  const [unit, setUnit] = useState('workouts');
  const [deadline, setDeadline] = useState('');

  // Fetch all goals
  const { data: goals = [], isLoading, error } = useQuery<Goal[]>({
    queryKey: ['goals-list'],
    queryFn: async () => {
      const res = await fetch('/api/goals');
      if (!res.ok) throw new Error('Failed to fetch goals');
      return res.json();
    },
  });

  // Create goal mutation
  const createMutation = useMutation({
    mutationFn: async (data: {
      title: string;
      type: string;
      description?: string;
      targetValue: number;
      unit: string;
      deadline: string | null;
    }) => {
      const res = await fetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to create goal');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals-list'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      toast.success('Goal created successfully!');
      setIsModalOpen(false);
      // Clear form
      setTitle('');
      setDescription('');
      setTargetValue('');
      setDeadline('');
    },
  });

  // Increment current value mutation
  const updateProgressMutation = useMutation({
    mutationFn: async ({ id, currentValue }: { id: string; currentValue: number }) => {
      const res = await fetch(`/api/goals/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentValue }),
      });
      if (!res.ok) throw new Error('Failed to update progress');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals-list'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      toast.success('Goal progress updated!');
    },
  });

  // Delete goal mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/goals/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete goal');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals-list'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      toast.success('Goal deleted');
    },
  });

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <div className="skeleton" style={{ height: '80px', width: '300px' }} />
        <div className="skeleton skeleton-card" style={{ height: '240px' }} />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
        <h2 className="status-danger">Error loading goals</h2>
      </div>
    );
  }

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !targetValue) {
      toast.error('Please fill out all required fields');
      return;
    }
    createMutation.mutate({
      title,
      type,
      description,
      targetValue: Number(targetValue),
      unit,
      deadline: deadline || null,
    });
  };

  const handleIncrement = (goal: Goal) => {
    const nextVal = goal.currentValue + 1;
    if (nextVal > goal.targetValue) return;
    updateProgressMutation.mutate({ id: goal.id, currentValue: nextVal });
  };

  const activeGoals = goals.filter((g) => g.status === 'active');
  const completedGoals = goals.filter((g) => g.status === 'completed');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Personal Goals</h1>
          <p className="page-description">Set daily and weekly goals for weight, workouts, calorie balance, and hydration.</p>
        </div>
        <div className="page-header-right">
          <Button variant="primary" leftIcon={<Plus size={16} />} onClick={() => setIsModalOpen(true)}>
            Set Goal
          </Button>
        </div>
      </div>

      {/* Grid: Active vs Completed */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-6)' }} className="grid-2">
        {/* Active Goals */}
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600 }}>Active Goals</h3>

          {activeGoals.length === 0 ? (
            <div style={{ padding: 'var(--space-12)', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)' }}>
              No active goals found. Set a goal above to challenge yourself!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              {activeGoals.map((g) => {
                const percent = Math.min(100, Math.round((g.currentValue / g.targetValue) * 100));
                return (
                  <div
                    key={g.id}
                    style={{
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--border-radius-lg)',
                      padding: 'var(--space-4)',
                      background: 'var(--bg-input)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-2)' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span className="badge badge-primary" style={{ textTransform: 'capitalize' }}>
                            {g.type}
                          </span>
                          <span style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>{g.title}</span>
                        </div>
                        {g.description && (
                          <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)', marginTop: '4px' }}>
                            {g.description}
                          </p>
                        )}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <button
                          onClick={() => handleIncrement(g)}
                          disabled={updateProgressMutation.isPending || g.currentValue >= g.targetValue}
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            background: 'var(--bg-secondary)',
                            border: '1px solid var(--border-color)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'var(--accent-primary)',
                            cursor: 'pointer',
                          }}
                        >
                          <Plus size={14} />
                        </button>
                        <button
                          onClick={() => deleteMutation.mutate(g.id)}
                          style={{ color: 'var(--accent-rose)', cursor: 'pointer', padding: '4px' }}
                        >
                          <Trash size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Progress Bar details */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                      <span>Progress: {percent}%</span>
                      <span>
                        {g.currentValue} / {g.targetValue} {g.unit}
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-bar-fill" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Completed Goals */}
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600 }}>Completed Goals</h3>

          {completedGoals.length === 0 ? (
            <div style={{ padding: 'var(--space-8)', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)' }}>
              No completed goals yet. Smash your targets to log achievements!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {completedGoals.map((g) => (
                <div
                  key={g.id}
                  style={{
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--border-radius-md)',
                    padding: 'var(--space-3)',
                    background: 'rgba(16, 185, 129, 0.03)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={16} style={{ color: 'var(--accent-emerald)', flexShrink: 0 }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 'var(--font-size-xs)', textDecoration: 'line-through', color: 'var(--text-secondary)' }}>
                        {g.title}
                      </div>
                      <div style={{ fontSize: '9px', color: 'var(--text-tertiary)' }}>
                        Target: {g.targetValue} {g.unit}
                      </div>
                    </div>
                  </div>
                  <button onClick={() => deleteMutation.mutate(g.id)} style={{ color: 'var(--accent-rose)', cursor: 'pointer', padding: '4px' }}>
                    <Trash size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Set Goal Modal */}
      {isModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Set New Goal</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateGoal}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <Input
                  label="Goal Title"
                  placeholder="e.g. Run 10km, Reach 75kg weight"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                  <div>
                    <label className="input-label" style={{ marginBottom: 'var(--space-2)', display: 'block' }}>Type</label>
                    <select value={type} onChange={(e) => setType(e.target.value as Goal['type'])} className="input-field" style={{ width: '100%' }}>
                      <option value="workout_frequency">Workouts Frequency</option>
                      <option value="weight">Body Weight</option>
                      <option value="calorie">Daily Calorie Balance</option>
                      <option value="water">Daily Water Intake</option>
                      <option value="custom">Custom Goal</option>
                    </select>
                  </div>

                  <Input
                    label="Target Value"
                    type="number"
                    placeholder="e.g. 5, 2000"
                    value={targetValue}
                    onChange={(e) => setTargetValue(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                  <Input
                    label="Unit"
                    placeholder="e.g. workouts, kg, glasses, kcal"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    required
                  />

                  <Input
                    label="Deadline"
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                  />
                </div>

                <div>
                  <label className="input-label" style={{ marginBottom: 'var(--space-2)', display: 'block' }}>Description (optional)</label>
                  <textarea
                    placeholder="Describe what you want to achieve or why..."
                    className="input-field"
                    style={{ width: '100%', height: '80px', resize: 'vertical' }}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" isLoading={createMutation.isPending}>
                  Set Goal
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
