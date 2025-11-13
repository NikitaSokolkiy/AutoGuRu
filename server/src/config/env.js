/**
 * Environment Variables Validation
 * Валидация переменных окружения
 */

import { cleanEnv, str, port, url, num, bool } from 'envalid';

export const env = cleanEnv(process.env, {
  // Node Environment
  NODE_ENV: str({
    choices: ['development', 'production', 'test'],
    default: 'development',
  }),

  // Server
  PORT: port({ default: 4000 }),

  // Database
  DATABASE_URL: url({
    desc: 'PostgreSQL connection string',
    example: 'postgres://user:password@localhost:5432/dbname',
  }),

  // JWT
  JWT_SECRET: str({
    desc: 'JWT secret key for token signing',
    default: 'your-secret-key-change-in-production',
  }),

  JWT_EXPIRES_IN: str({
    default: '7d',
    desc: 'JWT token expiration time',
  }),

  // Client
  CLIENT_URL: url({
    default: 'http://localhost:5173',
    desc: 'Frontend application URL',
  }),

  // AI Service
  AI_SERVICE_URL: url({
    default: 'http://localhost:8000',
    desc: 'AI Service URL',
  }),

  // Redis (опционально)
  REDIS_URL: str({
    default: 'redis://localhost:6379',
    desc: 'Redis connection string',
    optional: true,
  }),

  // Logging
  LOG_LEVEL: str({
    choices: ['error', 'warn', 'info', 'debug'],
    default: 'info',
  }),

  USE_WINSTON: bool({
    default: false,
    desc: 'Use Winston logger instead of simple logger',
  }),

  // Swagger
  ENABLE_SWAGGER: bool({
    default: false,
    desc: 'Enable Swagger documentation',
  }),

  // File Upload
  MAX_FILE_SIZE: num({
    default: 10 * 1024 * 1024, // 10MB
    desc: 'Maximum file upload size in bytes',
  }),

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: num({
    default: 15 * 60 * 1000, // 15 minutes
    desc: 'Rate limit window in milliseconds',
  }),

  RATE_LIMIT_MAX_REQUESTS: num({
    default: 100,
    desc: 'Maximum requests per window',
  }),
});

// Экспортируем валидированные переменные
export default env;

