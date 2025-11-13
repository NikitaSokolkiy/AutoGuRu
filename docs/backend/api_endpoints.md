# АвтоГуру - API Endpoints

Документация по REST API эндпоинтам сервера АвтоГуру.

## База URL

```
http://localhost:4000/api
```

---

## Аутентификация

### POST /api/auth/register
Регистрация нового пользователя

**Request Body:**
```json
{
  "email": "user@example.com",
  "username": "username",
  "password": "password123"
}
```

**Response:** `201 Created`
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "username",
    "role": "user"
  }
}
```

### POST /api/auth/login
Вход пользователя

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "token": "jwt_token_here",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "username",
    "role": "user"
  }
}
```

---

## Пользователи

### GET /api/users
Получить список пользователей (требуется аутентификация)

**Headers:**
```
Authorization: Bearer {token}
```

**Response:** `200 OK`
```json
{
  "users": [
    {
      "id": "uuid",
      "username": "username",
      "email": "user@example.com",
      "role": "user"
    }
  ]
}
```

### GET /api/users/:id
Получить информацию о конкретном пользователе

**Response:** `200 OK`
```json
{
  "user": {
    "id": "uuid",
    "username": "username",
    "email": "user@example.com",
    "role": "user",
    "createdAt": "2025-01-01T00:00:00.000Z"
  }
}
```

---

## Автомобили

### GET /api/cars
Получить список автомобилей пользователя

**Query Parameters:**
- `userId` (optional) - Фильтр по ID пользователя

**Response:** `200 OK`
```json
{
  "cars": [
    {
      "id": "uuid",
      "userId": "uuid",
      "make": "Toyota",
      "model": "Camry",
      "year": 2018,
      "vin": "1HGBH41JXMN109186",
      "mileage": 45000
    }
  ]
}
```

### POST /api/cars
Добавить новый автомобиль (требуется аутентификация)

**Request Body:**
```json
{
  "make": "Toyota",
  "model": "Camry",
  "year": 2018,
  "vin": "1HGBH41JXMN109186",
  "mileage": 45000
}
```

**Response:** `201 Created`
```json
{
  "message": "Car added successfully",
  "car": {
    "id": "uuid",
    "make": "Toyota",
    "model": "Camry"
  }
}
```

### GET /api/cars/:id
Получить информацию о конкретном автомобиле

### PUT /api/cars/:id
Обновить информацию об автомобиле (требуется аутентификация)

### DELETE /api/cars/:id
Удалить автомобиль (требуется аутентификация)

---

## Проблемы (Issues)

### GET /api/issues
Получить список проблем

**Query Parameters:**
- `carId` (optional) - Фильтр по автомобилю
- `status` (optional) - Фильтр по статусу (open, in_progress, resolved, closed)
- `severity` (optional) - Фильтр по серьезности (low, medium, high, critical)

**Response:** `200 OK`
```json
{
  "issues": [
    {
      "id": "uuid",
      "carId": "uuid",
      "userId": "uuid",
      "title": "Strange engine noise",
      "description": "Engine makes knocking sound...",
      "status": "open",
      "severity": "high",
      "createdAt": "2025-01-01T00:00:00.000Z"
    }
  ]
}
```

### POST /api/issues
Создать новую проблему (требуется аутентификация)

**Request Body:**
```json
{
  "carId": "uuid",
  "title": "Strange engine noise",
  "description": "My car makes a loud knocking noise...",
  "severity": "high"
}
```

**Response:** `201 Created`

### GET /api/issues/:id
Получить детальную информацию о проблеме

### PUT /api/issues/:id
Обновить проблему (требуется аутентификация)

### DELETE /api/issues/:id
Удалить проблему (требуется аутентификация)

---

## Решения (Solutions)

### GET /api/solutions
Получить список решений для проблемы

**Query Parameters:**
- `issueId` (required) - ID проблемы

### POST /api/solutions
Предложить решение (требуется аутентификация)

**Request Body:**
```json
{
  "issueId": "uuid",
  "description": "Check your oil level first...",
  "costEstimate": 150.00,
  "timeEstimate": 60
}
```

### PUT /api/solutions/:id
Обновить решение

### DELETE /api/solutions/:id
Удалить решение

---

## Комментарии

### GET /api/comments
Получить комментарии

**Query Parameters:**
- `issueId` (optional) - Комментарии к проблеме
- `solutionId` (optional) - Комментарии к решению

### POST /api/comments
Добавить комментарий (требуется аутентификация)

---

## AI Предсказания

### POST /api/ai/predict
Получить AI предсказание для проблемы

**Request Body:**
```json
{
  "description": "Engine makes strange noise",
  "symptoms": ["noise", "engine", "startup"]
}
```

**Response:** `200 OK`
```json
{
  "prediction": {
    "issueType": "Engine Issue",
    "confidence": 0.87,
    "recommendations": [
      "Check oil level",
      "Inspect timing chain"
    ]
  }
}
```

### POST /api/ai/recommend
Получить рекомендации по обслуживанию

**Request Body:**
```json
{
  "make": "Toyota",
  "model": "Camry",
  "year": 2018,
  "mileage": 45000
}
```

---

## Статусы ответов

- `200 OK` - Успешный запрос
- `201 Created` - Ресурс успешно создан
- `400 Bad Request` - Неверные параметры запроса
- `401 Unauthorized` - Требуется аутентификация
- `403 Forbidden` - Недостаточно прав
- `404 Not Found` - Ресурс не найден
- `500 Internal Server Error` - Ошибка сервера

---

## Примечания

- Все эндпоинты, требующие аутентификации, должны включать JWT токен в заголовке `Authorization: Bearer {token}`
- Даты возвращаются в формате ISO 8601
- UUID используется для всех ID
- Pagination будет добавлен в следующих версиях

