/**
 * Post Controller
 * Контроллер для работы с постами
 */

import { Post, User, Car, Comment, PostRating, Issue, VehicleCatalog, PostSupport } from '../models/index.js';
import { createError } from '../middlewares/errorHandler.js';
import { logger } from '../utils/logger.js';
import { Op } from 'sequelize';
import { syncIssuesToBreakdownStats } from '../services/breakdownStatsSync.js';
import { deleteCachePattern } from '../services/cacheService.js';

/**
 * GET /api/posts
 * Получить все посты с фильтрацией и пагинацией
 */
export const getAllPosts = async (req, res, next) => {
  try {
    const { page, limit, offset } = req.pagination;
    const { node, brand, is_public, search } = req.query;

    const where = {};

    // Фильтры
    if (node) where.node = node;
    if (is_public !== undefined) where.is_public = is_public === 'true';
    if (search) {
      where.title = { [Op.iLike]: `%${search}%` };
    }

    // Только модерированные посты для обычных пользователей
    if (!req.user || req.user.role !== 'ADMIN') {
      where.is_moderated = true;
    }

    const { count, rows: posts } = await Post.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: Car,
          as: 'car',
          attributes: ['id', 'brand', 'model', 'year'],
        },
      ],
      order: [['created_at', 'DESC']],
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
 * GET /api/posts/:id
 * Получить пост по ID со всеми связанными данными
 */
export const getPostById = async (req, res, next) => {
  try {
    const post = await Post.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: Car,
          as: 'car',
        },
        {
          model: Comment,
          as: 'comments',
          include: [
            {
              model: User,
              as: 'author',
              attributes: ['id', 'name'],
            },
          ],
          order: [['created_at', 'DESC']],
        },
        {
          model: PostRating,
          as: 'ratings',
        },
        {
          model: PostSupport,
          as: 'supports',
        },
        {
          model: Issue,
          as: 'issues',
        },
      ],
    });

    if (!post) {
      throw createError.notFound('Пост не найден');
    }

    // Проверка доступа к немодерированным постам
    if (!post.is_moderated && (!req.user || (req.user.id !== post.author_id && req.user.role !== 'ADMIN'))) {
      throw createError.forbidden('Доступ запрещен');
    }

    res.json({
      success: true,
      data: post,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/posts/:id/support
 * Отметить, что у пользователя был такой же случай
 */
export const supportPost = async (req, res, next) => {
  try {
    const postId = Number(req.params.id);
    const post = await Post.findByPk(postId);
    if (!post) {
      throw createError.notFound('Пост не найден');
    }

    // Создаем отметку, игнорируя дубликаты
    let created = false;
    try {
      await PostSupport.create({ post_id: postId, user_id: req.user.id });
      created = true;
    } catch (e) {
      // unique violation -> уже отмечено
      created = false;
    }

    const total = await PostSupport.count({ where: { post_id: postId } });

    res.json({
      success: true,
      message: created ? 'Отметка добавлена' : 'Вы уже отмечали этот пост',
      data: { total, created },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/posts/:id/support
 * Получить количество отметок "у меня было так же"
 */
export const getPostSupport = async (req, res, next) => {
  try {
    const postId = Number(req.params.id);
    const total = await PostSupport.count({ where: { post_id: postId } });
    res.json({ success: true, data: { total } });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/posts
 * Создать новый пост
 */
export const createPost = async (req, res, next) => {
  try {
    const { car_id, title, body, node, symptoms, media_paths } = req.body;

    // Проверка существования автомобиля
    if (car_id) {
      const car = await Car.findByPk(car_id);
      if (!car) {
        throw createError.notFound('Автомобиль не найден');
      }
      
      // Проверка владения автомобилем
      if (car.user_id !== req.user.id && req.user.role !== 'ADMIN') {
        throw createError.forbidden('Вы не владелец этого автомобиля');
      }
    }

    const post = await Post.create({
      author_id: req.user.id,
      car_id: car_id || null,
      title,
      body,
      node: node || null,
      symptoms: symptoms || [],
      media_paths: media_paths || [],
      is_public: true,
      is_moderated: false,
    });

    logger.success(`New post created: ${post.id} by user ${req.user.id}`);

    // Автоматически создаем issue из поста, если есть car_id и node
    if (car_id && node) {
      try {
        const car = await Car.findByPk(car_id, {
          include: [{ association: 'catalogEntry' }],
        });

        if (car) {
          const brand = car.catalogEntry?.brand || car.brand;
          const model = car.catalogEntry?.model || car.model;

          if (brand && model) {
            // Создаем issue из поста
            const issue = await Issue.create({
              post_id: post.id,
              brand,
              model,
              year: car.year,
              node,
              symptoms: Array.isArray(symptoms) ? symptoms.join(', ') : symptoms || body || title,
              probability: 0.7, // Средняя вероятность для постов
              confirmed: false, // Требует подтверждения
              source: 'user',
            });

            logger.info(`Issue created from post ${post.id}: ${issue.id}`);

            // Если пост одобрен (is_moderated), сразу синхронизируем
            if (post.is_moderated) {
              issue.confirmed = true;
              await issue.save();
              
              // Синхронизируем с breakdown_stats
              try {
                await syncIssuesToBreakdownStats();
                logger.info(`Breakdown stats synced after post ${post.id} approval`);
              } catch (syncError) {
                logger.error(`Failed to sync breakdown stats: ${syncError.message}`);
              }
            }
          }
        }
      } catch (issueError) {
        logger.error(`Failed to create issue from post: ${issueError.message}`);
        // Не прерываем создание поста, если issue не создался
      }
    }

    // Загружаем пост с связанными данными
    const createdPost = await Post.findByPk(post.id, {
      include: [
        { model: User, as: 'author', attributes: ['id', 'name'] },
        { model: Car, as: 'car' },
      ],
    });

    res.status(201).json({
      success: true,
      message: 'Пост создан успешно',
      data: createdPost,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/posts/:id
 * Обновить пост
 */
export const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findByPk(req.params.id);

    if (!post) {
      throw createError.notFound('Пост не найден');
    }

    // Проверка прав доступа
    if (post.author_id !== req.user.id && req.user.role !== 'ADMIN') {
      throw createError.forbidden('Доступ запрещен');
    }

    const { title, body, node, symptoms, media_paths, is_public } = req.body;

    // Обновление полей
    if (title) post.title = title;
    if (body) post.body = body;
    if (node !== undefined) post.node = node;
    if (symptoms) post.symptoms = symptoms;
    if (media_paths) post.media_paths = media_paths;
    if (is_public !== undefined) post.is_public = is_public;

    // Сброс модерации при изменении
    if (title || body) {
      post.is_moderated = false;
    }

    post.updated_at = new Date();
    await post.save();

    logger.info(`Post updated: ${post.id}`);

    res.json({
      success: true,
      message: 'Пост обновлен',
      data: post,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/posts/:id
 * Удалить пост
 */
export const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findByPk(req.params.id);

    if (!post) {
      throw createError.notFound('Пост не найден');
    }

    // Проверка прав доступа
    if (post.author_id !== req.user.id && req.user.role !== 'ADMIN') {
      throw createError.forbidden('Доступ запрещен');
    }

    await post.destroy();

    logger.info(`Post deleted: ${req.params.id}`);

    res.json({
      success: true,
      message: 'Пост удален',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/posts/:id/comments
 * Добавить комментарий к посту
 */
export const addComment = async (req, res, next) => {
  try {
    const { body } = req.body;

    if (!body || body.trim().length < 1) {
      throw createError.badRequest('Комментарий не может быть пустым');
    }

    const post = await Post.findByPk(req.params.id);
    if (!post) {
      throw createError.notFound('Пост не найден');
    }

    const comment = await Comment.create({
      post_id: req.params.id,
      author_id: req.user.id,
      body,
    });

    // Загружаем комментарий с автором
    const createdComment = await Comment.findByPk(comment.id, {
      include: [
        { model: User, as: 'author', attributes: ['id', 'name'] },
      ],
    });

    logger.success(`Comment added to post ${req.params.id}`);

    res.status(201).json({
      success: true,
      message: 'Комментарий добавлен',
      data: createdComment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/posts/:id/rate
 * Оценить пост
 */
export const ratePost = async (req, res, next) => {
  try {
    const { rating } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      throw createError.badRequest('Оценка должна быть от 1 до 5');
    }

    const post = await Post.findByPk(req.params.id);
    if (!post) {
      throw createError.notFound('Пост не найден');
    }

    // Проверка существующей оценки
    const existingRating = await PostRating.findOne({
      where: {
        post_id: req.params.id,
        user_id: req.user.id,
      },
    });

    if (existingRating) {
      // Обновляем оценку
      existingRating.rating = rating;
      await existingRating.save();

      logger.info(`Rating updated for post ${req.params.id}`);

      return res.json({
        success: true,
        message: 'Оценка обновлена',
        data: existingRating,
      });
    }

    // Создаем новую оценку
    const newRating = await PostRating.create({
      post_id: req.params.id,
      user_id: req.user.id,
      rating,
    });

    logger.success(`Rating added to post ${req.params.id}`);

    res.status(201).json({
      success: true,
      message: 'Оценка добавлена',
      data: newRating,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/posts/:id/rating
 * Получить среднюю оценку поста
 */
export const getPostRating = async (req, res, next) => {
  try {
    const ratings = await PostRating.findAll({
      where: { post_id: req.params.id },
    });

    const avgRating = ratings.length > 0
      ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
      : 0;

    res.json({
      success: true,
      data: {
        average: avgRating.toFixed(2),
        count: ratings.length,
        ratings,
      },
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  addComment,
  ratePost,
  getPostRating,
};

