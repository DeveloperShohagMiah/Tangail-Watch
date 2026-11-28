import { dictionaries } from '@/locales/index.js';

const STORAGE_KEY = 'tangail-watch-language';
export const DEFAULT_LANGUAGE = 'bn';

let currentLanguage = DEFAULT_LANGUAGE;
if (typeof window !== 'undefined') {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'bn' || stored === 'en') currentLanguage = stored;
  } catch {
    /* storage may be unavailable — fall back to default */
  }
}

const listeners = new Set();

export function getLanguage() {
  return currentLanguage;
}

export function setLanguage(language) {
  const next = language === 'en' ? 'en' : 'bn';
  if (next === currentLanguage) return;
  currentLanguage = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* ignore */
  }
  document.documentElement.lang = next === 'bn' ? 'bn' : 'en';
  document.documentElement.dataset.language = next;
  listeners.forEach((listener) => listener(next));
}

export function subscribeLanguage(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function interpolate(text, variables) {
  if (!variables) return text;
  return text.replace(/\{(\w+)\}/g, (match, key) => (variables[key] !== undefined ? String(variables[key]) : match));
}

/**
 * Translate a source string. English is the key itself; Bangla comes from the
 * centralized dictionaries. Missing keys fall back to the source text so the
 * UI never shows raw key identifiers.
 */
export function t(source, variables) {
  const text = String(source ?? '');
  if (currentLanguage === 'en') return interpolate(text, variables);
  const translated = dictionaries[text];
  return interpolate(translated || text, variables);
}

export function localeTag() {
  return currentLanguage === 'bn' ? 'bn-BD' : 'en-US';
}

export function formatLocalDate(value, options = {}) {
  if (!value) return '—';
  return new Intl.DateTimeFormat(localeTag(), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(new Date(value));
}

export function formatLocalDateTime(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat(localeTag(), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export function formatLocalNumber(value) {
  if (value === undefined || value === null) return '0';
  return new Intl.NumberFormat(localeTag()).format(value);
}
