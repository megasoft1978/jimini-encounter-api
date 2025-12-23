import { describe, it, expect } from 'vitest';
import { PHIRedactor } from '../../src/utils/phi-redactor.js';

/**
 * PHI Redaction Tests
 *
 * CRITICAL: These tests validate HIPAA compliance.
 * A single failure means PHI could leak into logs.
 *
 * Test Philosophy:
 * - Test the most dangerous scenarios
 * - Validate edge cases (nested, arrays, null)
 * - Ensure no false negatives (missed PHI)
 */

describe('PHI Redaction', () => {
  describe('Basic PHI Fields', () => {
    it('should redact patientId from simple object', () => {
      const data = {
        patientId: '550e8400-e29b-41d4-a716-446655440000',
        encounterType: 'follow_up',
        providerId: '123e4567-e89b-12d3-a456-426614174000'
      };

      const redacted = PHIRedactor.redact(data);

      expect(redacted.patientId).toBe('[REDACTED-PHI]');
      expect(redacted.encounterType).toBe('follow_up');
      expect(redacted.providerId).toBe('[REDACTED-PHI]'); // providerId is also PHI
    });

    it('should redact all PHI fields', () => {
      const data = {
        patientId: 'abc-123',
        name: 'John Doe',
        email: 'john@example.com',
        phone: '555-1234',
        ssn: '123-45-6789',
        dob: '1990-01-01',
        normalField: 'This should not be redacted'
      };

      const redacted = PHIRedactor.redact(data);

      expect(redacted.patientId).toBe('[REDACTED-PHI]');
      expect(redacted.name).toBe('[REDACTED-PHI]');
      expect(redacted.email).toBe('[REDACTED-PHI]');
      expect(redacted.phone).toBe('[REDACTED-PHI]');
      expect(redacted.ssn).toBe('[REDACTED-PHI]');
      expect(redacted.dob).toBe('[REDACTED-PHI]');
      expect(redacted.normalField).toBe('This should not be redacted');
    });
  });

  describe('Nested Objects', () => {
    it('should recursively redact PHI in nested objects', () => {
      const data = {
        encounter: {
          encounterId: 'abc-123',
          patient: {
            patientId: 'patient-456',
            name: 'Jane Doe',
            metadata: {
              email: 'jane@example.com',
              preferredContact: 'email'
            }
          },
          encounterType: 'initial_assessment'
        }
      };

      const redacted = PHIRedactor.redact(data);

      expect(redacted.encounter.encounterId).toBe('abc-123');
      expect(redacted.encounter.patient.patientId).toBe('[REDACTED-PHI]');
      expect(redacted.encounter.patient.name).toBe('[REDACTED-PHI]');
      expect(redacted.encounter.patient.metadata.email).toBe('[REDACTED-PHI]');
      expect(redacted.encounter.patient.metadata.preferredContact).toBe('email');
      expect(redacted.encounter.encounterType).toBe('initial_assessment');
    });
  });

  describe('Arrays', () => {
    it('should redact PHI in arrays of objects', () => {
      const data = {
        encounters: [
          { patientId: 'p1', encounterType: 'follow_up' },
          { patientId: 'p2', encounterType: 'initial_assessment' }
        ]
      };

      const redacted = PHIRedactor.redact(data);

      expect(redacted.encounters[0].patientId).toBe('[REDACTED-PHI]');
      expect(redacted.encounters[1].patientId).toBe('[REDACTED-PHI]');
      expect(redacted.encounters[0].encounterType).toBe('follow_up');
      expect(redacted.encounters[1].encounterType).toBe('initial_assessment');
    });
  });

  describe('Edge Cases', () => {
    it('should handle null and undefined', () => {
      expect(PHIRedactor.redact(null)).toBe(null);
      expect(PHIRedactor.redact(undefined)).toBe(undefined);
    });

    it('should handle primitives', () => {
      expect(PHIRedactor.redact('string')).toBe('string');
      expect(PHIRedactor.redact(123)).toBe(123);
      expect(PHIRedactor.redact(true)).toBe(true);
    });

    it('should handle empty objects and arrays', () => {
      expect(PHIRedactor.redact({})).toEqual({});
      expect(PHIRedactor.redact([])).toEqual([]);
    });

    it('should handle objects with no PHI', () => {
      const data = { encounterId: 'abc', encounterType: 'follow_up' };
      const redacted = PHIRedactor.redact(data);
      expect(redacted).toEqual(data);
    });
  });

  describe('Case Insensitivity', () => {
    it('should redact PHI regardless of case', () => {
      const data = {
        PatientId: 'abc',
        PATIENTID: 'def',
        patient_id: 'ghi',
        PATIENT_ID: 'jkl'
      };

      const redacted = PHIRedactor.redact(data);

      expect(redacted.PatientId).toBe('[REDACTED-PHI]');
      expect(redacted.PATIENTID).toBe('[REDACTED-PHI]');
      expect(redacted.patient_id).toBe('[REDACTED-PHI]');
      expect(redacted.PATIENT_ID).toBe('[REDACTED-PHI]');
    });
  });
});
