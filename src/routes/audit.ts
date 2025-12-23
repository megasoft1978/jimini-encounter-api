import { FastifyInstance } from 'fastify';
import { AuditService } from '../services/audit.service.js';
import { storage } from '../storage/in-memory.js';
import { AuditFiltersSchema } from '../types/index.js';
import { authMiddleware } from '../middleware/auth.js';
import { validateQuery } from '../middleware/validation.js';
import { logger } from '../utils/logger.js';

/**
 * Audit Routes
 *
 * Implements audit log retrieval endpoint:
 * - GET /audit/encounters (query audit logs with filters)
 *
 * Security Note: Audit logs may contain PHI references
 * - Only authorized users can access
 * - Results are automatically PHI-redacted by logger
 * - No PHI in URL parameters
 */

export async function auditRoutes(fastify: FastifyInstance) {
  // Initialize service
  const auditService = new AuditService(storage);

  /**
   * GET /audit/encounters
   * Query audit logs with optional filters
   *
   * Query Parameters:
   * - userId (uuid): Filter by user who performed action
   * - action (enum): Filter by action type (CREATE, READ, UPDATE, DELETE)
   * - resourceId (uuid): Filter by specific encounter ID
   * - startDate (ISO 8601): Filter logs after this date
   * - endDate (ISO 8601): Filter logs before this date
   */
  fastify.get(
    '/audit/encounters',
    {
      preHandler: [
        authMiddleware,
        validateQuery(AuditFiltersSchema.partial())
      ]
    },
    async (request, reply) => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const filters = request.query as any;

        const auditLogs = await auditService.queryAuditLogs(filters);

        logger.info('API: Audit logs retrieved', {
          count: auditLogs.length,
          userId: request.userId,
          filters
        });

        return reply.status(200).send({
          success: true,
          data: auditLogs,
          count: auditLogs.length
        });
      } catch (error) {
        logger.error('Failed to retrieve audit logs', error);
        throw error;
      }
    }
  );
}
