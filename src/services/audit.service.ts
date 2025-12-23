import { randomUUID } from 'crypto';
import { AuditLog, AuditFilters } from '../types/index.js';
import { InMemoryStorage } from '../storage/in-memory.js';
import { logger } from '../utils/logger.js';

/**
 * Audit Service
 *
 * Handles compliance audit logging for all data access.
 * In production:
 * - Writes to separate, immutable audit database
 * - Never allows UPDATE/DELETE on audit records
 * - Includes detailed request metadata
 * - Triggers alerts on suspicious patterns
 */

export class AuditService {
  constructor(private storage: InMemoryStorage) {}

  async logAccess(
    action: AuditLog['action'],
    resourceId: string,
    userId: string,
    metadata?: { ipAddress?: string; userAgent?: string }
  ): Promise<AuditLog> {
    const auditLog: AuditLog = {
      auditId: randomUUID(),
      action,
      resourceType: 'encounter',
      resourceId,
      userId,
      timestamp: new Date().toISOString(),
      ipAddress: metadata?.ipAddress,
      userAgent: metadata?.userAgent
    };

    await this.storage.saveAuditLog(auditLog);

    // Log audit event (without PHI)
    logger.info('Audit log created', {
      auditId: auditLog.auditId,
      action: auditLog.action,
      userId: auditLog.userId
    });

    return auditLog;
  }

  async queryAuditLogs(filters: AuditFilters): Promise<AuditLog[]> {
    return this.storage.findAuditLogs(filters);
  }
}
