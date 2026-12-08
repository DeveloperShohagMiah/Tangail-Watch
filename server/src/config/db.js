import mongoose from 'mongoose';
import { config } from './env.js';

/**
 * Connect to the configured MongoDB deployment.
 *
 * A real MONGODB_URI is required in every environment — there is no in-memory
 * or mock database path. The application will refuse to start without it.
 */
export async function connectDB() {
  mongoose.set('strictQuery', true);

  if (!config.mongoUri) {
    throw new Error('MONGODB_URI must be configured to start Tangail Watch.');
  }

  await mongoose.connect(config.mongoUri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
  });

  console.info(`[db] MongoDB connected (${config.isProduction ? 'production' : 'development'}).`);
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
}

export const db = mongoose.connection;
