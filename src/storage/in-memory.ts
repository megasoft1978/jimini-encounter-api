import { Encounter, AuditLog, EncounterFilters, AuditFilters } from '../types/index.js';

/**
 * In-Memory Storage
 *
 * Design Decision: Using Map for O(1) lookups by ID
 * Production would use PostgreSQL with:
 * - Encrypted columns for PHI
 * - Row-level security
 * - Audit table with append-only constraint
 */

export class InMemoryStorage {
  private encounters: Map<string, Encounter> = new Map();
  private auditLogs: Map<string, AuditLog> = new Map();

  // Encounter operations
  async saveEncounter(encounter: Encounter): Promise<Encounter> {
    this.encounters.set(encounter.encounterId, encounter);
    return encounter;
  }

  async getEncounterById(encounterId: string): Promise<Encounter | null> {
    return this.encounters.get(encounterId) || null;
  }

  async findEncounters(filters: EncounterFilters): Promise<Encounter[]> {
    let results = Array.from(this.encounters.values());

    // Apply filters
    if (filters.patientId) {
      results = results.filter(e => e.patientId === filters.patientId);
    }
    if (filters.providerId) {
      results = results.filter(e => e.providerId === filters.providerId);
    }
    if (filters.encounterType) {
      results = results.filter(e => e.encounterType === filters.encounterType);
    }
    if (filters.startDate) {
      results = results.filter(e => e.encounterDate >= filters.startDate!);
    }
    if (filters.endDate) {
      results = results.filter(e => e.encounterDate <= filters.endDate!);
    }

    // Sort by date descending (most recent first)
    return results.sort((a, b) =>
      new Date(b.encounterDate).getTime() - new Date(a.encounterDate).getTime()
    );
  }

  // Audit operations
  async saveAuditLog(log: AuditLog): Promise<AuditLog> {
    this.auditLogs.set(log.auditId, log);
    return log;
  }

  async findAuditLogs(filters: AuditFilters): Promise<AuditLog[]> {
    let results = Array.from(this.auditLogs.values());

    if (filters.userId) {
      results = results.filter(log => log.userId === filters.userId);
    }
    if (filters.action) {
      results = results.filter(log => log.action === filters.action);
    }
    if (filters.resourceId) {
      results = results.filter(log => log.resourceId === filters.resourceId);
    }
    if (filters.startDate) {
      results = results.filter(log => log.timestamp >= filters.startDate!);
    }
    if (filters.endDate) {
      results = results.filter(log => log.timestamp <= filters.endDate!);
    }

    // Sort by timestamp descending
    return results.sort((a, b) =>
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  // Utility methods for testing
  async clear(): Promise<void> {
    this.encounters.clear();
    this.auditLogs.clear();
  }

  async getEncounterCount(): Promise<number> {
    return this.encounters.size;
  }

  async getAuditLogCount(): Promise<number> {
    return this.auditLogs.size;
  }
}

// Singleton instance
export const storage = new InMemoryStorage();
