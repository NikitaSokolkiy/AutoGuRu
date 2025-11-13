# 🔐 Руководство по аутентификации и авторизации АвтоГуру

## Содержание

- [Обзор](#обзор)
- [JWT токены](#jwt-токены)
- [Регистрация пользователя](#регистрация-пользователя)
- [Вход пользователя](#вход-пользователя)
- [Получение профиля](#получение-профиля)
- [Обновление профиля](#обновление-профиля)
- [Изменение пароля](#изменение-пароля)
- [Защищенные маршруты](#защищенные-маршруты)
- [Роли пользователей](#роли-пользователей)
- [Примеры запросов](#примеры-запросов)

---

## Обзор

Система аутентификации АвтоГуру использует **JWT (JSON Web Tokens)** для безопасного управления сессиями пользователей.

### Основные возможности:

- ✅ Регистрация с автоматической генерацией токена
- ✅ Вход с проверкой пароля (bcrypt)
- ✅ JWT токены с истечением срока действия (7 дней по умолчанию)
- ✅ Разграничение прав доступа по ролям (USER, ADMIN)
- ✅ Защита маршрутов с помощью middleware
- ✅ Обновление профиля и смена пароля

---

## JWT токены

### Структура токена

JWT токен содержит следующие данные:

```json
{
  "id": 1,
  "email": "user@example.com",
  "role": "USER",
  "iat": 1234567890,
  "exp": 1234999999
}
```

### Настройки в `.env`

```env
JWT_SECRET=super_secret_autoguru_key_change_in_production
JWT_EXPIRES_IN=7d
```

### Использование токена

Токен передается в заголовке `Authorization`:

```
Authorization: Bearer <ваш_JWT_токен>
```

---

## Регистрация пользователя

### Endpoint

```
POST /api/auth/register
```

### Тело запроса

```json
{
  "name": "Иван Петров",
  "email": "ivan@example.com",
  "password": "secure123"
}
```

### Ответ (201 Created)

```json
{
  "success": true,
  "message": "Регистрация успешна",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Иван Петров",
      "email": "ivan@example.com",
      "role": "USER",
      "created_at": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

### Пример cURL

```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Иван Петров",
    "email": "ivan@example.com",
    "password": "secure123"
  }'
```

---

## Вход пользователя

### Endpoint

```
POST /api/auth/login
```

### Тело запроса

```json
{
  "email": "ivan@example.com",
  "password": "secure123"
}
```

### Ответ (200 OK)

```json
{
  "success": true,
  "message": "Вход выполнен успешно",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Иван Петров",
      "email": "ivan@example.com",
      "role": "USER",
      "created_at": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

### Пример cURL

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ivan@example.com",
    "password": "secure123"
  }'
```

---

## Получение профиля

### Endpoint

```
GET /api/auth/me
```

### Заголовки

```
Authorization: Bearer <ваш_токен>
```

### Ответ (200 OK)

```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Иван Петров",
    "email": "ivan@example.com",
    "role": "USER",
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z"
  }
}
```

### Пример cURL

```bash
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl -X GET http://localhost:4000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

---

## Обновление профиля

### Endpoint

```
PUT /api/auth/profile
```

### Заголовки

```
Authorization: Bearer <ваш_токен>
Content-Type: application/json
```

### Тело запроса

```json
{
  "name": "Иван Александрович",
  "email": "newemail@example.com"
}
```

### Ответ (200 OK)

```json
{
  "success": true,
  "message": "Профиль обновлен",
  "data": {
    "id": 1,
    "name": "Иван Александрович",
    "email": "newemail@example.com",
    "role": "USER"
  }
}
```

### Пример cURL

```bash
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl -X PUT http://localhost:4000/api/auth/profile \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Иван Александрович",
    "email": "newemail@example.com"
  }'
```

---

## Изменение пароля

### Endpoint

```
PUT /api/auth/password
```

### Заголовки

```
Authorization: Bearer <ваш_токен>
Content-Type: application/json
```

### Тело запроса

```json
{
  "currentPassword": "secure123",
  "newPassword": "newsecure456"
}
```

### Ответ (200 OK)

```json
{
  "success": true,
  "message": "Пароль изменен успешно"
}
```

### Пример cURL

```bash
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl -X PUT http://localhost:4000/api/auth/password \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "currentPassword": "secure123",
    "newPassword": "newsecure456"
  }'
```

---

## Защищенные маршруты

### Типы защиты

#### 1. **Требуется авторизация**

Маршруты, доступные только авторизованным пользователям:

```javascript
router.post('/posts', authenticate, createPost);
```

#### 2. **Требуется роль администратора**

Маршруты только для администраторов:

```javascript
router.delete('/posts/:id', authenticate, requireAdmin, deletePost);
```

#### 3. **Требуется определенная роль**

Маршруты для конкретных ролей:

```javascript
router.put('/posts/:id', authenticate, authorize(['ADMIN', 'MODERATOR']), updatePost);
```

#### 4. **Опциональная авторизация**

Маршруты, которые работают и без авторизации, но изменяют поведение при наличии токена:

```javascript
router.get('/posts', optionalAuth, getAllPosts);
```

---

## Роли пользователей

### Доступные роли

| Роль    | Описание                                    | Права доступа                              |
| ------- | ------------------------------------------- | ------------------------------------------ |
| `USER`  | Обычный пользователь                        | Создание постов, комментариев, рейтингов   |
| `ADMIN` | Администратор                               | Полный доступ ко всем функциям, модерация  |

### Изменение роли

Только администратор может изменить роль пользователя:

```
PUT /api/admin/users/:id/role
Authorization: Bearer <admin_token>

{
  "role": "ADMIN"
}
```

---

## Примеры запросов

### Пример 1: Регистрация → Создание поста

```bash
# Шаг 1: Регистрация
RESPONSE=$(curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Алексей",
    "email": "alex@example.com",
    "password": "mypassword"
  }')

# Извлекаем токен
TOKEN=$(echo $RESPONSE | jq -r '.data.token')

# Шаг 2: Создание поста
curl -X POST http://localhost:4000/api/posts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Проблема с двигателем",
    "body": "После замены масла появился стук",
    "node": "engine",
    "symptoms": ["стук", "вибрация"]
  }'
```

### Пример 2: Вход → Получение профиля

```bash
# Шаг 1: Вход
RESPONSE=$(curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alex@example.com",
    "password": "mypassword"
  }')

TOKEN=$(echo $RESPONSE | jq -r '.data.token')

# Шаг 2: Получение профиля
curl -X GET http://localhost:4000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

### Пример 3: Администраторские функции

```bash
# Вход как админ
RESPONSE=$(curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@autoguru.ru",
    "password": "admin123"
  }')

ADMIN_TOKEN=$(echo $RESPONSE | jq -r '.data.token')

# Получение статистики админки
curl -X GET http://localhost:4000/api/admin/dashboard \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# Модерация поста
curl -X PUT http://localhost:4000/api/admin/posts/1/moderate \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "approved": true
  }'

# Удаление пользователя
curl -X DELETE http://localhost:4000/api/admin/users/5 \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

---

## Обработка ошибок

### Типичные ошибки аутентификации

#### 401 Unauthorized - Токен отсутствует

```json
{
  "success": false,
  "message": "Токен не предоставлен"
}
```

#### 401 Unauthorized - Токен недействителен

```json
{
  "success": false,
  "message": "Неверный токен"
}
```

#### 401 Unauthorized - Токен истек

```json
{
  "success": false,
  "message": "Токен истек"
}
```

#### 403 Forbidden - Недостаточно прав

```json
{
  "success": false,
  "message": "Доступ запрещен. Требуются права администратора"
}
```

#### 409 Conflict - Email уже существует

```json
{
  "success": false,
  "message": "Пользователь с таким email уже существует"
}
```

---

## Тестирование в Postman

### Настройка переменных окружения

Создайте окружение `АвтоГуру Local` с переменными:

```
baseUrl: http://localhost:4000
token: (оставить пустым, будет заполнено автоматически)
```

### Автоматическое сохранение токена

В тесте регистрации/входа добавьте скрипт:

```javascript
// В разделе Tests
const response = pm.response.json();
if (response.success && response.data.token) {
  pm.environment.set("token", response.data.token);
}
```

### Использование токена в запросах

В заголовках запроса:

```
Authorization: Bearer {{token}}
```

---

## Безопасность

### Рекомендации

1. **В production обязательно измените `JWT_SECRET`**
   ```env
   JWT_SECRET=very_long_random_string_at_least_32_characters
   ```

2. **Используйте HTTPS** для всех запросов

3. **Ограничьте срок действия токена**
   - Для мобильных приложений: 30 дней
   - Для веб-приложений: 7 дней
   - Для критичных операций: 1 час

4. **Не храните токены в localStorage** (используйте httpOnly cookies)

5. **Реализуйте refresh tokens** для автоматического обновления

6. **Логируйте все попытки входа** для аудита

---

## Middleware

### 1. `authenticate`

Проверяет наличие и валидность JWT токена.

```javascript
import { authenticate } from '../middlewares/auth.js';

router.get('/profile', authenticate, getProfile);
```

### 2. `requireAdmin`

Требует роль `ADMIN`.

```javascript
import { authenticate, requireAdmin } from '../middlewares/auth.js';

router.delete('/users/:id', authenticate, requireAdmin, deleteUser);
```

### 3. `authorize(roles)`

Требует одну из указанных ролей.

```javascript
import { authenticate, authorize } from '../middlewares/auth.js';

router.put('/posts/:id', authenticate, authorize(['ADMIN', 'MODERATOR']), updatePost);
```

### 4. `optionalAuth`

Опциональная авторизация - не требует токен, но добавляет `req.user` если токен валиден.

```javascript
import { optionalAuth } from '../middlewares/auth.js';

router.get('/posts', optionalAuth, getAllPosts);
// В контроллере можно проверить: if (req.user) { ... }
```

---

## FAQ

### Как создать первого администратора?

Вручную обновите роль в базе данных:

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'admin@autoguru.ru';
```

### Как обновить токен без повторного входа?

В текущей версии токены обновляются только при входе. Для автоматического обновления реализуйте систему refresh tokens.

### Можно ли использовать несколько ролей?

Да, используйте middleware `authorize()`:

```javascript
router.put('/posts/:id', authenticate, authorize(['ADMIN', 'MODERATOR']), updatePost);
```

### Как проверить токен в контроллере?

После middleware `authenticate` объект `req.user` содержит данные пользователя:

```javascript
export const getProfile = (req, res) => {
  console.log(req.user.id);    // ID пользователя
  console.log(req.user.email); // Email пользователя
  console.log(req.user.role);  // Роль пользователя
  
  res.json({ user: req.user });
};
```

---

## Заключение

Система аутентификации АвтоГуру обеспечивает:

- ✅ Безопасное хранение паролей (bcrypt)
- ✅ Валидация данных
- ✅ JWT токены с истечением срока
- ✅ Разграничение доступа по ролям
- ✅ Гибкие middleware для защиты маршрутов

Для более детальной информации см. [API_DOCUMENTATION.md](./API_DOCUMENTATION.md).

---

**АвтоГуру Team © 2024**

