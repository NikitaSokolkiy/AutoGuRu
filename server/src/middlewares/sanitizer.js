/**
 * Sanitization Middleware
 * Очистка HTML/XSS в пользовательском контенте
 */

import sanitizeHtml from 'sanitize-html';

/**
 * Опции для санитизации HTML
 */
const sanitizeOptions = {
  allowedTags: [
    'p', 'br', 'strong', 'em', 'u', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'ul', 'ol', 'li', 'blockquote', 'code', 'pre', 'a'
  ],
  allowedAttributes: {
    'a': ['href', 'title'],
    'code': ['class'],
    'pre': ['class'],
  },
  allowedSchemes: ['http', 'https', 'mailto'],
  allowedSchemesByTag: {
    a: ['http', 'https', 'mailto'],
  },
};

/**
 * Очистка строки от HTML
 */
export const sanitizeString = (str) => {
  if (!str || typeof str !== 'string') return str;
  return sanitizeHtml(str, sanitizeOptions);
};

/**
 * Очистка объекта от HTML
 */
export const sanitizeObject = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;
  
  const sanitized = Array.isArray(obj) ? [] : {};
  
  for (const key in obj) {
    if (typeof obj[key] === 'string') {
      sanitized[key] = sanitizeString(obj[key]);
    } else if (typeof obj[key] === 'object') {
      sanitized[key] = sanitizeObject(obj[key]);
    } else {
      sanitized[key] = obj[key];
    }
  }
  
  return sanitized;
};

/**
 * Middleware для санитизации тела запроса
 */
export const sanitizeInput = (req, res, next) => {
  if (req.body) {
    // Поля, которые нужно санитизировать
    const fieldsToSanitize = [
      'title', 'body', 'symptoms', 'description', 
      'diagnosis', 'solution', 'name', 'comment'
    ];
    
    fieldsToSanitize.forEach(field => {
      if (req.body[field]) {
        req.body[field] = sanitizeString(req.body[field]);
      }
    });
    
    // Санитизация массивов
    if (req.body.symptoms && Array.isArray(req.body.symptoms)) {
      req.body.symptoms = req.body.symptoms.map(s => sanitizeString(s));
    }
  }
  
  next();
};

/**
 * Middleware для санитизации query параметров
 */
export const sanitizeQuery = (req, res, next) => {
  if (req.query) {
    Object.keys(req.query).forEach(key => {
      if (typeof req.query[key] === 'string') {
        req.query[key] = sanitizeString(req.query[key]);
      }
    });
  }
  
  next();
};

export default {
  sanitizeString,
  sanitizeObject,
  sanitizeInput,
  sanitizeQuery,
};

