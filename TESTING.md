# Testing Guide

This document describes the testing strategy and guidelines for the Patient Encounter API.

## Testing Framework

- **Test Runner**: Vitest
- **Why Vitest?**:
  - Native ESM support
  - Fast execution with smart watch mode
  - Compatible with modern TypeScript/ES2022
  - Built-in coverage reporting

## Running Tests

### Run All Tests
```bash
npm test
```

### Watch Mode
```bash
npm test -- --watch
```

### UI Mode
```bash
npm run test:ui
```

### Coverage Report
```bash
npm test -- --coverage
```

## Test Structure

```
tests/
├── unit/              # Unit tests (isolated, no dependencies)
│   ├── phi-redaction.test.ts
│   └── validation.test.ts
└── integration/       # Integration tests (multiple components)
    └── encounters.test.ts
```

## Testing Guidelines

### Unit Tests

- Test individual functions and modules in isolation
- Mock external dependencies
- Focus on business logic correctness
- Aim for high coverage of edge cases

**Example areas:**
- PHI redaction functions
- Zod schema validation
- Service layer business logic
- Utility functions

### Integration Tests

- Test complete request/response flows
- Use real Fastify instance (not mocked)
- Test API endpoints end-to-end
- Verify data persistence and retrieval

**Example areas:**
- CRUD operations on encounters
- Authentication middleware
- Error handling flows
- Audit log generation

## HIPAA Testing Requirements

Critical test coverage for HIPAA compliance:

1. **PHI Redaction**: Verify logs contain NO sensitive data
2. **Data Validation**: Test all input validation edge cases
3. **Error Handling**: Ensure errors don't leak PHI
4. **Audit Logs**: Verify all data access is logged

## Test Coverage Goals

- **Overall Coverage**: > 80%
- **Critical Paths**: 100% (PHI redaction, authentication)
- **Services Layer**: > 90%
- **Routes Layer**: > 85%

## Writing Tests

### Test Naming Convention

```typescript
describe('ModuleName', () => {
  describe('functionName', () => {
    it('should do expected behavior when condition', () => {
      // Test implementation
    });
  });
});
```

### Test Organization

1. **Arrange**: Set up test data and mocks
2. **Act**: Execute the code under test
3. **Assert**: Verify expected outcomes

## Best Practices

- Keep tests independent and isolated
- Use descriptive test names
- Test both success and failure paths
- Mock external dependencies (databases, APIs)
- Clean up test data after each test
- Use TypeScript for type-safe tests

## Continuous Integration

Tests run automatically on:
- Every pull request
- Every commit to main branch
- Pre-deployment verification

All tests must pass before merging to main.

## Future Enhancements

- [ ] Load testing for performance verification
- [ ] Security testing (penetration testing)
- [ ] Chaos testing for resilience
- [ ] Contract testing for API consumers
