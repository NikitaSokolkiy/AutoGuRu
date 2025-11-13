/**
 * Cache Invalidation Middleware
 * Инвалидация кэша при изменении данных
 */

import { deleteCachePattern } from '../services/cacheService.js';
import { logger } from '../utils/logger.js';

/**
 * Инвалидировать кэш после создания/обновления поста
 */
export const invalidatePostCache = async (req, res, next) => {
  // Сохраняем оригинальную функцию res.json
  const originalJson = res.json.bind(res);
  
  res.json = async function(data) {
    // Если операция успешна, инвалидируем кэш
    if (data.success) {
      try {
        await deleteCachePattern('posts:*');
        await deleteCachePattern('breakdown:*');
        logger.debug('Post cache invalidated');
      } catch (error) {
        logger.warning(`Failed to invalidate cache: ${error.message}`);
      }
    }
    
    // Вызываем оригинальную функцию
    return originalJson(data);
  };
  
  next();
};

/**
 * Инвалидировать кэш после изменения статистики
 */
export const invalidateStatsCache = async (req, res, next) => {
  const originalJson = res.json.bind(res);
  
  res.json = async function(data) {
    if (data.success) {
      try {
        await deleteCachePattern('breakdown:*');
        await deleteCachePattern('vehicle:*');
        logger.debug('Stats cache invalidated');
      } catch (error) {
        logger.warning(`Failed to invalidate cache: ${error.message}`);
      }
    }
    
    return originalJson(data);
  };
  
  next();
};

export default {
  invalidatePostCache,
  invalidateStatsCache,
};

