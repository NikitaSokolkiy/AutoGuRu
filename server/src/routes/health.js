/**
 * Health Check Routes
 * Расширенная проверка здоровья системы
 */

import express from 'express';
import { pool } from '../config/db.js';
import { logger } from '../utils/logger.js';
import { getCached } from '../services/cacheService.js';

const router = express.Router();

/**
 * @route   GET /api/health
 * @desc    Проверка здоровья API
 * @access  Public
 */
router.get('/', async (req, res) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0',
  };

  // Проверка базы данных
  try {
    const client = await pool.connect();
    await client.query('SELECT NOW()');
    client.release();
    health.database = { status: 'ok', connected: true };
  } catch (error) {
    health.database = { status: 'error', connected: false, error: error.message };
    health.status = 'degraded';
  }

  // Проверка Redis
  try {
    const cached = await getCached('health:check');
    health.redis = { status: 'ok', connected: true };
  } catch (error) {
    health.redis = { status: 'error', connected: false, error: error.message };
    // Redis не критичен, не меняем общий статус
  }

  // Проверка памяти
  const memoryUsage = process.memoryUsage();
  health.memory = {
    used: Math.round(memoryUsage.heapUsed / 1024 / 1024),
    total: Math.round(memoryUsage.heapTotal / 1024 / 1024),
    external: Math.round(memoryUsage.external / 1024 / 1024),
  };

  // Проверка AI Service (опционально)
  try {
    const aiUrl = process.env.AI_SERVICE_URL || 'http://ai_service:8000';
    const response = await fetch(`${aiUrl}/health`, { timeout: 3000 });
    health.aiService = { status: 'ok', available: response.ok };
  } catch (error) {
    health.aiService = { status: 'error', available: false, error: error.message };
    // AI Service не критичен
  }

  const statusCode = health.status === 'ok' ? 200 : 503;
  res.status(statusCode).json({
    success: health.status === 'ok',
    data: health,
  });
});

export default router;
