/**
 * Issues Routes
 * Маршруты для работы с поломками
 */

import express from 'express';
import {
  getAllIssues,
  getIssueById,
  createIssue,
  updateIssue,
  confirmIssue,
  deleteIssue,
  searchIssues,
} from '../controllers/issueController.js';
import { authenticate, requireAdmin } from '../middlewares/auth.js';
import { validateIssue, validateId, validatePagination } from '../middlewares/validator.js';

const router = express.Router();

/**
 * @route   GET /api/issues/search
 * @desc    Поиск похожих поломок
 * @access  Public
 */
router.get('/search', searchIssues);

/**
 * @route   GET /api/issues
 * @desc    Получить все поломки
 * @access  Public
 */
router.get('/', validatePagination, getAllIssues);

/**
 * @route   GET /api/issues/:id
 * @desc    Получить поломку по ID
 * @access  Public
 */
router.get('/:id', validateId, getIssueById);

/**
 * @route   POST /api/issues
 * @desc    Создать новую поломку
 * @access  Private
 */
router.post('/', authenticate, validateIssue, createIssue);

/**
 * @route   PUT /api/issues/:id
 * @desc    Обновить поломку
 * @access  Private (Admin)
 */
router.put('/:id', authenticate, requireAdmin, validateId, updateIssue);

/**
 * @route   PUT /api/issues/:id/confirm
 * @desc    Подтвердить поломку
 * @access  Private
 */
router.put('/:id/confirm', authenticate, validateId, confirmIssue);

/**
 * @route   DELETE /api/issues/:id
 * @desc    Удалить поломку
 * @access  Private (Admin)
 */
router.delete('/:id', authenticate, requireAdmin, validateId, deleteIssue);

export default router;
