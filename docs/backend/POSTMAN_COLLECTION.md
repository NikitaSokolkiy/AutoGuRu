# 📮 Postman Collection для АвтоГуру API

## Содержание

- [Настройка Postman](#настройка-postman)
- [Переменные окружения](#переменные-окружения)
- [Коллекция запросов](#коллекция-запросов)
- [Автоматизация](#автоматизация)

---

## Настройка Postman

### Шаг 1: Создайте окружение

1. Откройте Postman
2. Нажмите на "Environments" (значок глаза справа вверху)
3. Создайте новое окружение "АвтоГуру Local"
4. Добавьте переменные:

| Variable    | Initial Value                | Current Value                |
| ----------- | ---------------------------- | ---------------------------- |
| `baseUrl`   | `http://localhost:4000`      | `http://localhost:4000`      |
| `apiUrl`    | `{{baseUrl}}/api`            | `{{baseUrl}}/api`            |
| `token`     | (оставить пустым)            | (оставить пустым)            |
| `userId`    | (оставить пустым)            | (оставить пустым)            |
| `postId`    | (оставить пустым)            | (оставить пустым)            |

### Шаг 2: Выберите окружение

В правом верхнем углу выберите "АвтоГуру Local"

---

## Переменные окружения

### Автоматическое обновление токена

Для автоматического сохранения токена после входа/регистрации добавьте в раздел **Tests** следующий скрипт:

```javascript
// Сохранение токена после успешной регистрации/входа
const response = pm.response.json();

if (response.success && response.data && response.data.token) {
  pm.environment.set("token", response.data.token);
  console.log("✅ Token saved:", response.data.token.substring(0, 20) + "...");
}

if (response.data && response.data.user) {
  pm.environment.set("userId", response.data.user.id);
  console.log("✅ User ID saved:", response.data.user.id);
}
```

### Автоматическое сохранение ID ресурсов

Добавьте в **Tests** для запросов создания ресурсов:

```javascript
// Для создания поста
const response = pm.response.json();
if (response.success && response.data && response.data.id) {
  pm.environment.set("postId", response.data.id);
  console.log("✅ Post ID saved:", response.data.id);
}
```

---

## Коллекция запросов

### 📁 1. Health Check

#### 1.1. Server Health

```
GET {{apiUrl}}/health
```

**Response:**
```json
{
  "success": true,
  "message": "Server is running 🚀"
}
```

#### 1.2. Database Health

```
GET {{apiUrl}}/health/db
```

**Response:**
```json
{
  "success": true,
  "message": "Database connected ✅",
  "time": {
    "now": "2024-01-15T10:30:00.000Z"
  }
}
```

---

### 📁 2. Authentication

#### 2.1. Регистрация пользователя

```
POST {{apiUrl}}/auth/register
Content-Type: application/json
```

**Body (raw JSON):**
```json
{
  "name": "Иван Петров",
  "email": "ivan@example.com",
  "password": "secure123"
}
```

**Tests:**
```javascript
const response = pm.response.json();
if (response.success && response.data.token) {
  pm.environment.set("token", response.data.token);
  pm.environment.set("userId", response.data.user.id);
}
pm.test("Status is 201", () => pm.response.to.have.status(201));
pm.test("Token is present", () => pm.expect(response.data.token).to.exist);
```

#### 2.2. Вход

```
POST {{apiUrl}}/auth/login
Content-Type: application/json
```

**Body (raw JSON):**
```json
{
  "email": "ivan@example.com",
  "password": "secure123"
}
```

**Tests:** (тот же скрипт, что и для регистрации)

#### 2.3. Получить профиль

```
GET {{apiUrl}}/auth/me
Authorization: Bearer {{token}}
```

**Tests:**
```javascript
pm.test("Status is 200", () => pm.response.to.have.status(200));
pm.test("User data exists", () => {
  const response = pm.response.json();
  pm.expect(response.data).to.have.property('email');
});
```

#### 2.4. Обновить профиль

```
PUT {{apiUrl}}/auth/profile
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body (raw JSON):**
```json
{
  "name": "Иван Александрович",
  "email": "newemail@example.com"
}
```

#### 2.5. Изменить пароль

```
PUT {{apiUrl}}/auth/password
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body (raw JSON):**
```json
{
  "currentPassword": "secure123",
  "newPassword": "newsecure456"
}
```

---

### 📁 3. Posts

#### 3.1. Получить все посты

```
GET {{apiUrl}}/posts?page=1&limit=10
```

**Query Params:**
- `page`: 1
- `limit`: 10
- `search`: (опционально)
- `node`: (опционально: engine, transmission, brakes, etc.)
- `brand`: (опционально)
- `model`: (опционально)
- `sort`: createdAt (по умолчанию)
- `order`: DESC (по умолчанию)

#### 3.2. Получить пост по ID

```
GET {{apiUrl}}/posts/{{postId}}
```

#### 3.3. Создать пост

```
POST {{apiUrl}}/posts
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body (raw JSON):**
```json
{
  "title": "Проблема с двигателем",
  "body": "После замены масла появился стук в двигателе на холостых оборотах. Масло залил 5W-40, рекомендованное производителем. Пробег 120000 км.",
  "node": "engine",
  "symptoms": ["стук", "шум", "вибрация"],
  "car_id": 1,
  "tags": ["двигатель", "масло", "диагностика"]
}
```

**Tests:**
```javascript
const response = pm.response.json();
if (response.success && response.data && response.data.id) {
  pm.environment.set("postId", response.data.id);
}
pm.test("Status is 201", () => pm.response.to.have.status(201));
```

#### 3.4. Обновить пост

```
PUT {{apiUrl}}/posts/{{postId}}
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body (raw JSON):**
```json
{
  "title": "Проблема с двигателем (обновлено)",
  "body": "Обновленное описание проблемы..."
}
```

#### 3.5. Удалить пост

```
DELETE {{apiUrl}}/posts/{{postId}}
Authorization: Bearer {{token}}
```

#### 3.6. Добавить комментарий

```
POST {{apiUrl}}/posts/{{postId}}/comments
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body (raw JSON):**
```json
{
  "body": "У меня была похожая проблема. Помогла замена масляного фильтра."
}
```

#### 3.7. Оценить пост

```
POST {{apiUrl}}/posts/{{postId}}/rate
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body (raw JSON):**
```json
{
  "rating": 5
}
```

#### 3.8. Получить рейтинг поста

```
GET {{apiUrl}}/posts/{{postId}}/rating
```

---

### 📁 4. Issues

#### 4.1. Получить все проблемы

```
GET {{apiUrl}}/issues?page=1&limit=10
```

**Query Params:**
- `page`: 1
- `limit`: 10
- `search`: (опционально)
- `brand`: (опционально)
- `model`: (опционально)
- `node`: (опционально)
- `confirmed`: (опционально: true/false)
- `source`: (опционально: manual, ai)

#### 4.2. Поиск проблем

```
GET {{apiUrl}}/issues/search?symptoms=стук&brand=Toyota
```

**Query Params:**
- `symptoms`: стук
- `brand`: Toyota
- `model`: (опционально)
- `node`: (опционально)

#### 4.3. Создать проблему

```
POST {{apiUrl}}/issues
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body (raw JSON):**
```json
{
  "symptoms": "Шум в АКПП",
  "diagnosis": "Износ фрикционных дисков",
  "solution": "Замена дисков и масла",
  "brand": "Toyota",
  "model": "Camry",
  "year_from": 2010,
  "year_to": 2015,
  "node": "transmission",
  "frequency_percent": 15.5,
  "confirmed": false,
  "source": "manual"
}
```

#### 4.4. Обновить проблему

```
PUT {{apiUrl}}/issues/1
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body (raw JSON):**
```json
{
  "confirmed": true,
  "frequency_percent": 18.2
}
```

#### 4.5. Удалить проблему (Admin only)

```
DELETE {{apiUrl}}/issues/1
Authorization: Bearer {{token}}
```

---

### 📁 5. Statistics

#### 5.1. Dashboard статистика

```
GET {{apiUrl}}/stats/dashboard
Authorization: Bearer {{token}}
```

#### 5.2. Топ проблем

```
GET {{apiUrl}}/stats/top-issues?limit=10
```

**Query Params:**
- `limit`: 10
- `brand`: (опционально)
- `node`: (опционально)

#### 5.3. Тренды проблем

```
GET {{apiUrl}}/stats/trends?days=30
```

**Query Params:**
- `days`: 30

#### 5.4. Статистика по бренду

```
GET {{apiUrl}}/stats/brand/Toyota
```

---

### 📁 6. AI Service

#### 6.1. Проверка здоровья AI

```
GET {{apiUrl}}/ai/health
```

#### 6.2. Предсказание проблемы

```
POST {{apiUrl}}/ai/predict
Content-Type: application/json
```

**Body (raw JSON):**
```json
{
  "symptoms": "Стук в двигателе, вибрация на холостых",
  "brand": "Toyota",
  "model": "Camry",
  "year": 2015,
  "mileage": 120000,
  "engine": "2.5L"
}
```

#### 6.3. Найти похожие кейсы

```
GET {{apiUrl}}/ai/similar?symptoms=стук&brand=Toyota&limit=5
```

**Query Params:**
- `symptoms`: стук
- `brand`: Toyota
- `model`: (опционально)
- `limit`: 5

#### 6.4. Добавить данные для обучения

```
POST {{apiUrl}}/ai/train
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body (raw JSON):**
```json
{
  "symptoms": "Стук в двигателе",
  "brand": "Toyota",
  "model": "Camry",
  "year": 2015,
  "engine": "2.5L",
  "mileage": 120000,
  "predicted_issue": "Износ распредвала",
  "actual_issue": "Износ распредвала",
  "probability": 0.85
}
```

#### 6.5. Получить данные обучения (Admin only)

```
GET {{apiUrl}}/ai/training-data?page=1&limit=20
Authorization: Bearer {{token}}
```

#### 6.6. Подтвердить данные обучения (Admin only)

```
PUT {{apiUrl}}/ai/training-data/1/verify
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body (raw JSON):**
```json
{
  "verified": true,
  "actual_issue": "Износ распредвала"
}
```

---

### 📁 7. Admin Panel

#### 7.1. Dashboard

```
GET {{apiUrl}}/admin/dashboard
Authorization: Bearer {{token}}
```

#### 7.2. Расширенная статистика

```
GET {{apiUrl}}/admin/stats
Authorization: Bearer {{token}}
```

#### 7.3. Получить всех пользователей

```
GET {{apiUrl}}/admin/users?page=1&limit=20
Authorization: Bearer {{token}}
```

#### 7.4. Изменить роль пользователя

```
PUT {{apiUrl}}/admin/users/{{userId}}/role
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body (raw JSON):**
```json
{
  "role": "ADMIN"
}
```

#### 7.5. Удалить пользователя

```
DELETE {{apiUrl}}/admin/users/{{userId}}
Authorization: Bearer {{token}}
```

#### 7.6. Получить посты на модерации

```
GET {{apiUrl}}/admin/posts/pending?page=1&limit=10
Authorization: Bearer {{token}}
```

#### 7.7. Модерировать пост

```
PUT {{apiUrl}}/admin/posts/{{postId}}/moderate
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body (raw JSON):**
```json
{
  "approved": true,
  "reason": "Качественный контент"
}
```

#### 7.8. Удалить пост (Admin)

```
DELETE {{apiUrl}}/admin/posts/{{postId}}
Authorization: Bearer {{token}}
```

#### 7.9. Удалить комментарий

```
DELETE {{apiUrl}}/admin/comments/5
Authorization: Bearer {{token}}
```

---

## Автоматизация

### Pre-request Script (глобальный)

Добавьте в настройки коллекции:

```javascript
// Проверка наличия токена для защищенных маршрутов
if (pm.request.headers.has('Authorization')) {
  const token = pm.environment.get('token');
  if (!token) {
    console.warn('⚠️ Token not found. Please login first.');
  }
}
```

### Tests Script (глобальный)

```javascript
// Автоматические проверки для всех запросов
pm.test("Response time is less than 2000ms", () => {
  pm.expect(pm.response.responseTime).to.be.below(2000);
});

pm.test("Response has success property", () => {
  const response = pm.response.json();
  pm.expect(response).to.have.property('success');
});

// Логирование ошибок
if (pm.response.code >= 400) {
  console.error("❌ Error:", pm.response.json().message);
}
```

---

## Импорт в Postman

### Вариант 1: Через файл

Создайте файл `autoguru.postman_collection.json` с содержимым коллекции (экспортируйте из Postman).

### Вариант 2: Через URL

Опубликуйте коллекцию и используйте публичную ссылку.

---

## Workflow для тестирования

### Базовый сценарий

1. **Health Check** → Проверка работы сервера
2. **Register** → Регистрация пользователя (токен сохраняется автоматически)
3. **Get Profile** → Проверка токена
4. **Create Post** → Создание поста (ID сохраняется)
5. **Get Posts** → Получение всех постов
6. **Get Post by ID** → Получение конкретного поста
7. **Add Comment** → Добавление комментария
8. **Rate Post** → Оценка поста

### Сценарий администратора

1. **Login as Admin** → Вход как администратор
2. **Admin Dashboard** → Просмотр статистики
3. **Get Pending Posts** → Посты на модерации
4. **Moderate Post** → Модерация поста
5. **Change User Role** → Изменение роли пользователя
6. **Delete User** → Удаление пользователя

---

## Советы

1. **Используйте переменные** для всех ID и токенов
2. **Создайте отдельные окружения** для dev, staging, production
3. **Используйте папки** для группировки запросов
4. **Добавьте описания** к каждому запросу
5. **Сохраняйте примеры ответов** для документации
6. **Используйте Tests** для автоматической проверки

---

**АвтоГуру Team © 2024**

