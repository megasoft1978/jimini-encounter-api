import pino from 'pino';
import { config } from '../config/index.js';

/**
 * PHI-Safe Logger
 *
 * Wraps Pino logger with configuration for safe healthcare logging.
 *
 * CRITICAL: Never log PHI fields directly:
 * - patientId
 * - patient names, addresses, contact info
 * - clinical notes
 * - any personally identifiable information
 *
 * Production considerations:
 * - Use PHI redaction middleware (Phase 3)
 * - Send logs to centralized logging system
 * - Encrypt logs at rest
 * - Implement log retention policies
 */

export const logger = pino({
  level: config.logLevel,
  transport: config.nodeEnv === 'development'
    ? { target: 'pino-pretty' }
    : undefined
});
