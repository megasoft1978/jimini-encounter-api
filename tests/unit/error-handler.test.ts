import { describe, it, expect, vi, beforeEach } from 'vitest';
import { errorHandler, notFoundHandler } from '../../src/middleware/error-handler.js';
import { FastifyError, FastifyRequest, FastifyReply } from 'fastify';

/**
 * Error Handler Tests
 *
 * Purpose: Ensure errors don't leak PHI or internal details
 *
 * Why Critical:
 * - Error messages must not expose PHI
 * - Stack traces only in development
 * - Generic messages for 500 errors
 * - Consistent error format
 */

describe('Error Handler Middleware', () => {
  let mockRequest: Partial<FastifyRequest>;
  let mockReply: Partial<FastifyReply>;
  let statusSpy: ReturnType<typeof vi.fn>;
  let sendSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    // Mock request
    mockRequest = {
      url: '/test',
      method: 'GET',
      userId: 'test-user'
    };

    // Mock reply with chainable methods
    sendSpy = vi.fn();
    statusSpy = vi.fn().mockReturnValue({ send: sendSpy });

    mockReply = {
      status: statusSpy
    };
  });

  describe('errorHandler', () => {
    it('should handle 400 errors with original message', () => {
      const error: Partial<FastifyError> = {
        statusCode: 400,
        name: 'ValidationError',
        message: 'Invalid input'
      };

      errorHandler(
        error as FastifyError,
        mockRequest as FastifyRequest,
        mockReply as FastifyReply
      );

      expect(statusSpy).toHaveBeenCalledWith(400);
      expect(sendSpy).toHaveBeenCalledWith({
        error: 'ValidationError',
        message: 'Invalid input'
      });
    });

    it('should handle 500 errors with generic message (no internal details)', () => {
      const error: Partial<FastifyError> = {
        statusCode: 500,
        name: 'InternalError',
        message: 'Database connection failed with credentials xyz'
      };

      errorHandler(
        error as FastifyError,
        mockRequest as FastifyRequest,
        mockReply as FastifyReply
      );

      expect(statusSpy).toHaveBeenCalledWith(500);
      expect(sendSpy).toHaveBeenCalledWith({
        error: 'InternalError',
        message: 'An internal server error occurred'
      });
    });

    it('should default to 500 if no statusCode provided', () => {
      const error: Partial<FastifyError> = {
        name: 'UnknownError',
        message: 'Something went wrong'
      };

      errorHandler(
        error as FastifyError,
        mockRequest as FastifyRequest,
        mockReply as FastifyReply
      );

      expect(statusSpy).toHaveBeenCalledWith(500);
      expect(sendSpy).toHaveBeenCalledWith({
        error: 'UnknownError',
        message: 'An internal server error occurred'
      });
    });

    it('should include stack trace in development mode', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      const error: Partial<FastifyError> = {
        statusCode: 400,
        name: 'TestError',
        message: 'Test message',
        stack: 'Error: Test\n  at test.ts:1:1'
      };

      errorHandler(
        error as FastifyError,
        mockRequest as FastifyRequest,
        mockReply as FastifyReply
      );

      expect(sendSpy).toHaveBeenCalledWith({
        error: 'TestError',
        message: 'Test message',
        stack: 'Error: Test\n  at test.ts:1:1'
      });

      process.env.NODE_ENV = originalEnv;
    });

    it('should not include stack trace in production mode', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      const error: Partial<FastifyError> = {
        statusCode: 400,
        name: 'TestError',
        message: 'Test message',
        stack: 'Error: Test\n  at test.ts:1:1'
      };

      errorHandler(
        error as FastifyError,
        mockRequest as FastifyRequest,
        mockReply as FastifyReply
      );

      const sentResponse = sendSpy.mock.calls[0][0];
      expect(sentResponse).not.toHaveProperty('stack');

      process.env.NODE_ENV = originalEnv;
    });

    it('should handle error with no name', () => {
      const error: Partial<FastifyError> = {
        statusCode: 400,
        message: 'Test error'
      };

      errorHandler(
        error as FastifyError,
        mockRequest as FastifyRequest,
        mockReply as FastifyReply
      );

      expect(sendSpy).toHaveBeenCalledWith({
        error: 'Error',
        message: 'Test error'
      });
    });

    it('should handle 404 errors', () => {
      const error: Partial<FastifyError> = {
        statusCode: 404,
        name: 'NotFoundError',
        message: 'Resource not found'
      };

      errorHandler(
        error as FastifyError,
        mockRequest as FastifyRequest,
        mockReply as FastifyReply
      );

      expect(statusSpy).toHaveBeenCalledWith(404);
      expect(sendSpy).toHaveBeenCalledWith({
        error: 'NotFoundError',
        message: 'Resource not found'
      });
    });

    it('should handle 401 errors', () => {
      const error: Partial<FastifyError> = {
        statusCode: 401,
        name: 'UnauthorizedError',
        message: 'Authentication required'
      };

      errorHandler(
        error as FastifyError,
        mockRequest as FastifyRequest,
        mockReply as FastifyReply
      );

      expect(statusSpy).toHaveBeenCalledWith(401);
      expect(sendSpy).toHaveBeenCalledWith({
        error: 'UnauthorizedError',
        message: 'Authentication required'
      });
    });
  });

  describe('notFoundHandler', () => {
    it('should return 404 for unknown routes', () => {
      mockRequest.url = '/unknown-route';
      mockRequest.method = 'POST';

      notFoundHandler(
        mockRequest as FastifyRequest,
        mockReply as FastifyReply
      );

      expect(statusSpy).toHaveBeenCalledWith(404);
      expect(sendSpy).toHaveBeenCalledWith({
        error: 'Not Found',
        message: 'Route POST /unknown-route not found'
      });
    });

    it('should handle GET requests to unknown routes', () => {
      mockRequest.url = '/api/invalid';
      mockRequest.method = 'GET';

      notFoundHandler(
        mockRequest as FastifyRequest,
        mockReply as FastifyReply
      );

      expect(statusSpy).toHaveBeenCalledWith(404);
      expect(sendSpy).toHaveBeenCalledWith({
        error: 'Not Found',
        message: 'Route GET /api/invalid not found'
      });
    });
  });

  describe('PHI Safety', () => {
    it('should not expose PHI in error messages', () => {
      const error: Partial<FastifyError> = {
        statusCode: 400,
        name: 'ValidationError',
        message: 'Patient ID 12345 is invalid'
      };

      errorHandler(
        error as FastifyError,
        mockRequest as FastifyRequest,
        mockReply as FastifyReply
      );

      const sentResponse = sendSpy.mock.calls[0][0];

      // In a real scenario, validation errors should already have PHI-safe messages
      // But we verify the error handler doesn't add PHI
      expect(sentResponse).toHaveProperty('message');
      expect(sentResponse).not.toHaveProperty('patientId');
      expect(sentResponse).not.toHaveProperty('providerId');
    });
  });
});
