/**
 * Stats Routes
 * Маршруты для работы со статистикой
 */

import express from 'express';
import {
  getAllStats,
  getStatsByBrand,
  getStatsByModel,
  getStatsByNode,
  getTopIssues,
  getStatsByBrands,
  getStatsByNodes,
  getDashboardStats,
} from '../controllers/statController.js';

const router = express.Router();

/**
 * @route   GET /api/stats/dashboard
 * @desc    Получить агрегированную статистику для дашборда
 * @access  Public
 */
router.get('/dashboard', getDashboardStats);

/**
 * @route   GET /api/stats/top-issues
 * @desc    Получить топ поломок
 * @access  Public
 */
router.get('/top-issues', getTopIssues);

/**
 * @route   GET /api/stats/by-brand
 * @desc    Группировка по брендам
 * @access  Public
 */
router.get('/by-brand', getStatsByBrands);

/**
 * @route   GET /api/stats/by-node
 * @desc    Группировка по узлам
 * @access  Public
 */
router.get('/by-node', getStatsByNodes);

/**
 * @route   GET /api/stats/brand/:brand
 * @desc    Получить статистику по бренду
 * @access  Public
 */
router.get('/brand/:brand', getStatsByBrand);

/**
 * @route   GET /api/stats/model/:brand/:model
 * @desc    Получить статистику по модели
 * @access  Public
 */
router.get('/model/:brand/:model', getStatsByModel);

/**
 * @route   GET /api/stats/node/:node
 * @desc    Получить статистику по узлу
 * @access  Public
 */
router.get('/node/:node', getStatsByNode);

/**
 * @route   GET /api/stats
 * @desc    Получить всю статистику
 * @access  Public
 */
router.get('/', getAllStats);

export default router;

