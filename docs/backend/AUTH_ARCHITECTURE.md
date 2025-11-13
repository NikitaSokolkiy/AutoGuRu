# 🏗️ Архитектура системы аутентификации АвтоГуру

## Обзор

Схема JWT аутентификации и авторизации в АвтоГуру Backend API.

---

## 📊 Диаграмма потока аутентификации

```
┌─────────────┐
│   CLIENT    │
│  (Frontend) │
└──────┬──────┘
       │
       │ 1. POST /api/auth/register
       │    { name, email, password }
       ▼
┌─────────────────────────────────────────────┐
│        EXPRESS SERVER (index.js)            │
│  ┌─────────────────────────────────────┐   │
│  │     CORS + JSON Parser              │   │
│  └────────────┬────────────────────────┘   │
│               │                             │
│  ┌────────────▼────────────────────────┐   │
│  │  requestLogger (dev mode)           │   │
│  │  - Логирует запрос                  │   │
│  │  - IP, метод, URL                   │   │
│  └────────────┬────────────────────────┘   │
│               │                             │
│  ┌────────────▼────────────────────────┐   │
│  │   ROUTE: /api/auth/*                │   │
│  │   (routes/auth.js)                  │   │
│  └────────────┬────────────────────────┘   │
└───────────────┼─────────────────────────────┘
                │
                │ 2. Маршрут передает в контроллер
                ▼
┌─────────────────────────────────────────────┐
│   CONTROLLER: authController.js             │
│  ┌─────────────────────────────────────┐   │
│  │  register(req, res, next)           │   │
│  │  1. Валидация данных                │   │
│  │  2. Проверка уникальности email     │   │
│  │  3. Хэширование пароля (bcrypt)     │   │
│  │  4. Создание пользователя в БД      │   │
│  │  5. Генерация JWT токена            │   │
│  │  6. Возврат { token, user }         │   │
│  └─────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
                │
                │ 3. Возврат токена
                ▼
┌─────────────┐
│   CLIENT    │
│  Сохраняет  │
│  JWT токен  │
│ localStorage│
└──────┬──────┘
       │
       │ 4. GET /api/posts
       │    Authorization: Bearer TOKEN
       ▼
┌─────────────────────────────────────────────┐
│        EXPRESS SERVER                       │
│  ┌─────────────────────────────────────┐   │
│  │  authenticate middleware            │   │
│  │  (middlewares/auth.js)              │   │
│  │  ┌─────────────────────────────┐   │   │
│  │  │ 1. Извлечь токен из заголов.│   │   │
│  │  │ 2. Проверить подпись (JWT)  │   │   │
│  │  │ 3. Декодировать payload     │   │   │
│  │  │ 4. Загрузить user из БД     │   │   │
│  │  │ 5. Добавить req.user        │   │   │
│  │  └─────────────────────────────┘   │   │
│  └────────────┬────────────────────────┘   │
│               │                             │
│  ┌────────────▼────────────────────────┐   │
│  │  requireAdmin или authorize         │   │
│  │  (если требуется проверка роли)     │   │
│  └────────────┬────────────────────────┘   │
│               │                             │
│  ┌────────────▼────────────────────────┐   │
│  │  CONTROLLER: getAllPosts()          │   │
│  │  - Получает данные из БД            │   │
│  │  - Возвращает ответ                 │   │
│  └─────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
                │
                │ 5. Возврат данных
                ▼
┌─────────────┐
│   CLIENT    │
│  Отображает │
│   данные    │
└─────────────┘
```

---

## 🔐 JWT Token Structure

```
┌──────────────────────────────────────────────────────────┐
│                       JWT TOKEN                          │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  Header                                                  │
│  ┌────────────────────────────────────────────────┐     │
│  │ {                                              │     │
│  │   "alg": "HS256",                              │     │
│  │   "typ": "JWT"                                 │     │
│  │ }                                              │     │
│  └────────────────────────────────────────────────┘     │
│                                                          │
│  Payload                                                 │
│  ┌────────────────────────────────────────────────┐     │
│  │ {                                              │     │
│  │   "id": 1,                                     │     │
│  │   "email": "user@example.com",                 │     │
│  │   "role": "USER",                              │     │
│  │   "iat": 1234567890,  // Issued at            │     │
│  │   "exp": 1234999999   // Expires at           │     │
│  │ }                                              │     │
│  └────────────────────────────────────────────────┘     │
│                                                          │
│  Signature                                               │
│  ┌────────────────────────────────────────────────┐     │
│  │ HMAC-SHA256(                                   │     │
│  │   base64(header) + "." + base64(payload),      │     │
│  │   JWT_SECRET                                   │     │
│  │ )                                              │     │
│  └────────────────────────────────────────────────┘     │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

---

## 🧩 Компоненты системы

### 1. Middleware Layer

```
┌────────────────────────────────────────────────────────┐
│                   MIDDLEWARES                          │
├────────────────────────────────────────────────────────┤
│                                                        │
│  ┌──────────────────────────────────────────────┐     │
│  │  authenticate                                │     │
│  │  - Проверяет JWT токен                       │     │
│  │  - Добавляет req.user                        │     │
│  │  - Используется: Все защищенные маршруты     │     │
│  └──────────────────────────────────────────────┘     │
│                                                        │
│  ┌──────────────────────────────────────────────┐     │
│  │  requireAdmin                                │     │
│  │  - Проверяет роль === 'ADMIN'                │     │
│  │  - Используется: Админ-панель                │     │
│  └──────────────────────────────────────────────┘     │
│                                                        │
│  ┌──────────────────────────────────────────────┐     │
│  │  authorize(roles)                            │     │
│  │  - Проверяет роль в массиве                  │     │
│  │  - Используется: Гибкая проверка ролей       │     │
│  └──────────────────────────────────────────────┘     │
│                                                        │
│  ┌──────────────────────────────────────────────┐     │
│  │  requireOwnership(key)                       │     │
│  │  - Проверяет владение ресурсом               │     │
│  │  - Используется: Редактирование/удаление     │     │
│  └──────────────────────────────────────────────┘     │
│                                                        │
│  ┌──────────────────────────────────────────────┐     │
│  │  optionalAuth                                │     │
│  │  - Добавляет req.user если токен есть        │     │
│  │  - Используется: Персонализация публичных    │     │
│  └──────────────────────────────────────────────┘     │
│                                                        │
│  ┌──────────────────────────────────────────────┐     │
│  │  requestLogger                               │     │
│  │  - Логирует HTTP запросы                     │     │
│  │  - Используется: Development режим           │     │
│  └──────────────────────────────────────────────┘     │
│                                                        │
└────────────────────────────────────────────────────────┘
```

### 2. Routes Layer

```
┌────────────────────────────────────────────────────────┐
│                      ROUTES                            │
├────────────────────────────────────────────────────────┤
│                                                        │
│  /api/auth/*              PUBLIC                       │
│  ├─ POST /register        ✓                            │
│  ├─ POST /login           ✓                            │
│  ├─ GET  /me              authenticate                 │
│  ├─ PUT  /profile         authenticate                 │
│  └─ PUT  /password        authenticate                 │
│                                                        │
│  /api/posts/*             MIXED                        │
│  ├─ GET  /                optionalAuth                 │
│  ├─ GET  /:id             optionalAuth                 │
│  ├─ POST /                authenticate                 │
│  ├─ PUT  /:id             authenticate                 │
│  └─ DELETE /:id           authenticate                 │
│                                                        │
│  /api/issues/*            MIXED                        │
│  ├─ GET  /                public                       │
│  ├─ GET  /search          public                       │
│  ├─ POST /                authenticate                 │
│  ├─ PUT  /:id             authenticate + authorize     │
│  └─ DELETE /:id           authenticate + requireAdmin  │
│                                                        │
│  /api/admin/*             ADMIN ONLY                   │
│  ├─ GET  /dashboard       authenticate + requireAdmin  │
│  ├─ GET  /users           authenticate + requireAdmin  │
│  ├─ PUT  /users/:id/role  authenticate + requireAdmin  │
│  ├─ DELETE /users/:id     authenticate + requireAdmin  │
│  └─ PUT  /posts/:id/mod.  authenticate + requireAdmin  │
│                                                        │
│  /api/stats/*             MIXED                        │
│  ├─ GET  /dashboard       authenticate                 │
│  ├─ GET  /top-issues      public                       │
│  └─ GET  /                authenticate + requireAdmin  │
│                                                        │
│  /api/ai/*                MIXED                        │
│  ├─ GET  /health          public                       │
│  ├─ POST /predict         optionalAuth                 │
│  ├─ POST /train           authenticate                 │
│  └─ GET  /training-data   authenticate + requireAdmin  │
│                                                        │
└────────────────────────────────────────────────────────┘
```

### 3. Controllers Layer

```
┌────────────────────────────────────────────────────────┐
│                   CONTROLLERS                          │
├────────────────────────────────────────────────────────┤
│                                                        │
│  authController.js                                     │
│  ┌──────────────────────────────────────────────┐     │
│  │  register()     - Регистрация + JWT          │     │
│  │  login()        - Вход + JWT                 │     │
│  │  getCurrentUser() - Получить профиль         │     │
│  │  updateProfile()  - Обновить профиль         │     │
│  │  changePassword() - Изменить пароль          │     │
│  └──────────────────────────────────────────────┘     │
│                                                        │
│  postController.js                                     │
│  ┌──────────────────────────────────────────────┐     │
│  │  getAllPosts()  - Список постов              │     │
│  │  getPostById()  - Один пост                  │     │
│  │  createPost()   - Создать (req.user)         │     │
│  │  updatePost()   - Обновить (проверка влад.)  │     │
│  │  deletePost()   - Удалить (проверка влад.)   │     │
│  └──────────────────────────────────────────────┘     │
│                                                        │
│  adminController.js                                    │
│  ┌──────────────────────────────────────────────┐     │
│  │  getAdminDashboard() - Статистика            │     │
│  │  getAllUsers()       - Список пользователей  │     │
│  │  changeUserRole()    - Изменить роль         │     │
│  │  moderatePost()      - Модерировать пост     │     │
│  └──────────────────────────────────────────────┘     │
│                                                        │
└────────────────────────────────────────────────────────┘
```

---

## 🔄 Жизненный цикл запроса

### Пример: Создание поста авторизованным пользователем

```
1. CLIENT
   ┌────────────────────────────────────┐
   │ POST /api/posts                    │
   │ Headers:                           │
   │   Authorization: Bearer TOKEN      │
   │   Content-Type: application/json   │
   │ Body:                              │
   │   { title, body, node, symptoms }  │
   └────────────────────────────────────┘
                  ↓

2. SERVER: index.js
   ┌────────────────────────────────────┐
   │ CORS middleware                    │
   │ JSON parser                        │
   │ requestLogger (logs request)       │
   └────────────────────────────────────┘
                  ↓

3. ROUTER: routes/posts.js
   ┌────────────────────────────────────┐
   │ router.post('/',                   │
   │   authenticate,  ← MIDDLEWARE      │
   │   validatePost,                    │
   │   createPost                       │
   │ )                                  │
   └────────────────────────────────────┘
                  ↓

4. MIDDLEWARE: authenticate
   ┌────────────────────────────────────┐
   │ 1. Extract token from header       │
   │ 2. Verify signature with JWT_SECRET│
   │ 3. Decode payload                  │
   │    { id: 1, email, role }          │
   │ 4. Find user in DB by id           │
   │ 5. Attach to req.user              │
   │ 6. next()                          │
   └────────────────────────────────────┘
                  ↓

5. MIDDLEWARE: validatePost
   ┌────────────────────────────────────┐
   │ Validate request body              │
   │ Check required fields              │
   │ next()                             │
   └────────────────────────────────────┘
                  ↓

6. CONTROLLER: createPost
   ┌────────────────────────────────────┐
   │ 1. Extract data from req.body      │
   │ 2. Get author_id from req.user.id  │
   │ 3. Create post in database         │
   │    await Post.create({...})        │
   │ 4. Return response                 │
   │    res.json({ success, data })     │
   └────────────────────────────────────┘
                  ↓

7. RESPONSE to CLIENT
   ┌────────────────────────────────────┐
   │ 201 Created                        │
   │ {                                  │
   │   "success": true,                 │
   │   "data": {                        │
   │     "id": 5,                       │
   │     "title": "...",                │
   │     "author": { ... }              │
   │   }                                │
   │ }                                  │
   └────────────────────────────────────┘
```

---

## 🛡️ Матрица доступа

| Роль  | Регистрация | Вход | Создание постов | Редактирование своих | Удаление своих | Модерация | Удаление чужих | Админ-панель |
|-------|------------|------|----------------|---------------------|---------------|-----------|---------------|--------------|
| Guest | ✓          | ✓    | ✗              | ✗                   | ✗             | ✗         | ✗             | ✗            |
| USER  | ✗          | ✓    | ✓              | ✓                   | ✓             | ✗         | ✗             | ✗            |
| ADMIN | ✗          | ✓    | ✓              | ✓                   | ✓             | ✓         | ✓             | ✓            |

---

## 📂 Структура файлов

```
server/
├── src/
│   ├── middlewares/
│   │   ├── auth.js              ← JWT middleware
│   │   ├── requestLogger.js     ← Логирование
│   │   ├── errorHandler.js      ← Обработка ошибок
│   │   └── validator.js         ← Валидация данных
│   │
│   ├── controllers/
│   │   ├── authController.js    ← Регистрация, вход
│   │   ├── postController.js    ← Посты
│   │   ├── adminController.js   ← Админка
│   │   └── aiController.js      ← AI
│   │
│   ├── routes/
│   │   ├── auth.js              ← /api/auth/*
│   │   ├── posts.js             ← /api/posts/*
│   │   ├── admin.js             ← /api/admin/*
│   │   ├── issues.js            ← /api/issues/*
│   │   ├── ai.js                ← /api/ai/*
│   │   └── index.js             ← Главный роутер
│   │
│   ├── models/
│   │   ├── User.js              ← Модель пользователя
│   │   ├── Post.js              ← Модель поста
│   │   └── index.js             ← Sequelize init
│   │
│   └── index.js                 ← Express app
│
└── .env                         ← JWT_SECRET, DB_URL

docs/
├── AUTHENTICATION_GUIDE.md      ← Полное руководство
├── POSTMAN_COLLECTION.md        ← Тестирование
├── AUTH_IMPLEMENTATION_SUMMARY.md
├── AUTHENTICATION_QUICKSTART.md ← Быстрый старт
└── AUTH_ARCHITECTURE.md         ← Этот файл
```

---

## 🔑 Переменные окружения

```env
# JWT Configuration
JWT_SECRET=your_super_secret_key_at_least_32_characters
JWT_EXPIRES_IN=7d

# Server
NODE_ENV=development
PORT=4000

# Database
DATABASE_URL=postgres://user:pass@localhost:5432/autoguru

# Frontend
CLIENT_URL=http://localhost:5173
```

---

## 🚀 Использование

### 1. Регистрация

```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Ivan",
    "email": "ivan@example.com",
    "password": "password123"
  }'
```

### 2. Вход

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ivan@example.com",
    "password": "password123"
  }'
```

### 3. Использование токена

```bash
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl -X GET http://localhost:4000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

---

## 📖 Документация

- **[AUTHENTICATION_GUIDE.md](./AUTHENTICATION_GUIDE.md)** - Полное руководство
- **[POSTMAN_COLLECTION.md](./POSTMAN_COLLECTION.md)** - Postman коллекция
- **[AUTH_IMPLEMENTATION_SUMMARY.md](./AUTH_IMPLEMENTATION_SUMMARY.md)** - Технический отчет
- **[AUTHENTICATION_QUICKSTART.md](./AUTHENTICATION_QUICKSTART.md)** - Быстрый старт

---

**АвтоГуру Team © 2024**

