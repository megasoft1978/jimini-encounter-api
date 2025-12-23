# HIPAA-Compliant Patient Encounter API

Healthcare SaaS API for managing patient encounter records with comprehensive HIPAA compliance and security controls.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test

# Build for production
npm run build
npm start
```

Server runs on `http://localhost:3000`

## 📋 API Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/health` | Health check | No |
| POST | `/encounters` | Create encounter | Yes |
| GET | `/encounters/:id` | Get encounter by ID | Yes |
| GET | `/encounters` | Query encounters | Yes |
| GET | `/audit/encounters` | Audit trail | Yes |

## 🔑 Authentication

Add API key header to all authenticated requests:

```bash
curl -H "X-API-Key: demo-provider-key-001" http://localhost:3000/encounters
```

**Demo API Keys:**
- `demo-provider-key-001` (Provider access)
- `demo-admin-key-001` (Admin access)

## 💡 Design Decisions

### Architecture: Layered Separation of Concerns

```
API Layer (Routes)
    ↓
Business Logic (Services)
    ↓
Data Access (Storage)
```

**Why this structure?**
- **Testability**: Services can be unit tested without HTTP
- **Reusability**: Business logic callable from CLI, jobs, etc.
- **Clear boundaries**: Each layer has single responsibility
- **Type safety**: TypeScript + Zod throughout

### Security: PHI Redaction

**Critical Requirement:** Protected Health Information MUST NEVER appear in logs.

**Implementation:**
- `PHIRedactor` class recursively scrubs sensitive fields
- All logging goes through safe `logger` wrapper
- Automatic redaction - no manual scrubbing needed

**Fields Redacted:**
- Patient identifiers (patientId, MRN, SSN)
- Personal info (name, email, phone, address)
- Medical data (DOB, diagnosis, clinical notes)

```typescript
// Example: Automatic redaction
logger.info('Encounter created', {
  encounterId: 'abc-123',
  patientId: 'patient-456'  // Becomes '[REDACTED-PHI]' in logs
});
```

### Validation: Fail Fast at API Boundary

**Using Zod for:**
- Runtime validation + TypeScript type inference
- Clear, actionable error messages
- Single source of truth for schemas

**Why validate early?**
- Catch bad data before business logic
- Better error messages for API consumers
- Type safety guarantee throughout app

### Audit Logging: Compliance Trail

**Every data access is logged:**
- CREATE, READ, UPDATE, DELETE actions
- User ID, timestamp, resource ID
- Queryable audit trail

**HIPAA Requirement:**
- Track who accessed what data when
- Immutable audit records
- 6+ year retention

### Storage: In-Memory for Demo

**Current:** Map-based in-memory storage
**Production:** PostgreSQL with:
- Encrypted columns for PHI
- Row-level security policies
- Separate audit database (append-only)
- Connection pooling

### Authentication: API Keys (Demo)

**Current:** Simple API key validation
**Production Requirements:**
- JWT with RS256 signing
- OAuth2/OIDC integration (Auth0, Keycloak)
- Role-based access control (RBAC)
- Token expiration + refresh
- Multi-factor authentication

## 🏗️ Project Structure

```
src/
├── server.ts                 # Application entry point
├── config/
│   └── index.ts             # Configuration
├── types/
│   └── index.ts             # TypeScript types + Zod schemas
├── models/
│   ├── encounter.model.ts   # Encounter data model
│   └── audit.model.ts       # Audit log model
├── services/
│   ├── encounter.service.ts # Business logic
│   └── audit.service.ts     # Audit tracking
├── routes/
│   ├── encounters.ts        # Encounter endpoints
│   └── audit.ts             # Audit endpoints
├── middleware/
│   ├── auth.ts              # Authentication
│   ├── validation.ts        # Request validation
│   └── error-handler.ts     # Error handling
├── utils/
│   ├── phi-redactor.ts      # PHI scrubbing (CRITICAL)
│   └── logger.ts            # Safe logging
└── storage/
    └── in-memory.ts         # In-memory storage

tests/
├── unit/
│   ├── phi-redaction.test.ts
│   └── validation.test.ts
└── integration/
    └── encounters.test.ts
```

## 📚 Documentation

- **API Examples:** See [API_EXAMPLES.md](./API_EXAMPLES.md)
- **Testing Strategy:** See [TESTING.md](./TESTING.md)

## 🔒 Production Considerations

### What Would Change for Production

**1. Database**
- PostgreSQL with encrypted columns
- Row-level security
- Audit table with immutable records
- Automated backups (encrypted)

**2. Authentication**
- JWT with OAuth2/OIDC
- Role-based access control
- Token refresh mechanism
- Multi-factor authentication

**3. Logging**
- Centralized log aggregation (CloudWatch, Datadog)
- Automated PHI detection
- Log retention per HIPAA (6 years)
- Alert on suspected PHI leakage

**4. Monitoring**
- APM (Application Performance Monitoring)
- Error tracking with context
- Latency and throughput metrics
- Compliance dashboards

**5. Infrastructure**
- Docker containers
- CI/CD pipeline with security scanning
- Environment-based configuration
- Health check endpoints
- Graceful shutdown handling
- Load balancing + auto-scaling

**6. Security**
- WAF (Web Application Firewall)
- DDoS protection
- Rate limiting per user/tenant
- IP whitelisting for admin access
- Regular security audits
- Penetration testing

**7. Compliance**
- Complete Business Associate Agreement (BAA)
- HIPAA compliance audit trail
- Data encryption at rest and in transit
- Disaster recovery plan
- Incident response procedures

## 🧪 Testing Philosophy

**What I Tested:**
- PHI redaction (compliance critical)
- Input validation (data integrity)
- API integration (end-to-end behavior)

**What I'd Add Next:**
- Concurrent access patterns
- Date range edge cases
- Authentication security testing
- Large payload handling
- Error scenario coverage

See [TESTING.md](./TESTING.md) for detailed testing strategy.

## ⏱️ Time Breakdown

**Total: ~2 hours**

- 15 min: Architecture planning + setup
- 60 min: Core implementation (types, services, routes, middleware)
- 25 min: Tests (3 critical test suites)
- 20 min: Documentation (README, TESTING.md, API examples)

## 📝 Assignment Notes

**Assignment Choice:** HIPAA-Compliant Patient Encounter API (Assignment 1)

**Technology Stack:**
- TypeScript (type safety + maintainability)
- Fastify (performance + schema validation)
- Zod (runtime validation + type inference)
- Vitest (fast, modern testing)

**Key Highlights:**
- Comprehensive PHI redaction (HIPAA compliance)
- Clean architecture (testable, maintainable)
- Detailed documentation (production-ready thinking)
- Security-first design (auth, validation, safe errors)

## 🙋 Questions?

For clarifications or questions about design decisions, please reach out.

---

**Built for Jimini Health Take-Home Assignment**
**Author:** Gabriele Ferreri
**Date:** December 2024
