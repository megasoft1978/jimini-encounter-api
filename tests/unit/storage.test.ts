import { describe, it, expect, beforeEach } from 'vitest';
import { storage } from '../../src/storage/in-memory.js';
import { Encounter } from '../../src/models/encounter.model.js';
import { AuditLog } from '../../src/models/audit.model.js';

/**
 * Storage Layer Tests
 *
 * Purpose: Test in-memory storage operations
 *
 * Why Important:
 * - Verify CRUD operations work correctly
 * - Test query filtering logic
 * - Ensure data isolation between tests
 */

describe('In-Memory Storage', () => {
  beforeEach(async () => {
    // Clear storage before each test
    await storage.clear();
  });

  describe('Encounter Operations', () => {
    describe('saveEncounter', () => {
      it('should save and store an encounter', async () => {
        const encounter: Encounter = {
          encounterId: 'enc-001',
          patientId: 'patient-001',
          providerId: 'provider-001',
          encounterDate: '2025-01-15T10:00:00Z',
          encounterType: 'initial_assessment',
          metadata: {
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdBy: 'user-001'
          }
        };

        await storage.saveEncounter(encounter);
        const retrieved = await storage.getEncounterById('enc-001');

        expect(retrieved).toEqual(encounter);
      });
    });

    describe('getEncounterById', () => {
      it('should retrieve an existing encounter', async () => {
        const encounter: Encounter = {
          encounterId: 'enc-002',
          patientId: 'patient-002',
          providerId: 'provider-002',
          encounterDate: '2025-01-15T10:00:00Z',
          encounterType: 'follow_up',
          metadata: {
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdBy: 'user-002'
          }
        };

        await storage.saveEncounter(encounter);
        const result = await storage.getEncounterById('enc-002');

        expect(result).toEqual(encounter);
      });

      it('should return null for non-existent encounter', async () => {
        const result = await storage.getEncounterById('non-existent');
        expect(result).toBeNull();
      });
    });

    describe('findEncounters', () => {
      beforeEach(async () => {
        // Create test data
        await storage.saveEncounter({
          encounterId: 'enc-1',
          patientId: 'patient-A',
          providerId: 'provider-X',
          encounterDate: '2025-01-10T10:00:00Z',
          encounterType: 'initial_assessment',
          metadata: {
            createdAt: '2025-01-10T10:00:00Z',
            updatedAt: '2025-01-10T10:00:00Z',
            createdBy: 'user-1'
          }
        });

        await storage.saveEncounter({
          encounterId: 'enc-2',
          patientId: 'patient-A',
          providerId: 'provider-Y',
          encounterDate: '2025-01-15T10:00:00Z',
          encounterType: 'follow_up',
          metadata: {
            createdAt: '2025-01-15T10:00:00Z',
            updatedAt: '2025-01-15T10:00:00Z',
            createdBy: 'user-1'
          }
        });

        await storage.saveEncounter({
          encounterId: 'enc-3',
          patientId: 'patient-B',
          providerId: 'provider-X',
          encounterDate: '2025-01-20T10:00:00Z',
          encounterType: 'initial_assessment',
          metadata: {
            createdAt: '2025-01-20T10:00:00Z',
            updatedAt: '2025-01-20T10:00:00Z',
            createdBy: 'user-2'
          }
        });
      });

      it('should return all encounters when no filters', async () => {
        const results = await storage.findEncounters({});
        expect(results).toHaveLength(3);
      });

      it('should filter by patientId', async () => {
        const results = await storage.findEncounters({
          patientId: 'patient-A'
        });
        expect(results).toHaveLength(2);
        expect(results.every(e => e.patientId === 'patient-A')).toBe(true);
      });

      it('should filter by providerId', async () => {
        const results = await storage.findEncounters({
          providerId: 'provider-X'
        });
        expect(results).toHaveLength(2);
        expect(results.every(e => e.providerId === 'provider-X')).toBe(true);
      });

      it('should filter by encounterType', async () => {
        const results = await storage.findEncounters({
          encounterType: 'initial_assessment'
        });
        expect(results).toHaveLength(2);
        expect(results.every(e => e.encounterType === 'initial_assessment')).toBe(true);
      });

      it('should filter by date range', async () => {
        const results = await storage.findEncounters({
          startDate: '2025-01-12T00:00:00Z',
          endDate: '2025-01-18T23:59:59Z'
        });
        expect(results).toHaveLength(1);
        expect(results[0].encounterId).toBe('enc-2');
      });

      it('should filter by startDate only', async () => {
        const results = await storage.findEncounters({
          startDate: '2025-01-15T00:00:00Z'
        });
        expect(results).toHaveLength(2);
        expect(results.every(e => new Date(e.encounterDate) >= new Date('2025-01-15T00:00:00Z'))).toBe(true);
      });

      it('should filter by endDate only', async () => {
        const results = await storage.findEncounters({
          endDate: '2025-01-15T23:59:59Z'
        });
        expect(results).toHaveLength(2);
        expect(results.every(e => new Date(e.encounterDate) <= new Date('2025-01-15T23:59:59Z'))).toBe(true);
      });

      it('should combine multiple filters', async () => {
        const results = await storage.findEncounters({
          patientId: 'patient-A',
          encounterType: 'initial_assessment'
        });
        expect(results).toHaveLength(1);
        expect(results[0].encounterId).toBe('enc-1');
      });

      it('should return empty array when no matches', async () => {
        const results = await storage.findEncounters({
          patientId: 'non-existent'
        });
        expect(results).toHaveLength(0);
      });
    });

  });

  describe('Audit Operations', () => {
    describe('saveAuditLog', () => {
      it('should create and store an audit log', async () => {
        const auditLog: AuditLog = {
          auditId: 'audit-001',
          action: 'CREATE',
          resourceType: 'encounter',
          resourceId: 'enc-001',
          userId: 'user-001',
          timestamp: new Date().toISOString(),
          ipAddress: '127.0.0.1',
          userAgent: 'test-agent'
        };

        await storage.saveAuditLog(auditLog);
        const results = await storage.findAuditLogs({});

        expect(results).toHaveLength(1);
        expect(results[0]).toEqual(auditLog);
      });
    });

    describe('findAuditLogs', () => {
      beforeEach(async () => {
        await storage.saveAuditLog({
          auditId: 'audit-1',
          action: 'CREATE',
          resourceType: 'encounter',
          resourceId: 'enc-1',
          userId: 'user-A',
          timestamp: '2025-01-10T10:00:00Z',
          ipAddress: '127.0.0.1',
          userAgent: 'agent-1'
        });

        await storage.saveAuditLog({
          auditId: 'audit-2',
          action: 'READ',
          resourceType: 'encounter',
          resourceId: 'enc-1',
          userId: 'user-A',
          timestamp: '2025-01-15T10:00:00Z',
          ipAddress: '127.0.0.1',
          userAgent: 'agent-1'
        });

        await storage.saveAuditLog({
          auditId: 'audit-3',
          action: 'CREATE',
          resourceType: 'encounter',
          resourceId: 'enc-2',
          userId: 'user-B',
          timestamp: '2025-01-20T10:00:00Z',
          ipAddress: '192.168.1.1',
          userAgent: 'agent-2'
        });
      });

      it('should return all audit logs when no filters', async () => {
        const results = await storage.findAuditLogs({});
        expect(results).toHaveLength(3);
      });

      it('should filter by action', async () => {
        const results = await storage.findAuditLogs({ action: 'CREATE' });
        expect(results).toHaveLength(2);
        expect(results.every(log => log.action === 'CREATE')).toBe(true);
      });

      it('should filter by userId', async () => {
        const results = await storage.findAuditLogs({ userId: 'user-A' });
        expect(results).toHaveLength(2);
        expect(results.every(log => log.userId === 'user-A')).toBe(true);
      });

      it('should filter by resourceId', async () => {
        const results = await storage.findAuditLogs({ resourceId: 'enc-1' });
        expect(results).toHaveLength(2);
        expect(results.every(log => log.resourceId === 'enc-1')).toBe(true);
      });

      it('should filter by date range', async () => {
        const results = await storage.findAuditLogs({
          startDate: '2025-01-12T00:00:00Z',
          endDate: '2025-01-18T23:59:59Z'
        });
        expect(results).toHaveLength(1);
        expect(results[0].auditId).toBe('audit-2');
      });

      it('should combine multiple filters', async () => {
        const results = await storage.findAuditLogs({
          userId: 'user-A',
          action: 'READ'
        });
        expect(results).toHaveLength(1);
        expect(results[0].auditId).toBe('audit-2');
      });
    });
  });

  describe('clear', () => {
    it('should clear all data', async () => {
      await storage.saveEncounter({
        encounterId: 'enc-clear',
        patientId: 'patient',
        providerId: 'provider',
        encounterDate: '2025-01-15T10:00:00Z',
        encounterType: 'initial_assessment',
        metadata: {
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdBy: 'user-1'
        }
      });

      await storage.saveAuditLog({
        auditId: 'audit-clear',
        action: 'CREATE',
        resourceType: 'encounter',
        resourceId: 'enc-clear',
        userId: 'user-1',
        timestamp: new Date().toISOString(),
        ipAddress: '127.0.0.1',
        userAgent: 'test'
      });

      await storage.clear();

      const encounters = await storage.findEncounters({});
      const auditLogs = await storage.findAuditLogs({});

      expect(encounters).toHaveLength(0);
      expect(auditLogs).toHaveLength(0);
    });
  });
});
