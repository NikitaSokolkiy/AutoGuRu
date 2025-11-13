/**
 * Redis Cache Service
 * Кэширование часто запрашиваемых данных
 */

import Redis from 'ioredis';
import { logger } from '../utils/logger.js';

let redis = null;

/**
 * Инициализация Redis подключения
 */
export const initRedis = () => {
  try {
    // В Docker используем имя сервиса 'redis', локально localhost
    // REDIS_URL может быть переопределен через переменные окружения
    const redisUrl = process.env.REDIS_URL || 'redis://redis:6379';
    
    logger.info(`Инициализация Redis: ${redisUrl.replace(/:\/\/.*@/, '://***@')}`);
    
    redis = new Redis(redisUrl, {
      retryStrategy: (times) => {
        if (times > 5) {
          // После 5 попыток прекращаем попытки
          logger.warning('Redis подключение не удалось, продолжаем без кэша');
          return null;
        }
        const delay = Math.min(times * 100, 1000);
        return delay;
      },
      maxRetriesPerRequest: 2,
      enableReadyCheck: true,
      lazyConnect: true,
      connectTimeout: 3000,
      commandTimeout: 3000,
      showFriendlyErrorStack: false,
    });

    redis.on('connect', () => {
      logger.success('Redis подключен');
    });

    redis.on('ready', () => {
      logger.success('Redis готов к работе');
    });

    redis.on('error', (err) => {
      // Логируем только серьезные ошибки
      if (redis && redis.status === 'ready') {
        logger.warning(`Redis ошибка: ${err.message}`);
      }
    });

    redis.on('close', () => {
      if (redis && redis.status === 'ready') {
        logger.warning('Redis соединение закрыто');
      }
    });

    // Пытаемся подключиться асинхронно с задержкой (Redis может еще не быть готов)
    setTimeout(() => {
      redis.connect().catch((err) => {
        logger.debug(`Redis подключение отложено: ${err.message}`);
        // Не устанавливаем redis = null, чтобы можно было повторить позже
      });
    }, 2000); // Задержка 2 секунды для готовности Redis

    return redis;
  } catch (error) {
    logger.error(`Не удалось инициализировать Redis: ${error.message}`);
    logger.warning('Приложение будет работать без кэширования');
    return null;
  }
};

/**
 * Получить данные из кэша
 * @param {string} key - Ключ кэша
 * @returns {Promise<any|null>} - Данные или null
 */
export const getCached = async (key) => {
  if (!redis) return null;

  try {
    const data = await redis.get(key);
    if (data) {
      return JSON.parse(data);
    }
    return null;
  } catch (error) {
    logger.error(`Ошибка получения из кэша: ${error.message}`);
    return null;
  }
};

/**
 * Сохранить данные в кэш
 * @param {string} key - Ключ кэша
 * @param {any} value - Значение для кэширования
 * @param {number} ttl - Время жизни в секундах (по умолчанию 3600)
 * @returns {Promise<boolean>} - Успешность операции
 */
export const setCache = async (key, value, ttl = 3600) => {
  if (!redis) return false;

  try {
    const serialized = JSON.stringify(value);
    await redis.setex(key, ttl, serialized);
    return true;
  } catch (error) {
    logger.error(`Ошибка сохранения в кэш: ${error.message}`);
    return false;
  }
};

/**
 * Удалить ключ из кэша
 * @param {string} key - Ключ кэша
 * @returns {Promise<boolean>} - Успешность операции
 */
export const deleteCache = async (key) => {
  if (!redis) return false;

  try {
    await redis.del(key);
    return true;
  } catch (error) {
    logger.error(`Ошибка удаления из кэша: ${error.message}`);
    return false;
  }
};

/**
 * Удалить все ключи по паттерну
 * @param {string} pattern - Паттерн (например, 'posts:*')
 * @returns {Promise<number>} - Количество удаленных ключей
 */
export const deleteCachePattern = async (pattern) => {
  if (!redis) return 0;

  try {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
    return keys.length;
  } catch (error) {
    logger.error(`Ошибка удаления паттерна из кэша: ${error.message}`);
    return 0;
  }
};

/**
 * Проверить существование ключа
 * @param {string} key - Ключ кэша
 * @returns {Promise<boolean>} - Существует ли ключ
 */
export const existsCache = async (key) => {
  if (!redis) return false;

  try {
    const result = await redis.exists(key);
    return result === 1;
  } catch (error) {
    logger.error(`Ошибка проверки кэша: ${error.message}`);
    return false;
  }
};

/**
 * Получить или установить кэш (get-or-set pattern)
 * @param {string} key - Ключ кэша
 * @param {Function} fetchFn - Функция для получения данных если нет в кэше
 * @param {number} ttl - Время жизни в секундах
 * @returns {Promise<any>} - Данные
 */
export const getOrSetCache = async (key, fetchFn, ttl = 3600) => {
  // Пытаемся получить из кэша
  const cached = await getCached(key);
  if (cached !== null) {
    return cached;
  }

  // Если нет в кэше, получаем данные
  const data = await fetchFn();

  // Сохраняем в кэш
  if (data !== null && data !== undefined) {
    await setCache(key, data, ttl);
  }

  return data;
};

/**
 * Закрыть соединение с Redis
 */
export const closeRedis = async () => {
  if (redis) {
    await redis.quit();
    redis = null;
    logger.info('Redis соединение закрыто');
  }
};

export default {
  initRedis,
  getCached,
  setCache,
  deleteCache,
  deleteCachePattern,
  existsCache,
  getOrSetCache,
  closeRedis,
};

