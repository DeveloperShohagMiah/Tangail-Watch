import { isNotificationSoundEnabled } from './preferences.js';

let context = null;
let lastPlayedAt = 0;

function getContext() {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!context) context = new AudioContextClass();
  return context;
}

/** Call from a user gesture so browsers allow audio to play later. */
export function unlockNotificationSound() {
  const ctx = getContext();
  if (ctx?.state === 'suspended') ctx.resume().catch(() => {});
}

/**
 * Short, soft two-tone chime generated with the Web Audio API — no asset to
 * download. Silent when the user has turned notification sounds off.
 */
export function playNotificationSound() {
  if (!isNotificationSoundEnabled()) return false;
  const now = Date.now();
  if (now - lastPlayedAt < 600) return false;
  lastPlayedAt = now;

  const ctx = getContext();
  if (!ctx) return false;

  try {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const start = ctx.currentTime + 0.02;
    const notes = [
      { frequency: 784, at: 0, duration: 0.18, gain: 0.14 },
      { frequency: 1046.5, at: 0.14, duration: 0.34, gain: 0.11 },
    ];

    notes.forEach(({ frequency, at, duration, gain }) => {
      const oscillator = ctx.createOscillator();
      const envelope = ctx.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      envelope.gain.setValueAtTime(0.0001, start + at);
      envelope.gain.exponentialRampToValueAtTime(gain, start + at + 0.02);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + at + duration);
      oscillator.connect(envelope).connect(ctx.destination);
      oscillator.start(start + at);
      oscillator.stop(start + at + duration + 0.02);
    });
    return true;
  } catch {
    return false;
  }
}
