const STORAGE_KEY = 'tangail-watch-preferences';

export const DEFAULT_PREFERENCES = {
  darkMode: false,
  compact: false,
  emailDigest: true,
  safetyTips: true,
  notificationSound: true,
};

export function loadPreferences() {
  try {
    return { ...DEFAULT_PREFERENCES, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(preferences) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
}

export function applyPreferences(preferences) {
  document.documentElement.classList.toggle('dark', Boolean(preferences.darkMode));
  document.documentElement.dataset.compact = String(Boolean(preferences.compact));
}

export function isNotificationSoundEnabled() {
  return loadPreferences().notificationSound !== false;
}
