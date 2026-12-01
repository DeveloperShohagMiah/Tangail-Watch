/**
 * Lightweight in-process pub/sub for dashboard notifications.
 * One SSE connection per browser tab, grouped by user id.
 * For multi-instance deployments, swap this for Redis pub/sub.
 */
const subscribers = new Map();

function keyOf(userId) {
  return String(userId);
}

export function subscribe(userId, res) {
  const key = keyOf(userId);
  if (!subscribers.has(key)) subscribers.set(key, new Set());

  const clients = subscribers.get(key);
  clients.add(res);

  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  res.write(`data: ${JSON.stringify({ type: 'connected', at: new Date().toISOString() })}\n\n`);

  const heartbeat = setInterval(() => {
    if (!res.writableEnded) res.write(': ping\n\n');
  }, 25_000);

  const cleanup = () => {
    clearInterval(heartbeat);
    clients.delete(res);
    if (!clients.size) subscribers.delete(key);
  };

  res.on('close', cleanup);
  res.on('error', cleanup);
  return cleanup;
}

export function publish(userId, payload) {
  const clients = subscribers.get(keyOf(userId));
  if (!clients || !clients.size) return 0;

  const chunk = `data: ${JSON.stringify({ ...payload, at: new Date().toISOString() })}\n\n`;
  let delivered = 0;
  for (const res of clients) {
    if (!res.writableEnded) {
      res.write(chunk);
      delivered += 1;
    }
  }
  return delivered;
}

export function subscriberCount(userId) {
  return subscribers.get(keyOf(userId))?.size || 0;
}
