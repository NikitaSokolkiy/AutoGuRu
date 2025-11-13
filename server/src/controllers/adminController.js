/**
 * Admin Controller
 * Контроллер для административных функций
 */

import { User, Post, Issue, Comment, Car, Stat } from '../models/index.js';
import { createError } from '../middlewares/errorHandler.js';
import { logger } from '../utils/logger.js';
import { fn, col, Op } from 'sequelize';
import { syncIssuesToBreakdownStats } from '../services/breakdownStatsSync.js';

/**
 * GET /api/admin/dashboard
 * Получить статистику для админ-панели
 */
export const getAdminDashboard = async (req, res, next) => {
  try {
    // Общая статистика
    const totalUsers = await User.count();
    const totalPosts = await Post.count();
    const totalIssues = await Issue.count();
    const totalCars = await Car.count();
    const totalGuides = await require('../models/index.js').Guide.count();

    // Посты на модерации
    const pendingPosts = await Post.count({ where: { is_moderated: false } });

    // Последние зарегистрированные пользователи
    const recentUsers = await User.findAll({
      attributes: ['id', 'name', 'email', 'role', 'created_at'],
      order: [['created_at', 'DESC']],
      limit: 5,
    });

    // Последние посты
    const recentPosts = await Post.findAll({
      include: [
        { model: User, as: 'author', attributes: ['name', 'email'] },
        { model: Car, as: 'car', attributes: ['brand', 'model'] },
      ],
      order: [['created_at', 'DESC']],
      limit: 5,
    });

    res.json({
      success: true,
      data: {
        stats: {
          total_users: totalUsers,
          total_posts: totalPosts,
          total_issues: totalIssues,
          total_cars: totalCars,
          total_guides: totalGuides,
          pending_posts: pendingPosts,
        },
        recent_users: recentUsers,
        recent_posts: recentPosts,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/users
 * Получить всех пользователей
 */
export const getAllUsers = async (req, res, next) => {
  try {
    const { page, limit, offset } = req.pagination;
    const { role, search } = req.query;

    const where = {};
    if (role) where.role = role;
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { count, rows: users } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password_hash'] },
      order: [['created_at', 'DESC']],
      limit,
      offset,
    });

    res.json({
      success: true,
      data: {
        users,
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
 * PUT /api/admin/users/:id/role
 * Изменить роль пользователя
 */
export const changeUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['USER', 'ADMIN'].includes(role)) {
      throw createError.badRequest('Неверная роль');
    }

    const user = await User.findByPk(id);
    if (!user) {
      throw createError.notFound('Пользователь не найден');
    }

    // Нельзя изменить роль самому себе
    if (user.id === req.user.id) {
      throw createError.badRequest('Нельзя изменить свою собственную роль');
    }

    user.role = role;
    await user.save();

    logger.info(`User role changed: ${user.id} to ${role}`);

    res.json({
      success: true,
      message: 'Роль пользователя изменена',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/admin/users/:id
 * Удалить пользователя
 */
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      throw createError.notFound('Пользователь не найден');
    }

    // Нельзя удалить себя
    if (user.id === req.user.id) {
      throw createError.badRequest('Нельзя удалить самого себя');
    }

    await user.destroy();

    logger.warning(`User deleted by admin: ${req.params.id}`);

    res.json({
      success: true,
      message: 'Пользователь удален',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/posts/pending
 * Получить посты на модерации
 */
export const getPendingPosts = async (req, res, next) => {
  try {
    const { page, limit, offset } = req.pagination;

    const { count, rows: posts } = await Post.findAndCountAll({
      where: { is_moderated: false },
      include: [
        { model: User, as: 'author', attributes: ['id', 'name', 'email'] },
        { model: Car, as: 'car' },
      ],
      order: [['created_at', 'ASC']],
      limit,
      offset,
    });

    res.json({
      success: true,
      data: {
        posts,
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
 * PUT /api/admin/posts/:id/moderate
 * Модерировать пост с обновлением статистики
 */
export const moderatePost = async (req, res, next) => {
  try {
    const { approved, reason } = req.body;
    const post = await Post.findByPk(req.params.id, {
      include: [
        { model: Car, as: 'car' },
      ],
    });

    if (!post) {
      throw createError.notFound('Пост не найден');
    }

    if (approved === false) {
      // Отклонить пост (удалить)
      await post.destroy();
      logger.info(`Post rejected and deleted: ${req.params.id}. Reason: ${reason || 'N/A'}`);
      
      return res.json({
        success: true,
        message: 'Пост отклонен и удален',
      });
    }

    // Одобрить пост
    post.is_moderated = true;
    await post.save();

    // Обновление статистики после одобрения поста
    if (post.car && post.node) {
      try {
        const car = post.car;
        
        // Ищем или создаем запись статистики (старая таблица stats)
        let stat = await Stat.findOne({
          where: {
            brand: car.brand,
            model: car.model,
            node: post.node,
          },
        });

        if (stat) {
          // Увеличиваем счетчик
          stat.count = (stat.count || 0) + 1;
          await stat.save();
          logger.info(`Stat updated: ${car.brand} ${car.model} - ${post.node}`);
        } else {
          // Создаем новую запись статистики
          await Stat.create({
            brand: car.brand,
            model: car.model,
            node: post.node,
            symptoms: post.symptoms || [],
            count: 1,
            avg_probability: 0.5,
          });
          logger.info(`Stat created: ${car.brand} ${car.model} - ${post.node}`);
        }

        // Обновляем issue из поста и синхронизируем breakdown_stats
        const issue = await Issue.findOne({
          where: { post_id: post.id },
        });

        if (issue) {
          // Подтверждаем issue при одобрении поста
          issue.confirmed = true;
          await issue.save();
          logger.info(`Issue ${issue.id} confirmed from post ${post.id}`);

          // Синхронизируем с breakdown_stats
          try {
            await syncIssuesToBreakdownStats();
            logger.info(`Breakdown stats synced after post ${post.id} approval`);
          } catch (syncError) {
            logger.error(`Failed to sync breakdown stats: ${syncError.message}`);
          }
        } else if (post.car && post.node) {
          // Создаем issue если его еще нет
          const car = post.car;
          const brand = car.catalogEntry?.brand || car.brand;
          const model = car.catalogEntry?.model || car.model;

          if (brand && model) {
            await Issue.create({
              post_id: post.id,
              brand,
              model,
              year: car.year,
              node: post.node,
              symptoms: Array.isArray(post.symptoms) ? post.symptoms.join(', ') : post.symptoms || post.body || post.title,
              probability: 0.7,
              confirmed: true,
              source: 'user',
            });

            // Синхронизируем с breakdown_stats
            try {
              await syncIssuesToBreakdownStats();
              logger.info(`Breakdown stats synced after creating issue from post ${post.id}`);
            } catch (syncError) {
              logger.error(`Failed to sync breakdown stats: ${syncError.message}`);
            }
          }
        }
      } catch (statError) {
        logger.error(`Error updating statistics: ${statError.message}`);
        // Не прерываем выполнение, статистика - второстепенная операция
      }
    }

    logger.info(`Post approved: ${req.params.id} by admin ${req.user.email}`);

    res.json({
      success: true,
      message: 'Пост одобрен и статистика обновлена',
      data: post,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/admin/posts/:id
 * Удалить пост
 */
export const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findByPk(req.params.id);

    if (!post) {
      throw createError.notFound('Пост не найден');
    }

    await post.destroy();

    logger.warning(`Post deleted by admin: ${req.params.id}`);

    res.json({
      success: true,
      message: 'Пост удален',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/admin/comments/:id
 * Удалить комментарий
 */
export const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findByPk(req.params.id);

    if (!comment) {
      throw createError.notFound('Комментарий не найден');
    }

    await comment.destroy();

    logger.warning(`Comment deleted by admin: ${req.params.id}`);

    res.json({
      success: true,
      message: 'Комментарий удален',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/stats
 * Расширенная статистика для администратора
 */
export const getAdminStats = async (req, res, next) => {
  try {
    // Статистика по пользователям
    const usersByRole = await User.findAll({
      attributes: [
        'role',
        [fn('COUNT', col('id')), 'count'],
      ],
      group: ['role'],
    });

    // Статистика по постам
    const postStats = {
      total: await Post.count(),
      moderated: await Post.count({ where: { is_moderated: true } }),
      pending: await Post.count({ where: { is_moderated: false } }),
      public: await Post.count({ where: { is_public: true } }),
    };

    // Статистика по поломкам
    const issueStats = {
      total: await Issue.count(),
      confirmed: await Issue.count({ where: { confirmed: true } }),
      user_reported: await Issue.count({ where: { source: 'user' } }),
      ai_reported: await Issue.count({ where: { source: 'ai' } }),
    };

    res.json({
      success: true,
      data: {
        users: usersByRole,
        posts: postStats,
        issues: issueStats,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/admin/sync-breakdown-stats
 * Ручная синхронизация breakdown_stats из issues
 */
export const syncBreakdownStats = async (req, res, next) => {
  try {
    logger.info('Manual breakdown stats sync requested by admin');
    const result = await syncIssuesToBreakdownStats();
    
    res.json({
      success: true,
      message: 'Синхронизация завершена',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getAdminDashboard,
  getAllUsers,
  changeUserRole,
  deleteUser,
  getPendingPosts,
  moderatePost,
  deletePost,
  deleteComment,
  getAdminStats,
  syncBreakdownStats,
};

