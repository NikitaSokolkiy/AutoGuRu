/**
 * AI Routes
 * Маршруты для взаимодействия с AI сервисом
 */

import express from 'express';
import {
  predictIssue,
  addTrainingData,
  getTrainingData,
  verifyTrainingData,
  checkAIHealth,
  findSimilarCases,
  getUserDiagnoses,
  getDiagnosisById,
  addDiagnosisFeedback,
  getSimilarPostsForDiagnosis,
  getAIStats,
} from '../controllers/aiController.js';
import { authenticate, requireAdmin, optionalAuth } from '../middlewares/auth.js';
import { validateId } from '../middlewares/validator.js';
import { aiLimiter } from '../middlewares/rateLimiter.js';

const router = express.Router();

/**
 * @route   GET /api/ai/health
 * @desc    Проверка состояния AI сервиса
 * @access  Public
 */
router.get('/health', checkAIHealth);

/**
 * @route   GET /api/ai/similar
 * @desc    Найти похожие кейсы
 * @access  Public
 */
router.get('/similar', findSimilarCases);

/**
 * @route   POST /api/ai/predict
 * @desc    Предсказание поломки
 * @access  Public (optional auth)
 */
router.post('/predict', aiLimiter, optionalAuth, predictIssue);

/**
 * @route   POST /api/ai/train
 * @desc    Добавить данные для обучения
 * @access  Private
 */
router.post('/train', authenticate, addTrainingData);

/**
 * @route   GET /api/ai/training-data
 * @desc    Получить данные для обучения
 * @access  Private (Admin)
 */
router.get('/training-data', authenticate, requireAdmin, getTrainingData);

/**
 * @route   PUT /api/ai/training-data/:id/verify
 * @desc    Подтвердить данные для обучения
 * @access  Private (Admin)
 */
router.put('/training-data/:id/verify', authenticate, requireAdmin, validateId, verifyTrainingData);

/**
 * @route   GET /api/ai/stats
 * @desc    Получить статистику AI диагностики
 * @access  Public
 */
router.get('/stats', getAIStats);

/**
 * @route   GET /api/ai/diagnoses
 * @desc    Получить историю диагнозов пользователя
 * @access  Private
 */
router.get('/diagnoses', authenticate, getUserDiagnoses);

/**
 * @route   GET /api/ai/diagnoses/:id
 * @desc    Получить детали конкретного диагноза
 * @access  Public (optional auth for user's own diagnoses)
 */
router.get('/diagnoses/:id', optionalAuth, validateId, getDiagnosisById);

/**
 * @route   PUT /api/ai/diagnoses/:id/feedback
 * @desc    Оставить обратную связь по диагнозу
 * @access  Private
 */
router.put('/diagnoses/:id/feedback', authenticate, validateId, addDiagnosisFeedback);

/**
 * @route   GET /api/ai/diagnoses/:id/similar-posts
 * @desc    Найти похожие посты для диагноза
 * @access  Public
 */
router.get('/diagnoses/:id/similar-posts', validateId, getSimilarPostsForDiagnosis);

export default router;

