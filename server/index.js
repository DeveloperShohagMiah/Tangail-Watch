import app from './src/app.js';
import { connectDB } from './src/config/db.js';
import { config } from './src/config/env.js';
import { seedDatabase } from './src/seed.js';

async function start() {
  try {
    await connectDB();

    // The dev in-memory database starts empty; give it realistic demo content
    // so the whole product can be explored without manual setup.
    if (!config.isProduction && !config.mongoUri) {
      await seedDatabase();
    }

    app.listen(config.port, () => {
      console.info(`[server] Tangail Watch API listening on http://localhost:${config.port}`);
    });
  } catch (error) {
    console.error('[server] Failed to start:', error);
    process.exit(1);
  }
}

process.on('unhandledRejection', (reason) => {
  console.error('[server] Unhandled rejection:', reason);
});

start();
