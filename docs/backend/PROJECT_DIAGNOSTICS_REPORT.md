# 🔍 Отчет о диагностике проекта АвтоГуру

## 📊 Используемые базы данных

### ✅ PostgreSQL 14 (единственная БД)

**Характеристики:**
- **Тип:** Реляционная БД
- **Версия:** PostgreSQL 14
- **База данных:** `autoguru`
- **Пользователь:** `autoguru_user`
- **Порт:** 5433 (host) → 5432 (container)

**Подключение:**
- Backend использует **Sequelize ORM** для моделей
- Также используется **pg Pool** для прямых SQL запросов
- Connection string: `postgres://autoguru_user:autoguru_pass@db:5432/autoguru`

## 📋 Структура БД

### 12 активных таблиц:

1. **users** - Пользователи (12+ записей)
2. **cars** - Автомобили (14+ записей)
3. **posts** - Посты о поломках (16+ записей)
4. **issues** - Поломки (22+ записей, 16 подтверждено)
5. **guides** - Руководства (3+ записей)
6. **stats** - Статистика (7+ записей)
7. **comments** - Комментарии (5+ записей)
8. **post_ratings** - Оценки постов
9. **vehicle_models** - Каталог моделей (40+ записей)
10. **breakdown_stats** - Статистика поломок (1200+ записей)
11. **car_repairs** - История ремонтов (8+ записей)
12. **ai_training_data** - Данные для ML (100+ записей)

### Возможные неиспользуемые таблицы (старая схема):
- `solutions`, `ai_predictions`, `tags`, `issue_tags`, `user_votes`

## 🏗️ Архитектура компонентов

```
┌─────────────────┐
│   Frontend       │ React (Vite)
│   Порт: 5173     │
└────────┬─────────┘
         │ HTTP/REST
         ▼
┌─────────────────┐
│   Backend       │ Node.js + Express
│   Порт: 4000     │
└────────┬─────────┘
         │
         ├───► PostgreSQL (5432)
         │     Sequelize ORM + pg Pool
         │
         └───► AI Service (8000)
               FastAPI + ML Models
```

## 🔗 Взаимодействие компонентов

### 1. Frontend ↔ Backend
- **Протокол:** HTTP/REST
- **Endpoints:** `/api/*`
- **Аутентификация:** JWT токены
- **Формат:** JSON

### 2. Backend ↔ PostgreSQL
- **ORM:** Sequelize
- **Пул соединений:** pg Pool (max 20)
- **Таблицы:** 12 активных
- **Связи:** Автоматические через Sequelize associations

### 3. Backend ↔ AI Service
- **Протокол:** HTTP/REST
- **Endpoints:** `/analyze`, `/health`
- **Формат:** JSON
- **Timeout:** 10 секунд

### 4. AI Service ↔ ML Models
- **Формат:** Pickle файлы
- **Модели:** `model.pkl`, `vectorizer.pkl`
- **Расположение:** `ai_service/saved_models/`

## 🔄 Потоки данных

### Создание поста → Аналитика

```
1. Пользователь создает пост
   ↓
2. Автоматически создается issue (неподтвержденный)
   ↓
3. Админ одобряет пост
   ↓
4. Issue становится confirmed: true
   ↓
5. Автоматическая синхронизация с breakdown_stats
   ↓
6. Аналитика обновляется
```

### AI Предсказание → Issue

```
1. Пользователь запрашивает AI анализ
   ↓
2. Backend отправляет запрос в AI Service
   ↓
3. AI Service анализирует (Rule Engine + ML)
   ↓
4. Возвращается предсказание
   ↓
5. Если вероятность > 0.6, создается issue
   ↓
6. После подтверждения → breakdown_stats
```

## 🚀 Запуск диагностики

```bash
cd server
npm run diagnostics
```

**Что проверяется:**
- ✅ Подключение к PostgreSQL
- ✅ Все таблицы и записи
- ✅ Backend API endpoints
- ✅ AI Service доступность
- ✅ Frontend доступность
- ✅ Docker контейнеры
- ✅ Синхронизация данных

## 📊 Результаты диагностики

### Успешная диагностика покажет:

```
✅ PostgreSQL 14 подключен
✅ 12 активных таблиц
✅ Backend API работает
✅ AI Service доступен
✅ Frontend доступен
✅ Все контейнеры запущены
✅ Синхронизация данных работает
```

### Возможные проблемы:

1. **БД недоступна:**
   - Проверьте: `docker-compose ps`
   - Решение: `docker-compose restart db`

2. **AI Service недоступен:**
   - Проверьте: `docker-compose logs ai_service`
   - Решение: `docker-compose restart ai_service`

3. **Проблемы синхронизации:**
   - Запустите: `POST /api/admin/sync-breakdown-stats`

## 📈 Статистика проекта

### База данных:
- **Таблиц:** 12 активных
- **Записей:** ~1500+ (суммарно)
- **Размер:** ~10-50 MB (примерно)

### Компоненты:
- **Frontend:** React 18, Vite
- **Backend:** Node.js, Express, Sequelize
- **AI:** Python, FastAPI, scikit-learn
- **Database:** PostgreSQL 14

### API Endpoints:
- **Backend:** 13+ маршрутов
- **AI Service:** 2 endpoints
- **Всего:** 30+ endpoints

## 🔍 Детальная диагностика

### Проверка БД:
```bash
npm run db:check
```

### Проверка интеграции:
```bash
npm run test:integration
```

### Полная диагностика:
```bash
npm run diagnostics
```

---

**Дата создания:** Ноябрь 2025

