import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import config from './config/env.js';
import { createApp } from './app.js';
import { initDatabase } from './db/database.js';
import { seedDatabase } from './db/seed.js';
import AssistantKnowledgeService from './services/assistantKnowledgeService.js';
import { setupSocketIO } from './sockets/chatSocket.js';
import syncEngine from './modules/property-data/jobs/sync-engine.js';
import logger from './utils/logger.js';

async function bootstrap() {
  try {
    // 1. Initialize SQLite Database Schema & Seed Initial Launch Regions
    initDatabase();
    await seedDatabase();

    // 2. Build Express App
    const app = createApp();

    // 3. Create HTTP & Socket.IO Servers
    const server = http.createServer(app);
    const socketOrigins = [config.corsOrigin, config.frontendUrl];
    if (config.nodeEnv !== 'production') {
      socketOrigins.push('http://localhost:5173', 'http://127.0.0.1:5173');
    }
    const io = new SocketIOServer(server, {
      cors: {
        origin: [...new Set(socketOrigins)],
        methods: ['GET', 'POST'],
        credentials: true,
      },
    });

    // 4. Bind Real-time Handlers
    setupSocketIO(io);

    // 5. Start Background Real Estate Data Sync Engine
    syncEngine.start(60000);
    const assistantKnowledgeTimer = AssistantKnowledgeService.startRefreshScheduler();

    // 6. Start Listening
    server.listen(config.port, () => {
      logger.info(`=======================================================`);
      logger.info(`🏛️  GRIHA SAATHI API ENGINE ACTIVE`);
      logger.info(`📡 Port: ${config.port} | Mode: ${config.nodeEnv}`);
      logger.info(`🗺️  Launch Regions: Delhi, Haryana, Punjab, HP, J&K`);
      logger.info(`🔗 Base URL: http://localhost:${config.port}/api/${config.apiVersion}`);
      logger.info(`⚡ Data Acquisition Engine: Background Workers Active`);
      logger.info(`=======================================================`);
    });

    // Graceful Shutdown
    const shutdown = () => {
      logger.info('Shutting down Griha Saathi API server...');
      clearInterval(assistantKnowledgeTimer);
      syncEngine.stop();
      server.close(() => {
        logger.info('Server closed cleanly.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  } catch (err) {
    logger.error('Fatal initialization error:', err);
    process.exit(1);
  }
}

bootstrap();

