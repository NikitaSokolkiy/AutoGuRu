/**
 * File Helper Utilities
 * Вспомогательные функции для работы с файлами
 */

import fs from 'fs';
import path from 'path';
import { promisify } from 'util';

const unlinkAsync = promisify(fs.unlink);
const statAsync = promisify(fs.stat);

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

/**
 * Получить полный путь к файлу в uploads
 */
export const getFilePath = (filename) => {
  return path.join(UPLOAD_DIR, filename);
};

/**
 * Проверить существование файла
 */
export const fileExists = (filename) => {
  const filePath = getFilePath(filename);
  return fs.existsSync(filePath);
};

/**
 * Удалить файл
 */
export const deleteFile = async (filename) => {
  try {
    const filePath = getFilePath(filename);
    if (fs.existsSync(filePath)) {
      await unlinkAsync(filePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting file:', error);
    throw error;
  }
};

/**
 * Удалить несколько файлов
 */
export const deleteFiles = async (filenames) => {
  const results = await Promise.allSettled(
    filenames.map((filename) => deleteFile(filename))
  );
  return results;
};

/**
 * Получить информацию о файле
 */
export const getFileInfo = async (filename) => {
  try {
    const filePath = getFilePath(filename);
    const stats = await statAsync(filePath);
    return {
      size: stats.size,
      created: stats.birthtime,
      modified: stats.mtime,
      isFile: stats.isFile(),
    };
  } catch (error) {
    console.error('Error getting file info:', error);
    throw error;
  }
};

/**
 * Извлечь имя файла из полного пути
 */
export const extractFilename = (filePath) => {
  if (!filePath) return null;
  
  // Если это URL путь (/uploads/filename.jpg)
  if (filePath.startsWith('/uploads/')) {
    return filePath.replace('/uploads/', '');
  }
  
  // Если это просто имя файла
  return path.basename(filePath);
};

/**
 * Извлечь имена файлов из массива путей
 */
export const extractFilenames = (filePaths) => {
  if (!Array.isArray(filePaths)) return [];
  return filePaths.map(extractFilename).filter(Boolean);
};

/**
 * Получить тип файла по расширению
 */
export const getFileType = (filename) => {
  const ext = path.extname(filename).toLowerCase();
  
  const imageExts = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
  const videoExts = ['.mp4', '.mpeg', '.mov'];
  const docExts = ['.pdf', '.doc', '.docx'];
  
  if (imageExts.includes(ext)) return 'image';
  if (videoExts.includes(ext)) return 'video';
  if (docExts.includes(ext)) return 'document';
  
  return 'unknown';
};

/**
 * Форматировать размер файла для отображения
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Валидация имени файла (защита от path traversal)
 */
export const isValidFilename = (filename) => {
  // Проверка на path traversal атаки
  if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
    return false;
  }
  
  // Проверка на допустимые символы
  const validPattern = /^[a-zA-Z0-9._-]+$/;
  return validPattern.test(filename);
};

/**
 * Очистить старые файлы (старше N дней)
 */
export const cleanupOldFiles = async (daysOld = 30) => {
  try {
    const files = fs.readdirSync(UPLOAD_DIR);
    const now = Date.now();
    const maxAge = daysOld * 24 * 60 * 60 * 1000; // дней в миллисекунды
    
    let deletedCount = 0;
    
    for (const file of files) {
      const filePath = path.join(UPLOAD_DIR, file);
      const stats = fs.statSync(filePath);
      
      if (now - stats.mtimeMs > maxAge) {
        await unlinkAsync(filePath);
        deletedCount++;
      }
    }
    
    return {
      success: true,
      deletedCount,
      message: `Удалено ${deletedCount} старых файлов`,
    };
  } catch (error) {
    console.error('Error cleaning up old files:', error);
    throw error;
  }
};

export default {
  getFilePath,
  fileExists,
  deleteFile,
  deleteFiles,
  getFileInfo,
  extractFilename,
  extractFilenames,
  getFileType,
  formatFileSize,
  isValidFilename,
  cleanupOldFiles,
};

