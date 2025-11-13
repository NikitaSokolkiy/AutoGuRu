# 🔍 Анализ недостающих компонентов проекта

## Обзор

Этот документ содержит детальный анализ того, что отсутствует в проекте для полноценной и адекватной работы в production-среде.

---

## 🔴 КРИТИЧЕСКИ ВАЖНО (высокий приоритет)

### 1. Безопасность

#### ❌ Rate Limiting (Ограничение запросов)
**Проблема:** Отсутствует защита от DDoS-атак и злоупотреблений API.

**Решение:**
```bash
npm install express-rate-limit
```

```javascript
// server/src/middlewares/rateLimiter.js
import rateLimit from 'express-rate-limit';

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 100, // максимум 100 запросов с одного IP
  message: 'Слишком много запросов с этого IP, попробуйте позже.'
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // максимум 5 попыток входа
  skipSuccessfulRequests: true
});
```

**Применить к:**
- `/api/auth/*` - строгий лимит (5 запросов)
- `/api/*` - стандартный лимит (100 запросов)
- `/api/ai/*` - специальный лимит (20 запросов)

---

#### ❌ Helmet.js (Security Headers)
**Проблема:** Отсутствуют security headers для защиты от XSS, clickjacking и других атак.

**Решение:**
```bash
npm install helmet
```

```javascript
// server/src/index.js
import helmet from 'helmet';

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));
```

---

#### ❌ Валидация входных данных
**Проблема:** Отсутствует централизованная валидация данных от пользователя.

**Решение:**
```bash
npm install express-validator
```

**Пример использования:**
```javascript
// server/src/middlewares/validators/authValidator.js
import { body, validationResult } from 'express-validator';

export const registerValidator = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
  body('name').trim().isLength({ min: 2, max: 50 }),
];

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};
```

**Применить к:**
- Регистрация/авторизация
- Создание/обновление постов
- Создание/обновление автомобилей
- AI запросы

---

#### ❌ Санитизация данных
**Проблема:** Отсутствует очистка HTML/XSS в пользовательском контенте.

**Решение:**
```bash
npm install dompurify jsdom
# или для Node.js
npm install sanitize-html
```

```javascript
// server/src/middlewares/sanitizer.js
import sanitizeHtml from 'sanitize-html';

export const sanitizeInput = (req, res, next) => {
  if (req.body.title) req.body.title = sanitizeHtml(req.body.title);
  if (req.body.body) req.body.body = sanitizeHtml(req.body.body);
  if (req.body.symptoms) req.body.symptoms = sanitizeHtml(req.body.symptoms);
  next();
};
```

---

### 2. Тестирование

#### ❌ Unit тесты
**Проблема:** Отсутствуют unit тесты для критических компонентов.

**Решение:**
```bash
npm install --save-dev jest @jest/globals supertest
```

**Структура:**
```
server/
  src/
    __tests__/
      unit/
        controllers/
          authController.test.js
          postController.test.js
        services/
          aiService.test.js
        utils/
          logger.test.js
```

**Пример:**
```javascript
// server/src/__tests__/unit/controllers/authController.test.js
import { describe, it, expect } from '@jest/globals';
import { register } from '../../../controllers/authController.js';

describe('AuthController', () => {
  it('should register new user', async () => {
    // тест
  });
});
```

---

#### ❌ Integration тесты
**Проблема:** Есть только один скрипт, нужна полноценная система.

**Решение:**
```bash
npm install --save-dev jest supertest
```

**Пример:**
```javascript
// server/src/__tests__/integration/api.test.js
import request from 'supertest';
import app from '../../index.js';

describe('API Integration Tests', () => {
  it('GET /api/health should return 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
  });
});
```

---

#### ❌ E2E тесты
**Проблема:** Отсутствуют end-to-end тесты для критических сценариев.

**Решение:**
```bash
npm install --save-dev playwright # или cypress
```

**Сценарии для тестирования:**
- Регистрация → Вход → Создание поста
- AI диагностика → Получение рекомендаций
- Создание автомобиля → Добавление проблемы

---

### 3. Мониторинг и логирование

#### ❌ Централизованное логирование
**Проблема:** Логи хранятся только локально, нет централизованного хранения.

**Решение:**
- **Winston** для структурированных логов
- **ELK Stack** (Elasticsearch, Logstash, Kibana) или **Loki**
- **Cloud**: CloudWatch, Azure Monitor, Google Cloud Logging

```bash
npm install winston winston-daily-rotate-file
```

```javascript
// server/src/utils/logger.js
import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new DailyRotateFile({
      filename: 'logs/error-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      level: 'error',
    }),
    new DailyRotateFile({
      filename: 'logs/combined-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
    }),
  ],
});
```

---

#### ❌ Мониторинг ошибок
**Проблема:** Нет автоматического отслеживания ошибок в production.

**Решение:**
- **Sentry** (рекомендуется)
- **Rollbar**
- **Bugsnag**

```bash
npm install @sentry/node
```

```javascript
// server/src/index.js
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});
```

---

#### ❌ Метрики производительности
**Проблема:** Нет отслеживания производительности API.

**Решение:**
- **Prometheus + Grafana**
- **New Relic**
- **DataDog**

```bash
npm install prom-client
```

```javascript
// server/src/middlewares/metrics.js
import client from 'prom-client';

const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
});
```

---

### 4. Резервное копирование БД

#### ❌ Автоматические бэкапы
**Проблема:** Отсутствует автоматическое резервное копирование базы данных.

**Решение:**
```bash
# Создать скрипт для бэкапа
# scripts/backup_db.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/backups"
DATE=$(date +%Y%m%d_%H%M%S)
docker-compose exec -T db pg_dump -U autoguru_user autoguru > "$BACKUP_DIR/backup_$DATE.sql"

# Удалить бэкапы старше 30 дней
find $BACKUP_DIR -name "backup_*.sql" -mtime +30 -delete
```

**Настроить cron:**
```bash
# Каждый день в 2:00
0 2 * * * /path/to/scripts/backup_db.sh
```

---

## 🟡 ВАЖНО (средний приоритет)

### 5. API Документация

#### ❌ Swagger/OpenAPI
**Проблема:** Отсутствует автоматическая документация API.

**Решение:**
```bash
npm install swagger-jsdoc swagger-ui-express
```

```javascript
// server/src/swagger.js
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'АвтоГуру API',
      version: '1.0.0',
    },
  },
  apis: ['./src/routes/*.js'],
};

const specs = swaggerJsdoc(options);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));
```

---

### 6. Кэширование

#### ❌ Redis кэширование
**Проблема:** Нет кэширования часто запрашиваемых данных.

**Решение:**
```bash
npm install redis ioredis
```

**Добавить в docker-compose.yml:**
```yaml
redis:
  image: redis:7-alpine
  ports:
    - "6379:6379"
```

**Использование:**
```javascript
// server/src/services/cacheService.js
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

export const getCached = async (key) => {
  const data = await redis.get(key);
  return data ? JSON.parse(data) : null;
};

export const setCache = async (key, value, ttl = 3600) => {
  await redis.setex(key, ttl, JSON.stringify(value));
};
```

**Кэшировать:**
- Список марок автомобилей
- Статистика по поломкам
- Популярные посты
- AI рекомендации (на короткое время)

---

### 7. Оптимизация запросов к БД

#### ❌ Индексы для частых запросов
**Проблема:** Возможны медленные запросы без индексов.

**Решение:**
```sql
-- Проверить существующие индексы
SELECT * FROM pg_indexes WHERE tablename = 'posts';

-- Добавить индексы для частых запросов
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts(author_id);
CREATE INDEX IF NOT EXISTS idx_issues_confirmed ON issues(confirmed) WHERE confirmed = true;
CREATE INDEX IF NOT EXISTS idx_breakdown_stats_model_year ON breakdown_stats(vehicle_model_id, year);
```

---

#### ❌ Query optimization
**Проблема:** Нет анализа медленных запросов.

**Решение:**
```javascript
// server/src/middlewares/queryLogger.js
import { logger } from '../utils/logger.js';

export const logSlowQueries = async (req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (duration > 1000) {
      logger.warn(`Slow query: ${req.method} ${req.path} took ${duration}ms`);
    }
  });
  next();
};
```

---

### 8. Валидация данных на уровне БД

#### ❌ Constraints и триггеры
**Проблема:** Не все ограничения проверяются на уровне БД.

**Решение:**
```sql
-- Добавить constraints
ALTER TABLE posts ADD CONSTRAINT chk_post_title_length 
  CHECK (LENGTH(title) >= 5 AND LENGTH(title) <= 200);

ALTER TABLE users ADD CONSTRAINT chk_email_format 
  CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');

-- Триггер для автоматического обновления updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_posts_updated_at BEFORE UPDATE ON posts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

---

### 9. Обработка файлов

#### ❌ Валидация загружаемых файлов
**Проблема:** Нет проверки размера, типа и содержимого файлов.

**Решение:**
```javascript
// server/src/middlewares/fileUpload.js
import multer from 'multer';
import { extname } from 'path';

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif/;
  const ext = extname(file.originalname).toLowerCase();
  const mimetype = allowedTypes.test(file.mimetype);
  
  if (mimetype && allowedTypes.test(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Только изображения!'), false);
  }
};

const upload = multer({
  storage: multer.diskStorage({...}),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter,
});
```

---

#### ❌ Обработка изображений
**Проблема:** Нет оптимизации загружаемых изображений.

**Решение:**
```bash
npm install sharp
```

```javascript
// server/src/utils/imageProcessor.js
import sharp from 'sharp';

export const resizeImage = async (inputPath, outputPath, width = 800) => {
  await sharp(inputPath)
    .resize(width, null, { fit: 'inside' })
    .jpeg({ quality: 85 })
    .toFile(outputPath);
};
```

---

### 10. CI/CD

#### ❌ GitHub Actions / GitLab CI
**Проблема:** Отсутствует автоматизация тестирования и деплоя.

**Решение:**
```yaml
# .github/workflows/ci.yml
name: CI

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
      - name: Install dependencies
        run: cd server && npm ci
      - name: Run tests
        run: cd server && npm test
      - name: Run linter
        run: cd server && npm run lint
```

---

## 🟢 ЖЕЛАТЕЛЬНО (низкий приоритет)

### 11. Линтинг и форматирование

#### ❌ ESLint + Prettier
**Решение:**
```bash
npm install --save-dev eslint prettier eslint-config-prettier
```

**Создать:**
- `.eslintrc.js`
- `.prettierrc`
- `.prettierignore`

---

### 12. Документация кода

#### ❌ JSDoc комментарии
**Решение:**
```javascript
/**
 * Создает новый пост
 * @param {Object} req - Express request
 * @param {Object} req.body - Тело запроса
 * @param {string} req.body.title - Заголовок поста
 * @param {string} req.body.body - Содержание поста
 * @param {Response} res - Express response
 * @param {Function} next - Express next
 * @returns {Promise<void>}
 */
export const createPost = async (req, res, next) => {
  // ...
};
```

---

### 13. Health Checks

#### ✅ Частично реализовано
**Улучшить:**
```javascript
// server/src/routes/health.js
router.get('/health', async (req, res) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: await checkDatabase(),
    aiService: await checkAIService(),
    memory: process.memoryUsage(),
  };
  res.json(health);
});
```

---

### 14. Environment Variables Validation

#### ❌ Валидация переменных окружения
**Решение:**
```bash
npm install envalid
```

```javascript
// server/src/config/env.js
import { cleanEnv, str, port, url } from 'envalid';

export const env = cleanEnv(process.env, {
  NODE_ENV: str({ choices: ['development', 'production', 'test'] }),
  PORT: port({ default: 4000 }),
  DATABASE_URL: url(),
  JWT_SECRET: str(),
  CLIENT_URL: url(),
});
```

---

## 📊 Приоритизация

### Срочно (1-2 недели)
1. ✅ Rate Limiting
2. ✅ Helmet.js
3. ✅ Валидация входных данных
4. ✅ Автоматические бэкапы БД

### Важно (2-4 недели)
5. ✅ Unit тесты для критических компонентов
6. ✅ Централизованное логирование
7. ✅ Мониторинг ошибок (Sentry)
8. ✅ Swagger документация

### Желательно (1-2 месяца)
9. ✅ Redis кэширование
10. ✅ CI/CD pipeline
11. ✅ Оптимизация запросов к БД
12. ✅ E2E тесты

---

## 📝 Чеклист для проверки готовности

- [ ] Rate limiting настроен
- [ ] Helmet.js установлен
- [ ] Валидация входных данных работает
- [ ] Санитизация HTML включена
- [ ] Unit тесты написаны (покрытие > 60%)
- [ ] Integration тесты работают
- [ ] Централизованное логирование настроено
- [ ] Мониторинг ошибок подключен
- [ ] Автоматические бэкапы БД работают
- [ ] Swagger документация доступна
- [ ] Redis кэширование настроено
- [ ] CI/CD pipeline работает
- [ ] Оптимизация запросов выполнена
- [ ] Линтинг и форматирование настроены

---

**Дата создания:** Ноябрь 2025  
**Последнее обновление:** Ноябрь 2025

