# Patient Encounter API - Usage Examples

This document provides practical examples for using the Patient Encounter API.

## Authentication

All API requests (except `/health`) require authentication via the `X-API-Key` header.

### Demo API Keys

```bash
# Provider access
X-API-Key: demo-provider-key-001

# Admin access
X-API-Key: demo-admin-key-001

# System access
X-API-Key: demo-system-key-001
```

## Health Check

Check if the API is running:

```bash
curl http://localhost:3000/health
```

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Encounter Endpoints

### 1. Create Encounter

Create a new patient encounter record.

**Request:**
```bash
curl -X POST http://localhost:3000/encounters \
  -H "Content-Type: application/json" \
  -H "X-API-Key: demo-provider-key-001" \
  -d '{
    "patientId": "550e8400-e29b-41d4-a716-446655440000",
    "providerId": "660e8400-e29b-41d4-a716-446655440001",
    "encounterDate": "2024-01-15T10:30:00Z",
    "encounterType": "consultation",
    "clinicalData": {
      "chiefComplaint": "Annual checkup",
      "vitalSigns": {
        "bloodPressure": "120/80",
        "heartRate": 72,
        "temperature": 98.6
      }
    }
  }'
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "encounterId": "770e8400-e29b-41d4-a716-446655440002",
    "patientId": "550e8400-e29b-41d4-a716-446655440000",
    "providerId": "660e8400-e29b-41d4-a716-446655440001",
    "encounterDate": "2024-01-15T10:30:00.000Z",
    "encounterType": "consultation",
    "status": "completed",
    "createdAt": "2024-01-15T10:35:00.000Z",
    "updatedAt": "2024-01-15T10:35:00.000Z",
    "clinicalData": {
      "chiefComplaint": "Annual checkup",
      "vitalSigns": {
        "bloodPressure": "120/80",
        "heartRate": 72,
        "temperature": 98.6
      }
    }
  }
}
```

**Validation Error (400):**
```json
{
  "error": "Validation Error",
  "message": "Validation failed",
  "issues": [
    {
      "field": "patientId",
      "message": "Invalid uuid"
    }
  ]
}
```

**Authentication Error (401):**
```json
{
  "error": "Unauthorized",
  "message": "API key required. Include X-API-Key header."
}
```

### 2. Get Encounter by ID

Retrieve a specific encounter by its ID.

**Request:**
```bash
curl http://localhost:3000/encounters/770e8400-e29b-41d4-a716-446655440002 \
  -H "X-API-Key: demo-provider-key-001"
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "encounterId": "770e8400-e29b-41d4-a716-446655440002",
    "patientId": "550e8400-e29b-41d4-a716-446655440000",
    "providerId": "660e8400-e29b-41d4-a716-446655440001",
    "encounterDate": "2024-01-15T10:30:00.000Z",
    "encounterType": "consultation",
    "status": "completed",
    "createdAt": "2024-01-15T10:35:00.000Z",
    "updatedAt": "2024-01-15T10:35:00.000Z",
    "clinicalData": {
      "chiefComplaint": "Annual checkup",
      "vitalSigns": {
        "bloodPressure": "120/80",
        "heartRate": 72,
        "temperature": 98.6
      }
    }
  }
}
```

**Not Found (404):**
```json
{
  "error": "Not Found",
  "message": "Encounter not found"
}
```

**Invalid UUID Format (400):**
```json
{
  "error": "Validation Error",
  "message": "encounterId must be a valid UUID"
}
```

### 3. Query Encounters

Search and filter encounters with various criteria.

**Basic Query (all encounters):**
```bash
curl http://localhost:3000/encounters \
  -H "X-API-Key: demo-provider-key-001"
```

**Filter by Patient:**
```bash
curl "http://localhost:3000/encounters?patientId=550e8400-e29b-41d4-a716-446655440000" \
  -H "X-API-Key: demo-provider-key-001"
```

**Filter by Provider:**
```bash
curl "http://localhost:3000/encounters?providerId=660e8400-e29b-41d4-a716-446655440001" \
  -H "X-API-Key: demo-provider-key-001"
```

**Filter by Encounter Type:**
```bash
curl "http://localhost:3000/encounters?encounterType=consultation" \
  -H "X-API-Key: demo-provider-key-001"
```

**Filter by Date Range:**
```bash
curl "http://localhost:3000/encounters?startDate=2024-01-01T00:00:00Z&endDate=2024-01-31T23:59:59Z" \
  -H "X-API-Key: demo-provider-key-001"
```

**Combined Filters:**
```bash
curl "http://localhost:3000/encounters?patientId=550e8400-e29b-41d4-a716-446655440000&encounterType=consultation&startDate=2024-01-01T00:00:00Z" \
  -H "X-API-Key: demo-provider-key-001"
```

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "encounterId": "770e8400-e29b-41d4-a716-446655440002",
      "patientId": "550e8400-e29b-41d4-a716-446655440000",
      "providerId": "660e8400-e29b-41d4-a716-446655440001",
      "encounterDate": "2024-01-15T10:30:00.000Z",
      "encounterType": "consultation",
      "status": "completed",
      "createdAt": "2024-01-15T10:35:00.000Z",
      "updatedAt": "2024-01-15T10:35:00.000Z"
    }
  ],
  "count": 1
}
```

## Audit Endpoints

### Query Audit Logs

Retrieve audit logs for compliance and monitoring.

**Get All Audit Logs:**
```bash
curl http://localhost:3000/audit/encounters \
  -H "X-API-Key: demo-admin-key-001"
```

**Filter by User:**
```bash
curl "http://localhost:3000/audit/encounters?userId=provider-001" \
  -H "X-API-Key: demo-admin-key-001"
```

**Filter by Action:**
```bash
curl "http://localhost:3000/audit/encounters?action=CREATE" \
  -H "X-API-Key: demo-admin-key-001"
```

**Filter by Resource ID:**
```bash
curl "http://localhost:3000/audit/encounters?resourceId=770e8400-e29b-41d4-a716-446655440002" \
  -H "X-API-Key: demo-admin-key-001"
```

**Filter by Date Range:**
```bash
curl "http://localhost:3000/audit/encounters?startDate=2024-01-01T00:00:00Z&endDate=2024-01-31T23:59:59Z" \
  -H "X-API-Key: demo-admin-key-001"
```

**Combined Filters:**
```bash
curl "http://localhost:3000/audit/encounters?userId=provider-001&action=READ&startDate=2024-01-15T00:00:00Z" \
  -H "X-API-Key: demo-admin-key-001"
```

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "auditId": "880e8400-e29b-41d4-a716-446655440003",
      "action": "CREATE",
      "resourceType": "encounter",
      "resourceId": "770e8400-e29b-41d4-a716-446655440002",
      "userId": "provider-001",
      "timestamp": "2024-01-15T10:35:00.000Z",
      "ipAddress": "192.168.1.100",
      "userAgent": "curl/7.64.1"
    },
    {
      "auditId": "990e8400-e29b-41d4-a716-446655440004",
      "action": "READ",
      "resourceType": "encounter",
      "resourceId": "770e8400-e29b-41d4-a716-446655440002",
      "userId": "provider-001",
      "timestamp": "2024-01-15T10:36:00.000Z",
      "ipAddress": "192.168.1.100",
      "userAgent": "curl/7.64.1"
    }
  ],
  "count": 2
}
```

## Encounter Types

Valid values for the `encounterType` field:

- `consultation` - Standard medical consultation
- `emergency` - Emergency department visit
- `follow-up` - Follow-up appointment
- `procedure` - Medical procedure
- `lab-review` - Laboratory results review
- `telemedicine` - Remote/virtual consultation

## Encounter Status

Valid values for the `status` field:

- `scheduled` - Encounter scheduled but not yet occurred
- `in-progress` - Encounter currently happening
- `completed` - Encounter finished
- `cancelled` - Encounter cancelled

## Date Formats

All dates must be in ISO 8601 format with timezone:

```
2024-01-15T10:30:00Z          # UTC
2024-01-15T10:30:00-05:00     # EST
2024-01-15T10:30:00.000Z      # UTC with milliseconds
```

## Error Handling

The API uses consistent error response format:

**Validation Errors (400):**
```json
{
  "error": "Validation Error",
  "message": "Validation failed",
  "issues": [
    {
      "field": "fieldName",
      "message": "Detailed error message"
    }
  ]
}
```

**Authentication Errors (401):**
```json
{
  "error": "Unauthorized",
  "message": "API key required. Include X-API-Key header."
}
```

**Not Found (404):**
```json
{
  "error": "Not Found",
  "message": "Resource not found"
}
```

**Server Errors (500):**
```json
{
  "error": "Error",
  "message": "An internal server error occurred"
}
```

Note: Internal error details are never exposed to clients for security reasons.

## HIPAA Compliance Notes

1. **PHI Protection**: All Protected Health Information (PHI) is automatically redacted from logs
2. **Audit Trail**: Every data access operation is logged for compliance
3. **Authentication**: All endpoints (except health check) require authentication
4. **Error Messages**: Error responses never contain PHI or sensitive internal details
5. **Secure Logging**: Application logs use PHI-safe redaction before writing

## Complete Workflow Example

Here's a complete workflow demonstrating all endpoints:

```bash
# 1. Check API health
curl http://localhost:3000/health

# 2. Create an encounter
ENCOUNTER=$(curl -X POST http://localhost:3000/encounters \
  -H "Content-Type: application/json" \
  -H "X-API-Key: demo-provider-key-001" \
  -d '{
    "patientId": "550e8400-e29b-41d4-a716-446655440000",
    "providerId": "660e8400-e29b-41d4-a716-446655440001",
    "encounterDate": "2024-01-15T10:30:00Z",
    "encounterType": "consultation"
  }')

# Extract encounter ID (using jq)
ENCOUNTER_ID=$(echo $ENCOUNTER | jq -r '.data.encounterId')

# 3. Retrieve the encounter
curl http://localhost:3000/encounters/$ENCOUNTER_ID \
  -H "X-API-Key: demo-provider-key-001"

# 4. Query encounters for this patient
curl "http://localhost:3000/encounters?patientId=550e8400-e29b-41d4-a716-446655440000" \
  -H "X-API-Key: demo-provider-key-001"

# 5. View audit logs
curl http://localhost:3000/audit/encounters \
  -H "X-API-Key: demo-admin-key-001"
```

## Testing with JavaScript/TypeScript

```typescript
const BASE_URL = 'http://localhost:3000';
const API_KEY = 'demo-provider-key-001';

// Create encounter
const createEncounter = async () => {
  const response = await fetch(`${BASE_URL}/encounters`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': API_KEY
    },
    body: JSON.stringify({
      patientId: '550e8400-e29b-41d4-a716-446655440000',
      providerId: '660e8400-e29b-41d4-a716-446655440001',
      encounterDate: new Date().toISOString(),
      encounterType: 'consultation'
    })
  });

  const data = await response.json();
  return data.data.encounterId;
};

// Get encounter
const getEncounter = async (encounterId: string) => {
  const response = await fetch(`${BASE_URL}/encounters/${encounterId}`, {
    headers: {
      'X-API-Key': API_KEY
    }
  });

  return response.json();
};

// Query encounters
const queryEncounters = async (filters: {
  patientId?: string;
  providerId?: string;
  encounterType?: string;
  startDate?: string;
  endDate?: string;
}) => {
  const params = new URLSearchParams(filters as any);
  const response = await fetch(`${BASE_URL}/encounters?${params}`, {
    headers: {
      'X-API-Key': API_KEY
    }
  });

  return response.json();
};

// Example usage
const main = async () => {
  const encounterId = await createEncounter();
  console.log('Created encounter:', encounterId);

  const encounter = await getEncounter(encounterId);
  console.log('Retrieved encounter:', encounter);

  const encounters = await queryEncounters({
    patientId: '550e8400-e29b-41d4-a716-446655440000'
  });
  console.log('Query results:', encounters);
};

main();
```

## Rate Limiting (Production)

In production, implement rate limiting:
- Per-user limits (e.g., 100 requests/minute)
- Per-IP limits for unauthenticated endpoints
- Spike protection for audit log queries

## Support

For issues or questions:
- Check server logs for detailed error information
- Verify API key is valid and included in headers
- Ensure request body matches schema requirements
- Validate UUID formats for ID parameters
- Check date formats are ISO 8601 compliant
