/**
 * PHI Redactor
 *
 * CRITICAL SECURITY COMPONENT
 * Removes Protected Health Information from objects before logging.
 *
 * HIPAA requires that PHI never appear in application logs.
 * Single violation = potential $50k+ fine per incident.
 *
 * Design Decision: Whitelist approach is safer than blacklist
 * - Blacklist: List PHI fields to remove (easy to forget one)
 * - Whitelist: List safe fields to keep (default to redact)
 *
 * We use blacklist here for demo, but production should be whitelist.
 */

export class PHIRedactor {
  /**
   * Fields that contain Protected Health Information
   * These must NEVER appear in logs
   */
  private static readonly PHI_FIELDS = [
    // Direct identifiers
    'patientId',
    'patient_id',
    'patientid',
    'providerId',    // Provider UUID is PHI - identifies healthcare provider
    'provider_id',
    'providerid',

    // Personal information
    'name',
    'firstName',
    'first_name',
    'lastName',
    'last_name',
    'fullName',
    'full_name',

    // Contact information
    'email',
    'phone',
    'phoneNumber',
    'phone_number',
    'address',
    'street',
    'city',
    'zipCode',
    'zip_code',
    'postalCode',
    'postal_code',

    // Medical identifiers
    'ssn',
    'social_security',
    'mrn', // Medical Record Number
    'medicalRecordNumber',
    'dob',
    'date_of_birth',
    'dateOfBirth',

    // Insurance
    'insuranceNumber',
    'insurance_number',
    'policyNumber',
    'policy_number',

    // Clinical data (may contain PHI)
    'clinicalData',
    'clinical_data',
    'notes',
    'diagnosis'
  ];

  /**
   * Recursively redact PHI from an object
   *
   * @param obj - Object potentially containing PHI
   * @returns New object with PHI fields replaced by '[REDACTED-PHI]'
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  static redact(obj: any): any {
    // Handle primitives
    if (obj === null || obj === undefined) {
      return obj;
    }

    if (typeof obj !== 'object') {
      return obj;
    }

    // Handle arrays
    if (Array.isArray(obj)) {
      return obj.map(item => this.redact(item));
    }

    // Handle objects
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const redacted: any = {};

    for (const key in obj) {
      // Check if key matches PHI field (case-insensitive)
      const keyLower = key.toLowerCase();
      const isPHI = this.PHI_FIELDS.some(
        phiField => keyLower.includes(phiField.toLowerCase())
      );

      if (isPHI) {
        redacted[key] = '[REDACTED-PHI]';
      } else if (typeof obj[key] === 'object') {
        // Recursively redact nested objects
        redacted[key] = this.redact(obj[key]);
      } else {
        redacted[key] = obj[key];
      }
    }

    return redacted;
  }

  /**
   * Redact PHI from error objects
   * Errors might contain PHI in message or stack trace
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  static redactError(error: any): any {
    return {
      message: error?.message || 'Unknown error',
      name: error?.name || 'Error',
      code: error?.code,
      // Only include stack in development
      ...(process.env.NODE_ENV === 'development' && {
        stack: error?.stack
      })
    };
  }
}
