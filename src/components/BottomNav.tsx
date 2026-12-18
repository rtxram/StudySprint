import React from 'react';
import { BarChart3, Compass, LayoutDashboard, Timer } from 'lucide-react';
import type { AppTab } from '../types/study';

interface BottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  focusRunning?: boolean;
}

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'analytics', label: 'Analytics', Icon: BarChart3 },
  { id: 'focus', label: 'Focus', Icon: Timer },
  { id: 'coach', label: 'Coach', Icon: Compass },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  focusRunning = false,
}) => {
  return (
    <nav
      aria-label="Bottom navigation"
      data-testid="bottom-nav"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md transition-colors"
    >
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-4 items-stretch px-2 sm:px-6">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors cursor-pointer ${
                active
                  ? 'text-[var(--accent-text)] font-semibold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 font-medium'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 inset-x-6 h-0.5 rounded-full bg-[var(--accent)]"
                />
              )}
              <span className="relative inline-flex items-center justify-center">
                <Icon className="h-5 w-5" aria-hidden={true} />
                {id === 'focus' && focusRunning && (
                  <span
                    aria-label="Timer running"
                    className="absolute -right-2 -top-1 text-[9px] font-mono font-bold text-[var(--accent-text)]"
                  >
                    ●
                  </span>
                )}
              </span>
              <span className="text-[11px] leading-none whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
