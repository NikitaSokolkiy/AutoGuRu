/**
 * АвтоГуру - Backend Server
 * Express-приложение с подключением к PostgreSQL
 * 
 * @author АвтоГуру Team
 * @version 1.0.0
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { pool, closePool } from './config/db.js';
import { initDB, closeDB } from './models/index.js';
import apiRoutes from './routes/index.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { notFound } from './middlewares/notFound.js';
import { requestLogger } from './middlewares/requestLogger.js';
import { ensureUploadDir } from './middlewares/fileUpload.js';
import { logger } from './utils/logger.js';
import { securityMiddleware } from './middlewares/security.js';
import { apiLimiter } from './middlewares/rateLimiter.js';
import { sanitizeInput, sanitizeQuery } from './middlewares/sanitizer.js';
import { setupSwagger } from './config/swagger.js';
import { initRedis, closeRedis } from './services/cacheService.js';
import { metricsMiddleware, getMetrics } from './middlewares/metrics.js';

// Загрузка переменных окружения
dotenv.config();

// Создание Express приложения
const app = express();
const PORT = process.env.PORT || 4000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Валидация переменных окружения (опционально, не блокирует запуск)
// Выполняется асинхронно при запуске сервера
let envValidationPromise = null;
try {
  envValidationPromise = import('./config/env.js').then(({ env: validatedEnv }) => {
    if (validatedEnv) {
      logger.info('Environment variables validated');
    }
  }).catch((error) => {
    logger.warning(`Environment validation skipped: ${error.message}`);
  });
} catch (error) {
  logger.warning(`Environment validation skipped: ${error.message}`);
}

/**
 * MIDDLEWARE
 */

// Security headers (должно быть первым)
app.use(securityMiddleware);

// CORS - разрешение запросов с фронтенда
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

// Парсинг JSON
app.use(express.json({ limit: '10mb' }));

// Парсинг URL-encoded данных
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting (применяется ко всем API запросам)
app.use('/api', apiLimiter);

// Санитизация входных данных
app.use(sanitizeInput);
app.use(sanitizeQuery);

// Метрики производительности
app.use(metricsMiddleware);

// Endpoint для метрик (Prometheus)
app.get('/metrics', getMetrics);

// Логирование запросов (в dev режиме)
if (NODE_ENV === 'development') {
  app.use(requestLogger);
}

// Статические файлы (uploads)
const uploadsPath = ensureUploadDir();
app.use('/uploads', express.static(uploadsPath));

/**
 * ROUTES
 */

// Корневой маршрут
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🚗 АвтоГуру API',
    version: '1.0.0',
    documentation: '/api',
  });
});

// Swagger документация
if (NODE_ENV !== 'production' || process.env.ENABLE_SWAGGER === 'true') {
  setupSwagger(app);
  logger.info('Swagger документация доступна на /api-docs');
}

// API routes
app.use('/api', apiRoutes);

/**
 * ERROR HANDLING
 */

// 404 - Route not found
app.use(notFound);

// Global error handler
app.use(errorHandler);

/**
 * SERVER START
 */

const server = app.listen(PORT, async () => {
  console.log('\n' + '='.repeat(60));
  logger.success(`АвтоГуру Backend Server`);
  console.log('='.repeat(60));
  logger.info(`Environment: ${NODE_ENV}`);
  logger.info(`Port: ${PORT}`);
  logger.info(`URL: http://localhost:${PORT}`);
  logger.info(`API: http://localhost:${PORT}/api`);
  
  // Проверка подключения к БД (через pg pool)
  try {
    const client = await pool.connect();
    await client.query('SELECT NOW()');
    client.release();
    logger.success('PostgreSQL connection established');
    logger.info(`Database pool: ${pool.totalCount} total, ${pool.idleCount} idle`);
  } catch (err) {
    logger.error(`Failed to connect to PostgreSQL: ${err.message}`);
    logger.warning('Server started but database is not available');
  }
  
  // Инициализация ORM (Sequelize)
  try {
    await initDB();
    logger.success('ORM models initialized successfully');
  } catch (err) {
    logger.error(`Failed to initialize ORM: ${err.message}`);
    logger.warning('Server running but ORM is not available');
  }
  
  // Инициализация Redis (опционально)
  try {
    initRedis();
    logger.info('Redis cache service initialized');
  } catch (err) {
    logger.warning(`Redis not available: ${err.message}`);
    logger.info('Application will continue without caching');
  }
  
  console.log('='.repeat(60));
  logger.success('Server is ready to accept connections');
  console.log('='.repeat(60) + '\n');
});

/**
 * GRACEFUL SHUTDOWN
 */

const gracefulShutdown = async (signal) => {
  logger.warning(`\n${signal} received, shutting down gracefully...`);
  
  // Закрываем сервер (перестаем принимать новые подключения)
  server.close(async () => {
    logger.info('HTTP server closed');
    
    // Закрываем ORM соединения
    await closeDB();
    
    // Закрываем пул соединений с БД
    await closePool();
    
    // Закрываем Redis соединение
    await closeRedis();
    
    logger.success('Graceful shutdown completed');
    process.exit(0);
  });
  
  // Принудительное завершение через 10 секунд
  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

// Обработка сигналов завершения
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Обработка необработанных ошибок
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});

export default app;
