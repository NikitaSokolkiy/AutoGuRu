/**
 * Upload Controller
 * Контроллер для загрузки и управления медиафайлами
 */

import path from 'path';
import fs from 'fs';
import { createError } from '../middlewares/errorHandler.js';
import { logger } from '../utils/logger.js';
import {
  fileExists,
  deleteFile,
  getFileInfo,
  isValidFilename,
  getFileType,
  formatFileSize,
} from '../utils/fileHelper.js';

/**
 * POST /api/upload
 * Загрузить один файл
 */
export const uploadSingleFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(createError.badRequest('Файл не найден в запросе'));
    }

    const filePath = `/uploads/${req.file.filename}`;
    const fileType = getFileType(req.file.filename);

    logger.success(`File uploaded: ${req.file.filename} by user ${req.user.email}`);

    res.status(201).json({
      success: true,
      message: 'Файл успешно загружен',
      data: {
        filename: req.file.filename,
        path: filePath,
        url: `${req.protocol}://${req.get('host')}${filePath}`,
        mimetype: req.file.mimetype,
        size: req.file.size,
        sizeFormatted: formatFileSize(req.file.size),
        type: fileType,
      },
    });
  } catch (error) {
    logger.error(`Upload error: ${error.message}`);
    next(createError.internal(error.message));
  }
};

/**
 * POST /api/upload/multiple
 * Загрузить несколько файлов
 */
export const uploadMultipleFiles = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return next(createError.badRequest('Файлы не найдены в запросе'));
    }

    const uploadedFiles = req.files.map((file) => ({
      filename: file.filename,
      path: `/uploads/${file.filename}`,
      url: `${req.protocol}://${req.get('host')}/uploads/${file.filename}`,
      mimetype: file.mimetype,
      size: file.size,
      sizeFormatted: formatFileSize(file.size),
      type: getFileType(file.filename),
    }));

    logger.success(`${req.files.length} files uploaded by user ${req.user.email}`);

    res.status(201).json({
      success: true,
      message: `Загружено ${req.files.length} файлов`,
      data: {
        count: req.files.length,
        files: uploadedFiles,
      },
    });
  } catch (error) {
    logger.error(`Upload multiple error: ${error.message}`);
    next(createError.internal(error.message));
  }
};

/**
 * GET /api/upload/:filename
 * Получить файл по имени
 */
export const getFileByName = async (req, res, next) => {
  try {
    const { filename } = req.params;

    // Валидация имени файла (защита от path traversal)
    if (!isValidFilename(filename)) {
      return next(createError.badRequest('Недопустимое имя файла'));
    }

    const filePath = path.resolve('uploads', filename);

    // Проверка существования файла
    if (!fileExists(filename)) {
      return next(createError.notFound('Файл не найден'));
    }

    // Отправка файла
    res.sendFile(filePath, (err) => {
      if (err) {
        logger.error(`Error sending file ${filename}: ${err.message}`);
        next(createError.internal('Ошибка при отправке файла'));
      }
    });
  } catch (error) {
    logger.error(`Get file error: ${error.message}`);
    next(createError.internal(error.message));
  }
};

/**
 * GET /api/upload/info/:filename
 * Получить информацию о файле
 */
export const getFileInfoByName = async (req, res, next) => {
  try {
    const { filename } = req.params;

    // Валидация имени файла
    if (!isValidFilename(filename)) {
      return next(createError.badRequest('Недопустимое имя файла'));
    }

    // Проверка существования файла
    if (!fileExists(filename)) {
      return next(createError.notFound('Файл не найден'));
    }

    const fileInfo = await getFileInfo(filename);
    const fileType = getFileType(filename);

    res.json({
      success: true,
      data: {
        filename,
        path: `/uploads/${filename}`,
        url: `${req.protocol}://${req.get('host')}/uploads/${filename}`,
        size: fileInfo.size,
        sizeFormatted: formatFileSize(fileInfo.size),
        type: fileType,
        created: fileInfo.created,
        modified: fileInfo.modified,
      },
    });
  } catch (error) {
    logger.error(`Get file info error: ${error.message}`);
    next(createError.internal(error.message));
  }
};

/**
 * DELETE /api/upload/:filename
 * Удалить файл
 * Доступно только владельцу или администратору
 */
export const deleteFileByName = async (req, res, next) => {
  try {
    const { filename } = req.params;

    // Валидация имени файла
    if (!isValidFilename(filename)) {
      return next(createError.badRequest('Недопустимое имя файла'));
    }

    // Проверка существования файла
    if (!fileExists(filename)) {
      return next(createError.notFound('Файл не найден'));
    }

    // TODO: Проверка прав доступа (владелец или админ)
    // Нужно проверить, что файл принадлежит пользователю через связь с постом/гайдом

    // Удаление файла
    await deleteFile(filename);

    logger.info(`File deleted: ${filename} by user ${req.user.email}`);

    res.json({
      success: true,
      message: 'Файл успешно удален',
    });
  } catch (error) {
    logger.error(`Delete file error: ${error.message}`);
    next(createError.internal(error.message));
  }
};

/**
 * GET /api/upload/list
 * Получить список загруженных файлов (только для администраторов)
 */
export const listUploadedFiles = async (req, res, next) => {
  try {
    const uploadDir = path.resolve('uploads');

    if (!fs.existsSync(uploadDir)) {
      return res.json({
        success: true,
        data: {
          count: 0,
          files: [],
        },
      });
    }

    const files = fs.readdirSync(uploadDir);

    const filesWithInfo = await Promise.all(
      files.map(async (filename) => {
        try {
          const info = await getFileInfo(filename);
          return {
            filename,
            path: `/uploads/${filename}`,
            size: info.size,
            sizeFormatted: formatFileSize(info.size),
            type: getFileType(filename),
            created: info.created,
            modified: info.modified,
          };
        } catch (error) {
          return null;
        }
      })
    );

    const validFiles = filesWithInfo.filter(Boolean);

    res.json({
      success: true,
      data: {
        count: validFiles.length,
        files: validFiles,
      },
    });
  } catch (error) {
    logger.error(`List files error: ${error.message}`);
    next(createError.internal(error.message));
  }
};

export default {
  uploadSingleFile,
  uploadMultipleFiles,
  getFileByName,
  getFileInfoByName,
  deleteFileByName,
  listUploadedFiles,
};

