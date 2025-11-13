/**
 * File Upload Middleware
 * Middleware для безопасной загрузки медиафайлов с использованием multer
 */

import multer from 'multer';
import path from 'path';
import fs from 'fs';
import mime from 'mime-types';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Путь к директории uploads
const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

// Создаём папку uploads при загрузке модуля, если её нет
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  console.log('✅ Upload directory created:', UPLOAD_DIR);
}

/**
 * Конфигурация хранилища multer
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    // Генерируем уникальное имя файла
    const ext = mime.extension(file.mimetype) || 'bin';
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    const filename = `${uniqueSuffix}.${ext}`;
    cb(null, filename);
  },
});

/**
 * Фильтр типов файлов
 * Разрешены только безопасные типы (только изображения для постов)
 */
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
  ];

  // Проверяем MIME type
  if (!allowedMimeTypes.includes(file.mimetype)) {
    return cb(
      new Error(
        `Недопустимый тип файла: ${file.mimetype}. Разрешены только изображения (JPEG, PNG, GIF, WebP).`
      ),
      false
    );
  }

  // Проверяем расширение файла
  const ext = path.extname(file.originalname).toLowerCase();
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
  
  if (!allowedExtensions.includes(ext)) {
    return cb(
      new Error(
        `Недопустимое расширение файла: ${ext}. Разрешены только: ${allowedExtensions.join(', ')}`
      ),
      false
    );
  }

  cb(null, true);
};

/**
 * Основной middleware для загрузки одного файла
 * Ограничение: 5 МБ на файл (изображения)
 */
export const uploadSingle = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 МБ
  },
  fileFilter,
}).single('file');

/**
 * Middleware для загрузки нескольких файлов
 * Максимум 5 файлов за раз, каждый до 5 МБ
 */
export const uploadMultiple = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 МБ на файл
    files: 5, // Максимум 5 файлов
  },
  fileFilter,
}).array('files', 5);

/**
 * Middleware для обработки ошибок загрузки
 */
export const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    // Ошибки multer
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'Размер файла превышает 5 МБ',
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Превышено максимальное количество файлов (5)',
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Неожиданное поле файла',
      });
    }
    return res.status(400).json({
      success: false,
      message: `Ошибка загрузки: ${err.message}`,
    });
  } else if (err) {
    // Другие ошибки (например, неподдерживаемый тип файла)
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }
  next();
};

/**
 * Вспомогательная функция для проверки существования директории uploads
 */
export const ensureUploadDir = () => {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
  return UPLOAD_DIR;
};

export default {
  uploadSingle,
  uploadMultiple,
  handleUploadError,
  ensureUploadDir,
};

