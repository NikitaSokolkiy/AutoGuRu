# 👨‍💼 Руководство по административной панели АвтоГуру

## Содержание

- [Обзор](#обзор)
- [Доступ к админ-панели](#доступ-к-админ-панели)
- [Dashboard](#dashboard)
- [Управление пользователями](#управление-пользователями)
- [Модерация постов](#модерация-постов)
- [Управление гайдами](#управление-гайдами)
- [Статистика](#статистика)
- [Примеры запросов](#примеры-запросов)

---

## Обзор

Административная панель АвтоГуру предоставляет полный контроль над системой:

- ✅ Управление пользователями (просмотр, изменение роли, удаление)
- ✅ Модерация пользовательских постов
- ✅ CRUD для официальных гайдов (PDF, ссылки)
- ✅ Расширенная статистика
- ✅ Удаление комментариев
- ✅ Автоматическое обновление статистики при одобрении постов

**Все эндпоинты требуют роль `ADMIN`!**

---

## Доступ к админ-панели

### Требования

1. **JWT токен** с ролью `ADMIN`
2. **Headers:**
   ```
   Authorization: Bearer <admin_token>
   ```

### Получение админ-токена

```bash
# Вход как администратор
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@autoguru.ru",
    "password": "password123"
  }'
```

**Ответ:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Admin",
      "email": "admin@autoguru.ru",
      "role": "ADMIN"
    }
  }
}
```

---

## Dashboard

### GET /api/admin/dashboard

Получить общую статистику и последние активности.

**Требуется:** Admin

**Ответ:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "total_users": 150,
      "total_posts": 320,
      "total_issues": 450,
      "total_cars": 180,
      "total_guides": 25,
      "pending_posts": 12
    },
    "recent_users": [
      {
        "id": 150,
        "name": "Иван Петров",
        "email": "ivan@example.com",
        "role": "USER",
        "created_at": "2024-10-30T10:30:00.000Z"
      }
      // ...
    ],
    "recent_posts": [
      {
        "id": 320,
        "title": "Замена масла",
        "author": { "name": "Иван Петров", "email": "ivan@example.com" },
        "car": { "brand": "Toyota", "model": "Camry" },
        "created_at": "2024-10-30T10:00:00.000Z"
      }
      // ...
    ]
  }
}
```

**cURL:**
```bash
ADMIN_TOKEN="your_admin_token"

curl -X GET http://localhost:4000/api/admin/dashboard \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

---

## Управление пользователями

### 1. GET /api/admin/users

Получить список всех пользователей.

**Query Parameters:**
- `page` - номер страницы (default: 1)
- `limit` - количество на странице (default: 20)
- `role` - фильтр по роли (`USER`, `ADMIN`)
- `search` - поиск по имени или email

**Пример:**
```bash
curl -X GET "http://localhost:4000/api/admin/users?page=1&limit=20&role=USER" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Ответ:**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": 5,
        "name": "Иван Петров",
        "email": "ivan@example.com",
        "role": "USER",
        "created_at": "2024-10-25T10:30:00.000Z"
      }
      // ...
    ],
    "pagination": {
      "total": 150,
      "page": 1,
      "limit": 20,
      "totalPages": 8
    }
  }
}
```

### 2. PUT /api/admin/users/:id/role

Изменить роль пользователя.

**Body:**
```json
{
  "role": "ADMIN"
}
```

**Пример:**
```bash
curl -X PUT http://localhost:4000/api/admin/users/5/role \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"role": "ADMIN"}'
```

**Ответ:**
```json
{
  "success": true,
  "message": "Роль пользователя изменена",
  "data": {
    "id": 5,
    "name": "Иван Петров",
    "email": "ivan@example.com",
    "role": "ADMIN"
  }
}
```

### 3. DELETE /api/admin/users/:id

Удалить пользователя.

**Пример:**
```bash
curl -X DELETE http://localhost:4000/api/admin/users/5 \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Ответ:**
```json
{
  "success": true,
  "message": "Пользователь удален"
}
```

---

## Модерация постов

### 1. GET /api/admin/posts/pending

Получить посты на модерации.

**Query Parameters:**
- `page` - номер страницы
- `limit` - количество на странице

**Пример:**
```bash
curl -X GET "http://localhost:4000/api/admin/posts/pending?page=1&limit=10" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Ответ:**
```json
{
  "success": true,
  "data": {
    "posts": [
      {
        "id": 45,
        "title": "Проблема с двигателем",
        "body": "Описание проблемы...",
        "node": "engine",
        "is_moderated": false,
        "author": {
          "id": 10,
          "name": "Иван Петров",
          "email": "ivan@example.com"
        },
        "car": {
          "brand": "Toyota",
          "model": "Camry",
          "year": 2015
        },
        "created_at": "2024-10-30T09:00:00.000Z"
      }
      // ...
    ],
    "pagination": {
      "total": 12,
      "page": 1,
      "limit": 10,
      "totalPages": 2
    }
  }
}
```

### 2. PUT /api/admin/posts/:id/moderate

Модерировать пост (одобрить или отклонить).

**Body:**
```json
{
  "approved": true,
  "reason": "Качественный контент" // опционально
}
```

**Одобрение поста:**
```bash
curl -X PUT http://localhost:4000/api/admin/posts/45/moderate \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "approved": true
  }'
```

**Ответ (одобрение):**
```json
{
  "success": true,
  "message": "Пост одобрен и статистика обновлена",
  "data": {
    "id": 45,
    "title": "Проблема с двигателем",
    "is_moderated": true
    // ...
  }
}
```

**Отклонение поста:**
```bash
curl -X PUT http://localhost:4000/api/admin/posts/45/moderate \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "approved": false,
    "reason": "Неинформативный контент"
  }'
```

**Ответ (отклонение):**
```json
{
  "success": true,
  "message": "Пост отклонен и удален"
}
```

**Важно:** При одобрении поста автоматически обновляется статистика поломок!

### 3. DELETE /api/admin/posts/:id

Удалить пост (без модерации).

```bash
curl -X DELETE http://localhost:4000/api/admin/posts/45 \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

### 4. DELETE /api/admin/comments/:id

Удалить комментарий.

```bash
curl -X DELETE http://localhost:4000/api/admin/comments/123 \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

---

## Управление гайдами

### 1. GET /api/admin/guides

Получить все гайды.

**Query Parameters:**
- `page` - номер страницы
- `limit` - количество на странице
- `brand` - фильтр по бренду
- `model` - фильтр по модели
- `search` - поиск по title/brand/model

**Пример:**
```bash
curl -X GET "http://localhost:4000/api/admin/guides?page=1&limit=20&brand=Toyota" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Ответ:**
```json
{
  "success": true,
  "data": {
    "guides": [
      {
        "id": 1,
        "title": "Руководство по ремонту Toyota Camry",
        "brand": "Toyota",
        "model": "Camry",
        "year_range": "2010-2015",
        "file_path": "/uploads/1234567890-manual.pdf",
        "url": null,
        "created_at": "2024-10-15T10:00:00.000Z"
      }
      // ...
    ],
    "pagination": {
      "total": 25,
      "page": 1,
      "limit": 20,
      "totalPages": 2
    }
  }
}
```

### 2. GET /api/admin/guides/:id

Получить один гайд по ID.

```bash
curl -X GET http://localhost:4000/api/admin/guides/1 \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

### 3. POST /api/admin/guides

Создать новый гайд с загрузкой PDF.

**Content-Type:** `multipart/form-data`

**Form Fields:**
- `file` - PDF файл (опционально)
- `title` - заголовок (обязательно)
- `brand` - бренд (опционально)
- `model` - модель (опционально)
- `year_range` - диапазон годов, например "2010-2015" (опционально)
- `url` - ссылка на внешний ресурс (опционально)

**Важно:** Должен быть указан либо `file`, либо `url`!

**Пример с файлом:**
```bash
curl -X POST http://localhost:4000/api/admin/guides \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -F "file=@/path/to/manual.pdf" \
  -F "title=Руководство по ремонту Toyota Camry" \
  -F "brand=Toyota" \
  -F "model=Camry" \
  -F "year_range=2010-2015"
```

**Пример с URL:**
```bash
curl -X POST http://localhost:4000/api/admin/guides \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -F "title=Официальный мануал Honda Civic" \
  -F "brand=Honda" \
  -F "model=Civic" \
  -F "year_range=2015-2020" \
  -F "url=https://honda.com/civic-manual.pdf"
```

**Ответ:**
```json
{
  "success": true,
  "message": "Гайд успешно создан",
  "data": {
    "id": 26,
    "title": "Руководство по ремонту Toyota Camry",
    "brand": "Toyota",
    "model": "Camry",
    "year_range": "2010-2015",
    "file_path": "/uploads/1730123456789-123456.pdf",
    "url": null,
    "created_at": "2024-10-30T12:00:00.000Z"
  }
}
```

### 4. PUT /api/admin/guides/:id

Обновить гайд (с возможностью загрузки нового PDF).

**Content-Type:** `multipart/form-data`

**Form Fields:** (все опциональны)
- `file` - новый PDF файл
- `title` - новый заголовок
- `brand` - новый бренд
- `model` - новая модель
- `year_range` - новый диапазон годов
- `url` - новая ссылка

**Пример:**
```bash
curl -X PUT http://localhost:4000/api/admin/guides/26 \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -F "file=@/path/to/new_manual.pdf" \
  -F "title=Обновленное руководство Toyota Camry"
```

**Ответ:**
```json
{
  "success": true,
  "message": "Гайд успешно обновлен",
  "data": {
    "id": 26,
    "title": "Обновленное руководство Toyota Camry",
    "file_path": "/uploads/1730123999999-987654.pdf",
    // ...
  }
}
```

**Важно:** При загрузке нового файла старый автоматически удаляется!

### 5. DELETE /api/admin/guides/:id

Удалить гайд (с удалением связанного файла).

```bash
curl -X DELETE http://localhost:4000/api/admin/guides/26 \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Ответ:**
```json
{
  "success": true,
  "message": "Гайд успешно удален"
}
```

---

## Публичный доступ к гайдам

Гайды также доступны публично (без аутентификации):

### GET /api/guides

Получить гайды (публичный доступ).

**Query Parameters:**
- `brand` - фильтр по бренду
- `model` - фильтр по модели
- `year` - фильтр по году

```bash
curl -X GET "http://localhost:4000/api/guides?brand=Toyota&model=Camry&year=2012"
```

### GET /api/guides/:id

Получить один гайд по ID (публичный доступ).

```bash
curl -X GET http://localhost:4000/api/guides/1
```

---

## Статистика

### GET /api/admin/stats

Получить расширенную статистику.

```bash
curl -X GET http://localhost:4000/api/admin/stats \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Ответ:**
```json
{
  "success": true,
  "data": {
    "users": [
      { "role": "USER", "count": 145 },
      { "role": "ADMIN", "count": 5 }
    ],
    "posts": {
      "total": 320,
      "moderated": 308,
      "pending": 12,
      "public": 300
    },
    "issues": {
      "total": 450,
      "confirmed": 380,
      "user_reported": 300,
      "ai_reported": 150
    }
  }
}
```

---

## Примеры запросов

### Postman Collection

#### Переменные окружения:
```
baseUrl: http://localhost:4000
adminToken: (сохраняется автоматически после входа)
```

#### Workflow: Модерация постов

1. **Вход как админ:**
   ```
   POST {{baseUrl}}/api/auth/login
   Body:
   {
     "email": "admin@autoguru.ru",
     "password": "password123"
   }
   ```
   
   **Tests:**
   ```javascript
   const response = pm.response.json();
   if (response.success && response.data.token) {
     pm.environment.set("adminToken", response.data.token);
   }
   ```

2. **Получить посты на модерации:**
   ```
   GET {{baseUrl}}/api/admin/posts/pending
   Authorization: Bearer {{adminToken}}
   ```

3. **Одобрить пост:**
   ```
   PUT {{baseUrl}}/api/admin/posts/45/moderate
   Authorization: Bearer {{adminToken}}
   Body:
   {
     "approved": true
   }
   ```

#### Workflow: Создание гайда

1. **Создать гайд с PDF:**
   ```
   POST {{baseUrl}}/api/admin/guides
   Authorization: Bearer {{adminToken}}
   Content-Type: multipart/form-data
   
   Form Data:
   - file: [select PDF file]
   - title: "Руководство Toyota Camry 2010-2015"
   - brand: "Toyota"
   - model: "Camry"
   - year_range: "2010-2015"
   ```

2. **Проверить публичный доступ:**
   ```
   GET {{baseUrl}}/api/guides?brand=Toyota&model=Camry
   (без токена)
   ```

---

## Обработка ошибок

### 401 Unauthorized - Токен отсутствует
```json
{
  "success": false,
  "message": "Токен не предоставлен"
}
```

### 403 Forbidden - Недостаточно прав
```json
{
  "success": false,
  "message": "Доступ запрещен. Требуются права администратора"
}
```

### 404 Not Found - Ресурс не найден
```json
{
  "success": false,
  "message": "Пост не найден"
}
```

### 400 Bad Request - Неверные данные
```json
{
  "success": false,
  "message": "Должен быть указан либо файл, либо URL"
}
```

---

## Безопасность

### Реализованные меры:

1. **Все маршруты защищены:**
   - `authenticate` - проверка JWT токена
   - `requireAdmin` - проверка роли ADMIN

2. **Защита от самоудаления:**
   - Админ не может удалить себя
   - Админ не может изменить свою роль

3. **Валидация данных:**
   - Проверка обязательных полей
   - Проверка типов файлов (только PDF для гайдов)
   - Ограничение размера файлов (10 МБ)

4. **Автоматическая очистка:**
   - При удалении гайда удаляются связанные файлы
   - При загрузке нового файла старый удаляется

---

## FAQ

### Как создать первого администратора?

Вручную обновите роль в базе данных:
```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'admin@autoguru.ru';
```

Или используйте seed-данные:
```bash
cd server && npm run seed
```

### Что происходит при одобрении поста?

1. Пост помечается как `is_moderated = true`
2. Автоматически обновляется статистика поломок для данного узла и модели авто
3. Логируется действие администратора

### Можно ли отменить модерацию поста?

Нет, модерация необратима. Отклоненный пост удаляется, одобренный остается в системе.

### Какие форматы файлов поддерживаются для гайдов?

Поддерживаются: PDF, DOC, DOCX (максимум 10 МБ).

---

**АвтоГуру Team © 2024**

