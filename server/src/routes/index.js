/**
 * Главный роутер API
 * Объединяет все маршруты приложения
 */

import express from 'express';
import healthRoutes from './health.js';
import authRoutes from './auth.js';
import postsRoutes from './posts.js';
import issuesRoutes from './issues.js';
import statsRoutes from './stats.js';
import adminRoutes from './admin.js';
import aiRoutes from './ai.js';
import uploadRoutes from './upload.js';
import guidesRoutes from './guides.js';
import carsRoutes from './cars.js';
import vehiclesRoutes from './vehicles.js';

const router = express.Router();

/**
 * API информация (корневой маршрут)
 */
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🚗 АвтоГуру API v1.0',
    version: '1.0.0',
    endpoints: {
      // System
      health: '/api/health',
      healthDb: '/api/health/db',
      healthFull: '/api/health/full',
      
      // Auth
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      profile: 'GET /api/auth/me',
      
      // Posts
      posts: 'GET /api/posts',
      createPost: 'POST /api/posts',
      postDetails: 'GET /api/posts/:id',
      
      // Issues
      issues: 'GET /api/issues',
      searchIssues: 'GET /api/issues/search',
      createIssue: 'POST /api/issues',
      
      // Stats
      stats: 'GET /api/stats',
      dashboard: 'GET /api/stats/dashboard',
      topIssues: 'GET /api/stats/top-issues',
      
      // AI
      aiPredict: 'POST /api/ai/predict',
      aiHealth: 'GET /api/ai/health',
      similarCases: 'GET /api/ai/similar',
      
      // Admin
      adminDashboard: 'GET /api/admin/dashboard',
      moderatePosts: 'GET /api/admin/posts/pending',
      
      // Upload
      uploadFile: 'POST /api/upload',
      uploadMultiple: 'POST /api/upload/multiple',
      getFile: 'GET /api/upload/:filename',
      
      // Guides
      guides: 'GET /api/guides',
      guideById: 'GET /api/guides/:id',

      // Cars
      myCars: 'GET /api/cars',
      addCar: 'POST /api/cars',
      carRepairs: 'GET /api/cars/:id/repairs',
      addCarRepair: 'POST /api/cars/:id/repairs',

      // Vehicle catalog
      brands: 'GET /api/vehicles/brands',
      modelsByBrand: 'GET /api/vehicles/brands/:brand/models',
      breakdownStats: 'GET /api/vehicles/breakdowns',
      
      // Admin Guides
      adminGuides: 'GET /api/admin/guides',
      createGuide: 'POST /api/admin/guides',
      updateGuide: 'PUT /api/admin/guides/:id',
      deleteGuide: 'DELETE /api/admin/guides/:id',
    },
    documentation: 'https://github.com/autoguru/api-docs',
  });
});

/**
 * Health check routes
 */
router.use('/health', healthRoutes);

/**
 * Authentication routes
 */
router.use('/auth', authRoutes);

/**
 * Posts routes
 */
router.use('/posts', postsRoutes);

/**
 * Issues routes
 */
router.use('/issues', issuesRoutes);

/**
 * Statistics routes
 */
router.use('/stats', statsRoutes);

/**
 * Admin routes
 */
router.use('/admin', adminRoutes);

/**
 * AI routes
 */
router.use('/ai', aiRoutes);

/**
 * Upload routes
 */
router.use('/upload', uploadRoutes);

/**
 * Guides routes (public)
 */
router.use('/guides', guidesRoutes);

/**
 * Cars routes (user garage)
 */
router.use('/cars', carsRoutes);

/**
 * Vehicle catalog & breakdown stats
 */
router.use('/vehicles', vehiclesRoutes);

export default router;

