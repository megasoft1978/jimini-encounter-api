import { randomUUID } from 'crypto';
import {
  CreateEncounterDTO,
  Encounter,
  EncounterFilters
} from '../types/index.js';
import { InMemoryStorage } from '../storage/in-memory.js';
import { AuditService } from './audit.service.js';
import { logger } from '../utils/logger.js';

/**
 * Encounter Service
 *
 * Core business logic for encounter management.
 * Separated from HTTP layer for:
 * - Unit testability (no HTTP mocking needed)
 * - Reusability (can be called from CLI, scheduled jobs, etc.)
 * - Clear separation of concerns
 */

export class EncounterService {
  constructor(
    private storage: InMemoryStorage,
    private auditService: AuditService
  ) {}

  /**
   * Create a new encounter
   *
   * @param data - Validated encounter data (validation happens at route layer)
   * @param userId - Authenticated user creating the record
   * @returns Created encounter with generated ID and metadata
   */
  async createEncounter(
    data: CreateEncounterDTO,
    userId: string
  ): Promise<Encounter> {
    const now = new Date().toISOString();

    const encounter: Encounter = {
      encounterId: randomUUID(),
      ...data,
      metadata: {
        createdAt: now,
        updatedAt: now,
        createdBy: userId
      }
    };

    await this.storage.saveEncounter(encounter);

    // Log audit trail (CREATE action)
    await this.auditService.logAccess('CREATE', encounter.encounterId, userId);

    // Application log (PHI-safe)
    logger.info('Encounter created', {
      encounterId: encounter.encounterId,
      encounterType: encounter.encounterType,
      createdBy: userId
      // NOTE: patientId is PHI - never log it
    });

    return encounter;
  }

  /**
   * Get encounter by ID
   *
   * @param encounterId - UUID of encounter to retrieve
   * @param userId - Authenticated user accessing the record
   * @returns Encounter if found, null otherwise
   */
  async getEncounterById(
    encounterId: string,
    userId: string
  ): Promise<Encounter | null> {
    const encounter = await this.storage.getEncounterById(encounterId);

    if (encounter) {
      // Log audit trail (READ action)
      await this.auditService.logAccess('READ', encounterId, userId);

      logger.info('Encounter retrieved', {
        encounterId,
        userId
      });
    } else {
      logger.warn('Encounter not found', {
        encounterId,
        userId
      });
    }

    return encounter;
  }

  /**
   * Query encounters with filters
   *
   * @param filters - Optional filters (patientId, providerId, date range, etc.)
   * @param userId - Authenticated user running the query
   * @returns Array of matching encounters
   */
  async queryEncounters(
    filters: EncounterFilters,
    userId: string
  ): Promise<Encounter[]> {
    const encounters = await this.storage.findEncounters(filters);

    // Log each read for audit compliance
    for (const encounter of encounters) {
      await this.auditService.logAccess('READ', encounter.encounterId, userId);
    }

    logger.info('Encounters queried', {
      filterCount: Object.keys(filters).length,
      resultCount: encounters.length,
      userId
      // NOTE: Don't log actual filter values - might contain PHI
    });

    return encounters;
  }
}
