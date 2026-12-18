import React from 'react';
import { Plus } from 'lucide-react';
import { ThemeControls } from './ThemeControls';

interface TopBarProps {
  darkMode: boolean;
  accentHex: string;
  onToggleDarkMode: () => void;
  onChangeAccentHex: (hex: string) => void;
  onQuickLogClick: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  darkMode,
  accentHex,
  onToggleDarkMode,
  onChangeAccentHex,
  onQuickLogClick,
}) => {
  return (
    <header className="relative md:sticky md:top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm transition-colors">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 rounded"
        >
          StudySprint
        </a>

        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeControls
            darkMode={darkMode}
            accentHex={accentHex}
            onToggleDarkMode={onToggleDarkMode}
            onChangeAccentHex={onChangeAccentHex}
          />

          <button
            type="button"
            onClick={onQuickLogClick}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-3.5 sm:px-4 py-2 text-sm font-medium text-[var(--accent-contrast)] transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Log Session</span>
          </button>
        </div>
      </div>
    </header>
  );
};
