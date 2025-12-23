import { PHIRedactor } from './phi-redactor.js';

/**
 * Safe Logger
 *
 * Wraps console logging with automatic PHI redaction.
 * Production would use Pino/Winston with custom formatters.
 *
 * Design Decision: Redact at log call site, not in log transport
 * - Ensures PHI never enters log pipeline
 * - No risk of accidental PHI in log aggregation services
 */

export const logger = {
  /**
   * Info level logging (normal operations)
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  info(message: string, data?: any): void {
    const timestamp = new Date().toISOString();
    const redactedData = data ? PHIRedactor.redact(data) : undefined;

    console.log(JSON.stringify({
      level: 'info',
      timestamp,
      message,
      ...redactedData
    }));
  },

  /**
   * Warning level logging (recoverable issues)
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  warn(message: string, data?: any): void {
    const timestamp = new Date().toISOString();
    const redactedData = data ? PHIRedactor.redact(data) : undefined;

    console.warn(JSON.stringify({
      level: 'warn',
      timestamp,
      message,
      ...redactedData
    }));
  },

  /**
   * Error level logging (failures)
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  error(message: string, error?: any): void {
    const timestamp = new Date().toISOString();
    const redactedError = error ? PHIRedactor.redactError(error) : undefined;

    console.error(JSON.stringify({
      level: 'error',
      timestamp,
      message,
      error: redactedError
    }));
  },

  /**
   * Debug level logging (development only)
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  debug(message: string, data?: any): void {
    if (process.env.NODE_ENV === 'development') {
      const timestamp = new Date().toISOString();
      const redactedData = data ? PHIRedactor.redact(data) : undefined;

      console.debug(JSON.stringify({
        level: 'debug',
        timestamp,
        message,
        ...redactedData
      }));
    }
  }
};
