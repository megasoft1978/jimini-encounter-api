import { describe, it, expect } from 'vitest';
import { CreateEncounterSchema, EncounterFiltersSchema } from '../../src/types/index.js';
import { ZodError } from 'zod';

/**
 * Validation Tests
 *
 * Purpose: Ensure bad data is caught at API boundary
 *
 * Why Critical:
 * - Prevents invalid data from corrupting storage
 * - Provides clear error messages to API consumers
 * - Type safety guarantee throughout application
 */

describe('Encounter Validation', () => {
  describe('CreateEncounterSchema', () => {
    it('should validate correct encounter data', () => {
      const validData = {
        patientId: '550e8400-e29b-41d4-a716-446655440000',
        providerId: '123e4567-e89b-12d3-a456-426614174000',
        encounterDate: '2024-12-22T10:00:00Z',
        encounterType: 'initial_assessment',
        clinicalData: {
          notes: 'Patient presented with anxiety symptoms'
        }
      };

      const result = CreateEncounterSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(validData);
      }
    });

    it('should reject invalid UUID for patientId', () => {
      const invalidData = {
        patientId: 'not-a-uuid',
        providerId: '123e4567-e89b-12d3-a456-426614174000',
        encounterDate: '2024-12-22T10:00:00Z',
        encounterType: 'initial_assessment'
      };

      const result = CreateEncounterSchema.safeParse(invalidData);
      expect(result.success).toBe(false);

      if (!result.success) {
        const error = result.error.errors[0];
        expect(error.path).toEqual(['patientId']);
        expect(error.message).toContain('UUID');
      }
    });

    it('should reject invalid encounterType', () => {
      const invalidData = {
        patientId: '550e8400-e29b-41d4-a716-446655440000',
        providerId: '123e4567-e89b-12d3-a456-426614174000',
        encounterDate: '2024-12-22T10:00:00Z',
        encounterType: 'invalid_type'
      };

      const result = CreateEncounterSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject invalid date format', () => {
      const invalidData = {
        patientId: '550e8400-e29b-41d4-a716-446655440000',
        providerId: '123e4567-e89b-12d3-a456-426614174000',
        encounterDate: 'not-a-date',
        encounterType: 'follow_up'
      };

      const result = CreateEncounterSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should accept encounter without clinicalData (optional)', () => {
      const validData = {
        patientId: '550e8400-e29b-41d4-a716-446655440000',
        providerId: '123e4567-e89b-12d3-a456-426614174000',
        encounterDate: '2024-12-22T10:00:00Z',
        encounterType: 'follow_up'
      };

      const result = CreateEncounterSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should provide detailed errors for multiple invalid fields', () => {
      const invalidData = {
        patientId: 'bad-uuid',
        providerId: 'also-bad',
        encounterDate: 'bad-date',
        encounterType: 'invalid_type'
      };

      const result = CreateEncounterSchema.safeParse(invalidData);
      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.errors.length).toBeGreaterThanOrEqual(3);
      }
    });
  });

  describe('EncounterFiltersSchema', () => {
    it('should validate correct filter parameters', () => {
      const validFilters = {
        patientId: '550e8400-e29b-41d4-a716-446655440000',
        encounterType: 'follow_up',
        startDate: '2024-01-01T00:00:00Z',
        endDate: '2024-12-31T23:59:59Z'
      };

      const result = EncounterFiltersSchema.safeParse(validFilters);
      expect(result.success).toBe(true);
    });

    it('should accept empty filters', () => {
      const result = EncounterFiltersSchema.safeParse({});
      expect(result.success).toBe(true);
    });

    it('should reject invalid UUID in patientId filter', () => {
      const invalidFilters = {
        patientId: 'not-a-uuid'
      };

      const result = EncounterFiltersSchema.safeParse(invalidFilters);
      expect(result.success).toBe(false);
    });
  });
});
