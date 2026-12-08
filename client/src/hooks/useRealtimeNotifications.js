import { useEffect } from 'react';
import { useDispatch, useStore } from 'react-redux';
import { api } from '@/app/api.js';
import { toast } from '@/lib/toast.jsx';
import { t } from '@/utils/localization.js';
import { playNotificationSound, unlockNotificationSound } from '@/lib/notificationSound.js';
import { patchNotificationCounts } from '@/features/notifications/notificationCache.js';

/**
 * Subscribes the dashboard to live notification events over SSE.
 * New notifications play a short chime and surface a toast; every event
 * applies the server's fresh counts to cached lists and invalidates the
 * cached notification/stats queries so the bell badge, list and counters
 * update without a page refresh.
 */
export function useRealtimeNotifications(enabled) {
  const dispatch = useDispatch();
  const store = useStore();

  useEffect(() => {
    if (!enabled || typeof EventSource === 'undefined') return undefined;

    const rawUrl = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
    const base = rawUrl ? `${rawUrl}/api` : '/api';
    const source = new EventSource(`${base}/notifications/stream`, { withCredentials: true });

    const refresh = () => {
      dispatch(api.util.invalidateTags(['Notification', 'Stats', 'User']));
    };

    const unlock = () => unlockNotificationSound();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });

    source.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (!payload.type) return;

        // Staff events carry staff (isStaffRead) counts; citizen events carry
        // recipient (isRead) counts. Keep them in their own cached lists.
        patchNotificationCounts(
          store.dispatch,
          store.getState,
          { unreadCount: payload.unreadCount, readCount: payload.readCount },
          payload.staff === true,
        );

        if (payload.type === 'notification' && payload.staff !== true) {
          playNotificationSound();
          if (payload.notification?.title) toast.info(`${t('New notification')}: ${payload.notification.title}`);
        }
        refresh();
      } catch {
        // Ignore malformed/heartbeat frames.
      }
    };

    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      source.close();
    };
  }, [enabled, dispatch, store]);
}
