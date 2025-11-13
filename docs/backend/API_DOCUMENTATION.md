# 🚗 АвтоГуру API Documentation

Полная документация REST API для сервиса "АвтоГуру"

---

## 📋 Базовая информация

**Base URL**: `http://localhost:4000/api`  
**Version**: 1.0.0  
**Content-Type**: `application/json`

### Аутентификация

Большинство endpoints требуют JWT токен в заголовке:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## 📚 Endpoints

### 1. Authentication (`/api/auth`)

#### 1.1 Регистрация

```http
POST /api/auth/register
```

**Body:**
```json
{
  "name": "Иван Иванов",
  "email": "ivan@example.com",
  "password": "password123"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Регистрация успешна",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR...",
    "user": {
      "id": 1,
      "name": "Иван Иванов",
      "email": "ivan@example.com",
      "role": "USER",
      "created_at": "2024-10-30T12:00:00.000Z"
    }
  }
}
```

---

#### 1.2 Вход

```http
POST /api/auth/login
```

**Body:**
```json
{
  "email": "ivan@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Вход выполнен успешно",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR...",
    "user": { ... }
  }
}
```

---

#### 1.3 Получить текущего пользователя

```http
GET /api/auth/me
Authorization: Bearer TOKEN
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Иван Иванов",
    "email": "ivan@example.com",
    "role": "USER",
    "created_at": "2024-10-30T12:00:00.000Z"
  }
}
```

---

#### 1.4 Обновить профиль

```http
PUT /api/auth/profile
Authorization: Bearer TOKEN
```

**Body:**
```json
{
  "name": "Новое имя",
  "email": "newemail@example.com"
}
```

---

#### 1.5 Изменить пароль

```http
PUT /api/auth/password
Authorization: Bearer TOKEN
```

**Body:**
```json
{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword123"
}
```

---

### 2. Posts (`/api/posts`)

#### 2.1 Получить все посты

```http
GET /api/posts?page=1&limit=10&node=engine&search=троит
```

**Query Parameters:**
- `page` (number) - Номер страницы (default: 1)
- `limit` (number) - Количество на странице (default: 10)
- `node` (string) - Фильтр по узлу (engine, transmission, suspension, etc.)
- `is_public` (boolean) - Фильтр по публичности
- `search` (string) - Поиск по заголовку

**Response (200):**
```json
{
  "success": true,
  "data": {
    "posts": [
      {
        "id": 1,
        "title": "Троит двигатель на холодную",
        "body": "Описание проблемы...",
        "node": "engine",
        "symptoms": ["троит двигатель", "неровная работа"],
        "author": {
          "id": 2,
          "name": "Иван Механиков",
          "email": "ivan@example.com"
        },
        "car": {
          "id": 1,
          "brand": "Toyota",
          "model": "Camry",
          "year": 2015
        },
        "created_at": "2024-10-30T12:00:00.000Z"
      }
    ],
    "pagination": {
      "total": 50,
      "page": 1,
      "limit": 10,
      "totalPages": 5
    }
  }
}
```

---

#### 2.2 Получить пост по ID

```http
GET /api/posts/:id
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "...",
    "body": "...",
    "author": { ... },
    "car": { ... },
    "comments": [
      {
        "id": 1,
        "body": "Комментарий...",
        "author": { "id": 3, "name": "Петр" },
        "created_at": "..."
      }
    ],
    "ratings": [...],
    "issues": [...]
  }
}
```

---

#### 2.3 Создать пост

```http
POST /api/posts
Authorization: Bearer TOKEN
```

**Body:**
```json
{
  "car_id": 1,
  "title": "Троит двигатель",
  "body": "Подробное описание...",
  "node": "engine",
  "symptoms": ["троит двигатель", "плавающие обороты"],
  "media_paths": ["/uploads/img1.jpg"]
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Пост создан успешно",
  "data": { ... }
}
```

---

#### 2.4 Обновить пост

```http
PUT /api/posts/:id
Authorization: Bearer TOKEN
```

**Body:**
```json
{
  "title": "Новый заголовок",
  "body": "Обновленное описание"
}
```

---

#### 2.5 Удалить пост

```http
DELETE /api/posts/:id
Authorization: Bearer TOKEN
```

---

#### 2.6 Добавить комментарий

```http
POST /api/posts/:id/comments
Authorization: Bearer TOKEN
```

**Body:**
```json
{
  "body": "Полезный комментарий"
}
```

---

#### 2.7 Оценить пост

```http
POST /api/posts/:id/rate
Authorization: Bearer TOKEN
```

**Body:**
```json
{
  "rating": 5
}
```

---

#### 2.8 Получить рейтинг поста

```http
GET /api/posts/:id/rating
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "average": "4.75",
    "count": 12,
    "ratings": [...]
  }
}
```

---

### 3. Issues (`/api/issues`)

#### 3.1 Получить все поломки

```http
GET /api/issues?page=1&limit=10&brand=Toyota&node=engine
```

**Query Parameters:**
- `page`, `limit` - Пагинация
- `brand` - Фильтр по марке
- `model` - Фильтр по модели
- `node` - Фильтр по узлу
- `confirmed` - Только подтвержденные
- `source` - Источник (user, ai, admin)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "issues": [
      {
        "id": 1,
        "brand": "Toyota",
        "model": "Camry",
        "year": 2015,
        "node": "engine",
        "symptoms": "троит двигатель...",
        "probability": 0.87,
        "confirmed": true,
        "source": "user",
        "post": {
          "id": 1,
          "title": "..."
        }
      }
    ],
    "pagination": { ... }
  }
}
```

---

#### 3.2 Поиск похожих поломок

```http
GET /api/issues/search?symptoms=троит+двигатель&brand=Toyota
```

**Query Parameters:**
- `symptoms` (required) - Симптомы для поиска
- `brand` - Марка автомобиля
- `model` - Модель
- `node` - Узел

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "symptoms": "троит двигатель, плавающие обороты",
      "probability": 0.92,
      "post": { ... }
    }
  ]
}
```

---

#### 3.3 Создать поломку

```http
POST /api/issues
Authorization: Bearer TOKEN
```

**Body:**
```json
{
  "brand": "Toyota",
  "model": "Camry",
  "year": 2015,
  "node": "engine",
  "symptoms": "Троит двигатель на холодную",
  "probability": 0.85
}
```

---

#### 3.4 Подтвердить поломку

```http
PUT /api/issues/:id/confirm
Authorization: Bearer TOKEN
```

---

### 4. Statistics (`/api/stats`)

#### 4.1 Дашборд статистики

```http
GET /api/stats/dashboard
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "overview": {
      "total_issues": 150,
      "confirmed_issues": 120,
      "total_posts": 85,
      "avg_probability": "0.78"
    },
    "top_brands": [
      { "brand": "Toyota", "total": 45 },
      { "brand": "Ford", "total": 32 }
    ],
    "top_nodes": [
      { "node": "engine", "total": 68 },
      { "node": "suspension", "total": 42 }
    ]
  }
}
```

---

#### 4.2 Топ поломок

```http
GET /api/stats/top-issues?limit=10
```

---

#### 4.3 Статистика по бренду

```http
GET /api/stats/brand/Toyota
```

---

#### 4.4 Статистика по модели

```http
GET /api/stats/model/Toyota/Camry
```

---

#### 4.5 Группировка по брендам

```http
GET /api/stats/by-brand
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "brand": "Toyota",
      "total_issues": 45,
      "avg_probability": 0.82,
      "avg_repair_time": 3.5
    }
  ]
}
```

---

#### 4.6 Группировка по узлам

```http
GET /api/stats/by-node
```

---

### 5. AI (`/api/ai`)

#### 5.1 Предсказание поломки

```http
POST /api/ai/predict
```

**Body:**
```json
{
  "symptoms": "Троит двигатель на холостых оборотах",
  "brand": "Toyota",
  "model": "Camry",
  "year": 2015,
  "node": "engine"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "predictions": [
      {
        "diagnosis": "Неисправность катушки зажигания",
        "probability": 0.87,
        "solutions": [
          "Замена катушки зажигания",
          "Замена свечей"
        ]
      }
    ],
    "confidence": 0.85
  }
}
```

---

#### 5.2 Проверка AI сервиса

```http
GET /api/ai/health
```

---

#### 5.3 Найти похожие кейсы

```http
GET /api/ai/similar?symptoms=троит+двигатель&brand=Toyota
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "similar_issues": [...],
    "similar_solutions": [...],
    "total": 15
  }
}
```

---

#### 5.4 Добавить данные для обучения

```http
POST /api/ai/train
Authorization: Bearer TOKEN
```

**Body:**
```json
{
  "brand": "Toyota",
  "model": "Camry",
  "year": 2015,
  "node": "engine",
  "symptoms": "Троит двигатель",
  "solution": "Замена катушки зажигания",
  "verified": false
}
```

---

### 6. Admin (`/api/admin`)

Все endpoints требуют роль `ADMIN`.

#### 6.1 Админ дашборд

```http
GET /api/admin/dashboard
Authorization: Bearer TOKEN (Admin)
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "stats": {
      "total_users": 150,
      "total_posts": 85,
      "total_issues": 200,
      "pending_posts": 12
    },
    "recent_users": [...],
    "recent_posts": [...]
  }
}
```

---

#### 6.2 Получить всех пользователей

```http
GET /api/admin/users?page=1&limit=20&role=USER
Authorization: Bearer TOKEN (Admin)
```

---

#### 6.3 Изменить роль пользователя

```http
PUT /api/admin/users/:id/role
Authorization: Bearer TOKEN (Admin)
```

**Body:**
```json
{
  "role": "ADMIN"
}
```

---

#### 6.4 Удалить пользователя

```http
DELETE /api/admin/users/:id
Authorization: Bearer TOKEN (Admin)
```

---

#### 6.5 Посты на модерации

```http
GET /api/admin/posts/pending?page=1&limit=10
Authorization: Bearer TOKEN (Admin)
```

---

#### 6.6 Модерировать пост

```http
PUT /api/admin/posts/:id/moderate
Authorization: Bearer TOKEN (Admin)
```

**Body:**
```json
{
  "approved": true
}
```

`approved: false` - отклонить и удалить пост  
`approved: true` - одобрить пост

---

#### 6.7 Удалить пост

```http
DELETE /api/admin/posts/:id
Authorization: Bearer TOKEN (Admin)
```

---

#### 6.8 Удалить комментарий

```http
DELETE /api/admin/comments/:id
Authorization: Bearer TOKEN (Admin)
```

---

### 7. Garage & Vehicle Catalog

#### 7.1 Получить список марок

```http
GET /api/vehicles/brands
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    "Audi",
    "BMW",
    "Hyundai",
    "Kia",
    "Lada",
    "Mercedes-Benz",
    "Nissan",
    "Renault",
    "Toyota",
    "Volkswagen"
  ]
}
```

---

#### 7.2 Получить модели по марке

```http
GET /api/vehicles/brands/:brand/models?year=2022
```

Параметр `year` опционален и позволяет отфильтровать модели по диапазону выпуска.

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "brand": "Toyota",
      "model": "Camry",
      "generation": "XV70",
      "body_type": "sedan",
      "start_year": 2017,
      "end_year": null,
      "engine_types": ["2.0L", "2.5L", "3.5L"],
      "transmission_types": ["AT", "CVT"],
      "drivetrain": "FWD"
    }
  ]
}
```

---

#### 7.3 Получить статистику поломок по модели

```http
GET /api/vehicles/breakdowns?brand=Toyota&model=Camry&year=2022
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "vehicle": {
      "id": 1,
      "brand": "Toyota",
      "model": "Camry",
      "generation": "XV70",
      "start_year": 2017,
      "end_year": null
    },
    "breakdowns": [
      {
        "year": 2022,
        "issue_category": "engine",
        "issue_name": "Проблемы с двигателем (Toyota Camry)",
        "frequency_per_1000": 17,
        "average_cost": 35600,
        "average_downtime_days": 3.3,
        "notes": "Данные собраны по обращениям владельцев Toyota Camry 2022",
        "risk_level": "high",
        "risk_mileage": 48000
      }
    ],
    "trend": [
      { "year": 2018, "value": 15 },
      { "year": 2020, "value": 16 },
      { "year": 2022, "value": 17 }
    ],
    "recommendations": [
      {
        "issue": "Проблемы с двигателем (Toyota Camry)",
        "focus": "engine",
        "probability": 0.34,
        "probabilityPercent": 34,
        "recommendedMileage": 48000,
        "riskLevel": "high",
        "advice": "Обратите внимание на узел \"engine\". Проверяйте его каждые 48 000 км и контролируйте симптомы, связанные с \"Проблемы с двигателем (Toyota Camry)\"."
      }
    ]
  }
}
```

---

#### 7.4 Получить автомобили пользователя

```http
GET /api/cars
Authorization: Bearer TOKEN
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 5,
      "brand": "Volkswagen",
      "model": "Polo",
      "year": 2020,
      "engine": "1.6 MPI 110",
      "transmission": "AT",
      "fuel_type": "Бензин",
      "mileage": 56000,
      "catalogEntry": {
        "id": 41,
        "generation": "CK",
        "body_type": "liftback"
      },
      "repairs": [
        {
          "id": 12,
          "title": "Замена дисков и колодок",
          "issue_category": "brakes",
          "issue_description": "Сильная вибрация на руле при торможении",
          "solution_description": "Установлены Brembo Xtra и колодки TRW",
          "repair_cost": 54000,
          "repair_date": "2025-01-28",
          "mileage_at_repair": 88500
        }
      ]
    }
  ]
}
```

---

#### 7.5 Добавить автомобиль

```http
POST /api/cars
Authorization: Bearer TOKEN
```

**Body:**
```json
{
  "vehicleModelId": 41,
  "year": 2022,
  "mileage": 45000,
  "engine": "2.5L",
  "transmission": "AT",
  "fuel_type": "Бензин",
  "vin": "JTNZK3D6X0J123456"
}
```

`vehicleModelId` можно получить из `/api/vehicles/brands/:brand/models`. Параметры `engine` и `transmission`
должны соответствовать значениям из каталога. Если данные отсутствуют, поле можно оставить пустым.

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": 11,
    "user_id": 2,
    "brand": "Toyota",
    "model": "Camry",
    "year": 2022,
    "mileage": 45000
  }
}
```

---

#### 7.6 Получить записи о ремонтах

```http
GET /api/cars/:id/repairs
Authorization: Bearer TOKEN
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 4,
      "title": "Замена натяжителя цепи",
      "issue_category": "engine",
      "issue_description": "Скрежет при запуске после ночной стоянки",
      "solution_description": "Установлен обновленный натяжитель",
      "repair_cost": 28000,
      "repair_date": "2025-03-05",
      "mileage_at_repair": 41500
    }
  ]
}
```

---

#### 7.7 Добавить запись о ремонте

```http
POST /api/cars/:id/repairs
Authorization: Bearer TOKEN
```

**Body:**
```json
{
  "title": "Замена тормозных дисков",
  "issue_category": "brakes",
  "issue_description": "Вибрация при торможении с 100 км/ч",
  "solution_description": "Установлены новые диски Zimmermann",
  "repair_cost": 52000,
  "repair_date": "2025-04-12",
  "mileage_at_repair": 91000
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": 15,
    "car_id": 5,
    "title": "Замена тормозных дисков",
    "issue_category": "brakes",
    "repair_cost": 52000
  }
}
```

---

#### 7.8 Удалить автомобиль

```http
DELETE /api/cars/:id
Authorization: Bearer TOKEN
```

**Response (200):**
```json
{
  "success": true,
  "message": "Автомобиль удалён"
}
```

Удаляются также связанные записи ремонтов (каскадно).

---

### 8. System (`/api/health`)

#### 8.1 Проверка сервера

```http
GET /api/health
```

**Response (200):**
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

#### 8.2 Проверка БД

```http
GET /api/health/db
```

---

#### 8.3 Полная проверка

```http
GET /api/health/full
```

**Response (200):**
```json
{
  "success": true,
  "timestamp": "...",
  "components": {
    "server": { "status": "healthy", ... },
    "database": { "status": "healthy", ... },
    "ai": { "status": "healthy", ... }
  }
}
```

---

## 🔒 Коды ответов

| Код | Описание |
|-----|----------|
| 200 | OK - Успешный запрос |
| 201 | Created - Ресурс создан |
| 400 | Bad Request - Неверные данные |
| 401 | Unauthorized - Требуется авторизация |
| 403 | Forbidden - Доступ запрещен |
| 404 | Not Found - Ресурс не найден |
| 409 | Conflict - Конфликт (например, email уже существует) |
| 500 | Internal Server Error - Ошибка сервера |
| 503 | Service Unavailable - Сервис недоступен |

---

## 🎯 Примеры использования

### JavaScript (Fetch)

```javascript
// Регистрация
const response = await fetch('http://localhost:4000/api/auth/register', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: 'Иван',
    email: 'ivan@example.com',
    password: 'password123',
  }),
});

const data = await response.json();
const token = data.data.token;

// Получение постов
const postsResponse = await fetch('http://localhost:4000/api/posts', {
  headers: {
    'Authorization': `Bearer ${token}`,
  },
});

const posts = await postsResponse.json();
```

---

### cURL

```bash
# Регистрация
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Иван","email":"ivan@example.com","password":"password123"}'

# Получение постов
curl http://localhost:4000/api/posts?page=1&limit=10

# Создание поста (с токеном)
curl -X POST http://localhost:4000/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"title":"Троит двигатель","body":"...","node":"engine"}'

# AI предсказание
curl -X POST http://localhost:4000/api/ai/predict \
  -H "Content-Type: application/json" \
  -d '{"symptoms":"Троит двигатель","brand":"Toyota","model":"Camry"}'
```

---

## 📝 Валидация

### Регистрация
- `name`: минимум 2 символа
- `email`: корректный email формат
- `password`: минимум 6 символов

### Пост
- `title`: 5-500 символов
- `body`: минимум 10 символов
- `node`: один из: engine, transmission, suspension, brakes, electrical, cooling, body, interior, other

### Issue
- `brand`, `model`: обязательны
- `symptoms`: минимум 5 символов
- `probability`: 0-1

### Комментарий
- `body`: 1-5000 символов

### Оценка
- `rating`: 1-5 (целое число)

---

## 🚀 Rate Limiting

В будущем будет добавлено ограничение запросов:
- Регистрация: 5 запросов в час
- Логин: 10 запросов в час
- AI предсказания: 30 запросов в час

---

## 📊 Пагинация

Все списковые endpoints поддерживают пагинацию:

**Query Parameters:**
- `page` - номер страницы (default: 1)
- `limit` - количество на странице (default: 10, max: 100)

**Response format:**
```json
{
  "data": {
    "items": [...],
    "pagination": {
      "total": 100,
      "page": 1,
      "limit": 10,
      "totalPages": 10
    }
  }
}
```

---

## 🔍 Поиск и фильтрация

### Posts
- `node` - фильтр по узлу
- `search` - поиск по заголовку (LIKE)
- `is_public` - только публичные

### Issues
- `brand`, `model`, `node` - фильтры
- `confirmed` - только подтвержденные
- `source` - источник (user/ai/admin)

### Stats
- `brand`, `model`, `node` - фильтры

---

**API готов к использованию!** 🎉

Для вопросов и поддержки: [GitHub Issues](https://github.com/autoguru/issues)

