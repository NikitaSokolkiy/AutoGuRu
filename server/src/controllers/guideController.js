/**
 * Guide Controller
 * Контроллер для управления гайдами (официальные руководства)
 */

import { Guide } from '../models/index.js';
import { createError } from '../middlewares/errorHandler.js';
import { logger } from '../utils/logger.js';
import { deleteFile, extractFilename } from '../utils/fileHelper.js';
import { Op } from 'sequelize';

/**
 * GET /api/admin/guides
 * Получить все гайды
 */
export const getAllGuides = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const { brand, model, search } = req.query;

    const offset = (page - 1) * limit;
    const where = {};

    if (brand) {
      where.brand = { [Op.iLike]: `%${brand}%` };
    }
    if (model) {
      where.model = { [Op.iLike]: `%${model}%` };
    }
    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { brand: { [Op.iLike]: `%${search}%` } },
        { model: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { count, rows: guides } = await Guide.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset,
    });

    res.json({
      success: true,
      data: {
        guides,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/guides/:id
 * Получить один гайд по ID
 */
export const getGuideById = async (req, res, next) => {
  try {
    const guide = await Guide.findByPk(req.params.id);

    if (!guide) {
      throw createError.notFound('Гайд не найден');
    }

    res.json({
      success: true,
      data: guide,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/admin/guides
 * Создать новый гайд
 */
export const createGuide = async (req, res, next) => {
  try {
    const { title, brand, model, year_range, url } = req.body;

    // Проверка обязательных полей
    if (!title) {
      throw createError.badRequest('Заголовок обязателен');
    }

    let file_path = null;

    // Если загружен файл
    if (req.file) {
      file_path = `/uploads/${req.file.filename}`;
      logger.info(`File uploaded for guide: ${req.file.filename}`);
    }

    // Проверка: должен быть либо файл, либо URL
    if (!file_path && !url) {
      throw createError.badRequest('Должен быть указан либо файл, либо URL');
    }

    const guide = await Guide.create({
      title,
      brand,
      model,
      year_range,
      file_path,
      url,
    });

    logger.success(`Guide created: ${guide.id} by admin ${req.user.email}`);

    res.status(201).json({
      success: true,
      message: 'Гайд успешно создан',
      data: guide,
    });
  } catch (error) {
    // Если произошла ошибка, удаляем загруженный файл
    if (req.file) {
      try {
        await deleteFile(req.file.filename);
      } catch (err) {
        logger.error(`Failed to delete file after error: ${err.message}`);
      }
    }
    next(error);
  }
};

/**
 * PUT /api/admin/guides/:id
 * Обновить гайд
 */
export const updateGuide = async (req, res, next) => {
  try {
    const guide = await Guide.findByPk(req.params.id);

    if (!guide) {
      throw createError.notFound('Гайд не найден');
    }

    const { title, brand, model, year_range, url } = req.body;

    // Обновляем поля
    if (title !== undefined) guide.title = title;
    if (brand !== undefined) guide.brand = brand;
    if (model !== undefined) guide.model = model;
    if (year_range !== undefined) guide.year_range = year_range;
    if (url !== undefined) guide.url = url;

    // Если загружен новый файл
    if (req.file) {
      // Удаляем старый файл
      if (guide.file_path) {
        const oldFilename = extractFilename(guide.file_path);
        try {
          await deleteFile(oldFilename);
          logger.info(`Old file deleted: ${oldFilename}`);
        } catch (err) {
          logger.warning(`Failed to delete old file: ${err.message}`);
        }
      }

      guide.file_path = `/uploads/${req.file.filename}`;
      logger.info(`New file uploaded: ${req.file.filename}`);
    }

    await guide.save();

    logger.info(`Guide updated: ${guide.id} by admin ${req.user.email}`);

    res.json({
      success: true,
      message: 'Гайд успешно обновлен',
      data: guide,
    });
  } catch (error) {
    // Если произошла ошибка, удаляем загруженный файл
    if (req.file) {
      try {
        await deleteFile(req.file.filename);
      } catch (err) {
        logger.error(`Failed to delete file after error: ${err.message}`);
      }
    }
    next(error);
  }
};

/**
 * DELETE /api/admin/guides/:id
 * Удалить гайд
 */
export const deleteGuide = async (req, res, next) => {
  try {
    const guide = await Guide.findByPk(req.params.id);

    if (!guide) {
      throw createError.notFound('Гайд не найден');
    }

    // Удаляем связанный файл, если есть
    if (guide.file_path) {
      const filename = extractFilename(guide.file_path);
      try {
        await deleteFile(filename);
        logger.info(`File deleted: ${filename}`);
      } catch (err) {
        logger.warning(`Failed to delete file: ${err.message}`);
      }
    }

    await guide.destroy();

    logger.warning(`Guide deleted: ${req.params.id} by admin ${req.user.email}`);

    res.json({
      success: true,
      message: 'Гайд успешно удален',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/guides (публичный endpoint)
 * Получить гайды для пользователей (без аутентификации)
 */
export const getPublicGuides = async (req, res, next) => {
  try {
    const { brand, model, year } = req.query;
    const where = {};

    if (brand) {
      where.brand = { [Op.iLike]: `%${brand}%` };
    }
    if (model) {
      where.model = { [Op.iLike]: `%${model}%` };
    }
    if (year && year !== 'null') {
      // Проверяем, попадает ли год в year_range
      // Формат year_range: "2010-2015" или "2010–2015"
      where.year_range = { [Op.or]: [
        { [Op.like]: `%${year}%` },
        { [Op.is]: null },
      ]};
    }

    const guides = await Guide.findAll({
      where,
      attributes: ['id', 'title', 'brand', 'model', 'year_range', 'file_path', 'url', 'created_at'],
      order: [['created_at', 'DESC']],
    });

    res.json({
      success: true,
      data: {
        count: guides.length,
        guides,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/guides/:id (публичный endpoint)
 * Получить один гайд для пользователей
 */
export const getPublicGuideById = async (req, res, next) => {
  try {
    const guide = await Guide.findByPk(req.params.id, {
      attributes: ['id', 'title', 'brand', 'model', 'year_range', 'file_path', 'url', 'created_at'],
    });

    if (!guide) {
      throw createError.notFound('Гайд не найден');
    }

    res.json({
      success: true,
      data: guide,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getAllGuides,
  getGuideById,
  createGuide,
  updateGuide,
  deleteGuide,
  getPublicGuides,
  getPublicGuideById,
};

