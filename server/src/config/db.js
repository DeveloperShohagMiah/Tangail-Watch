import mongoose from 'mongoose';
import { config } from './env.js';

let memoryServer = null;

/**
 * Connect to MongoDB.
 *
 * - If MONGODB_URI is provided, connect to that real deployment.
 * - Otherwise, in non-production environments, start an in-memory MongoDB
 *   instance (mongodb-memory-server) so the API is fully functional locally.
 *   This is still a real MongoDB/Mongoose persistence layer, but ephemeral.
 */
export async function connectDB() {
  mongoose.set('strictQuery', true);

  let uri = config.mongoUri;

  if (!uri) {
    if (config.isProduction) {
      throw new Error('MONGODB_URI must be configured in production.');
    }
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri('tangail-watch');
    // Ephemeral by design: dev seed data is recreated on every start.
    console.info('[db] No MONGODB_URI set — started in-memory MongoDB for local development.');
  }

  await mongoose.connect(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
  });

  console.info(`[db] MongoDB connected (${config.isProduction ? 'production' : 'development'}).`);
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}

export const db = mongoose.connection;
