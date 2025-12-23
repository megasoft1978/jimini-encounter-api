import { FastifyRequest, FastifyReply } from 'fastify';
import { ZodSchema, ZodError } from 'zod';
import { logger } from '../utils/logger.js';

/**
 * Validation Middleware Factory
 *
 * Creates middleware that validates request body against Zod schema.
 * Returns clear, actionable error messages without exposing internals.
 *
 * Design Decision: Validate at API boundary (fail fast)
 * - Catch bad data before it reaches business logic
 * - Clear error messages for API consumers
 * - Type safety throughout application
 */

export function validateBody(schema: ZodSchema) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      // Validate and parse request body
      request.body = schema.parse(request.body);
    } catch (error) {
      if (error instanceof ZodError) {
        const validationErrors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code
        }));

        logger.warn('Request validation failed', {
          path: request.url,
          method: request.method,
          errorCount: validationErrors.length
          // NOTE: Don't log actual field values - might contain PHI
        });

        return reply.status(400).send({
          error: 'Validation Error',
          message: 'Request body validation failed',
          errors: validationErrors
        });
      }

      // Unknown error
      logger.error('Unexpected validation error', error);
      return reply.status(500).send({
        error: 'Internal Server Error',
        message: 'An unexpected error occurred during validation'
      });
    }
  };
}

/**
 * Validate query parameters
 */
export function validateQuery(schema: ZodSchema) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      request.query = schema.parse(request.query);
    } catch (error) {
      if (error instanceof ZodError) {
        const validationErrors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }));

        logger.warn('Query validation failed', {
          path: request.url,
          errorCount: validationErrors.length
        });

        return reply.status(400).send({
          error: 'Validation Error',
          message: 'Query parameters validation failed',
          errors: validationErrors
        });
      }

      logger.error('Unexpected query validation error', error);
      return reply.status(500).send({
        error: 'Internal Server Error',
        message: 'An unexpected error occurred'
      });
    }
  };
}
