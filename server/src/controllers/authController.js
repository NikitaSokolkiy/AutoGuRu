/**
 * Auth Controller
 * Контроллер для регистрации и аутентификации
 */

import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { createError } from '../middlewares/errorHandler.js';
import { logger } from '../utils/logger.js';

const SALT_ROUNDS = 10;
const JWT_EXPIRES_IN = '7d';

/**
 * Генерация JWT токена
 */
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

/**
 * POST /api/auth/register
 * Регистрация нового пользователя
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Проверка существования пользователя
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw createError.conflict('Пользователь с таким email уже существует');
    }

    // Хэширование пароля
    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

    // Создание пользователя
    const user = await User.create({
      name,
      email,
      password_hash,
      role: 'USER',
    });

    // Генерация токена
    const token = generateToken(user);

    logger.success(`New user registered: ${email}`);

    res.status(201).json({
      success: true,
      message: 'Регистрация успешна',
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          created_at: user.created_at,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 * Вход пользователя
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Поиск пользователя
    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw createError.unauthorized('Неверный email или пароль');
    }

    // Проверка пароля
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw createError.unauthorized('Неверный email или пароль');
    }

    // Генерация токена
    const token = generateToken(user);

    logger.success(`User logged in: ${email}`);

    res.json({
      success: true,
      message: 'Вход выполнен успешно',
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          created_at: user.created_at,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me
 * Получение информации о текущем пользователе
 */
export const getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password_hash'] },
    });

    if (!user) {
      throw createError.notFound('Пользователь не найден');
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/auth/profile
 * Обновление профиля пользователя
 */
export const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    const user = await User.findByPk(req.user.id);

    if (!user) {
      throw createError.notFound('Пользователь не найден');
    }

    // Проверка email на уникальность
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        throw createError.conflict('Email уже используется');
      }
    }

    // Обновление данных
    if (name) user.name = name;
    if (email) user.email = email;

    await user.save();

    logger.info(`Profile updated: ${user.email}`);

    res.json({
      success: true,
      message: 'Профиль обновлен',
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/auth/password
 * Изменение пароля
 */
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      throw createError.badRequest('Текущий и новый пароль обязательны');
    }

    if (newPassword.length < 6) {
      throw createError.badRequest('Новый пароль должен содержать минимум 6 символов');
    }

    const user = await User.findByPk(req.user.id);

    // Проверка текущего пароля
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isPasswordValid) {
      throw createError.unauthorized('Неверный текущий пароль');
    }

    // Хэширование нового пароля
    user.password_hash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await user.save();

    logger.info(`Password changed: ${user.email}`);

    res.json({
      success: true,
      message: 'Пароль изменен успешно',
    });
  } catch (error) {
    next(error);
  }
};

export default {
  register,
  login,
  getCurrentUser,
  updateProfile,
  changePassword,
};
