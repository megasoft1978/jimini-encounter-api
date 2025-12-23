export const config = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  logLevel: process.env.LOG_LEVEL || 'info',
  apiKeySecret: process.env.API_KEY_SECRET || 'demo-secret-key-change-in-production'
} as const;
