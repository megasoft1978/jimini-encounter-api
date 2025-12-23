import { FastifyRequest, FastifyReply } from 'fastify';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';

/**
 * Authentication Middleware
 *
 * Demo Implementation: Simple API key authentication
 *
 * Production Requirements:
 * - JWT with OAuth2/OIDC (e.g., Auth0, Keycloak)
 * - Role-based access control (RBAC)
 * - Scope-based permissions
 * - Token refresh mechanism
 * - Key rotation policies
 * - Rate limiting per user/tenant
 * - Multi-factor authentication for admin access
 *
 * Security Note: This demo uses static API keys.
 * Production MUST use cryptographically signed tokens.
 */

// Demo API keys (production would be in secure secret store)
const VALID_API_KEYS = new Map([
  ['demo-provider-key-001', { userId: 'provider-001', role: 'provider' }],
  ['demo-admin-key-001', { userId: 'admin-001', role: 'admin' }],
  ['demo-system-key-001', { userId: 'system-001', role: 'system' }]
]);

// Extend Fastify request type to include userId
declare module 'fastify' {
  interface FastifyRequest {
    userId: string;
    userRole?: string;
  }
}

export async function authMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const apiKey = request.headers['x-api-key'] as string;

  if (!apiKey) {
    logger.warn('Authentication failed: missing API key', {
      path: request.url,
      method: request.method
    });

    return reply.status(401).send({
      error: 'Unauthorized',
      message: 'API key required. Include X-API-Key header.'
    });
  }

  const user = VALID_API_KEYS.get(apiKey);

  if (!user) {
    logger.warn('Authentication failed: invalid API key', {
      path: request.url,
      method: request.method
      // NOTE: Don't log the actual API key
    });

    return reply.status(401).send({
      error: 'Unauthorized',
      message: 'Invalid API key'
    });
  }

  // Attach user info to request
  request.userId = user.userId;
  request.userRole = user.role;

  logger.debug('Request authenticated', {
    userId: user.userId,
    path: request.url,
    method: request.method
  });
}

/**
 * Helper to validate API key format (for testing)
 */
export function isValidApiKeyFormat(key: string): boolean {
  return key.startsWith('demo-') && key.length > 10;
}
