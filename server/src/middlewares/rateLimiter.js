/**
 * Rate Limiting Middleware
 * Защита от DDoS и злоупотреблений API
 */

import rateLimit from 'express-rate-limit';

/**
 * Общий лимит для API
 * 100 запросов за 15 минут с одного IP
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 100, // максимум 100 запросов
  message: {
    success: false,
    message: 'Слишком много запросов с этого IP, попробуйте позже.',
  },
  standardHeaders: true, // Возвращает информацию о лимите в заголовках `RateLimit-*`
  legacyHeaders: false, // Отключает заголовки `X-RateLimit-*`
});

/**
 * Строгий лимит для аутентификации
 * 5 попыток за 15 минут с одного IP
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 5, // максимум 5 попыток
  skipSuccessfulRequests: true, // Не считать успешные запросы
  message: {
    success: false,
    message: 'Слишком много попыток входа. Попробуйте через 15 минут.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Лимит для AI запросов
 * 20 запросов за час с одного IP
 */
export const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 час
  max: 20, // максимум 20 запросов
  message: {
    success: false,
    message: 'Превышен лимит запросов к AI сервису. Попробуйте позже.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Лимит для создания постов
 * 10 постов за час с одного пользователя
 */
export const postCreationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 час
  max: 10, // максимум 10 постов
  message: {
    success: false,
    message: 'Превышен лимит создания постов. Попробуйте позже.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    // Используем user_id если авторизован, иначе IP
    return req.user?.id ? `user_${req.user.id}` : req.ip;
  },
});

export default {
  apiLimiter,
  authLimiter,
  aiLimiter,
  postCreationLimiter,
};

