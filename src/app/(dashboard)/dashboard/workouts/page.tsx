'use strict';

'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Dumbbell, Plus, Trash, Calendar, Clock, Flame, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import Button from '@/components/ui/button';
import Card from '@/components/ui/card';
import LogWorkoutModal from '@/components/features/dashboard/log-workout-modal';

interface WorkoutExercise {
  id: string;
  sets: number | null;
  reps: number | null;
  weight: number | null;
  exercise: {
    name: string;
    category: string;
    muscleGroup: string;
  };
}

interface Workout {
  id: string;
  name: string;
  type: string;
  duration: number;
  caloriesBurned: number;
  intensity: string;
  notes: string | null;
  date: string;
  exercises: WorkoutExercise[];
}

export default function WorkoutsPage() {
  const queryClient = useQueryClient();
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null);

  // Fetch all workouts
  const { data: workouts = [], isLoading, error } = useQuery<Workout[]>({
    queryKey: ['workouts-list'],
    queryFn: async () => {
      const res = await fetch('/api/workouts');
      if (!res.ok) throw new Error('Failed to fetch workouts');
      return res.json();
    },
  });

  // Delete workout mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/workouts/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete workout');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workouts-list'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      toast.success('Workout deleted successfully');
      setSelectedWorkout(null);
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to delete workout');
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
        <h2 className="status-danger">Error loading workouts</h2>
      </div>
    );
  }

  const getIntensityBadgeClass = (intensity: string) => {
    switch (intensity) {
      case 'low':
        return 'badge-primary';
      case 'medium':
        return 'badge-success';
      case 'high':
        return 'badge-warning';
      case 'extreme':
        return 'badge-danger';
      default:
        return 'badge-primary';
    }
  };

  const totalWorkouts = workouts.length;
  const totalDuration = workouts.reduce((sum, w) => sum + w.duration, 0);
  const totalBurned = workouts.reduce((sum, w) => sum + w.caloriesBurned, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      {/* Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Workout Tracker</h1>
          <p className="page-description">Log your daily training routines and monitor exercise details.</p>
        </div>
        <div className="page-header-right">
          <Button variant="primary" leftIcon={<Plus size={16} />} onClick={() => setIsLogOpen(true)}>
            Log Workout
          </Button>
        </div>
      </div>

      {/* Aggregate Stats Cards */}
      <div className="grid-3">
        <Card className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
          <div className="stat-card-icon" style={{ background: 'var(--accent-primary-light)', color: 'var(--accent-primary)' }}>
            <Dumbbell size={24} />
          </div>
          <div>
            <div className="stat-card-value">{totalWorkouts}</div>
            <div className="stat-card-label">Total Workouts Logged</div>
          </div>
        </Card>

        <Card className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
          <div className="stat-card-icon" style={{ background: 'rgba(6, 182, 212, 0.15)', color: 'var(--accent-cyan)' }}>
            <Clock size={24} />
          </div>
          <div>
            <div className="stat-card-value">{totalDuration} mins</div>
            <div className="stat-card-label">Total Exercise Duration</div>
          </div>
        </Card>

        <Card className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
          <div className="stat-card-icon" style={{ background: 'var(--accent-rose-light)', color: 'var(--accent-rose)' }}>
            <Flame size={24} />
          </div>
          <div>
            <div className="stat-card-value">{totalBurned} kcal</div>
            <div className="stat-card-label">Total Calories Burned</div>
          </div>
        </Card>
      </div>

      {/* Split view: history list and details pane */}
      <div style={{ display: 'grid', gridTemplateColumns: selectedWorkout ? '1fr 1fr' : '1fr', gap: 'var(--space-6)' }} className="grid-2">
        {/* Workouts History List */}
        <Card>
          <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600, marginBottom: 'var(--space-6)' }}>
            Training History
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {workouts.length === 0 ? (
              <div
                style={{
                  padding: 'var(--space-12)',
                  textAlign: 'center',
                  color: 'var(--text-tertiary)',
                  fontSize: 'var(--font-size-sm)',
                }}
              >
                No workouts logged yet. Plant a habit by logging your first session.
              </div>
            ) : (
              workouts.map((w) => (
                <div
                  key={w.id}
                  onClick={() => setSelectedWorkout(w)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: 'var(--space-4)',
                    background: selectedWorkout?.id === w.id ? 'var(--bg-hover)' : 'var(--bg-input)',
                    border: selectedWorkout?.id === w.id ? '1px solid var(--accent-primary)' : '1px solid var(--border-color)',
                    borderRadius: 'var(--border-radius-md)',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: 'var(--border-radius-md)',
                        background: 'var(--accent-primary-light)',
                        color: 'var(--accent-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Dumbbell size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>{w.name}</div>
                      <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)', display: 'flex', gap: '8px' }}>
                        <span>{w.duration} mins</span>
                        <span>•</span>
                        <span>{w.caloriesBurned} kcal</span>
                        <span>•</span>
                        <span className={`badge ${getIntensityBadgeClass(w.intensity)}`} style={{ padding: '0px 6px', fontSize: '9px' }}>
                          {w.intensity}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '10px', color: 'var(--text-tertiary)' }}>
                      {new Date(w.date).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                    <ChevronRight size={14} style={{ color: 'var(--text-tertiary)' }} />
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Selected Workout Detail View */}
        {selectedWorkout && (
          <Card style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }} className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700 }}>{selectedWorkout.name}</h3>
                <span
                  style={{
                    fontSize: 'var(--font-size-xs)',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    marginTop: '4px',
                  }}
                >
                  <Calendar size={12} /> {new Date(selectedWorkout.date).toLocaleDateString(undefined, {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>
              <button
                onClick={() => deleteMutation.mutate(selectedWorkout.id)}
                disabled={deleteMutation.isPending}
                style={{
                  color: 'var(--accent-rose)',
                  cursor: 'pointer',
                  padding: 'var(--space-2)',
                  borderRadius: 'var(--border-radius-sm)',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--accent-rose-light)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <Trash size={16} />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
              <div style={{ padding: 'var(--space-3)', background: 'var(--bg-input)', borderRadius: 'var(--border-radius-md)' }}>
                <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>Type</span>
                <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, marginTop: '2px', textTransform: 'capitalize' }}>
                  {selectedWorkout.type}
                </div>
              </div>
              <div style={{ padding: 'var(--space-3)', background: 'var(--bg-input)', borderRadius: 'var(--border-radius-md)' }}>
                <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>Intensity</span>
                <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, marginTop: '2px', textTransform: 'capitalize' }}>
                  {selectedWorkout.intensity}
                </div>
              </div>
            </div>

            {selectedWorkout.notes && (
              <div>
                <h4 style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)', marginBottom: '4px' }}>Notes</h4>
                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-primary)', background: 'var(--bg-input)', padding: 'var(--space-3)', borderRadius: 'var(--border-radius-md)', fontStyle: 'italic' }}>
                  &ldquo;{selectedWorkout.notes}&rdquo;
                </p>
              </div>
            )}

            <div>
              <h4 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>Exercises Performed</h4>
              {selectedWorkout.exercises.length === 0 ? (
                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
                  No exercises details recorded for this workout.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                  {selectedWorkout.exercises.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: 'var(--space-3)',
                        background: 'var(--bg-input)',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--border-radius-md)',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 'var(--font-size-xs)' }}>{item.exercise.name}</div>
                        <div style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>
                          {item.exercise.muscleGroup} • {item.exercise.category}
                        </div>
                      </div>
                      <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: 500, color: 'var(--accent-primary)' }}>
                        {item.sets} sets x {item.reps} reps {item.weight && `@ ${item.weight} kg`}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        )}
      </div>

      <LogWorkoutModal isOpen={isLogOpen} onClose={() => setIsLogOpen(false)} />
    </div>
  );
}
