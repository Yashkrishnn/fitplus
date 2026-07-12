'use strict';

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import Input from '@/components/ui/input';
import Button from '@/components/ui/button';

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async () => {
    setIsLoading(true);
    try {
      // Simulate API request delay
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setIsSent(true);
      toast.success('Reset link sent to your email!');
    } catch {
      toast.error('Failed to send reset link');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">
            <svg
              style={{ width: '24px', height: '24px' }}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
          </div>
          <span className="auth-logo-text">FitPulse</span>
        </div>

        <h1 className="auth-title">Reset Password</h1>

        {isSent ? (
          <div style={{ textAlign: 'center', marginTop: '1rem' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: 'var(--accent-emerald-light)',
                color: 'var(--accent-emerald)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem',
                fontSize: '1.5rem',
              }}
            >
              ✓
            </div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: 'var(--font-size-sm)' }}>
              If an account exists for that email, we have sent password reset instructions.
            </p>
            <Link href="/login">
              <Button variant="secondary" style={{ width: '100%' }}>
                Back to Sign In
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <p className="auth-subtitle">Enter your email address and we will send you a reset link</p>

            <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
              <Input
                label="Email Address"
                type="email"
                placeholder="name@example.com"
                error={errors.email?.message}
                disabled={isLoading}
                {...register('email')}
              />

              <Button type="submit" isLoading={isLoading} style={{ marginTop: '0.5rem' }}>
                Send Reset Link
              </Button>
            </form>

            <div className="auth-footer">
              Remembered password? <Link href="/login">Sign In</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
