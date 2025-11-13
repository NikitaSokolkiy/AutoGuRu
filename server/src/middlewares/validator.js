/**
 * Validation Middleware
 * Валидация входящих данных
 */

import { createError } from './errorHandler.js';

/**
 * Валидация email
 */
export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

/**
 * Валидация пароля
 */
export const validatePassword = (password) => {
  return password && password.length >= 6;
};

/**
 * Middleware для валидации регистрации
 */
export const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body;

  const errors = [];

  if (!name || name.trim().length < 2) {
    errors.push('Имя должно содержать минимум 2 символа');
  }

  if (!email || !validateEmail(email)) {
    errors.push('Неверный формат email');
  }

  if (!password || !validatePassword(password)) {
    errors.push('Пароль должен содержать минимум 6 символов');
  }

  if (errors.length > 0) {
    return next(createError.badRequest(errors.join(', ')));
  }

  next();
};

/**
 * Middleware для валидации входа
 */
export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(createError.badRequest('Email и пароль обязательны'));
  }

  if (!validateEmail(email)) {
    return next(createError.badRequest('Неверный формат email'));
  }

  next();
};

/**
 * Middleware для валидации создания поста
 */
export const validatePost = (req, res, next) => {
  const { title, body, author_id } = req.body;

  const errors = [];

  if (!title || title.trim().length < 5) {
    errors.push('Заголовок должен содержать минимум 5 символов');
  }

  if (!body || body.trim().length < 10) {
    errors.push('Описание должно содержать минимум 10 символов');
  }

  if (!author_id) {
    errors.push('Автор обязателен');
  }

  if (errors.length > 0) {
    return next(createError.badRequest(errors.join(', ')));
  }

  next();
};

/**
 * Middleware для валидации создания Issue
 */
export const validateIssue = (req, res, next) => {
  const { brand, model, node, symptoms } = req.body;

  const errors = [];

  if (!brand || brand.trim().length < 2) {
    errors.push('Марка обязательна');
  }

  if (!model || model.trim().length < 1) {
    errors.push('Модель обязательна');
  }

  if (!node) {
    errors.push('Узел обязателен');
  }

  if (!symptoms || symptoms.trim().length < 5) {
    errors.push('Описание симптомов обязательно');
  }

  if (errors.length > 0) {
    return next(createError.badRequest(errors.join(', ')));
  }

  next();
};

export const validateCreateCar = (req, res, next) => {
  const {
    vehicleModelId,
    year,
    mileage,
  } = req.body;

  const errors = [];

  if (!vehicleModelId || Number.isNaN(Number(vehicleModelId)) || Number(vehicleModelId) <= 0) {
    errors.push('Выберите модель автомобиля из каталога');
  }

  if (year === undefined || year === null || year === '') {
    errors.push('Год выпуска обязателен');
  } else {
    const numericYear = Number(year);
    if (Number.isNaN(numericYear) || numericYear < 1900 || numericYear > new Date().getFullYear() + 1) {
      errors.push('Укажите корректный год выпуска');
    }
  }

  if (mileage && mileage < 0) {
    errors.push('Пробег не может быть отрицательным');
  }

  if (errors.length > 0) {
    return next(createError.badRequest(errors.join(', ')));
  }

  next();
};

export const validateCreateCarRepair = (req, res, next) => {
  const {
    title,
    issue_category,
    issue_description,
  } = req.body;

  const errors = [];

  if (!title || title.trim().length < 3) {
    errors.push('Название ремонта должно содержать минимум 3 символа');
  }

  if (!issue_category) {
    errors.push('Категория поломки обязательна');
  }

  if (!issue_description || issue_description.trim().length < 5) {
    errors.push('Описание поломки должно содержать минимум 5 символов');
  }

  if (errors.length > 0) {
    return next(createError.badRequest(errors.join(', ')));
  }

  next();
};

/**
 * Middleware для валидации ID параметра
 */
export const validateId = (req, res, next) => {
  const id = parseInt(req.params.id);

  if (isNaN(id) || id < 1) {
    return next(createError.badRequest('Неверный ID'));
  }

  req.params.id = id;
  next();
};

/**
 * Middleware для валидации пагинации
 */
export const validatePagination = (req, res, next) => {
  let { page = 1, limit = 10 } = req.query;

  page = parseInt(page);
  limit = parseInt(limit);

  if (isNaN(page) || page < 1) {
    page = 1;
  }

  if (isNaN(limit) || limit < 1 || limit > 100) {
    limit = 10;
  }

  req.pagination = {
    page,
    limit,
    offset: (page - 1) * limit,
  };

  next();
};

export default {
  validateEmail,
  validatePassword,
  validateRegister,
  validateLogin,
  validatePost,
  validateIssue,
  validateCreateCar,
  validateCreateCarRepair,
  validateId,
  validatePagination,
};
