import { z } from 'zod';

/**
 * Encounter Types - Core domain entities
 * Using Zod for runtime validation + TypeScript type inference
 */

// Encounter type enum - controlled vocabulary for clinical sessions
export const EncounterTypeEnum = z.enum([
  'initial_assessment',
  'follow_up',
  'treatment_session',
  'crisis_intervention'
]);

// Base encounter schema for creation (without generated fields)
export const CreateEncounterSchema = z.object({
  patientId: z
    .string()
    .uuid('Patient ID must be a valid UUID')
    .describe('Protected Health Information - must be redacted in logs'),

  providerId: z
    .string()
    .uuid('Provider ID must be a valid UUID'),

  encounterDate: z
    .string()
    .datetime('Must be valid ISO 8601 datetime'),

  encounterType: EncounterTypeEnum,

  clinicalData: z
    .record(z.any())
    .optional()
    .describe('Flexible JSON for notes, observations, assessments')
});

// Full encounter schema (includes generated fields)
export const EncounterSchema = CreateEncounterSchema.extend({
  encounterId: z.string().uuid(),
  metadata: z.object({
    createdAt: z.string().datetime(),
    updatedAt: z.string().datetime(),
    createdBy: z.string().describe('User ID who created the record')
  })
});

// Query filters for GET /encounters
export const EncounterFiltersSchema = z.object({
  patientId: z.string().uuid().optional(),
  providerId: z.string().uuid().optional(),
  encounterType: EncounterTypeEnum.optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional()
});

// Audit log entry schema
export const AuditLogSchema = z.object({
  auditId: z.string().uuid(),
  action: z.enum(['CREATE', 'READ', 'UPDATE', 'DELETE']),
  resourceType: z.literal('encounter'),
  resourceId: z.string().uuid(),
  userId: z.string(),
  timestamp: z.string().datetime(),
  ipAddress: z.string().optional(),
  userAgent: z.string().optional()
});

// Audit query filters
export const AuditFiltersSchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  userId: z.string().optional(),
  action: z.enum(['CREATE', 'READ', 'UPDATE', 'DELETE']).optional(),
  resourceId: z.string().uuid().optional()
});

// TypeScript type inference from Zod schemas
export type CreateEncounterDTO = z.infer<typeof CreateEncounterSchema>;
export type Encounter = z.infer<typeof EncounterSchema>;
export type EncounterFilters = z.infer<typeof EncounterFiltersSchema>;
export type AuditLog = z.infer<typeof AuditLogSchema>;
export type AuditFilters = z.infer<typeof AuditFiltersSchema>;
