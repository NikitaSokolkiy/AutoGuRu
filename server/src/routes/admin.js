/**
 * Admin Routes
 * Маршруты для административных функций
 */

import express from 'express';
import {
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
} from '../controllers/adminController.js';
import {
  getAllGuides,
  getGuideById,
  createGuide,
  updateGuide,
  deleteGuide,
} from '../controllers/guideController.js';
import { authenticate, requireAdmin } from '../middlewares/auth.js';
import { validateId, validatePagination } from '../middlewares/validator.js';
import { uploadSingle, handleUploadError } from '../middlewares/fileUpload.js';

const router = express.Router();

// Все роуты требуют аутентификации и прав администратора
router.use(authenticate);
router.use(requireAdmin);

/**
 * @route   GET /api/admin/dashboard
 * @desc    Получить статистику для админ-панели
 * @access  Admin
 */
router.get('/dashboard', getAdminDashboard);

/**
 * @route   GET /api/admin/stats
 * @desc    Расширенная статистика
 * @access  Admin
 */
router.get('/stats', getAdminStats);

/**
 * @route   GET /api/admin/users
 * @desc    Получить всех пользователей
 * @access  Admin
 */
router.get('/users', validatePagination, getAllUsers);

/**
 * @route   PUT /api/admin/users/:id/role
 * @desc    Изменить роль пользователя
 * @access  Admin
 */
router.put('/users/:id/role', validateId, changeUserRole);

/**
 * @route   DELETE /api/admin/users/:id
 * @desc    Удалить пользователя
 * @access  Admin
 */
router.delete('/users/:id', validateId, deleteUser);

/**
 * @route   GET /api/admin/posts/pending
 * @desc    Получить посты на модерации
 * @access  Admin
 */
router.get('/posts/pending', validatePagination, getPendingPosts);

/**
 * @route   PUT /api/admin/posts/:id/moderate
 * @desc    Модерировать пост (одобрить/отклонить)
 * @access  Admin
 */
router.put('/posts/:id/moderate', validateId, moderatePost);

/**
 * @route   DELETE /api/admin/posts/:id
 * @desc    Удалить пост
 * @access  Admin
 */
router.delete('/posts/:id', validateId, deletePost);

/**
 * @route   DELETE /api/admin/comments/:id
 * @desc    Удалить комментарий
 * @access  Admin
 */
router.delete('/comments/:id', validateId, deleteComment);

/**
 * @route   GET /api/admin/guides
 * @desc    Получить все гайды
 * @access  Admin
 */
router.get('/guides', getAllGuides);

/**
 * @route   GET /api/admin/guides/:id
 * @desc    Получить один гайд по ID
 * @access  Admin
 */
router.get('/guides/:id', validateId, getGuideById);

/**
 * @route   POST /api/admin/guides
 * @desc    Создать новый гайд (с загрузкой PDF)
 * @access  Admin
 */
router.post(
  '/guides',
  uploadSingle,
  handleUploadError,
  createGuide
);

/**
 * @route   PUT /api/admin/guides/:id
 * @desc    Обновить гайд (с возможностью загрузки нового PDF)
 * @access  Admin
 */
router.put(
  '/guides/:id',
  validateId,
  uploadSingle,
  handleUploadError,
  updateGuide
);

/**
 * @route   DELETE /api/admin/guides/:id
 * @desc    Удалить гайд
 * @access  Admin
 */
router.delete('/guides/:id', validateId, deleteGuide);

/**
 * @route   POST /api/admin/sync-breakdown-stats
 * @desc    Ручная синхронизация breakdown_stats из issues
 * @access  Admin
 */
router.post('/sync-breakdown-stats', syncBreakdownStats);

export default router;

