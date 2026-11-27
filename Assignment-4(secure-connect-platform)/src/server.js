const http = require('node:http');
const { createApp } = require('./app');
const { loadConfig } = require('./config/env');
const { connectDatabase, closeDatabase } = require('./config/database');
const { attachChatSocket } = require('./sockets/chat.socket');

async function startServer() {
  const config = loadConfig();
  await connectDatabase();

  const app = createApp();
  const httpServer = http.createServer(app);
  const io = attachChatSocket(httpServer);

  await new Promise((resolve, reject) => {
    httpServer.once('error', reject);
    httpServer.listen(config.port, () => {
      httpServer.removeListener('error', reject);
      resolve();
    });
  });

  console.log('--------------------------------------------------');
  console.log(' Secure Connect & Communication Platform');
  console.log(` API:  http://localhost:${config.port}/api`);
  console.log(` Chat: http://localhost:${config.port}/chat`);
  console.log(` Mode: ${config.nodeEnv}`);
  console.log('--------------------------------------------------');

  let isShuttingDown = false;
  const shutdown = async (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    console.log(`[server] ${signal} received. Shutting down gracefully...`);
    io.close();
    httpServer.close(async () => {
      await closeDatabase();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  return { app, httpServer, io };
}

startServer().catch(async (error) => {
  console.error('[startup] Unable to start Secure Connect:', error.message);
  await closeDatabase().catch(() => {});
  process.exit(1);
});
