import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { logger } from '../../src/utils/logger.js';

/**
 * Logger Tests
 *
 * Purpose: Verify logging functionality and PHI redaction
 *
 * Why Critical:
 * - Ensure PHI is redacted from all logs
 * - Verify different log levels work correctly
 * - Test development vs production behavior
 */

describe('Logger', () => {
  let consoleLogSpy: ReturnType<typeof vi.spyOn>;
  let consoleWarnSpy: ReturnType<typeof vi.spyOn>;
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;
  let consoleDebugSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    consoleDebugSpy = vi.spyOn(console, 'debug').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('info', () => {
    it('should log info messages', () => {
      logger.info('Test message');

      expect(consoleLogSpy).toHaveBeenCalledTimes(1);
      const logCall = consoleLogSpy.mock.calls[0][0];
      const parsed = JSON.parse(logCall);

      expect(parsed.level).toBe('info');
      expect(parsed.message).toBe('Test message');
      expect(parsed.timestamp).toBeDefined();
    });

    it('should log with data', () => {
      logger.info('Test with data', { userId: 'user-123', action: 'CREATE' });

      const logCall = consoleLogSpy.mock.calls[0][0];
      const parsed = JSON.parse(logCall);

      expect(parsed.userId).toBe('user-123');
      expect(parsed.action).toBe('CREATE');
    });

    it('should redact PHI from data', () => {
      logger.info('Test PHI', {
        patientId: 'patient-123',
        providerId: 'provider-456',
        encounterType: 'initial_assessment'
      });

      const logCall = consoleLogSpy.mock.calls[0][0];
      const parsed = JSON.parse(logCall);

      expect(parsed.patientId).toBe('[REDACTED-PHI]');
      expect(parsed.providerId).toBe('[REDACTED-PHI]');
      expect(parsed.encounterType).toBe('initial_assessment');
    });

    it('should handle undefined data', () => {
      logger.info('No data');

      const logCall = consoleLogSpy.mock.calls[0][0];
      const parsed = JSON.parse(logCall);

      expect(parsed.level).toBe('info');
      expect(parsed.message).toBe('No data');
    });
  });

  describe('warn', () => {
    it('should log warning messages', () => {
      logger.warn('Warning message');

      expect(consoleWarnSpy).toHaveBeenCalledTimes(1);
      const logCall = consoleWarnSpy.mock.calls[0][0];
      const parsed = JSON.parse(logCall);

      expect(parsed.level).toBe('warn');
      expect(parsed.message).toBe('Warning message');
    });

    it('should log warnings with data', () => {
      logger.warn('Auth failed', { path: '/test', method: 'POST' });

      const logCall = consoleWarnSpy.mock.calls[0][0];
      const parsed = JSON.parse(logCall);

      expect(parsed.path).toBe('/test');
      expect(parsed.method).toBe('POST');
    });

    it('should redact PHI from warnings', () => {
      logger.warn('Validation failed', {
        patientId: 'patient-123',
        errorCount: 2
      });

      const logCall = consoleWarnSpy.mock.calls[0][0];
      const parsed = JSON.parse(logCall);

      expect(parsed.patientId).toBe('[REDACTED-PHI]');
      expect(parsed.errorCount).toBe(2);
    });
  });

  describe('error', () => {
    it('should log error messages', () => {
      logger.error('Error occurred');

      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
      const logCall = consoleErrorSpy.mock.calls[0][0];
      const parsed = JSON.parse(logCall);

      expect(parsed.level).toBe('error');
      expect(parsed.message).toBe('Error occurred');
    });

    it('should log errors with error object', () => {
      const error = new Error('Test error');
      error.name = 'TestError';

      logger.error('Request failed', error);

      const logCall = consoleErrorSpy.mock.calls[0][0];
      const parsed = JSON.parse(logCall);

      expect(parsed.error.message).toBe('Test error');
      expect(parsed.error.name).toBe('TestError');
    });

    it('should handle error without stack in production', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      const error = new Error('Test error');
      logger.error('Error', error);

      const logCall = consoleErrorSpy.mock.calls[0][0];
      const parsed = JSON.parse(logCall);

      expect(parsed.error.stack).toBeUndefined();

      process.env.NODE_ENV = originalEnv;
    });

    it('should include stack in development', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      const error = new Error('Test error');
      logger.error('Error', error);

      const logCall = consoleErrorSpy.mock.calls[0][0];
      const parsed = JSON.parse(logCall);

      expect(parsed.error.stack).toBeDefined();

      process.env.NODE_ENV = originalEnv;
    });

    it('should handle undefined error', () => {
      logger.error('Error without object');

      const logCall = consoleErrorSpy.mock.calls[0][0];
      const parsed = JSON.parse(logCall);

      expect(parsed.error).toBeUndefined();
    });

    it('should handle error with code', () => {
      const error: any = new Error('Test error');
      error.code = 'ERR_TEST';

      logger.error('Error', error);

      const logCall = consoleErrorSpy.mock.calls[0][0];
      const parsed = JSON.parse(logCall);

      expect(parsed.error.code).toBe('ERR_TEST');
    });
  });

  describe('debug', () => {
    it('should log debug in development mode', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      logger.debug('Debug message', { detail: 'info' });

      expect(consoleDebugSpy).toHaveBeenCalledTimes(1);
      const logCall = consoleDebugSpy.mock.calls[0][0];
      const parsed = JSON.parse(logCall);

      expect(parsed.level).toBe('debug');
      expect(parsed.message).toBe('Debug message');
      expect(parsed.detail).toBe('info');

      process.env.NODE_ENV = originalEnv;
    });

    it('should not log debug in production mode', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      logger.debug('Debug message');

      expect(consoleDebugSpy).not.toHaveBeenCalled();

      process.env.NODE_ENV = originalEnv;
    });

    it('should not log debug in test mode by default', () => {
      logger.debug('Debug message');
      expect(consoleDebugSpy).not.toHaveBeenCalled();
    });

    it('should redact PHI from debug logs', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      logger.debug('Debug info', {
        patientId: 'patient-123',
        status: 'active'
      });

      const logCall = consoleDebugSpy.mock.calls[0][0];
      const parsed = JSON.parse(logCall);

      expect(parsed.patientId).toBe('[REDACTED-PHI]');
      expect(parsed.status).toBe('active');

      process.env.NODE_ENV = originalEnv;
    });
  });

  describe('Nested PHI Redaction', () => {
    it('should redact PHI in nested objects', () => {
      logger.info('Nested data', {
        encounter: {
          patientId: 'patient-123',
          providerId: 'provider-456',
          type: 'initial_assessment'
        }
      });

      const logCall = consoleLogSpy.mock.calls[0][0];
      const parsed = JSON.parse(logCall);

      expect(parsed.encounter.patientId).toBe('[REDACTED-PHI]');
      expect(parsed.encounter.providerId).toBe('[REDACTED-PHI]');
      expect(parsed.encounter.type).toBe('initial_assessment');
    });

    it('should redact PHI in arrays', () => {
      logger.info('Array data', {
        encounters: [
          { encounterId: 'enc-1', patientId: 'patient-1' },
          { encounterId: 'enc-2', patientId: 'patient-2' }
        ]
      });

      const logCall = consoleLogSpy.mock.calls[0][0];
      const parsed = JSON.parse(logCall);

      expect(parsed.encounters[0].patientId).toBe('[REDACTED-PHI]');
      expect(parsed.encounters[1].patientId).toBe('[REDACTED-PHI]');
      expect(parsed.encounters[0].encounterId).toBe('enc-1');
    });
  });
});
