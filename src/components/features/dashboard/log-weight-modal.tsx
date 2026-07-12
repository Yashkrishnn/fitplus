'use strict';

'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { X } from 'lucide-react';
import Input from '@/components/ui/input';
import Button from '@/components/ui/button';

const weightLogSchema = z.object({
  weight: z.number().nullable(),
  bodyFat: z.number().nullable(),
  waist: z.number().nullable(),
  date: z.string(),
});

type WeightLogValues = z.infer<typeof weightLogSchema>;

interface LogWeightModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LogWeightModal({ isOpen, onClose }: LogWeightModalProps) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<WeightLogValues>({
    resolver: zodResolver(weightLogSchema),
    defaultValues: {
      weight: null,
      bodyFat: null,
      waist: null,
      date: new Date().toISOString().split('T')[0],
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: {
      weight: number | null;
      bodyFat: number | null;
      waist: number | null;
      date: string;
    }) => {
      const res = await fetch('/api/body-metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const result = await res.json();
        throw new Error((result as { error?: string }).error || 'Failed to log metrics');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['body-metrics'] });
      toast.success('Body metrics logged successfully!');
      reset();
      onClose();
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Something went wrong');
    },
  });

  if (!isOpen) return null;

  const onSubmit = (data: WeightLogValues) => {
    mutation.mutate(data);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Log Body Metrics</h2>
          <button
            onClick={onClose}
            style={{ color: 'var(--text-secondary)', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <Input
              label="Weight (kg)"
              type="number"
              step="0.1"
              placeholder="e.g. 78.5"
              error={errors.weight?.message}
              disabled={mutation.isPending}
              {...register('weight', { valueAsNumber: true })}
            />

            <Input
              label="Body Fat (%)"
              type="number"
              step="0.1"
              placeholder="e.g. 18.5"
              error={errors.bodyFat?.message}
              disabled={mutation.isPending}
              {...register('bodyFat', { valueAsNumber: true })}
            />

            <Input
              label="Waist Measurement (cm)"
              type="number"
              step="0.1"
              placeholder="e.g. 84"
              error={errors.waist?.message}
              disabled={mutation.isPending}
              {...register('waist', { valueAsNumber: true })}
            />

            <Input
              label="Date"
              type="date"
              error={errors.date?.message}
              disabled={mutation.isPending}
              {...register('date')}
            />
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
              Log Metrics
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
