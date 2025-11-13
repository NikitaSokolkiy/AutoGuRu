/**
 * JWT Authentication Middleware
 * Проверка токена и добавление пользователя в req.user
 */

import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { createError } from './errorHandler.js';

/**
 * Middleware для проверки JWT токена
 */
export const authenticate = async (req, res, next) => {
  try {
    // Получаем токен из заголовка
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw createError.unauthorized('Токен не предоставлен');
    }

    const token = authHeader.split(' ')[1];

    // Проверяем токен
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Получаем пользователя из БД
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password_hash'] },
    });

    if (!user) {
      throw createError.unauthorized('Пользователь не найден');
    }

    // Добавляем пользователя в request
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return next(createError.unauthorized('Неверный токен'));
    }
    if (error.name === 'TokenExpiredError') {
      return next(createError.unauthorized('Токен истек'));
    }
    next(error);
  }
};

/**
 * Middleware для проверки роли администратора
 */
export const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return next(createError.unauthorized('Требуется авторизация'));
  }

  if (req.user.role !== 'ADMIN') {
    return next(createError.forbidden('Доступ запрещен. Требуются права администратора'));
  }

  next();
};

/**
 * Middleware для проверки ролей (поддержка массива ролей)
 */
export const authorize = (roles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(createError.unauthorized('Требуется авторизация'));
    }

    // Если roles пустой массив, разрешаем любую роль
    if (roles.length === 0) {
      return next();
    }

    // Проверяем, есть ли роль пользователя в списке разрешенных
    if (!roles.includes(req.user.role)) {
      return next(
        createError.forbidden(
          `Доступ запрещен. Требуется одна из ролей: ${roles.join(', ')}`
        )
      );
    }

    next();
  };
};

/**
 * Middleware для проверки, что пользователь владелец ресурса
 */
export const requireOwnership = (resourceKey = 'author_id') => {
  return (req, res, next) => {
    if (!req.user) {
      return next(createError.unauthorized('Требуется авторизация'));
    }

    // Администратор может делать все
    if (req.user.role === 'ADMIN') {
      return next();
    }

    // Проверяем владение ресурсом
    const resourceOwnerId = req.resource?.[resourceKey];
    
    if (!resourceOwnerId) {
      return next(createError.internal('Ресурс не загружен'));
    }

    if (resourceOwnerId !== req.user.id) {
      return next(createError.forbidden('Доступ запрещен. Вы не владелец этого ресурса'));
    }

    next();
  };
};

/**
 * Optional auth - не требует токен, но если он есть, добавляет пользователя
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password_hash'] },
    });

    if (user) {
      req.user = user;
    }
  } catch (error) {
    // Игнорируем ошибки токена для optional auth
  }
  
  next();
};

export default {
  authenticate,
  requireAdmin,
  authorize,
  requireOwnership,
  optionalAuth,
};
