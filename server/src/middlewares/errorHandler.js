/**
 * Централизованный обработчик ошибок
 * Обрабатывает все ошибки, возникающие в приложении
 */

import { logger } from '../utils/logger.js';

/**
 * Middleware для обработки ошибок
 * @param {Error} err - Объект ошибки
 * @param {Request} req - Express request
 * @param {Response} res - Express response
 * @param {Function} next - Express next
 */
export const errorHandler = (err, req, res, next) => {
  // Логируем ошибку
  logger.error(`${err.message} | ${req.method} ${req.path}`);
  
  // Определяем статус код
  const statusCode = err.statusCode || err.status || 500;
  
  // Определяем сообщение
  const message = err.message || 'Internal Server Error';
  
  // Формируем ответ
  const response = {
    success: false,
    message: message,
    ...(process.env.NODE_ENV === 'development' && {
      stack: err.stack,
      error: err,
    }),
  };
  
  // Отправляем ответ
  res.status(statusCode).json(response);
};

/**
 * Класс для создания кастомных ошибок
 */
export class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'ApiError';
  }
}

/**
 * Фабричные методы для создания типичных ошибок
 */
export const createError = {
  badRequest: (message = 'Bad Request') => new ApiError(400, message),
  unauthorized: (message = 'Unauthorized') => new ApiError(401, message),
  forbidden: (message = 'Forbidden') => new ApiError(403, message),
  notFound: (message = 'Not Found') => new ApiError(404, message),
  conflict: (message = 'Conflict') => new ApiError(409, message),
  internal: (message = 'Internal Server Error') => new ApiError(500, message),
};

export default errorHandler;

