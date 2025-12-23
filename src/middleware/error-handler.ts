import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { logger } from '../utils/logger.js';

/**
 * Global Error Handler
 *
 * Catches unhandled errors and returns safe error responses.
 *
 * CRITICAL: Never expose internal details in error messages
 * - Stack traces only in development
 * - Generic messages in production
 * - No PHI in error responses
 *
 * Design Pattern: Centralized error handling
 * - Consistent error format across API
 * - Single place to add monitoring/alerting
 * - Safe error disclosure
 */

export function errorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply
) {
  // Log error (PHI-safe)
  logger.error('Request error', {
    message: error.message,
    statusCode: error.statusCode,
    path: request.url,
    method: request.method,
    userId: request.userId
  });

  // Determine status code
  const statusCode = error.statusCode || 500;

  // Prepare error response
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const response: any = {
    error: error.name || 'Error',
    message: statusCode === 500
      ? 'An internal server error occurred'
      : error.message
  };

  // Include stack trace only in development
  if (process.env.NODE_ENV === 'development' && error.stack) {
    response.stack = error.stack;
  }

  // Send error response
  reply.status(statusCode).send(response);
}

/**
 * Not Found Handler
 */
export function notFoundHandler(
  request: FastifyRequest,
  reply: FastifyReply
) {
  logger.warn('Route not found', {
    path: request.url,
    method: request.method,
    userId: request.userId
  });

  reply.status(404).send({
    error: 'Not Found',
    message: `Route ${request.method} ${request.url} not found`
  });
}
