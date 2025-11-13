# 🚗 АвтоГуру - Backend Server

Express-приложение с подключением к PostgreSQL и готовой архитектурой для REST API.

---

## 📋 Описание

Backend-сервер для проекта "АвтоГуру" - веб-сервиса для поддержки ремонта автомобилей с краудсорсинговой базой знаний и ИИ-аналитикой.

**Технологический стек:**
- Node.js + Express
- PostgreSQL (через pg)
- JWT для аутентификации (планируется)
- CORS
- dotenv

---

## 🚀 Быстрый старт

### 1. Установка зависимостей

```bash
npm install
```

### 2. Настройка окружения

Создайте файл `.env` на основе `.env.sample`:

```bash
cp .env.sample .env
```

Отредактируйте `.env` под свои параметры:

```env
PORT=4000
DATABASE_URL=postgres://autoguru_user:autoguru_pass@localhost:5432/autoguru
JWT_SECRET=your_super_secret_key
AI_URL=http://localhost:5001
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### 3. Запуск сервера

**Development режим (с hot-reload):**
```bash
npm run dev
```

**Production режим:**
```bash
npm start
```

---

## 🧪 Тестирование

### Проверка работы сервера

```bash
# Базовая проверка
curl http://localhost:4000/api/health

# Проверка подключения к БД
curl http://localhost:4000/api/health/db

# Полная проверка всех компонентов
curl http://localhost:4000/api/health/full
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

---

## 📁 Структура проекта

```
server/
├── src/
│   ├── index.js              # Точка входа приложения
│   ├── config/
│   │   └── db.js             # Конфигурация PostgreSQL
│   ├── middlewares/
│   │   ├── errorHandler.js   # Обработка ошибок
│   │   └── notFound.js       # Обработка 404
│   ├── routes/
│   │   ├── index.js          # Главный роутер
│   │   └── health.js         # Health check routes
│   ├── controllers/          # TODO: Контроллеры
│   ├── models/               # TODO: Модели данных
│   ├── services/             # TODO: Бизнес-логика
│   └── utils/
│       ├── logger.js         # Утилита логирования
│       ├── seed.js           # Скрипт загрузки seed-данных
│       ├── dbStats.js        # Статистика БД
│       └── hashPassword.js   # Генератор паролей
├── .env                      # Переменные окружения (не в git)
├── .env.sample               # Пример переменных
├── package.json
├── Dockerfile
└── README.md
```

---

## 🛣️ API Routes

### Текущие маршруты

| Метод | Путь | Описание |
|-------|------|----------|
| GET | `/` | Корневой маршрут (информация об API) |
| GET | `/api` | API информация |
| GET | `/api/health` | Проверка работы сервера |
| GET | `/api/health/db` | Проверка подключения к БД |
| GET | `/api/health/full` | Полная проверка всех компонентов |

### Планируемые маршруты

| Группа | Путь | Описание |
|--------|------|----------|
| Auth | `/api/auth/*` | Регистрация, вход, выход |
| Users | `/api/users/*` | Управление пользователями |
| Cars | `/api/cars/*` | Управление автомобилями |
| Posts | `/api/posts/*` | Посты и гайды |
| Issues | `/api/issues/*` | Поломки и проблемы |
| Stats | `/api/stats/*` | Статистика и аналитика |
| AI | `/api/ai/*` | Интеграция с AI-сервисом |

---

## 🗄️ База данных

### Подключение

Проект использует **два способа** подключения к PostgreSQL:

1. **pg Pool** (`src/config/db.js`) - для прямых SQL запросов
2. **Sequelize ORM** (`src/models/index.js`) - для работы с моделями

**Параметры пула:**
- Максимум клиентов: 20
- Timeout неактивного соединения: 30 секунд
- Timeout подключения: 2 секунды

### ORM (Sequelize)

Проект использует Sequelize ORM для удобной работы с базой данных.

**Модели:**
- User
- Car
- Post
- Issue
- Guide
- Stat
- Comment
- PostRating
- AITrainingData

**Синхронизация моделей:**

```bash
# Проверка моделей
npm run sync-db

# Изменить таблицы по моделям
npm run sync-db -- --alter

# Пересоздать таблицы (удалит данные!)
npm run sync-db -- --force
```

📖 **Подробнее**: [ORM_GUIDE.md](../ORM_GUIDE.md)

### Миграции

```bash
# Применить миграции
psql -U autoguru_user -d autoguru -f ../db/migrations/002_refactor_schema.sql
```

### Seed-данные

```bash
# Загрузить тестовые данные
npm run seed

# Принудительная загрузка
npm run seed:force

# Очистить данные
npm run seed:clean

# Статистика БД
npm run db:stats
```

📖 **Подробнее**: [SEED_GUIDE.md](../db/SEED_GUIDE.md)

---

## 🧩 Middleware

### Встроенные middleware

1. **CORS** - разрешение запросов с фронтенда
2. **express.json()** - парсинг JSON
3. **express.urlencoded()** - парсинг URL-encoded данных
4. **Request logging** - логирование в dev-режиме

### Кастомные middleware

1. **errorHandler** - централизованная обработка ошибок
2. **notFound** - обработка несуществующих маршрутов (404)

---

## 🔧 Утилиты

### Logger

```javascript
import { logger } from './utils/logger.js';

logger.info('Информационное сообщение');
logger.success('Успешная операция');
logger.warning('Предупреждение');
logger.error('Ошибка');
logger.debug('Отладочная информация');
```

### Error Handling

```javascript
import { createError } from './middlewares/errorHandler.js';

// Создание кастомной ошибки
throw createError.badRequest('Неверные данные');
throw createError.unauthorized('Требуется авторизация');
throw createError.notFound('Ресурс не найден');
```

### Database Stats

```bash
npm run db:stats
```

Выводит:
- Количество записей в каждой таблице
- Последние посты
- Топ брендов автомобилей
- Популярные узлы с проблемами

### Password Hashing

```bash
npm run hash password123
```

Генерирует bcrypt хэш для использования в seed-данных.

---

## 🐳 Docker

### Запуск в Docker

```bash
# Из корня проекта
docker-compose up server

# Или запустить все сервисы
docker-compose up --build
```

### Подключение к контейнеру

```bash
docker exec -it autoguru_server bash
```

---

## 🔒 Безопасность

### Текущие меры

- ✅ CORS настроен для конкретного origin
- ✅ Переменные окружения не в git
- ✅ Graceful shutdown при завершении процесса
- ✅ Обработка необработанных исключений
- ✅ SQL инъекции предотвращены через parameterized queries

### Планируется

- 🔜 JWT аутентификация
- 🔜 Rate limiting
- 🔜 Helmet.js для security headers
- 🔜 Валидация входящих данных (express-validator)
- 🔜 Санитизация данных

---

## 🚨 Обработка ошибок

### Централизованный error handler

Все ошибки обрабатываются в `src/middlewares/errorHandler.js`.

**Формат ответа при ошибке:**

```json
{
  "success": false,
  "message": "Описание ошибки",
  "stack": "... (только в development)"
}
```

### Коды ошибок

| Код | Описание |
|-----|----------|
| 400 | Bad Request - неверные данные |
| 401 | Unauthorized - требуется авторизация |
| 403 | Forbidden - доступ запрещен |
| 404 | Not Found - ресурс не найден |
| 409 | Conflict - конфликт данных |
| 500 | Internal Server Error - ошибка сервера |

---

## 📝 Логирование

### Типы логов

- **INFO** 🔵 - Информационные сообщения
- **SUCCESS** ✅ - Успешные операции
- **WARNING** ⚠️ - Предупреждения
- **ERROR** ❌ - Ошибки
- **DEBUG** 🐛 - Отладочная информация

### Формат

```
✅ [2024-10-30T12:00:00.000Z] [SUCCESS]: Server started on port 4000
```

---

## 🧪 Тестирование (TODO)

```bash
# Unit тесты
npm test

# Integration тесты
npm run test:integration

# Coverage
npm run test:coverage
```

---

## 📊 Производительность

### Рекомендации

1. **Используйте пул соединений** - уже настроен в `db.js`
2. **Кэшируйте частые запросы** - TODO: добавить Redis
3. **Используйте индексы в БД** - уже настроены в миграциях
4. **Сжатие ответов** - TODO: добавить compression middleware

---

## 🔄 Graceful Shutdown

Сервер корректно завершает работу при получении сигналов `SIGTERM` или `SIGINT`:

1. Прекращает принимать новые подключения
2. Завершает обработку текущих запросов
3. Закрывает соединения с БД
4. Завершает процесс

**Таймаут**: 10 секунд (после чего принудительное завершение)

---

## 📚 Дополнительные ресурсы

- [Схема базы данных](../db/DATABASE_SCHEMA.md)
- [Seed данные](../db/SEED_GUIDE.md)
- [Docker guide](../DOCKER_GUIDE.md)
- [API документация](../docs/api_endpoints.md)

---

## 🐛 Решение проблем

### Не подключается к БД

**Проблема:** `Failed to connect to PostgreSQL`

**Решение:**
1. Проверьте, что PostgreSQL запущен
2. Проверьте `DATABASE_URL` в `.env`
3. Проверьте права пользователя БД

```bash
# Проверка PostgreSQL
docker ps | grep postgres

# Проверка подключения
psql -U autoguru_user -d autoguru -c "SELECT 1"
```

### Порт уже занят

**Проблема:** `EADDRINUSE: address already in use`

**Решение:**
```bash
# Найти процесс на порту 4000
lsof -i :4000

# Убить процесс
kill -9 <PID>
```

### Модули не найдены

**Проблема:** `Cannot find module`

**Решение:**
```bash
# Удалить node_modules и переустановить
rm -rf node_modules package-lock.json
npm install
```

---

## 📄 Лицензия

MIT

---

## 👥 Команда

Проект "АвтоГуру" - дипломный проект ЮФУ

---

**Версия:** 1.0.0  
**Последнее обновление:** Октябрь 2024
