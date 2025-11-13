/**
 * Image Processing Utility
 * Обработка и оптимизация изображений
 */

import sharp from 'sharp';
import path from 'path';
import { logger } from './logger.js';

/**
 * Изменить размер изображения
 * @param {string} inputPath - Путь к исходному изображению
 * @param {string} outputPath - Путь для сохранения
 * @param {number} width - Ширина (высота рассчитывается пропорционально)
 * @param {number} quality - Качество JPEG (1-100)
 * @returns {Promise<string>} - Путь к обработанному изображению
 */
export const resizeImage = async (inputPath, outputPath, width = 800, quality = 85) => {
  try {
    await sharp(inputPath)
      .resize(width, null, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .jpeg({ quality })
      .toFile(outputPath);

    logger.info(`Изображение обработано: ${outputPath}`);
    return outputPath;
  } catch (error) {
    logger.error(`Ошибка обработки изображения: ${error.message}`);
    throw error;
  }
};

/**
 * Создать миниатюру
 * @param {string} inputPath - Путь к исходному изображению
 * @param {string} outputPath - Путь для сохранения
 * @param {number} size - Размер миниатюры (квадрат)
 * @returns {Promise<string>} - Путь к миниатюре
 */
export const createThumbnail = async (inputPath, outputPath, size = 200) => {
  try {
    await sharp(inputPath)
      .resize(size, size, {
        fit: 'cover',
        position: 'center',
      })
      .jpeg({ quality: 80 })
      .toFile(outputPath);

    logger.info(`Миниатюра создана: ${outputPath}`);
    return outputPath;
  } catch (error) {
    logger.error(`Ошибка создания миниатюры: ${error.message}`);
    throw error;
  }
};

/**
 * Валидация изображения
 * @param {string} filePath - Путь к файлу
 * @returns {Promise<boolean>} - Является ли файл валидным изображением
 */
export const validateImage = async (filePath) => {
  try {
    const metadata = await sharp(filePath).metadata();
    const allowedFormats = ['jpeg', 'jpg', 'png', 'gif', 'webp'];
    return allowedFormats.includes(metadata.format);
  } catch (error) {
    return false;
  }
};

/**
 * Получить метаданные изображения
 * @param {string} filePath - Путь к файлу
 * @returns {Promise<object>} - Метаданные изображения
 */
export const getImageMetadata = async (filePath) => {
  try {
    const metadata = await sharp(filePath).metadata();
    return {
      width: metadata.width,
      height: metadata.height,
      format: metadata.format,
      size: metadata.size,
    };
  } catch (error) {
    logger.error(`Ошибка получения метаданных: ${error.message}`);
    throw error;
  }
};

export default {
  resizeImage,
  createThumbnail,
  validateImage,
  getImageMetadata,
};

