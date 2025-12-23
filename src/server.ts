import Fastify from 'fastify';
import cors from '@fastify/cors';
import { config } from './config/index.js';
import { encounterRoutes } from './routes/encounters.js';
import { auditRoutes } from './routes/audit.js';
import { errorHandler, notFoundHandler } from './middleware/error-handler.js';

const fastify = Fastify({
  logger: {
    level: config.logLevel,
    transport: config.nodeEnv === 'development'
      ? { target: 'pino-pretty' }
      : undefined
  }
});

// Register plugins
await fastify.register(cors);

// Health check endpoint
fastify.get('/health', async () => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

// Register routes
await fastify.register(encounterRoutes);
await fastify.register(auditRoutes);

// Register error handlers
fastify.setErrorHandler(errorHandler);
fastify.setNotFoundHandler(notFoundHandler);

// Start server
const start = async () => {
  try {
    await fastify.listen({ port: config.port as number, host: '0.0.0.0' });
    console.log(`🚀 Server running on http://localhost:${config.port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
