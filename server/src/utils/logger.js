/**
 * Logger Utility
 * Использует Winston для production, простой logger для development
 */

import winstonLogger from './winstonLogger.js';

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

const icons = {
  info: 'ℹ️',
  success: '✅',
  warning: '⚠️',
  error: '❌',
  debug: '🐛',
};

/**
 * Простое логирование для консоли (development)
 */
const simpleLog = (message, type = 'info') => {
  const timestamp = new Date().toISOString();
  const color = getColor(type);
  const icon = icons[type] || icons.info;
  
  console.log(
    `${color}${icon} [${timestamp}] [${type.toUpperCase()}]: ${message}${colors.reset}`
  );
};

function getColor(type) {
  switch (type) {
    case 'success':
      return colors.green;
    case 'warning':
      return colors.yellow;
    case 'error':
      return colors.red;
    case 'debug':
      return colors.cyan;
    case 'info':
    default:
      return colors.blue;
  }
}

/**
 * Unified Logger
 * Использует Winston в production, простое логирование в development
 */
const useWinston = process.env.NODE_ENV === 'production' || process.env.USE_WINSTON === 'true';

export const logger = useWinston ? {
  info: (message, meta) => winstonLogger.info(message, meta),
  success: (message, meta) => winstonLogger.success(message, meta),
  warning: (message, meta) => winstonLogger.warn(message, meta),
  warn: (message, meta) => winstonLogger.warn(message, meta),
  error: (message, meta) => winstonLogger.error(message, meta),
  debug: (message, meta) => winstonLogger.debug(message, meta),
} : {
  info: (message) => simpleLog(message, 'info'),
  success: (message) => simpleLog(message, 'success'),
  warning: (message) => simpleLog(message, 'warning'),
  warn: (message) => simpleLog(message, 'warning'),
  error: (message) => simpleLog(message, 'error'),
  debug: (message) => simpleLog(message, 'debug'),
};

export default logger;

