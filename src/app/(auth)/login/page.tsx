'use strict';

import React, { Suspense } from 'react';
import LoginForm from './login-form';

export default function LoginPage() {
  return (
    <div className="auth-layout">
      <Suspense
        fallback={
          <div
            className="auth-card"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '380px',
            }}
          >
            <div className="animate-pulse" style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
              Loading FitPulse...
            </div>
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </div>
  );
}
