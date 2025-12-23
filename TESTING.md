# Testing Strategy

## What I Tested & Why

### Test 1: PHI Redaction (CRITICAL - Compliance)
**File:** `tests/unit/phi-redaction.test.ts`

**Why This is Critical:**
- HIPAA violation if PHI appears in logs
- Single failure = potential $50k+ fine per incident
- Must work for all data structures (nested, arrays, primitives)

**Test Coverage:**
- ✓ Simple object redaction
- ✓ Multiple PHI fields simultaneously
- ✓ Nested objects (recursive redaction)
- ✓ Arrays of objects with PHI
- ✓ Edge cases (null, undefined, primitives)
- ✓ Case insensitivity (PatientId, PATIENTID, patient_id)

**Why These Scenarios:**
- **Nested objects**: Real clinical data is deeply nested
- **Arrays**: Query responses return multiple encounters
- **Case variations**: Different naming conventions in legacy systems
- **Edge cases**: Prevents runtime errors in production

### Test 2: Input Validation (CRITICAL - Data Integrity)
**File:** `tests/unit/validation.test.ts`

**Why This is Critical:**
- Prevents corrupt data from entering storage
- Clear error messages improve API usability
- Type safety guarantee throughout application

**Test Coverage:**
- ✓ Valid data passes validation
- ✓ Invalid UUIDs rejected with clear message
- ✓ Invalid encounter types rejected
- ✓ Invalid date formats rejected
- ✓ Optional fields handled correctly
- ✓ Multiple errors reported together

**Why These Scenarios:**
- **UUID validation**: Most common API error
- **Multiple errors**: Better DX than failing on first error
- **Clear messages**: Helps API consumers fix issues quickly

### Test 3: API Integration (CRITICAL - End-to-End)
**File:** `tests/integration/encounters.test.ts`

**Why This is Critical:**
- Validates full request/response cycle
- Tests authentication enforcement
- Ensures audit logging works
- Verifies error responses don't leak PHI

**Test Coverage:**
- ✓ Successful encounter creation
- ✓ Authentication required (401 without API key)
- ✓ Validation errors returned correctly
- ✓ PHI not leaked in error responses
- ✓ Encounter retrieval works
- ✓ 404 for non-existent resources
- ✓ Audit trail logging (CREATE, READ)

**Why These Scenarios:**
- **Auth enforcement**: Security requirement
- **Error responses**: Must be safe (no PHI leak)
- **Audit trail**: Compliance requirement
- **404 handling**: Common production scenario

## What I'd Test With More Time (Prioritized)

### 1. Concurrent Access (High Priority)
**Why:** Race conditions in audit logging could cause data integrity issues
**Tests:**
- Multiple simultaneous creates
- Read-heavy workload testing
- Storage consistency under load

### 2. Date Range Filtering (Medium Priority)
**Why:** Date logic is notoriously buggy
**Tests:**
- Timezone edge cases
- Leap year handling
- Invalid date ranges (end before start)
- Empty result sets

### 3. Authentication Edge Cases (High Priority)
**Why:** Security vulnerabilities often in edge cases
**Tests:**
- Expired API keys
- Malformed headers
- SQL injection attempts in API keys
- Rate limiting per user

### 4. Large Payload Handling (Medium Priority)
**Why:** Production will have large clinicalData objects
**Tests:**
- Maximum clinicalData size
- Performance with 1000+ encounters
- Memory usage under load
- Pagination behavior

### 5. Error Scenarios (High Priority)
**Why:** Production errors must be handled gracefully
**Tests:**
- Storage unavailable
- Network timeouts
- Malformed JSON
- Unexpected error types

### 6. Audit Query Performance (Low Priority)
**Why:** Audit queries could become slow with scale
**Tests:**
- Large audit log sets (10k+ entries)
- Complex filter combinations
- Date range query performance

### 7. Middleware Ordering (Medium Priority)
**Why:** Middleware order matters for security
**Tests:**
- Auth runs before validation
- Error handler catches all errors
- Logging happens at correct points

## How I Made This Testable

### Design Decisions for Testability

**1. Dependency Injection in Services**
```typescript
new EncounterService(storage, auditService)
```
- Services accept dependencies in constructor
- Easy to inject mocks in tests
- No global state

**2. Layered Architecture**
```
Routes → Services → Storage
```
- Each layer testable in isolation
- Services don't know about HTTP
- Clear boundaries

**3. Pure Functions Where Possible**
```typescript
PHIRedactor.redact(data) // No side effects
```
- No external dependencies
- Deterministic output
- Easy to test

**4. In-Memory Storage for Testing**
```typescript
await storage.clear()
```
- Fast test execution
- No database setup needed
- Complete isolation between tests

**5. Type Safety Throughout**
```typescript
const result = CreateEncounterSchema.safeParse(data)
```
- Catches errors at compile time
- Tests validate runtime behavior
- Reduced need for type-checking tests

### Test Organization

```
tests/
├── unit/              # Fast, isolated tests
│   ├── phi-redaction.test.ts
│   └── validation.test.ts
└── integration/       # Full HTTP cycle tests
    └── encounters.test.ts
```

**Unit tests:**
- No HTTP server
- No database
- Milliseconds to run
- 70% of test suite

**Integration tests:**
- Real HTTP server (Fastify)
- In-memory storage
- Full middleware chain
- 30% of test suite

## Mock Strategy

### What We Mock
- **Storage**: In-memory implementation (not real database)
- **Time**: Can inject `Date.now` for deterministic tests
- **External Services**: None in this assignment

### What We Don't Mock
- **Validation logic**: Test real Zod schemas
- **PHI redaction**: Test real implementation
- **Middleware chain**: Test real Fastify behavior

**Why:** Mock only external dependencies, test our logic

## Testing Trade-offs

### What We DON'T Test (Intentionally)

**1. TypeScript Type Checking**
- TypeScript compiler does this
- No runtime value

**2. Third-Party Library Behavior**
- Zod is tested by Zod team
- Fastify is tested by Fastify team
- We test OUR use of these libraries

**3. Exhaustive Input Combinations**
- Diminishing returns
- Focus on common cases + edge cases
- Production monitoring catches unexpected issues

**4. Performance Benchmarks**
- Different hardware gives different results
- Manual performance testing more useful
- Focus on correctness first

## Test Execution

### Run Tests
```bash
npm test              # Run all tests
npm test:ui           # Interactive test UI
npm run test:coverage # Coverage report
```

### Coverage Goals
- **Critical paths**: 100% (PHI redaction, validation)
- **Business logic**: 80%+ (services)
- **Integration**: 60%+ (happy path + key errors)

**Why not 100% everywhere?**
- Diminishing returns
- Some code is error handling for impossible states
- Better to add tests when bugs found

## Continuous Integration

### Pre-commit Checks (Would Add)
- Run unit tests (fast)
- Run linter
- Type check

### CI Pipeline (Would Add)
- All tests (unit + integration)
- Code coverage report
- Security scanning
- Dependency audit

## Production Testing Strategy

### Beyond Unit/Integration Tests

**1. Smoke Tests**
- Deploy to staging
- Hit critical endpoints
- Verify no regressions

**2. Load Testing**
- Simulate production traffic
- Find breaking points
- Optimize bottlenecks

**3. Security Testing**
- Penetration testing
- HIPAA compliance audit
- PHI leak detection

**4. Monitoring & Alerting**
- Error rate spikes
- Latency increases
- Failed authentication attempts
- Unusual data access patterns
