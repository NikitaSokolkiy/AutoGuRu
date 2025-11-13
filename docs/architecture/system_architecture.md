# Архитектура системы АвтоГуру

## Обзор

АвтоГуру - это многоуровневое веб-приложение для поддержки ремонта автомобилей с интеграцией машинного обучения.

```
┌─────────────────────────────────────────────────────────────┐
│                         Client Layer                        │
│                    (React + Vite - Port 3000)               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Pages   │  │Components│  │ Services │  │   API    │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP/REST
┌──────────────────────┴──────────────────────────────────────┐
│                       API Gateway                            │
│                 (Express.js - Port 4000)                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Routes  │  │Controllers│ │Middleware│  │ Services │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└───────┬────────────────────────────────────────┬────────────┘
        │                                        │
        │ SQL                                    │ HTTP/REST
        ▼                                        ▼
┌───────────────────┐                  ┌──────────────────────┐
│   Database Layer  │                  │   AI Service Layer   │
│  (PostgreSQL)     │                  │ (Flask - Port 5000)  │
│  ┌─────────────┐  │                  │  ┌────────────────┐  │
│  │   Tables    │  │                  │  │  ML Models     │  │
│  │  Indexes    │  │                  │  │  Predictions   │  │
│  │  Triggers   │  │                  │  │  Training      │  │
│  └─────────────┘  │                  │  └────────────────┘  │
└───────────────────┘                  └──────────────────────┘
```

## Компоненты системы

### 1. Client Layer (Frontend)

**Технологии:**
- React 18
- Vite (сборщик)
- Axios (HTTP клиент)
- React Router (маршрутизация)

**Основные модули:**
- `pages/` - Страницы приложения (Home, Search, Profile)
- `components/` - Переиспользуемые UI компоненты
- `api/` - API клиент для взаимодействия с бэкендом
- `assets/` - Статические ресурсы

**Ключевые функции:**
- Интерактивный пользовательский интерфейс
- Аутентификация пользователей
- Поиск и просмотр проблем автомобилей
- Создание и редактирование записей
- Взаимодействие с AI сервисом

### 2. Backend Layer (API Server)

**Технологии:**
- Node.js + Express.js
- PostgreSQL (через pg)
- JWT для аутентификации
- bcrypt для хеширования паролей

**Основные модули:**
- `routes/` - Определение API эндпоинтов
- `controllers/` - Бизнес-логика
- `models/` - Модели данных
- `middlewares/` - Промежуточные обработчики (auth, validation)
- `services/` - Сервисные слои (AI, analytics)

**Ключевые функции:**
- RESTful API
- Аутентификация и авторизация
- CRUD операции для всех сущностей
- Интеграция с AI сервисом
- Валидация данных
- Обработка ошибок

### 3. AI Service Layer

**Технологии:**
- Python 3.9+
- Flask (веб-фреймворк)
- scikit-learn (машинное обучение)
- pandas (обработка данных)
- joblib (сериализация моделей)

**Основные модули:**
- `app.py` - Flask приложение
- `model/train.py` - Обучение моделей
- `model/predict.py` - Предсказания
- `data/` - Датасеты для обучения

**Ключевые функции:**
- Классификация проблем автомобилей
- Предсказание типа неисправности
- Рекомендации по ремонту
- Обучение и переобучение моделей

### 4. Database Layer

**Технологии:**
- PostgreSQL 14+
- UUID для первичных ключей
- Триггеры для автоматического обновления

**Основные таблицы:**
- `users` - Пользователи
- `cars` - Автомобили
- `issues` - Проблемы/неисправности
- `solutions` - Решения (краудсорсинг)
- `comments` - Комментарии
- `ai_predictions` - AI предсказания
- `tags` - Теги для категоризации
- `user_votes` - Голосование за решения

**Особенности:**
- Нормализованная схема
- Индексы для оптимизации запросов
- Foreign keys для целостности данных
- Триггеры для автоматического обновления timestamp

## Потоки данных

### 1. Создание проблемы (Issue)

```
User → Frontend → Backend → Database
                ↓
              AI Service
                ↓
          AI Prediction → Database
```

1. Пользователь создает проблему через UI
2. Frontend отправляет данные на Backend
3. Backend сохраняет в Database
4. Backend отправляет данные в AI Service
5. AI Service возвращает предсказание
6. Backend сохраняет предсказание в Database
7. Frontend отображает результат пользователю

### 2. Аутентификация

```
User → Frontend → Backend → Database
                ↓
           JWT Token
                ↓
            Frontend (localStorage)
```

1. Пользователь вводит credentials
2. Backend проверяет в Database
3. При успехе генерируется JWT token
4. Token сохраняется в localStorage
5. Все последующие запросы включают token

### 3. Получение рекомендаций

```
User → Frontend → Backend → AI Service
                           ↓
                    ML Model Prediction
                           ↓
                  Backend → Frontend → User
```

## Безопасность

### Аутентификация
- JWT токены с ограниченным сроком действия
- Пароли хешируются с bcrypt
- Refresh token механизм (планируется)

### Авторизация
- Ролевая модель (user, mechanic, admin)
- Middleware для проверки прав доступа
- Валидация входных данных

### API Security
- CORS настроен для разрешенных доменов
- Rate limiting (планируется)
- Input sanitization
- SQL injection защита через параметризованные запросы

## Масштабируемость

### Горизонтальное масштабирование
- Stateless API сервер
- JWT для сессий (не требует shared state)
- AI Service может быть развернут независимо

### Вертикальное масштабирование
- Database индексы для оптимизации
- Connection pooling для PostgreSQL
- Caching слой (планируется Redis)

### Производительность
- Lazy loading на фронтенде
- Pagination для больших списков
- Оптимизация SQL запросов
- Асинхронные операции где возможно

## Развертывание

### Development
```bash
# Все сервисы запускаются локально
localhost:3000 - Frontend
localhost:4000 - Backend
localhost:5000 - AI Service
localhost:5432 - PostgreSQL
```

### Production (планируется)
- Docker контейнеры для каждого сервиса
- Kubernetes для оркестрации
- Nginx как reverse proxy
- Managed PostgreSQL (AWS RDS или аналог)
- CDN для статических ресурсов

## Мониторинг и логирование

### Планируется
- Winston для логирования (Node.js)
- Python logging для AI Service
- Centralized logging (ELK stack)
- Metrics (Prometheus + Grafana)
- Error tracking (Sentry)

## Будущие улучшения

1. **Real-time updates** - WebSocket для уведомлений
2. **Caching** - Redis для кэширования
3. **Search optimization** - Elasticsearch
4. **File uploads** - S3 для изображений
5. **API versioning** - v1, v2 endpoints
6. **GraphQL** - В дополнение к REST
7. **Mobile app** - React Native
8. **PWA** - Progressive Web App функционал

