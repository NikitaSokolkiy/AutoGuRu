/**
 * Request Logger Middleware
 * Логирование HTTP запросов с информацией о пользователе
 */

import { logger } from '../utils/logger.js';

/**
 * Middleware для логирования входящих запросов
 */
export const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  // Логируем запрос
  const user = req.user ? `${req.user.email} (${req.user.role})` : 'guest';
  const ip = req.ip || req.connection.remoteAddress;
  
  logger.info(`→ ${req.method} ${req.originalUrl} | User: ${user} | IP: ${ip}`);

  // Перехватываем ответ для логирования времени выполнения
  const originalSend = res.send;
  res.send = function (data) {
    const duration = Date.now() - start;
    const statusColor = res.statusCode >= 400 ? 'error' : 'success';
    
    logger[statusColor](`← ${req.method} ${req.originalUrl} | ${res.statusCode} | ${duration}ms`);
    
    originalSend.call(this, data);
  };

  next();
};

/**
 * Упрощенное логирование для production
 */
export const requestLoggerSimple = (req, res, next) => {
  const user = req.user?.email || 'anonymous';
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} - ${user}`);
  next();
};

export default requestLogger;

