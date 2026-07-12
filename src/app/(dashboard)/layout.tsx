'use strict';

'use client';

import React, { useState } from 'react';
import Sidebar from '@/components/layout/sidebar';
import TopBar from '@/components/layout/topbar';
import MobileNav from '@/components/layout/mobile-nav';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="dashboard-layout">
      {isMobileMenuOpen && (
        <div
          className="mobile-sidebar-overlay"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <div className={`sidebar-wrapper ${isMobileMenuOpen ? 'mobile-sidebar-open' : ''}`}>
        <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
      </div>

      <div
        className={`dashboard-main ${isCollapsed ? 'collapsed' : ''}`}
        style={{
          marginLeft: isCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
          transition: 'margin-left var(--transition-base)',
        }}
      >
        <TopBar onMenuClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />
        <main className="dashboard-content">{children}</main>
      </div>

      <MobileNav />
    </div>
  );
}
