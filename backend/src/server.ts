import app from './app.js';
import { pool } from './config/db.js';
import { env } from './config/env.js';

const HOST = '0.0.0.0';

const server = app.listen(env.port, HOST, () => {
  console.log(`Backend server listening on http://${HOST}:${env.port}`);
});

let isShuttingDown = false;

async function shutdown(signal: string): Promise<void> {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;
  console.log(`Received ${signal}. Shutting down gracefully...`);

  const forceExitTimer = setTimeout(() => {
    console.error('Forced shutdown due to timeout');
    process.exit(1);
  }, 10_000);
  forceExitTimer.unref();

  server.close(async (serverErr) => {
    if (serverErr) {
      console.error('Error closing HTTP server:', serverErr);
    }

    try {
      await pool.end();
      console.log('Database pool closed');
      process.exit(serverErr ? 1 : 0);
    } catch (dbErr) {
      console.error('Error closing database pool:', dbErr);
      process.exit(1);
    }
  });
}

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});
