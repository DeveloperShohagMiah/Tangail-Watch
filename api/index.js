/**
 * Vercel entry point for the Tangail Watch REST API.
 *
 * The whole Express app is bundled into this single Node.js function. Requests
 * to /api/* are routed here by the rewrite in vercel.json; Vercel keeps the
 * original request path, so Express sees the same URLs as it does locally.
 *
 * Mongoose connections are cached on the module instance because Vercel reuses
 * warm function instances. Without the cache every invocation would open a new
 * pool and exhaust the database connection limit.
 */
import app from '../server/src/app.js';
import { connectDB, db } from '../server/src/config/db.js';

export const config = {
  maxDuration: 300,
};

let dbPromise = null;

async function ensureDb() {
  if (db.readyState === 1) return;

  if (!dbPromise) dbPromise = connectDB();
  try {
    await dbPromise;
  } catch (error) {
    dbPromise = null;
    throw error;
  }
}

export default async function handler(req, res) {
  try {
    await ensureDb();
  } catch (error) {
    console.error('[vercel] MongoDB connection failed:', error);
    res.status(503).json({ success: false, message: 'Database is temporarily unavailable.' });
    return;
  }

  return app(req, res);
}
