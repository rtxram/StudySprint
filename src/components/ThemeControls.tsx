import React, { useEffect, useRef, useState } from 'react';
import { Moon, RotateCcw, Sun } from 'lucide-react';
import {
  DEFAULT_ACCENT_HEX,
  PRESET_THEME_COLORS,
  hexToHsl,
  hslToHex,
  normalizeHex,
} from '../utils/theme';

interface ThemeControlsProps {
  darkMode: boolean;
  accentHex: string;
  onToggleDarkMode: () => void;
  onChangeAccentHex: (hex: string) => void;
}

export const ThemeControls: React.FC<ThemeControlsProps> = ({
  darkMode,
  accentHex,
  onToggleDarkMode,
  onChangeAccentHex,
}) => {
  const [wheelOpen, setWheelOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const wheelRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    if (!wheelOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setWheelOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setWheelOpen(false);
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [wheelOpen]);

  const pickColorFromPointer = (clientX: number, clientY: number) => {
    const el = wheelRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const radius = rect.width / 2;
    const dist = Math.min(radius, Math.hypot(dx, dy));

    // Match CSS conic-gradient(from 0deg) where 0deg is 12 o'clock (top)
    let angle = (Math.atan2(dx, -dy) * 180) / Math.PI;
    if (angle < 0) angle += 360;

    const saturation = Math.max(25, Math.min(95, Math.round((dist / radius) * 100)));
    const lightness = Math.round(62 - (dist / radius) * 16);
    onChangeAccentHex(hslToHex(angle, saturation, lightness));
  };

  const { h: currentHue, s: currentSat } = hexToHsl(accentHex);
  const indicatorRadiusPct = Math.min(46, Math.max(8, (currentSat / 100) * 46));
  const indicatorRad = (currentHue * Math.PI) / 180;
  const indicatorX = 50 + indicatorRadiusPct * Math.sin(indicatorRad);
  const indicatorY = 50 - indicatorRadiusPct * Math.cos(indicatorRad);

  return (
    <div className="relative flex items-center gap-1.5" ref={popoverRef}>
      {/* Color Wheel Theme Selector Button */}
      <button
        type="button"
        onClick={() => setWheelOpen((o) => !o)}
        aria-label="Select theme color"
        aria-expanded={wheelOpen}
        aria-haspopup="dialog"
        data-testid="theme-wheel-button"
        title="Theme color wheel"
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
      >
        <span
          aria-hidden="true"
          className="relative h-5 w-5 rounded-full border border-slate-300/70 dark:border-slate-600"
          style={{
            background:
              'conic-gradient(from 0deg, #ef4444, #eab308, #22c55e, #06b6d4, #3b82f6, #a855f7, #ef4444)',
          }}
        >
          <span
            className="absolute inset-1.5 rounded-full border border-white dark:border-slate-900"
            style={{ backgroundColor: accentHex }}
          />
        </span>
      </button>

      {/* Dark Mode Toggle with Sun-to-Moon Effect */}
      <button
        type="button"
        onClick={onToggleDarkMode}
        aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        aria-pressed={darkMode}
        data-testid="dark-mode-toggle"
        title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        className="relative inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-amber-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
      >
        <Sun
          aria-hidden="true"
          className={`h-4 w-4 transition-all duration-300 ease-out ${
            darkMode
              ? 'rotate-90 scale-0 opacity-0'
              : 'rotate-0 scale-100 opacity-100 text-amber-500'
          }`}
        />
        <Moon
          aria-hidden="true"
          className={`absolute h-4 w-4 transition-all duration-300 ease-out ${
            darkMode
              ? 'rotate-0 scale-100 opacity-100 text-amber-300'
              : '-rotate-90 scale-0 opacity-0'
          }`}
        />
      </button>

      {/* Color Wheel Popover */}
      {wheelOpen && (
        <div
          role="dialog"
          aria-label="Choose website theme color"
          data-testid="theme-wheel-popover"
          className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 shadow-xl"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Theme color
            </p>
            <button
              type="button"
              onClick={() => onChangeAccentHex(DEFAULT_ACCENT_HEX)}
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          {/* Interactive Conic Color Wheel */}
          <div className="mt-3 flex justify-center">
            <div
              ref={wheelRef}
              data-testid="color-wheel-surface"
              onPointerDown={(e) => {
                draggingRef.current = true;
                (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
                pickColorFromPointer(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (draggingRef.current) {
                  pickColorFromPointer(e.clientX, e.clientY);
                }
              }}
              onPointerUp={() => {
                draggingRef.current = false;
              }}
              className="relative h-36 w-36 cursor-crosshair touch-none rounded-full border border-slate-200 dark:border-slate-700"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,255,255,0.82) 0%, rgba(255,255,255,0) 68%), conic-gradient(from 0deg, #ef4444, #f97316, #eab308, #22c55e, #06b6d4, #2563eb, #7c3aed, #ec4899, #ef4444)',
              }}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-sm ring-1 ring-slate-900/40"
                style={{
                  left: `${indicatorX}%`,
                  top: `${indicatorY}%`,
                  backgroundColor: accentHex,
                }}
              />
            </div>
          </div>

          {/* Quick Presets */}
          <div className="mt-3 grid grid-cols-8 gap-1.5" role="group" aria-label="Theme preset colors">
            {PRESET_THEME_COLORS.map((hex) => {
              const selected = normalizeHex(accentHex) === hex;
              return (
                <button
                  key={hex}
                  type="button"
                  onClick={() => onChangeAccentHex(hex)}
                  aria-label={`Apply color ${hex}`}
                  aria-pressed={selected}
                  className={`h-6 w-6 rounded-full transition-transform cursor-pointer ${
                    selected ? 'scale-110 ring-2 ring-slate-900 dark:ring-white ring-offset-2 dark:ring-offset-slate-900' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              );
            })}
          </div>

          {/* Native Color Input + Hex Readout */}
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
            <label htmlFor="custom-theme-color" className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Custom hex
            </label>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                {accentHex}
              </span>
              <input
                id="custom-theme-color"
                type="color"
                value={accentHex}
                onChange={(e) => onChangeAccentHex(e.target.value)}
                aria-label="Custom theme color picker"
                className="h-7 w-9 cursor-pointer rounded border border-slate-200 dark:border-slate-700 bg-transparent p-0.5"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
