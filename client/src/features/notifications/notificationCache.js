import { api } from '@/app/api.js';

const ENDPOINTS = {
  citizen: 'getNotifications',
  staff: 'getAdminNotifications',
};

/**
 * Push freshly-computed unread/read counts into every cached notification
 * list. Batch actions (mark all read, delete all read) and SSE events carry
 * the authoritative counts, so badges and tab counters can update right away
 * instead of waiting for a full list refetch.
 */
export function patchNotificationCounts(dispatch, getState, counts = {}, staff = false) {
  const queries = getState()?.api?.queries;
  if (!queries) return;

  const endpointName = staff ? ENDPOINTS.staff : ENDPOINTS.citizen;

  Object.values(queries).forEach((entry) => {
    if (!entry || entry.endpointName !== endpointName || entry.status !== 'fulfilled') return;
    dispatch(
      api.util.updateQueryData(endpointName, entry.originalArgs, (draft) => {
        if (!draft?.data) return;
        if (typeof counts.unreadCount === 'number') draft.data.unreadCount = counts.unreadCount;
        if (typeof counts.readCount === 'number') draft.data.readCount = counts.readCount;
      }),
    );
  });
}

/** Extract the counts returned by a notification mutation. */
export function countsFromResult(result) {
  const data = result?.data?.data;
  if (!data) return null;

  const counts = {};
  if (typeof data.unreadCount === 'number') counts.unreadCount = data.unreadCount;
  if (typeof data.readCount === 'number') counts.readCount = data.readCount;
  return Object.keys(counts).length ? counts : null;
}

/** RTK Query mutation lifecycle helper that syncs the response counts to cache. */
export function syncCountsOnSettled(staff = false) {
  return async (_arg, { dispatch, getState, queryFulfilled }) => {
    try {
      const result = await queryFulfilled;
      const counts = countsFromResult(result);
      if (counts) patchNotificationCounts(dispatch, getState, counts, staff);
    } catch {
      // Errors are surfaced by the calling component; leave cached counts alone.
    }
  };
}
