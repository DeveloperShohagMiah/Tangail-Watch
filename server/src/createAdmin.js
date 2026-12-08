import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from './config/db.js';
import User from './models/User.js';

/** Provision a real administrator from environment credentials. */
export async function createAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured to create an administrator.');
  }
  if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters.');
  }

  const normalizedEmail = email.toLowerCase().trim();
  const name = process.env.ADMIN_NAME || normalizedEmail.split('@')[0];
  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await User.findOneAndUpdate(
    { email: normalizedEmail },
    {
      $set: {
        name,
        password: passwordHash,
        role: 'admin',
        isVerified: true,
        isSuspended: false,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  console.info(`[admin] Administrator ready for ${admin.email}.`);
  return admin;
}

async function main() {
  await connectDB();
  try {
    await createAdmin();
  } finally {
    await disconnectDB();
  }
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (invokedPath === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error('[admin] Failed:', error);
    process.exitCode = 1;
  });
}
