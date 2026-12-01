import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { api } from '@/app/api.js';

/**
 * Subscribes the dashboard to live notification events over SSE.
 * Any server event invalidates the cached notification/stats queries so the
 * bell badge, notification list and counters update without a page refresh.
 */
export function useRealtimeNotifications(enabled) {
  const dispatch = useDispatch();

  useEffect(() => {
    if (!enabled || typeof EventSource === 'undefined') return undefined;

    const rawUrl = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
    const base = rawUrl ? `${rawUrl}/api` : '/api';
    const source = new EventSource(`${base}/notifications/stream`, { withCredentials: true });

    const refresh = () => {
      dispatch(api.util.invalidateTags(['Notification', 'Stats', 'User']));
    };

    source.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type) refresh();
      } catch {
        // Ignore malformed/heartbeat frames.
      }
    };

    return () => source.close();
  }, [enabled, dispatch]);
}
