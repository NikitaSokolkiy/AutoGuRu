/**
 * Upload Routes
 * Маршруты для загрузки и управления медиафайлами
 */

import express from 'express';
import {
  uploadSingleFile,
  uploadMultipleFiles,
  getFileByName,
  getFileInfoByName,
  deleteFileByName,
  listUploadedFiles,
} from '../controllers/uploadController.js';
import { uploadSingle, uploadMultiple, handleUploadError } from '../middlewares/fileUpload.js';
import { authenticate, requireAdmin } from '../middlewares/auth.js';

const router = express.Router();

/**
 * @route   POST /api/upload
 * @desc    Загрузить один файл
 * @access  Private (требуется аутентификация)
 */
router.post(
  '/',
  authenticate,
  uploadSingle,
  handleUploadError,
  uploadSingleFile
);

/**
 * @route   POST /api/upload/multiple
 * @desc    Загрузить несколько файлов (до 5)
 * @access  Private (требуется аутентификация)
 */
router.post(
  '/multiple',
  authenticate,
  uploadMultiple,
  handleUploadError,
  uploadMultipleFiles
);

/**
 * @route   GET /api/upload/:filename
 * @desc    Получить файл по имени
 * @access  Public
 */
router.get('/:filename', getFileByName);

/**
 * @route   GET /api/upload/info/:filename
 * @desc    Получить информацию о файле
 * @access  Public
 */
router.get('/info/:filename', getFileInfoByName);

/**
 * @route   DELETE /api/upload/:filename
 * @desc    Удалить файл
 * @access  Private (владелец или администратор)
 */
router.delete('/:filename', authenticate, deleteFileByName);

/**
 * @route   GET /api/upload/list
 * @desc    Получить список всех загруженных файлов
 * @access  Private (только администраторы)
 */
router.get('/list', authenticate, requireAdmin, listUploadedFiles);

export default router;

