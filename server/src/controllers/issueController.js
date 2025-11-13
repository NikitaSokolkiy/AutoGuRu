/**
 * Issue Controller
 * Контроллер для работы с поломками
 */

import { Issue, Post, Stat } from '../models/index.js';
import { createError } from '../middlewares/errorHandler.js';
import { logger } from '../utils/logger.js';
import { Op } from 'sequelize';

/**
 * GET /api/issues
 * Получить все поломки с фильтрацией
 */
export const getAllIssues = async (req, res, next) => {
  try {
    const { page, limit, offset } = req.pagination;
    const { brand, model, node, confirmed, source } = req.query;

    const where = {};

    if (brand) where.brand = brand;
    if (model) where.model = model;
    if (node) where.node = node;
    if (confirmed !== undefined) where.confirmed = confirmed === 'true';
    if (source) where.source = source;

    const { count, rows: issues } = await Issue.findAndCountAll({
      where,
      include: [
        {
          model: Post,
          as: 'post',
          attributes: ['id', 'title'],
        },
      ],
      order: [['probability', 'DESC'], ['created_at', 'DESC']],
      limit,
      offset,
    });

    res.json({
      success: true,
      data: {
        issues,
        pagination: {
          total: count,
          page,
          limit,
          totalPages: Math.ceil(count / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/issues/:id
 * Получить поломку по ID
 */
export const getIssueById = async (req, res, next) => {
  try {
    const issue = await Issue.findByPk(req.params.id, {
      include: [
        {
          model: Post,
          as: 'post',
        },
      ],
    });

    if (!issue) {
      throw createError.notFound('Поломка не найдена');
    }

    res.json({
      success: true,
      data: issue,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/issues
 * Создать новую поломку
 */
export const createIssue = async (req, res, next) => {
  try {
    const {
      post_id,
      brand,
      model,
      year,
      node,
      symptoms,
      probability,
      confirmed,
      source,
      mileage_at_issue,
      solution_description,
      solution_cost,
      resolved_at,
    } = req.body;

    // Проверка существования поста (если указан)
    if (post_id) {
      const post = await Post.findByPk(post_id);
      if (!post) {
        throw createError.notFound('Пост не найден');
      }
    }

    const issue = await Issue.create({
      post_id: post_id || null,
      brand,
      model,
      year: year || null,
      node,
      symptoms,
      probability: probability || 0,
      confirmed: confirmed || false,
      source: source || 'user',
      mileage_at_issue: mileage_at_issue || null,
      solution_description: solution_description || null,
      solution_cost: solution_cost || null,
      resolved_at: resolved_at ? new Date(resolved_at) : null,
    });

    // Обновляем статистику
    await updateStatistics(brand, model, node, probability);

    // Если issue подтвержден, синхронизируем с breakdown_stats
    if (confirmed === true) {
      try {
        const { syncIssuesToBreakdownStats } = await import('../services/breakdownStatsSync.js');
        await syncIssuesToBreakdownStats();
        logger.info(`Breakdown stats synced after creating confirmed issue ${issue.id}`);
      } catch (syncError) {
        logger.error(`Failed to sync breakdown stats: ${syncError.message}`);
      }
    }

    logger.success(`New issue created: ${issue.id}`);

    res.status(201).json({
      success: true,
      message: 'Поломка создана',
      data: issue,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/issues/:id
 * Обновить поломку
 */
export const updateIssue = async (req, res, next) => {
  try {
    const issue = await Issue.findByPk(req.params.id);

    if (!issue) {
      throw createError.notFound('Поломка не найдена');
    }

    const {
      symptoms,
      probability,
      confirmed,
      solution_description,
      solution_cost,
      mileage_at_issue,
      resolved_at,
    } = req.body;

    const wasConfirmed = issue.confirmed;
    const becameConfirmed = confirmed === true && !wasConfirmed;

    if (symptoms) issue.symptoms = symptoms;
    if (probability !== undefined) issue.probability = probability;
    if (confirmed !== undefined) issue.confirmed = confirmed;
    if (solution_description !== undefined) issue.solution_description = solution_description;
    if (solution_cost !== undefined) issue.solution_cost = solution_cost;
    if (mileage_at_issue !== undefined) issue.mileage_at_issue = mileage_at_issue;
    if (resolved_at !== undefined) issue.resolved_at = resolved_at ? new Date(resolved_at) : null;

    await issue.save();

    // Если issue был подтвержден, синхронизируем с breakdown_stats
    if (becameConfirmed || (confirmed === true && wasConfirmed)) {
      try {
        const { syncIssuesToBreakdownStats } = await import('../services/breakdownStatsSync.js');
        await syncIssuesToBreakdownStats();
        logger.info(`Breakdown stats synced after updating issue ${issue.id}`);
      } catch (syncError) {
        logger.error(`Failed to sync breakdown stats: ${syncError.message}`);
      }
    }

    logger.info(`Issue updated: ${issue.id}`);

    res.json({
      success: true,
      message: 'Поломка обновлена',
      data: issue,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/issues/:id/confirm
 * Подтвердить поломку
 */
export const confirmIssue = async (req, res, next) => {
  try {
    const issue = await Issue.findByPk(req.params.id);

    if (!issue) {
      throw createError.notFound('Поломка не найдена');
    }

    issue.confirmed = true;
    await issue.save();

    // Синхронизируем с breakdown_stats после подтверждения
    try {
      const { syncIssuesToBreakdownStats } = await import('../services/breakdownStatsSync.js');
      await syncIssuesToBreakdownStats();
      logger.info(`Breakdown stats synced after confirming issue ${issue.id}`);
    } catch (syncError) {
      logger.error(`Failed to sync breakdown stats: ${syncError.message}`);
    }

    logger.info(`Issue confirmed: ${issue.id}`);

    res.json({
      success: true,
      message: 'Поломка подтверждена',
      data: issue,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/issues/:id
 * Удалить поломку
 */
export const deleteIssue = async (req, res, next) => {
  try {
    const issue = await Issue.findByPk(req.params.id);

    if (!issue) {
      throw createError.notFound('Поломка не найдена');
    }

    await issue.destroy();

    logger.info(`Issue deleted: ${req.params.id}`);

    res.json({
      success: true,
      message: 'Поломка удалена',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/issues/search
 * Поиск похожих поломок
 */
export const searchIssues = async (req, res, next) => {
  try {
    const { symptoms, brand, model, node } = req.query;

    if (!symptoms) {
      throw createError.badRequest('Требуется указать симптомы');
    }

    const where = { confirmed: true };

    if (brand) where.brand = brand;
    if (model) where.model = model;
    if (node) where.node = node;

    // Поиск по симптомам (простой LIKE поиск)
    where.symptoms = { [Op.iLike]: `%${symptoms}%` };

    const issues = await Issue.findAll({
      where,
      order: [['probability', 'DESC']],
      limit: 10,
      include: [
        {
          model: Post,
          as: 'post',
          attributes: ['id', 'title'],
        },
      ],
    });

    res.json({
      success: true,
      data: issues,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Вспомогательная функция для обновления статистики
 */
async function updateStatistics(brand, model, node, probability) {
  try {
    const stat = await Stat.findOne({
      where: { brand, model, node },
    });

    if (stat) {
      // Обновляем существующую статистику
      stat.count += 1;
      stat.avg_probability = (stat.avg_probability * (stat.count - 1) + probability) / stat.count;
      await stat.save();
    } else {
      // Создаем новую статистику
      await Stat.create({
        brand,
        model,
        node,
        count: 1,
        avg_probability: probability,
        avg_repair_time: 0,
      });
    }
  } catch (error) {
    logger.error(`Failed to update statistics: ${error.message}`);
  }
}

export default {
  getAllIssues,
  getIssueById,
  createIssue,
  updateIssue,
  confirmIssue,
  deleteIssue,
  searchIssues,
};
