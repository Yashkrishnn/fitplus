'use strict';

'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import {
  LayoutDashboard,
  Dumbbell,
  Apple,
  Scale,
  Target,
  BarChart3,
  Settings,
  ShieldAlert,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Activity,
} from 'lucide-react';

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (value: boolean) => void;
}

export default function Sidebar({ isCollapsed, setIsCollapsed }: SidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAdmin = (session?.user as { role?: string })?.role === 'admin';

  const menuItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Workouts', href: '/dashboard/workouts', icon: Dumbbell },
    { name: 'Nutrition', href: '/dashboard/nutrition', icon: Apple },
    { name: 'Body Metrics', href: '/dashboard/body', icon: Scale },
    { name: 'Goals', href: '/dashboard/goals', icon: Target },
    { name: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
  ];

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/login' });
  };

  return (
    <aside
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        width: isCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border-color)',
        zIndex: 'var(--z-sticky)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width var(--transition-base)',
        overflowX: 'hidden',
      } as React.CSSProperties}
    >
      {/* Sidebar Header (Logo) */}
      <div
        style={{
          height: 'var(--topbar-height)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '0 var(--space-5)',
          borderBottom: '1px solid var(--border-color)',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: 'var(--border-radius-sm)',
            background: 'var(--gradient-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            flexShrink: 0,
          }}
        >
          <Activity size={18} />
        </div>
        {!isCollapsed && (
          <span style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700, letterSpacing: '-0.02em' }}>
            FitPulse
          </span>
        )}
      </div>

      {/* Sidebar Nav Items */}
      <nav
        style={{
          flex: 1,
          padding: 'var(--space-4) var(--space-3)',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          overflowY: 'auto',
        }}
      >
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: 'var(--space-3) var(--space-4)',
                borderRadius: 'var(--border-radius-md)',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                background: isActive ? 'var(--accent-primary-light)' : 'transparent',
                borderLeft: isActive ? '3px solid var(--accent-primary)' : '3px solid transparent',
                transition: 'all var(--transition-fast)',
                fontWeight: isActive ? 500 : 400,
                fontSize: 'var(--font-size-sm)',
                whiteSpace: 'nowrap',
              }}
            >
              <Icon size={18} style={{ color: isActive ? 'var(--accent-primary)' : 'inherit', flexShrink: 0 }} />
              {!isCollapsed && <span>{item.name}</span>}
            </Link>
          );
        })}

        {isAdmin && (
          <>
            <div
              style={{
                height: '1px',
                background: 'var(--border-color)',
                margin: 'var(--space-4) var(--space-2)',
              }}
            />
            <Link
              href="/admin"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: 'var(--space-3) var(--space-4)',
                borderRadius: 'var(--border-radius-md)',
                color: pathname.startsWith('/admin') ? 'var(--text-primary)' : 'var(--text-secondary)',
                background: pathname.startsWith('/admin') ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
                borderLeft: pathname.startsWith('/admin') ? '3px solid var(--accent-purple)' : '3px solid transparent',
                transition: 'all var(--transition-fast)',
                fontWeight: pathname.startsWith('/admin') ? 500 : 400,
                fontSize: 'var(--font-size-sm)',
                whiteSpace: 'nowrap',
              }}
            >
              <ShieldAlert
                size={18}
                style={{ color: pathname.startsWith('/admin') ? 'var(--accent-purple)' : 'inherit', flexShrink: 0 }}
              />
              {!isCollapsed && <span>Admin Panel</span>}
            </Link>
          </>
        )}
      </nav>

      {/* Sidebar Footer */}
      <div
        style={{
          padding: 'var(--space-4) var(--space-3)',
          borderTop: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          flexShrink: 0,
        }}
      >
        <button
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: 'var(--space-3) var(--space-4)',
            borderRadius: 'var(--border-radius-md)',
            color: 'var(--accent-rose)',
            width: '100%',
            textAlign: 'left',
            transition: 'all var(--transition-fast)',
            fontSize: 'var(--font-size-sm)',
            whiteSpace: 'nowrap',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--accent-rose-light)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <LogOut size={18} style={{ flexShrink: 0 }} />
          {!isCollapsed && <span>Sign Out</span>}
        </button>

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: isCollapsed ? 'center' : 'flex-end',
            padding: 'var(--space-2)',
            color: 'var(--text-tertiary)',
            width: '100%',
            transition: 'all var(--transition-fast)',
            cursor: 'pointer',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-tertiary)')}
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>
    </aside>
  );
}
