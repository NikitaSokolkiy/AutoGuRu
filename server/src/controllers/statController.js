/**
 * Stat Controller
 * Контроллер для работы со статистикой
 */

import { Stat, Issue, Post } from '../models/index.js';
import { createError } from '../middlewares/errorHandler.js';
import { sequelize } from '../models/index.js';
import { fn, col } from 'sequelize';

/**
 * GET /api/stats
 * Получить всю статистику
 */
export const getAllStats = async (req, res, next) => {
  try {
    const { brand, model, node } = req.query;

    const where = {};
    if (brand) where.brand = brand;
    if (model) where.model = model;
    if (node) where.node = node;

    const stats = await Stat.findAll({
      where,
      order: [['count', 'DESC']],
    });

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/stats/brand/:brand
 * Получить статистику по бренду
 */
export const getStatsByBrand = async (req, res, next) => {
  try {
    const { brand } = req.params;

    const stats = await Stat.findAll({
      where: { brand },
      order: [['count', 'DESC']],
    });

    if (stats.length === 0) {
      throw createError.notFound('Статистика для данного бренда не найдена');
    }

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/stats/model/:brand/:model
 * Получить статистику по модели
 */
export const getStatsByModel = async (req, res, next) => {
  try {
    const { brand, model } = req.params;

    const stats = await Stat.findAll({
      where: { brand, model },
      order: [['count', 'DESC']],
    });

    if (stats.length === 0) {
      throw createError.notFound('Статистика для данной модели не найдена');
    }

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/stats/node/:node
 * Получить статистику по узлу
 */
export const getStatsByNode = async (req, res, next) => {
  try {
    const { node } = req.params;

    const stats = await Stat.findAll({
      where: { node },
      order: [['count', 'DESC']],
    });

    if (stats.length === 0) {
      throw createError.notFound('Статистика для данного узла не найдена');
    }

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/stats/top-issues
 * Получить топ самых частых поломок
 */
export const getTopIssues = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const topIssues = await Stat.findAll({
      order: [['count', 'DESC']],
      limit,
    });

    res.json({
      success: true,
      data: topIssues,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/stats/by-brand
 * Группировка статистики по брендам
 */
export const getStatsByBrands = async (req, res, next) => {
  try {
    const brandStats = await Stat.findAll({
      attributes: [
        'brand',
        [fn('SUM', col('count')), 'total_issues'],
        [fn('AVG', col('avg_probability')), 'avg_probability'],
        [fn('AVG', col('avg_repair_time')), 'avg_repair_time'],
      ],
      group: ['brand'],
      order: [[fn('SUM', col('count')), 'DESC']],
    });

    res.json({
      success: true,
      data: brandStats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/stats/by-node
 * Группировка статистики по узлам
 */
export const getStatsByNodes = async (req, res, next) => {
  try {
    const nodeStats = await Stat.findAll({
      attributes: [
        'node',
        [fn('SUM', col('count')), 'total_issues'],
        [fn('AVG', col('avg_probability')), 'avg_probability'],
      ],
      group: ['node'],
      order: [[fn('SUM', col('count')), 'DESC']],
    });

    res.json({
      success: true,
      data: nodeStats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/stats/dashboard
 * Получить агрегированную статистику для дашборда
 */
export const getDashboardStats = async (req, res, next) => {
  try {
    // Общее количество поломок
    const totalIssues = await Issue.count();

    // Количество подтвержденных поломок
    const confirmedIssues = await Issue.count({ where: { confirmed: true } });

    // Количество постов
    const totalPosts = await Post.count();

    // Топ-5 брендов с поломками
    const topBrands = await Stat.findAll({
      attributes: [
        'brand',
        [fn('SUM', col('count')), 'total'],
      ],
      group: ['brand'],
      order: [[fn('SUM', col('count')), 'DESC']],
      limit: 5,
    });

    // Топ-5 проблемных узлов
    const topNodes = await Stat.findAll({
      attributes: [
        'node',
        [fn('SUM', col('count')), 'total'],
      ],
      group: ['node'],
      order: [[fn('SUM', col('count')), 'DESC']],
      limit: 5,
    });

    // Средняя вероятность поломок
    const avgProbability = await Issue.findOne({
      attributes: [[fn('AVG', col('probability')), 'avg']],
      where: { confirmed: true },
    });

    res.json({
      success: true,
      data: {
        overview: {
          total_issues: totalIssues,
          confirmed_issues: confirmedIssues,
          total_posts: totalPosts,
          avg_probability: parseFloat(avgProbability?.dataValues?.avg || 0).toFixed(2),
        },
        top_brands: topBrands,
        top_nodes: topNodes,
      },
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getAllStats,
  getStatsByBrand,
  getStatsByModel,
  getStatsByNode,
  getTopIssues,
  getStatsByBrands,
  getStatsByNodes,
  getDashboardStats,
};

