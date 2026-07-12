'use strict';

'use client';

import React, { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { X, Plus, Trash, Search } from 'lucide-react';
import Input from '@/components/ui/input';
import Button from '@/components/ui/button';

interface ExerciseItem {
  id: string;
  name: string;
  category: string;
  muscleGroup: string;
}

const workoutFormSchema = z.object({
  name: z.string().min(1, 'Workout name is required'),
  type: z.string(),
  duration: z.number().int().positive('Duration must be positive'),
  caloriesBurned: z.number().int().nonnegative('Calories burned must be non-negative'),
  intensity: z.enum(['low', 'medium', 'high', 'extreme']),
  notes: z.string().optional(),
  date: z.string(),
  exercises: z.array(
    z.object({
      exerciseId: z.string(),
      name: z.string(),
      sets: z.number().nullable(),
      reps: z.number().nullable(),
      weight: z.number().nullable(),
    })
  ).optional(),
});

type WorkoutFormValues = z.infer<typeof workoutFormSchema>;

interface LogWorkoutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LogWorkoutModal({ isOpen, onClose }: LogWorkoutModalProps) {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredExercises, setFilteredExercises] = useState<ExerciseItem[]>([]);

  // Fetch exercise library
  const { data: exerciseLibrary = [] } = useQuery<ExerciseItem[]>({
    queryKey: ['exercise-library'],
    queryFn: async () => {
      const res = await fetch('/api/workouts/exercises');
      if (!res.ok) throw new Error('Failed to fetch exercises');
      return res.json();
    },
    enabled: isOpen,
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<WorkoutFormValues>({
    resolver: zodResolver(workoutFormSchema),
    defaultValues: {
      name: '',
      type: 'strength',
      duration: undefined,
      caloriesBurned: undefined,
      intensity: 'medium',
      notes: '',
      date: new Date().toISOString().split('T')[0],
      exercises: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'exercises',
  });

  // Filter exercises based on search query
  useEffect(() => {
    if (!searchQuery) {
      setFilteredExercises([]);
      return;
    }
    const filtered = exerciseLibrary.filter((e) =>
      e.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredExercises(filtered.slice(0, 5));
  }, [searchQuery, exerciseLibrary]);

  const addExercise = (exercise: ExerciseItem) => {
    append({
      exerciseId: exercise.id,
      name: exercise.name,
      sets: null,
      reps: null,
      weight: null,
    });
    setSearchQuery('');
    setFilteredExercises([]);
    toast.info(`Added ${exercise.name} to workout`);
  };

  const mutation = useMutation({
    mutationFn: async (data: {
      name: string;
      type: string;
      duration: number;
      caloriesBurned: number;
      intensity: string;
      notes?: string;
      date: string;
      exercises?: {
        exerciseId: string;
        sets: number | null;
        reps: number | null;
        weight: number | null;
      }[];
    }) => {
      const res = await fetch('/api/workouts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const result = await res.json();
        throw new Error((result as { error?: string }).error || 'Failed to log workout');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['workouts-list'] });
      toast.success('Workout logged successfully!');
      reset();
      onClose();
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Something went wrong');
    },
  });

  if (!isOpen) return null;

  const onSubmit = (data: WorkoutFormValues) => {
    mutation.mutate(data);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Log Workout</h2>
          <button
            onClick={onClose}
            style={{ color: 'var(--text-secondary)', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', maxHeight: '60vh', overflowY: 'auto' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
              <Input
                label="Workout Name"
                placeholder="e.g. Chest & Triceps"
                error={errors.name?.message}
                disabled={mutation.isPending}
                {...register('name')}
              />

              <div>
                <label className="input-label" style={{ marginBottom: 'var(--space-2)', display: 'block' }}>Type</label>
                <select
                  className="input-field"
                  style={{ width: '100%' }}
                  disabled={mutation.isPending}
                  {...register('type')}
                >
                  <option value="strength">Strength</option>
                  <option value="cardio">Cardio</option>
                  <option value="hiit">HIIT</option>
                  <option value="flexibility">Flexibility</option>
                  <option value="yoga">Yoga</option>
                  <option value="cycling">Cycling</option>
                  <option value="running">Running</option>
                  <option value="walking">Walking</option>
                  <option value="swimming">Swimming</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-4)' }}>
              <Input
                label="Duration (mins)"
                type="number"
                placeholder="e.g. 45"
                error={errors.duration?.message}
                disabled={mutation.isPending}
                {...register('duration', { valueAsNumber: true })}
              />

              <Input
                label="Calories Burned"
                type="number"
                placeholder="e.g. 350"
                error={errors.caloriesBurned?.message}
                disabled={mutation.isPending}
                {...register('caloriesBurned', { valueAsNumber: true })}
              />

              <div>
                <label className="input-label" style={{ marginBottom: 'var(--space-2)', display: 'block' }}>Intensity</label>
                <select
                  className="input-field"
                  style={{ width: '100%' }}
                  disabled={mutation.isPending}
                  {...register('intensity')}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="extreme">Extreme</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 'var(--space-4)' }}>
              <Input
                label="Date"
                type="date"
                error={errors.date?.message}
                disabled={mutation.isPending}
                {...register('date')}
              />
            </div>

            {/* Search and add exercises to workout */}
            <div style={{ position: 'relative' }}>
              <label className="input-label" style={{ marginBottom: 'var(--space-2)', display: 'block' }}>Add Exercises</label>
              <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
                <Search size={16} style={{ position: 'absolute', left: '12px', color: 'var(--text-tertiary)' }} />
                <input
                  type="text"
                  placeholder="Search exercise database..."
                  className="input-field"
                  style={{ paddingLeft: '36px', width: '100%' }}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Search dropdown */}
              {filteredExercises.length > 0 && (
                <div
                  className="glass"
                  style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    maxHeight: '180px',
                    overflowY: 'auto',
                    zIndex: 'var(--z-dropdown)',
                    marginTop: '4px',
                    background: 'var(--bg-secondary)',
                    boxShadow: 'var(--shadow-lg)',
                    padding: 'var(--space-1)',
                  } as React.CSSProperties}
                >
                  {filteredExercises.map((e) => (
                    <div
                      key={e.id}
                      onClick={() => addExercise(e)}
                      style={{
                        padding: 'var(--space-2) var(--space-3)',
                        borderRadius: 'var(--border-radius-sm)',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: 'var(--font-size-xs)',
                      }}
                      onMouseEnter={(el) => (el.currentTarget.style.background = 'var(--bg-hover)')}
                      onMouseLeave={(el) => (el.currentTarget.style.background = 'transparent')}
                    >
                      <div>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{e.name}</span>
                        <span style={{ color: 'var(--text-tertiary)', fontSize: '10px', marginLeft: '8px' }}>
                          ({e.muscleGroup})
                        </span>
                      </div>
                      <Plus size={14} style={{ color: 'var(--accent-primary)' }} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Added Exercises List */}
            {fields.length > 0 && (
              <div>
                <label className="input-label" style={{ marginBottom: 'var(--space-2)', display: 'block' }}>Exercise Details</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                  {fields.map((field, idx) => (
                    <div
                      key={field.id}
                      style={{
                        padding: 'var(--space-3)',
                        background: 'var(--bg-input)',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--border-radius-md)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600 }}>{field.name}</span>
                        <button
                          type="button"
                          onClick={() => remove(idx)}
                          style={{ color: 'var(--accent-rose)', cursor: 'pointer' }}
                        >
                          <Trash size={14} />
                        </button>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-3)' }}>
                        <Input
                          label="Sets"
                          type="number"
                          placeholder="e.g. 4"
                          {...register(`exercises.${idx}.sets` as unknown as 'exercises.0.sets', { valueAsNumber: true })}
                        />
                        <Input
                          label="Reps"
                          type="number"
                          placeholder="e.g. 10"
                          {...register(`exercises.${idx}.reps` as unknown as 'exercises.0.reps', { valueAsNumber: true })}
                        />
                        <Input
                          label="Weight (kg)"
                          type="number"
                          placeholder="e.g. 60"
                          {...register(`exercises.${idx}.weight` as unknown as 'exercises.0.weight', { valueAsNumber: true })}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="input-label" style={{ marginBottom: 'var(--space-2)', display: 'block' }}>Notes (optional)</label>
              <textarea
                placeholder="Write any feelings, reps performance, templates details..."
                className="input-field"
                style={{ width: '100%', height: '80px', resize: 'vertical' }}
                {...register('notes')}
              />
            </div>
          </div>

          <div className="modal-footer">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={mutation.isPending}>
              Log Workout
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
