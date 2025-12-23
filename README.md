# Jimini Health - Patient Encounter API

A HIPAA-compliant REST API for managing patient encounters, built with TypeScript, Fastify, and Zod validation.

## Technology Stack

- **Framework**: Fastify 4.x - High-performance web framework with schema-based validation
- **Language**: TypeScript 5.x - Strict type safety for healthcare data
- **Validation**: Zod - Runtime validation with TypeScript inference
- **Logging**: Pino - Production-grade structured JSON logging
- **Testing**: Vitest - Fast, modern test runner with ESM support
- **Development**: tsx - Fast TypeScript execution and watch mode

## Quick Start

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Server will start on `http://localhost:3000`

### Build

```bash
npm run build
```

### Production

```bash
npm start
```

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Run production server
- `npm test` - Run test suite
- `npm run test:ui` - Run tests with UI
- `npm run lint` - Lint source code

## Architecture

The project follows a layered architecture pattern:

```
Routes → Services → Storage
```

### Directory Structure

```
src/
├── server.ts           # Application entry point
├── config/             # Configuration management
├── types/              # TypeScript types and Zod schemas
├── models/             # Data models
├── services/           # Business logic layer
├── routes/             # HTTP endpoints
├── middleware/         # Request middleware
├── utils/              # Utility functions (PHI redaction, logging)
└── storage/            # Data persistence layer

tests/
├── unit/               # Unit tests
└── integration/        # Integration tests
```

### Key Design Principles

- **Separation of Concerns**: Each layer has a single responsibility
- **Type Safety**: Strict TypeScript + Zod validation at runtime
- **Testability**: Services are pure functions, decoupled from HTTP layer
- **HIPAA Compliance**: PHI redaction in logs, secure error handling

## HIPAA Compliance

This API handles Protected Health Information (PHI) and implements:

- **PHI Redaction**: All logs scrub sensitive patient data
- **Secure Logging**: No PHI leakage in error messages or stack traces
- **Audit Trail**: Complete logging of data access and modifications
- **Data Validation**: Strict input validation to prevent injection attacks

## Health Check

Test the API is running:

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Environment Variables

- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment (development/production)
- `LOG_LEVEL` - Logging level (default: info)
- `API_KEY_SECRET` - API authentication secret

## Additional Documentation

- See `TESTING.md` for testing guidelines
- See `docs/` directory for detailed technical documentation

## License

ISC
