# 🔍 Полная диагностика проекта АвтоГуру

## 📊 Что проверяется

### 1. База данных
- ✅ Подключение к PostgreSQL
- ✅ Версия PostgreSQL
- ✅ Все таблицы и их количество записей
- ✅ Неиспользуемые таблицы (старая схема)
- ✅ Статистика данных
- ✅ Проверка связей между таблицами

### 2. Backend API
- ✅ Health check endpoint
- ✅ Vehicle brands API
- ✅ Stats dashboard API
- ✅ AI health endpoint
- ✅ Проверка доступности всех endpoints

### 3. AI Service
- ✅ Доступность сервиса
- ✅ Health check
- ✅ Тест предсказания
- ✅ Проверка работы ML моделей

### 4. Frontend
- ✅ Доступность React приложения
- ✅ Проверка порта 5173

### 5. Docker Services
- ✅ Статус всех контейнеров
- ✅ Проверка запущенных сервисов

### 6. Синхронизация данных
- ✅ Posts → Issues
- ✅ Issues → Breakdown Stats
- ✅ Проверка целостности данных

## 🚀 Использование

### Вариант 1: Через npm (рекомендуется)

```bash
cd server
npm run diagnostics
```

### Вариант 2: Напрямую

```bash
node scripts/full_diagnostics.js
```

### Вариант 3: Через Docker

```bash
docker-compose exec server npm run diagnostics
```

## 📋 Пример вывода

```
============================================================
🔍 ПОЛНАЯ ДИАГНОСТИКА ПРОЕКТА АВТОГУРУ
============================================================

============================================================
🐳 ДИАГНОСТИКА DOCKER СЕРВИСОВ
============================================================
✅ autoguru_db: Up 2 hours
✅ autoguru_server: Up 2 hours
✅ autoguru_ai: Up 2 hours
✅ autoguru_client: Up 2 hours

============================================================
📊 ДИАГНОСТИКА БАЗЫ ДАННЫХ
============================================================
✅ Подключение к PostgreSQL установлено
ℹ️  PostgreSQL: PostgreSQL 14.9

📋 Всего таблиц: 12

✅ Активные таблицы:
  - users                       12 записей (8 колонок)
  - cars                        14 записей (12 колонок)
  - posts                       16 записей (11 колонок)
  - issues                      22 записей (14 колонок)
  - breakdown_stats           1200 записей (11 колонок)
  - vehicle_models             40 записей (10 колонок)
  ...

📈 Статистика данных:
  Users: 12
  Cars: 14
  Posts: 16
  Issues: 22 (16 подтверждено)
  Breakdown Stats: 1200
  Vehicle Models: 40
  Car Repairs: 8
  Comments: 5
  Guides: 3

🔗 Проверка связей данных:
ℹ️  Одобренных постов без issues: 0
ℹ️  Подтвержденных issues без breakdown_stats: 2

============================================================
🔌 ДИАГНОСТИКА BACKEND API
============================================================
✅ Health Check: OK (200)
✅ Vehicle Brands: OK (200)
✅ Stats Dashboard: OK (200)
✅ AI Health: OK (200)

============================================================
🤖 ДИАГНОСТИКА AI СЕРВИСА
============================================================
✅ AI Service доступен: 200
ℹ️  Статус: {"status":"healthy","model_loaded":true}
✅ Тест предсказания: OK
ℹ️  Предсказание: Закоксовался клапан EGR
ℹ️  Вероятность: 92.0%

============================================================
🎨 ДИАГНОСТИКА FRONTEND
============================================================
✅ Frontend доступен: http://localhost:5173

============================================================
🔄 ПРОВЕРКА СИНХРОНИЗАЦИИ ДАННЫХ
============================================================
ℹ️  Постов с car_id и node: 16
ℹ️  Issues из постов: 12
ℹ️  Подтвержденных issues: 16
ℹ️  Breakdown stats: 1200

============================================================
📋 ИТОГОВЫЙ ОТЧЕТ
============================================================

📊 Используемые базы данных:
  ✅ PostgreSQL 14 (единственная БД)
  ✅ База данных: autoguru
  ✅ Пользователь: autoguru_user
  ✅ Порт: 5433 (host) -> 5432 (container)

🏗️ Архитектура компонентов:
  1. Frontend (React): http://localhost:5173
  2. Backend (Node.js): http://localhost:4000
  3. AI Service (Python): http://localhost:8000
  4. Database (PostgreSQL): localhost:5433

🔗 Взаимодействие компонентов:
  Frontend → Backend API (REST)
  Backend → PostgreSQL (Sequelize ORM + pg Pool)
  Backend → AI Service (HTTP/REST)
  AI Service → ML Models (pickle files)

📦 Таблицы базы данных:
  ✅ users, cars, posts, issues, guides
  ✅ stats, comments, post_ratings
  ✅ vehicle_models, breakdown_stats, car_repairs
  ✅ ai_training_data

============================================================
✅ ИТОГИ ДИАГНОСТИКИ
============================================================
✅ Все компоненты работают корректно!
```

## 🔍 Детальная информация

### База данных

**Используется:** PostgreSQL 14 (единственная БД)

**Таблицы:**
- `users` - Пользователи системы
- `cars` - Автомобили пользователей
- `posts` - Посты о поломках
- `issues` - Зарегистрированные поломки
- `guides` - Официальные руководства
- `stats` - Агрегированная статистика
- `comments` - Комментарии к постам
- `post_ratings` - Оценки постов
- `vehicle_models` - Каталог моделей автомобилей
- `breakdown_stats` - Статистика поломок по моделям
- `car_repairs` - История ремонтов
- `ai_training_data` - Данные для обучения ML

**Подключение:**
- Backend использует Sequelize ORM
- Также используется pg Pool для прямых SQL запросов
- Connection string: `postgres://autoguru_user:autoguru_pass@db:5432/autoguru`

### Взаимодействие компонентов

```
┌─────────────┐
│  Frontend   │ (React, порт 5173)
│  (Client)   │
└──────┬──────┘
       │ HTTP/REST
       ▼
┌─────────────┐
│   Backend   │ (Node.js, порт 4000)
│  (Server)   │
└──────┬──────┘
       │
       ├───► PostgreSQL (порт 5432)
       │     (Sequelize ORM + pg Pool)
       │
       └───► AI Service (порт 8000)
             (HTTP/REST)
                  │
                  └───► ML Models (pickle files)
```

### API Endpoints

**Backend API:** `http://localhost:4000/api`
- `/health` - Health check
- `/auth/*` - Аутентификация
- `/users/*` - Управление пользователями
- `/cars/*` - Управление автомобилями
- `/posts/*` - Посты
- `/issues/*` - Поломки
- `/vehicles/*` - Каталог моделей
- `/stats/*` - Статистика
- `/ai/*` - Интеграция с AI

**AI Service:** `http://localhost:8000`
- `/health` - Health check
- `/analyze` - Анализ симптомов

## ⚠️ Решение проблем

### Если БД недоступна:
```bash
docker-compose restart db
docker-compose exec db pg_isready -U autoguru_user
```

### Если Backend недоступен:
```bash
docker-compose restart server
docker-compose logs server
```

### Если AI Service недоступен:
```bash
docker-compose restart ai_service
docker-compose logs ai_service
```

### Если Frontend недоступен:
```bash
docker-compose restart client
docker-compose logs client
```

## 📖 Дополнительная информация

- **Проверка БД:** `npm run db:check`
- **Тест интеграции:** `npm run test:integration`
- **Перезапуск:** `./restart.sh`

---

**Дата создания:** Ноябрь 2025

