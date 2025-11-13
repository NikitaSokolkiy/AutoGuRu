/**
 * Swagger/OpenAPI Configuration
 * Автоматическая документация API
 */

import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'АвтоГуру API',
      version: '1.0.0',
      description: 'API для системы диагностики автомобилей с использованием AI',
      contact: {
        name: 'АвтоГуру Team',
        email: 'support@autoguru.ru',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: 'http://localhost:4000/api',
        description: 'Development server',
      },
      {
        url: 'https://api.autoguru.ru/api',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Иван Иванов' },
            email: { type: 'string', format: 'email', example: 'ivan@example.com' },
            role: { type: 'string', enum: ['USER', 'ADMIN'], example: 'USER' },
            created_at: { type: 'string', format: 'date-time' },
          },
        },
        Post: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            title: { type: 'string', example: 'Проблема с двигателем' },
            body: { type: 'string', example: 'Двигатель троит на холостых оборотах' },
            node: { type: 'string', example: 'engine' },
            symptoms: { type: 'array', items: { type: 'string' } },
            is_public: { type: 'boolean', example: true },
            created_at: { type: 'string', format: 'date-time' },
          },
        },
        AIPrediction: {
          type: 'object',
          properties: {
            prediction: { type: 'string', example: 'Проблема с катушкой зажигания' },
            probability: { type: 'number', format: 'float', example: 0.85 },
            confidence: { type: 'string', enum: ['low', 'medium', 'high'], example: 'high' },
            advice: { type: 'array', items: { type: 'string' } },
            keywords: { type: 'array', items: { type: 'string' } },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Описание ошибки' },
          },
        },
      },
    },
    tags: [
      { name: 'Auth', description: 'Аутентификация и авторизация' },
      { name: 'Posts', description: 'Посты пользователей' },
      { name: 'AI', description: 'AI диагностика' },
      { name: 'Cars', description: 'Автомобили пользователей' },
      { name: 'Issues', description: 'Зарегистрированные поломки' },
      { name: 'Stats', description: 'Статистика и аналитика' },
      { name: 'Admin', description: 'Административные функции' },
    ],
  },
  apis: [
    './src/routes/*.js',
    './src/controllers/*.js',
  ],
};

const specs = swaggerJsdoc(options);

export const setupSwagger = (app) => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'АвтоГуру API Documentation',
  }));
};

export default specs;

