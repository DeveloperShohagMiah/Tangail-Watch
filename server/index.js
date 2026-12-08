import app from './src/app.js';
import { connectDB } from './src/config/db.js';
import { config } from './src/config/env.js';

async function start() {
  try {
    await connectDB();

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
