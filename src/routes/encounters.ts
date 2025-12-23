import { FastifyInstance } from 'fastify';
import { EncounterService } from '../services/encounter.service.js';
import { AuditService } from '../services/audit.service.js';
import { storage } from '../storage/in-memory.js';
import {
  CreateEncounterSchema,
  EncounterFiltersSchema
} from '../types/index.js';
import { authMiddleware } from '../middleware/auth.js';
import { validateBody, validateQuery } from '../middleware/validation.js';
import { logger } from '../utils/logger.js';

/**
 * Encounter Routes
 *
 * Implements the three required endpoints:
 * - POST /encounters (create)
 * - GET /encounters/:encounterId (retrieve)
 * - GET /encounters (query with filters)
 */

export async function encounterRoutes(fastify: FastifyInstance) {
  // Initialize services
  const auditService = new AuditService(storage);
  const encounterService = new EncounterService(storage, auditService);

  /**
   * POST /encounters
   * Create a new encounter record
   */
  fastify.post(
    '/encounters',
    {
      preHandler: [
        authMiddleware,
        validateBody(CreateEncounterSchema)
      ]
    },
    async (request, reply) => {
      try {
        const encounter = await encounterService.createEncounter(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          request.body as any,
          request.userId
        );

        logger.info('API: Encounter created', {
          encounterId: encounter.encounterId,
          userId: request.userId
        });

        return reply.status(201).send({
          success: true,
          data: encounter
        });
      } catch (error) {
        logger.error('Failed to create encounter', error);
        throw error;
      }
    }
  );

  /**
   * GET /encounters/:encounterId
   * Retrieve a specific encounter by ID
   */
  fastify.get<{ Params: { encounterId: string } }>(
    '/encounters/:encounterId',
    {
      preHandler: [authMiddleware]
    },
    async (request, reply) => {
      try {
        const { encounterId } = request.params;

        // Validate UUID format
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(encounterId)) {
          return reply.status(400).send({
            error: 'Validation Error',
            message: 'encounterId must be a valid UUID'
          });
        }

        const encounter = await encounterService.getEncounterById(
          encounterId,
          request.userId
        );

        if (!encounter) {
          return reply.status(404).send({
            error: 'Not Found',
            message: 'Encounter not found'
          });
        }

        return reply.status(200).send({
          success: true,
          data: encounter
        });
      } catch (error) {
        logger.error('Failed to retrieve encounter', error);
        throw error;
      }
    }
  );

  /**
   * GET /encounters
   * Query encounters with optional filters
   *
   * Query Parameters:
   * - patientId (uuid): Filter by patient
   * - providerId (uuid): Filter by provider
   * - encounterType (enum): Filter by encounter type
   * - startDate (ISO 8601): Filter encounters after this date
   * - endDate (ISO 8601): Filter encounters before this date
   */
  fastify.get(
    '/encounters',
    {
      preHandler: [
        authMiddleware,
        validateQuery(EncounterFiltersSchema.partial())
      ]
    },
    async (request, reply) => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const filters = request.query as any;

        const encounters = await encounterService.queryEncounters(
          filters,
          request.userId
        );

        return reply.status(200).send({
          success: true,
          data: encounters,
          count: encounters.length
        });
      } catch (error) {
        logger.error('Failed to query encounters', error);
        throw error;
      }
    }
  );
}
