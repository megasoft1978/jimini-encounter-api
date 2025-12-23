import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import Fastify, { FastifyInstance } from 'fastify';
import { encounterRoutes } from '../../src/routes/encounters.js';
import { auditRoutes } from '../../src/routes/audit.js';
import { errorHandler } from '../../src/middleware/error-handler.js';
import { storage } from '../../src/storage/in-memory.js';

/**
 * Integration Tests
 *
 * Purpose: Test full request/response cycle
 *
 * Why Critical:
 * - Validates middleware chain works correctly
 * - Tests authentication enforcement
 * - Verifies error responses don't leak PHI
 * - Ensures audit logging happens
 */

describe('Encounter API Integration', () => {
  let app: FastifyInstance;
  const validApiKey = 'demo-provider-key-001';

  beforeEach(async () => {
    // Create fresh Fastify instance
    app = Fastify();

    // Register routes
    await app.register(encounterRoutes);
    await app.register(auditRoutes);

    // Register error handler
    app.setErrorHandler(errorHandler);

    // Clear storage
    await storage.clear();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('POST /encounters', () => {
    it('should create encounter with valid data and auth', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/encounters',
        headers: {
          'x-api-key': validApiKey,
          'content-type': 'application/json'
        },
        payload: {
          patientId: '550e8400-e29b-41d4-a716-446655440000',
          providerId: '123e4567-e89b-12d3-a456-426614174000',
          encounterDate: '2024-12-22T10:00:00Z',
          encounterType: 'initial_assessment',
          clinicalData: {
            notes: 'Test notes'
          }
        }
      });

      expect(response.statusCode).toBe(201);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(body.data.encounterId).toBeDefined();
      expect(body.data.patientId).toBe('550e8400-e29b-41d4-a716-446655440000');
      expect(body.data.metadata.createdBy).toBe('provider-001');
    });

    it('should reject request without API key', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/encounters',
        headers: {
          'content-type': 'application/json'
        },
        payload: {
          patientId: '550e8400-e29b-41d4-a716-446655440000',
          providerId: '123e4567-e89b-12d3-a456-426614174000',
          encounterDate: '2024-12-22T10:00:00Z',
          encounterType: 'initial_assessment'
        }
      });

      expect(response.statusCode).toBe(401);

      const body = response.json();
      expect(body.error).toBe('Unauthorized');
      expect(body.message).toContain('API key');
    });

    it('should reject invalid encounter data with detailed errors', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/encounters',
        headers: {
          'x-api-key': validApiKey,
          'content-type': 'application/json'
        },
        payload: {
          patientId: 'not-a-uuid',
          providerId: '123e4567-e89b-12d3-a456-426614174000',
          encounterDate: 'invalid-date',
          encounterType: 'invalid_type'
        }
      });

      expect(response.statusCode).toBe(400);

      const body = response.json();
      expect(body.error).toBe('Validation Error');
      expect(body.errors).toBeDefined();
      expect(Array.isArray(body.errors)).toBe(true);
      expect(body.errors.length).toBeGreaterThanOrEqual(2);

      // Check error structure
      const error = body.errors[0];
      expect(error.field).toBeDefined();
      expect(error.message).toBeDefined();
    });

    it('should not leak PHI in validation errors', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/encounters',
        headers: {
          'x-api-key': validApiKey,
          'content-type': 'application/json'
        },
        payload: {
          patientId: 'not-a-uuid',
          providerId: '123e4567-e89b-12d3-a456-426614174000',
          encounterDate: '2024-12-22T10:00:00Z',
          encounterType: 'initial_assessment'
        }
      });

      const body = response.json();
      const responseStr = JSON.stringify(body);

      // Ensure no actual patientId value appears in error
      expect(responseStr).not.toContain('not-a-uuid');
    });
  });

  describe('GET /encounters/:encounterId', () => {
    it('should retrieve created encounter', async () => {
      // First create an encounter
      const createResponse = await app.inject({
        method: 'POST',
        url: '/encounters',
        headers: {
          'x-api-key': validApiKey,
          'content-type': 'application/json'
        },
        payload: {
          patientId: '550e8400-e29b-41d4-a716-446655440000',
          providerId: '123e4567-e89b-12d3-a456-426614174000',
          encounterDate: '2024-12-22T10:00:00Z',
          encounterType: 'follow_up'
        }
      });

      const created = createResponse.json();
      const encounterId = created.data.encounterId;

      // Then retrieve it
      const getResponse = await app.inject({
        method: 'GET',
        url: `/encounters/${encounterId}`,
        headers: {
          'x-api-key': validApiKey
        }
      });

      expect(getResponse.statusCode).toBe(200);

      const body = getResponse.json();
      expect(body.success).toBe(true);
      expect(body.data.encounterId).toBe(encounterId);
    });

    it('should return 404 for non-existent encounter', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/encounters/550e8400-e29b-41d4-a716-446655440099',
        headers: {
          'x-api-key': validApiKey
        }
      });

      expect(response.statusCode).toBe(404);

      const body = response.json();
      expect(body.error).toBe('Not Found');
    });

    it('should reject invalid UUID format', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/encounters/not-a-uuid',
        headers: {
          'x-api-key': validApiKey
        }
      });

      expect(response.statusCode).toBe(400);

      const body = response.json();
      expect(body.message).toContain('UUID');
    });
  });

  describe('Audit Trail', () => {
    it('should log CREATE and READ actions in audit trail', async () => {
      // Create encounter
      const createResponse = await app.inject({
        method: 'POST',
        url: '/encounters',
        headers: {
          'x-api-key': validApiKey,
          'content-type': 'application/json'
        },
        payload: {
          patientId: '550e8400-e29b-41d4-a716-446655440000',
          providerId: '123e4567-e89b-12d3-a456-426614174000',
          encounterDate: '2024-12-22T10:00:00Z',
          encounterType: 'initial_assessment'
        }
      });

      const created = createResponse.json();
      const encounterId = created.data.encounterId;

      // Read encounter
      await app.inject({
        method: 'GET',
        url: `/encounters/${encounterId}`,
        headers: {
          'x-api-key': validApiKey
        }
      });

      // Query audit logs
      const auditResponse = await app.inject({
        method: 'GET',
        url: '/audit/encounters',
        headers: {
          'x-api-key': validApiKey
        }
      });

      expect(auditResponse.statusCode).toBe(200);

      const audit = auditResponse.json();
      expect(audit.data).toBeDefined();
      expect(audit.data.length).toBeGreaterThanOrEqual(2);

      // Verify CREATE action
      const createLog = audit.data.find((log: any) =>
        log.action === 'CREATE' && log.resourceId === encounterId
      );
      expect(createLog).toBeDefined();
      expect(createLog.userId).toBe('provider-001');

      // Verify READ action
      const readLog = audit.data.find((log: any) =>
        log.action === 'READ' && log.resourceId === encounterId
      );
      expect(readLog).toBeDefined();
    });
  });
});
