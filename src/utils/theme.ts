import type { ThemePreferences } from '../types/study';

export const THEME_STORAGE_KEY = 'studysprint_theme_v1';
export const DEFAULT_ACCENT_HEX = '#2563EB';

export const PRESET_THEME_COLORS = [
  '#2563EB', // Cobalt Blue
  '#0D9488', // Deep Teal
  '#059669', // Emerald
  '#7C3AED', // Violet
  '#DB2777', // Rose
  '#D97706', // Amber
  '#DC2626', // Crimson
  '#4F46E5', // Indigo
] as const;

export function normalizeHex(hex: string): string {
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return (
      '#' +
      cleaned
        .split('')
        .map((c) => c + c)
        .join('')
        .toUpperCase()
    );
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return '#' + cleaned.toUpperCase();
  }
  return DEFAULT_ACCENT_HEX;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const norm = normalizeHex(hex).slice(1);
  return {
    r: parseInt(norm.slice(0, 2), 16),
    g: parseInt(norm.slice(2, 4), 16),
    b: parseInt(norm.slice(4, 6), 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const light = Math.max(0, Math.min(100, l)) / 100;

  const a = sat * Math.min(light, 1 - light);
  const f = (n: number) => {
    const k = (n + hue / 30) % 12;
    const color = light - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color);
  };
  return rgbToHex(f(0), f(8), f(4));
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const { r, g, b } = hexToRgb(hex);
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }

  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function relativeLuminance(r: number, g: number, b: number): number {
  const srgb = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

export interface AccentTokens {
  accent: string;
  accentHover: string;
  accentContrast: string;
  accentTextLight: string;
  accentTextDark: string;
  accentSoftLight: string;
  accentSoftDark: string;
  accentBorderLight: string;
  accentBorderDark: string;
}

/**
 * Derives WCAG AA readable accent tokens for both light and dark themes
 * from any color wheel hex selection.
 */
export function getAccentTokens(rawHex: string): AccentTokens {
  const accent = normalizeHex(rawHex);
  const { h, s, l } = hexToHsl(accent);
  const { r, g, b } = hexToRgb(accent);
  const lum = relativeLuminance(r, g, b);

  // Choose black or white text on top of solid accent fill
  const accentContrast = lum > 0.36 ? '#0F172A' : '#FFFFFF';
  const accentHover = hslToHex(h, s, Math.max(18, Math.min(82, lum > 0.36 ? l - 8 : l - 7)));

  // Accessible accent text on white/slate-50 light backgrounds (darken bright hues)
  const accentTextLight = hslToHex(h, Math.min(92, Math.max(45, s)), Math.min(44, l));
  // Accessible accent text on slate-900/950 dark backgrounds (lighten dark hues)
  const accentTextDark = hslToHex(h, Math.min(92, Math.max(58, s)), Math.max(72, Math.min(82, l)));

  return {
    accent,
    accentHover,
    accentContrast,
    accentTextLight,
    accentTextDark,
    accentSoftLight: `rgba(${r}, ${g}, ${b}, 0.10)`,
    accentSoftDark: `rgba(${r}, ${g}, ${b}, 0.18)`,
    accentBorderLight: `rgba(${r}, ${g}, ${b}, 0.28)`,
    accentBorderDark: `rgba(${r}, ${g}, ${b}, 0.40)`,
  };
}

export function loadThemePreferences(): ThemePreferences {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) {
      return { darkMode: false, accentHex: DEFAULT_ACCENT_HEX };
    }
    const parsed = JSON.parse(raw) as Partial<ThemePreferences>;
    return {
      darkMode: Boolean(parsed.darkMode),
      accentHex: typeof parsed.accentHex === 'string' ? normalizeHex(parsed.accentHex) : DEFAULT_ACCENT_HEX,
    };
  } catch {
    return { darkMode: false, accentHex: DEFAULT_ACCENT_HEX };
  }
}

export function saveThemePreferences(prefs: ThemePreferences): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function applyThemeToDocument(prefs: ThemePreferences): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  if (prefs.darkMode) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  const tokens = getAccentTokens(prefs.accentHex);
  root.style.setProperty('--accent', tokens.accent);
  root.style.setProperty('--accent-hover', tokens.accentHover);
  root.style.setProperty('--accent-contrast', tokens.accentContrast);
  root.style.setProperty('--accent-text', prefs.darkMode ? tokens.accentTextDark : tokens.accentTextLight);
  root.style.setProperty('--accent-soft', prefs.darkMode ? tokens.accentSoftDark : tokens.accentSoftLight);
  root.style.setProperty('--accent-border', prefs.darkMode ? tokens.accentBorderDark : tokens.accentBorderLight);
}
