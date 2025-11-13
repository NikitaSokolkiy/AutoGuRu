/**
 * Posts Routes
 * Маршруты для работы с постами
 */

import express from 'express';
import {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  addComment,
  ratePost,
  getPostRating,
  supportPost,
  getPostSupport,
} from '../controllers/postController.js';
import { authenticate, optionalAuth } from '../middlewares/auth.js';
import { validatePost, validateId, validatePagination } from '../middlewares/validator.js';
import { postCreationLimiter } from '../middlewares/rateLimiter.js';

const router = express.Router();

/**
 * @route   GET /api/posts
 * @desc    Получить все посты
 * @access  Public (optional auth)
 */
router.get('/', optionalAuth, validatePagination, getAllPosts);

/**
 * @route   GET /api/posts/:id
 * @desc    Получить пост по ID
 * @access  Public (optional auth)
 */
router.get('/:id', optionalAuth, validateId, getPostById);

/**
 * @route   POST /api/posts
 * @desc    Создать новый пост
 * @access  Private
 */
router.post('/', authenticate, postCreationLimiter, validatePost, createPost);

/**
 * @route   PUT /api/posts/:id
 * @desc    Обновить пост
 * @access  Private (owner or admin)
 */
router.put('/:id', authenticate, validateId, updatePost);

/**
 * @route   DELETE /api/posts/:id
 * @desc    Удалить пост
 * @access  Private (owner or admin)
 */
router.delete('/:id', authenticate, validateId, deletePost);

/**
 * @route   POST /api/posts/:id/comments
 * @desc    Добавить комментарий к посту
 * @access  Private
 */
router.post('/:id/comments', authenticate, validateId, addComment);

/**
 * @route   POST /api/posts/:id/rate
 * @desc    Оценить пост
 * @access  Private
 */
router.post('/:id/rate', authenticate, validateId, ratePost);

/**
 * @route   GET /api/posts/:id/rating
 * @desc    Получить рейтинг поста
 * @access  Public
 */
router.get('/:id/rating', validateId, getPostRating);

/**
 * @route   POST /api/posts/:id/support
 * @desc    Отметить "у меня было так же"
 * @access  Private
 */
router.post('/:id/support', authenticate, validateId, supportPost);

/**
 * @route   GET /api/posts/:id/support
 * @desc    Получить количество отметок "у меня было так же"
 * @access  Public
 */
router.get('/:id/support', validateId, getPostSupport);

export default router;

