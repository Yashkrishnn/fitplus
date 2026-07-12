'use strict';

'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Dumbbell, Apple, BarChart3, Settings } from 'lucide-react';

export default function MobileNav() {
  const pathname = usePathname();

  const navItems = [
    { name: 'Home', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Workouts', href: '/dashboard/workouts', icon: Dumbbell },
    { name: 'Nutrition', href: '/dashboard/nutrition', icon: Apple },
    { name: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
  ];

  return (
    <nav
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: '60px',
        background: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border-color)',
        zIndex: 'var(--z-sticky)',
        justifyContent: 'space-around',
        alignItems: 'center',
        padding: '0 var(--space-2)',
      } as React.CSSProperties}
      className="mobile-bottom-nav"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
              flex: 1,
              height: '100%',
              fontSize: '10px',
              fontWeight: isActive ? 600 : 400,
              transition: 'color var(--transition-fast)',
            }}
          >
            <Icon size={20} style={{ color: isActive ? 'var(--accent-primary)' : 'inherit' }} />
            <span>{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
