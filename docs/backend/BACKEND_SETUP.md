# 🚀 Backend Setup Complete - АвтоГуру

Документ описывает реализованный backend-сервер и инструкции по запуску.

---

## ✅ Что было создано

### 📂 Структура файлов

```
server/
├── src/
│   ├── index.js                  ✅ Главный файл приложения (Express setup)
│   ├── config/
│   │   └── db.js                 ✅ Подключение к PostgreSQL (пул соединений)
│   ├── middlewares/
│   │   ├── errorHandler.js       ✅ Централизованная обработка ошибок
│   │   └── notFound.js           ✅ Обработка 404
│   ├── routes/
│   │   ├── index.js              ✅ Главный роутер API
│   │   └── health.js             ✅ Health check endpoints
│   └── utils/
│       ├── logger.js             ✅ Утилита логирования
│       ├── seed.js               ✅ Загрузка seed-данных
│       ├── dbStats.js            ✅ Статистика БД
│       └── hashPassword.js       ✅ Генератор паролей
├── package.json                  ✅ Зависимости и скрипты
├── Dockerfile                    ✅ Docker конфигурация
└── README.md                     ✅ Документация
```

---

## 🎯 Основные возможности

### 1. Express Server с модульной архитектурой

- ✅ CORS настроен для фронтенда
- ✅ JSON парсинг
- ✅ URL-encoded парсинг
- ✅ Логирование запросов (в dev режиме)
- ✅ Graceful shutdown

### 2. PostgreSQL подключение

- ✅ Пул соединений (max 20)
- ✅ Автоматическое переподключение
- ✅ Обработка ошибок подключения
- ✅ Функция тестирования подключения

### 3. Middleware

- ✅ **errorHandler** - централизованная обработка ошибок
- ✅ **notFound** - обработка несуществующих маршрутов
- ✅ **ApiError** класс для кастомных ошибок
- ✅ Фабричные методы для типичных ошибок

### 4. Health Check Routes

- ✅ `GET /api/health` - базовая проверка сервера
- ✅ `GET /api/health/db` - проверка подключения к БД
- ✅ `GET /api/health/full` - полная проверка всех компонентов

### 5. Утилиты

- ✅ **Logger** - цветное логирование с типами (info, success, warning, error, debug)
- ✅ **Seed** - автоматическая загрузка тестовых данных
- ✅ **DB Stats** - просмотр статистики базы данных
- ✅ **Hash Password** - генерация bcrypt хэшей

---

## 🚀 Быстрый запуск

### Вариант 1: Локально

```bash
cd server

# Установка зависимостей (если не установлены)
npm install

# Запуск в dev режиме
npm run dev
```

### Вариант 2: Docker

```bash
# Из корня проекта
docker-compose up server

# Или все сервисы
docker-compose up --build
```

---

## 🧪 Тестирование

### 1. Проверка работы сервера

```bash
curl http://localhost:4000/api/health
```

**Ожидаемый ответ:**
```json
{
  "success": true,
  "message": "Server is running 🚀",
  "timestamp": "2024-10-30T12:00:00.000Z",
  "uptime": 123.456,
  "environment": "development"
}
```

### 2. Проверка подключения к БД

```bash
curl http://localhost:4000/api/health/db
```

**Ожидаемый ответ:**
```json
{
  "success": true,
  "message": "Database connected ✅",
  "database": {
    "time": "2024-10-30T12:00:00.000Z",
    "version": "PostgreSQL 14.x...",
    "poolSize": 1,
    "idleConnections": 1,
    "waitingRequests": 0
  }
}
```

### 3. Полная проверка системы

```bash
curl http://localhost:4000/api/health/full
```

**Ожидаемый ответ:**
```json
{
  "success": true,
  "timestamp": "2024-10-30T12:00:00.000Z",
  "components": {
    "server": {
      "status": "healthy",
      "uptime": 123.456,
      "memory": {
        "used": 45,
        "total": 100
      }
    },
    "database": {
      "status": "healthy",
      "success": true,
      "timestamp": "2024-10-30T12:00:00.000Z"
    },
    "ai": {
      "status": "not_implemented",
      "url": "http://ai:5001"
    }
  }
}
```

### 4. Проверка API информации

```bash
curl http://localhost:4000/api
```

---

## 📊 Доступные npm команды

```bash
# Разработка
npm run dev          # Запуск с hot-reload (nodemon)
npm start            # Запуск в production

# База данных
npm run seed         # Загрузить тестовые данные
npm run seed:force   # Принудительная загрузка
npm run seed:clean   # Очистить данные
npm run db:stats     # Статистика БД

# Утилиты
npm run hash         # Сгенерировать bcrypt хэш
```

---

## 🎨 Логирование

При запуске сервер выводит красивый лог:

```
============================================================
✅ [2024-10-30T12:00:00.000Z] [SUCCESS]: АвтоГуру Backend Server
============================================================
ℹ️ [2024-10-30T12:00:00.000Z] [INFO]: Environment: development
ℹ️ [2024-10-30T12:00:00.000Z] [INFO]: Port: 4000
ℹ️ [2024-10-30T12:00:00.000Z] [INFO]: URL: http://localhost:4000
ℹ️ [2024-10-30T12:00:00.000Z] [INFO]: API: http://localhost:4000/api
✅ [2024-10-30T12:00:00.000Z] [SUCCESS]: PostgreSQL connection established
ℹ️ [2024-10-30T12:00:00.000Z] [INFO]: Database pool: 1 total, 1 idle
============================================================
✅ [2024-10-30T12:00:00.000Z] [SUCCESS]: Server is ready to accept connections
============================================================
```

---

## 🛣️ API Endpoints

### Текущие (реализованы)

| Метод | Путь | Описание |
|-------|------|----------|
| GET | `/` | Корневая информация |
| GET | `/api` | API информация |
| GET | `/api/health` | Проверка сервера |
| GET | `/api/health/db` | Проверка БД |
| GET | `/api/health/full` | Полная проверка |

### Будущие (заготовки в routes/index.js)

| Группа | Путь | Описание |
|--------|------|----------|
| Auth | `/api/auth/*` | Регистрация, вход, выход |
| Users | `/api/users/*` | Пользователи |
| Cars | `/api/cars/*` | Автомобили |
| Posts | `/api/posts/*` | Посты и гайды |
| Issues | `/api/issues/*` | Поломки |
| Stats | `/api/stats/*` | Статистика |
| AI | `/api/ai/*` | AI предсказания |

---

## 🔧 Конфигурация

### Переменные окружения (.env)

```env
# Server
PORT=4000
NODE_ENV=development

# Database
DATABASE_URL=postgres://autoguru_user:autoguru_pass@localhost:5432/autoguru

# Security
JWT_SECRET=your_super_secret_key_change_this_in_production

# External Services
AI_URL=http://localhost:5001
CLIENT_URL=http://localhost:5173
```

### Пул соединений PostgreSQL

Настроен в `src/config/db.js`:
- **max**: 20 клиентов
- **idleTimeoutMillis**: 30000 (30 сек)
- **connectionTimeoutMillis**: 2000 (2 сек)

---

## 🔒 Безопасность

### Реализовано

- ✅ CORS с whitelist origin
- ✅ Переменные окружения не в git
- ✅ Graceful shutdown
- ✅ Обработка uncaught exceptions
- ✅ SQL injection защита (parameterized queries)
- ✅ Централизованная обработка ошибок

### TODO

- 🔜 JWT authentication
- 🔜 Rate limiting
- 🔜 Helmet.js
- 🔜 Input validation (express-validator)
- 🔜 Data sanitization

---

## 📝 Примеры использования

### 1. Создание кастомной ошибки

```javascript
import { createError } from './middlewares/errorHandler.js';

// В контроллере
if (!user) {
  throw createError.notFound('Пользователь не найден');
}

if (!isAuthorized) {
  throw createError.unauthorized('Требуется авторизация');
}
```

### 2. Работа с базой данных

```javascript
import { pool } from './config/db.js';

// Простой запрос
const result = await pool.query('SELECT * FROM users WHERE id = $1', [userId]);

// С транзакцией
const client = await pool.connect();
try {
  await client.query('BEGIN');
  await client.query('INSERT INTO ...');
  await client.query('UPDATE ...');
  await client.query('COMMIT');
} catch (err) {
  await client.query('ROLLBACK');
  throw err;
} finally {
  client.release();
}
```

### 3. Логирование

```javascript
import { logger } from './utils/logger.js';

logger.info('Операция началась');
logger.success('Операция завершена успешно');
logger.warning('Внимание: низкий запас памяти');
logger.error('Ошибка подключения к БД');
logger.debug('Debug информация');
```

---

## 🐛 Решение проблем

### Сервер не запускается

**1. Проверьте зависимости:**
```bash
npm install
```

**2. Проверьте переменные окружения:**
```bash
cat .env
# Должны быть установлены PORT и DATABASE_URL
```

**3. Проверьте порт:**
```bash
lsof -i :4000
# Если занят - убить процесс или изменить PORT
```

### База данных не подключается

**1. Проверьте PostgreSQL:**
```bash
docker ps | grep postgres
# Должен быть запущен autoguru_db
```

**2. Проверьте подключение:**
```bash
psql -U autoguru_user -d autoguru -c "SELECT 1"
```

**3. Проверьте URL в .env:**
```env
# Для Docker
DATABASE_URL=postgres://autoguru_user:autoguru_pass@db:5432/autoguru

# Для локального PostgreSQL
DATABASE_URL=postgres://autoguru_user:autoguru_pass@localhost:5432/autoguru
```

### Health check возвращает ошибку

**Проверьте логи сервера:**
```bash
# В логах должно быть
✅ PostgreSQL connection established

# Если ошибка
❌ Failed to connect to PostgreSQL: ...
```

---

## 📚 Следующие шаги

### 1. Реализовать аутентификацию

- [ ] Создать `/api/auth/register`
- [ ] Создать `/api/auth/login`
- [ ] Добавить JWT middleware
- [ ] Добавить refresh tokens

### 2. Реализовать основные CRUD операции

- [ ] Users CRUD
- [ ] Cars CRUD
- [ ] Posts CRUD
- [ ] Issues CRUD

### 3. Добавить валидацию

- [ ] Установить express-validator
- [ ] Создать validation middleware
- [ ] Добавить валидацию для каждого endpoint

### 4. Интеграция с AI сервисом

- [ ] Создать `/api/ai/predict`
- [ ] Проксировать запросы к Flask AI
- [ ] Обработка ошибок AI сервиса

### 5. Тестирование

- [ ] Unit тесты (Jest)
- [ ] Integration тесты
- [ ] E2E тесты

---

## 📖 Дополнительные ресурсы

- [Полная документация backend](./server/README.md)
- [Схема базы данных](./db/DATABASE_SCHEMA.md)
- [Seed данные](./db/SEED_GUIDE.md)
- [Docker guide](./DOCKER_GUIDE.md)

---

## ✨ Резюме

Backend-сервер "АвтоГуру" готов к разработке!

**Реализовано:**
- ✅ Express сервер с модульной архитектурой
- ✅ PostgreSQL подключение через пул
- ✅ Middleware (CORS, error handling, 404)
- ✅ Health check endpoints
- ✅ Логирование
- ✅ Graceful shutdown
- ✅ Seed-данные
- ✅ Утилиты (logger, dbStats, hashPassword)
- ✅ Docker поддержка
- ✅ Документация

**Готово к добавлению:**
- 🔜 Authentication
- 🔜 CRUD операции
- 🔜 Валидация
- 🔜 AI интеграция
- 🔜 Тесты

---

**Версия:** 1.0.0  
**Дата создания:** Октябрь 2024  
**Проект:** АвтоГуру - ЮФУ Дипломный проект

