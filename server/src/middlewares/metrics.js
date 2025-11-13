/**
 * Metrics Middleware
 * Сбор метрик производительности API
 */

import client from 'prom-client';
import { logger } from '../utils/logger.js';

// Создаем Registry для метрик
const register = new client.Registry();

// HTTP Request Duration Histogram
export const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.5, 1, 2, 5, 10],
});

// HTTP Request Counter
export const httpRequestTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
});

// Active Requests Gauge
export const activeRequests = new client.Gauge({
  name: 'http_active_requests',
  help: 'Number of active HTTP requests',
  labelNames: ['method', 'route'],
});

// Database Query Duration
export const dbQueryDuration = new client.Histogram({
  name: 'db_query_duration_seconds',
  help: 'Duration of database queries in seconds',
  labelNames: ['operation', 'table'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 2],
});

// Регистрируем метрики
register.registerMetric(httpRequestDuration);
register.registerMetric(httpRequestTotal);
register.registerMetric(activeRequests);
register.registerMetric(dbQueryDuration);

// Собираем системные метрики
client.collectDefaultMetrics({ register });

/**
 * Middleware для сбора метрик
 */
export const metricsMiddleware = (req, res, next) => {
  const start = Date.now();
  const method = req.method;
  const route = req.route?.path || req.path || 'unknown';

  // Увеличиваем счетчик активных запросов
  activeRequests.inc({ method, route });

  // Обработка завершения запроса
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    const statusCode = res.statusCode;

    // Записываем метрики
    httpRequestDuration.observe({ method, route, status_code: statusCode }, duration);
    httpRequestTotal.inc({ method, route, status_code: statusCode });

    // Уменьшаем счетчик активных запросов
    activeRequests.dec({ method, route });

    // Логируем медленные запросы (> 1 секунда)
    if (duration > 1) {
      logger.warning(`Slow request: ${method} ${route} took ${duration.toFixed(2)}s`);
    }
  });

  next();
};

/**
 * Endpoint для получения метрик (Prometheus format)
 */
export const getMetrics = async (req, res) => {
  try {
    res.set('Content-Type', register.contentType);
    const metrics = await register.metrics();
    res.end(metrics);
  } catch (error) {
    logger.error(`Error getting metrics: ${error.message}`);
    res.status(500).end();
  }
};

export default {
  metricsMiddleware,
  getMetrics,
  register,
};

