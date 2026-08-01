'use client';

import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

interface AppLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar — desktop */}
      <div className="hidden lg:block">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-foreground/40 z-20 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
      {mobileMenuOpen && (
        <div className="fixed left-0 top-0 h-full z-30 lg:hidden">
          <Sidebar
            collapsed={false}
            onToggle={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Topbar */}
      <Topbar
        sidebarCollapsed={sidebarCollapsed}
        onMobileMenuToggle={() => setMobileMenuOpen(!mobileMenuOpen)}
        mobileMenuOpen={mobileMenuOpen}
      />

      {/* Main content */}
      <main
        className="pt-16 min-h-screen transition-all duration-300"
        style={{
          paddingLeft: 0,
        }}
      >
        <div
          className="transition-all duration-300"
          style={{
            marginLeft: 0,
          }}
        >
          {/* Inner content with responsive left margin for sidebar */}
          <div
            className={`hidden lg:block transition-all duration-300`}
            style={{ height: 0 }}
          />
          <div
            className="lg:transition-all lg:duration-300"
            style={{
              paddingLeft: undefined,
            }}
          >
            <LayoutShift collapsed={sidebarCollapsed}>
              {children}
            </LayoutShift>
          </div>
        </div>
      </main>
    </div>
  );
}

function LayoutShift({
  collapsed,
  children,
}: {
  collapsed: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className="transition-all duration-300 min-h-screen"
    >
      <div
        className={`hidden lg:block transition-all duration-300`}
        style={{
          paddingLeft: collapsed ? '64px' : '240px',
        }}
      >
        <div className="px-6 py-6 xl:px-8 2xl:px-10 max-w-screen-2xl">
          {children}
        </div>
      </div>
      <div className="lg:hidden px-4 py-4">
        {children}
      </div>
    </div>
  );
}