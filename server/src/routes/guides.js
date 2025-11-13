/**
 * Guides Routes (Public)
 * Публичные маршруты для гайдов
 */

import express from 'express';
import {
  getPublicGuides,
  getPublicGuideById,
} from '../controllers/guideController.js';
import { validateId } from '../middlewares/validator.js';

const router = express.Router();

/**
 * @route   GET /api/guides
 * @desc    Получить гайды (публичный доступ)
 * @access  Public
 * @query   brand, model, year
 */
router.get('/', getPublicGuides);

/**
 * @route   GET /api/guides/:id
 * @desc    Получить один гайд по ID (публичный доступ)
 * @access  Public
 */
router.get('/:id', validateId, getPublicGuideById);

export default router;

