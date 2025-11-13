# 🌱 Руководство по Seed-данным проекта "АвтоГуру"

Полное руководство по работе с тестовыми данными для быстрого развертывания и тестирования системы.

---

## 📋 Содержание

1. [Быстрый старт](#быстрый-старт)
2. [Что включено](#что-включено)
3. [Методы загрузки](#методы-загрузки)
4. [Управление данными](#управление-данными)
5. [Тестовые аккаунты](#тестовые-аккаунты)
6. [Примеры использования](#примеры-использования)
7. [Troubleshooting](#troubleshooting)

---

## 🚀 Быстрый старт

### Минимальная последовательность команд:

```bash
# 1. Убедитесь, что база данных запущена
docker-compose up -d db

# 2. Примените миграции (если еще не применены)
docker exec -it autoguru_db psql -U autoguru_user -d autoguru -f /db/migrations/002_refactor_schema.sql

# 3. Загрузите seed-данные
cd server
npm run seed

# 4. Запустите сервер
npm run dev
```

**Готово!** 🎉 Теперь у вас есть полностью работающая система с тестовыми данными.

---

## 📊 Что включено

### 👥 Пользователи (8 записей)

| Имя | Email | Роль | Автомобили |
|-----|-------|------|------------|
| Администратор Системы | admin@autoguru.ru | ADMIN | 0 |
| Иван Механиков | ivan.mechanikov@gmail.com | USER | 2 |
| Анна Владимирова | anna.v@yandex.ru | USER | 2 |
| Дмитрий Петров | dima.petrov@mail.ru | USER | 1 |
| Ольга Смирнова | olga.sm@gmail.com | USER | 2 |
| Алексей Сервисов | alexey@service-center.ru | USER | 1 |
| Мария Автолюбитель | maria.auto@icloud.com | USER | 1 |
| Сергей Диагностов | sergey.diag@gmail.com | USER | 1 |

**Пароль для всех**: `password123`

---

### 🚗 Автомобили (10 записей)

Реалистичные модели с настоящими VIN-структурами:

- **Toyota Camry 2015** (125 тыс. км) - Иван
- **Nissan Qashqai 2019** (45 тыс. км) - Иван
- **Ford Focus 2012** (187 тыс. км) - Анна
- **Hyundai Solaris 2018** (80 тыс. км) - Анна
- **VW Polo 2017** (95 тыс. км) - Дмитрий
- **Renault Logan 2016** (110 тыс. км) - Ольга
- **Lada Vesta 2020** (35 тыс. км) - Ольга
- **Skoda Octavia 2018** (72 тыс. км) - Алексей
- **BMW 3 Series 2006** (215 тыс. км) - Мария
- **VW Tiguan 2014** (145 тыс. км) - Сергей

---

### 📝 Посты (10 записей)

Реальные кейсы ремонта с детальным описанием:

#### Двигатель (2 поста)
- Троит двигатель Toyota Camry на холодную
- Повышенный расход масла Nissan Qashqai

#### Подвеска (2 поста)
- Стук в передней подвеске Ford Focus
- Скрип передних амортизаторов Renault Logan

#### Трансмиссия (2 поста)
- Рывки при переключении АКПП Hyundai Solaris
- Шум при выжимании сцепления VW Polo

#### Тормоза (1 пост)
- Вибрация при торможении BMW 3

#### Электрика (2 поста)
- Ошибка системы ABS VW Tiguan
- Не работает стеклоподъемник Lada Vesta

#### Охлаждение (1 пост)
- Перегрев двигателя Skoda Octavia

Каждый пост содержит:
- ✅ Подробное описание проблемы
- ✅ Процесс диагностики
- ✅ Решение проблемы
- ✅ Стоимость ремонта
- ✅ Список симптомов
- ✅ Фотографии (пути к файлам)

---

### ⚙️ Поломки (15 записей)

- **10 подтвержденных пользователями** (вероятность 0.65-0.94)
- **5 предсказанных AI** (вероятность 0.58-0.88, не подтверждены)

---

### 📘 Руководства (13 записей)

- 10 специализированных руководств для конкретных моделей
- 3 общих руководства по ремонту

---

### 📊 Статистика (26 записей)

Агрегированные данные по узлам для каждой модели:

Примеры:
- Toyota Camry - двигатель: 24 случая, avg время 3.4ч, вероятность 0.85
- Ford Focus - подвеска: 32 случая, avg время 2.5ч, вероятность 0.86
- Renault Logan - подвеска: 45 случаев, avg время 2.2ч, вероятность 0.88

---

### 💬 Комментарии (10 записей)

Реальные обсуждения под популярными постами.

---

### ⭐ Оценки постов (17 записей)

Рейтинги от 4 до 5 звезд на популярные посты.

---

### 🤖 AI Training Data (18 записей)

Проверенные пары "симптомы → решение" для обучения модели машинного обучения.

---

## 🔧 Методы загрузки

### Метод 1: npm-команды (рекомендуется)

```bash
cd server

# Загрузка данных (только если база пустая)
npm run seed

# Принудительная загрузка (даже если данные есть)
npm run seed:force

# Очистка всех данных
npm run seed:clean
```

**Преимущества:**
- ✅ Автоопределение версии схемы
- ✅ Проверка существующих данных
- ✅ Красивый вывод в консоль
- ✅ Статистика после загрузки
- ✅ Обработка ошибок

---

### Метод 2: Прямой SQL

```bash
# Из контейнера PostgreSQL
docker exec -it autoguru_db psql -U autoguru_user -d autoguru -f /db/seed/seed_data.sql

# Локально (если PostgreSQL установлен)
psql -U autoguru_user -d autoguru -f db/seed/seed_data.sql
```

**Преимущества:**
- ✅ Быстрее (прямое выполнение SQL)
- ✅ Не требует Node.js

**Недостатки:**
- ❌ Нет проверок
- ❌ Нужно вручную указывать версию

---

### Метод 3: Docker Compose (автозагрузка)

Добавьте в `docker-compose.yml`:

```yaml
db:
  volumes:
    - ./db/seed/seed_data.sql:/docker-entrypoint-initdb.d/seed_data.sql
```

Теперь при первом запуске:

```bash
docker-compose up --build
```

Данные загрузятся автоматически.

**⚠️ Внимание**: Работает **только при первом создании** контейнера. Для повторной загрузки:

```bash
docker-compose down -v
docker-compose up --build
```

---

## 🎛️ Управление данными

### Просмотр загруженных данных

```sql
-- Подключиться к базе
docker exec -it autoguru_db psql -U autoguru_user -d autoguru

-- Общая статистика
SELECT 
  'users' as table_name, COUNT(*) as records FROM users
UNION ALL
SELECT 'cars', COUNT(*) FROM cars
UNION ALL
SELECT 'posts', COUNT(*) FROM posts
UNION ALL
SELECT 'issues', COUNT(*) FROM issues
UNION ALL
SELECT 'guides', COUNT(*) FROM guides
UNION ALL
SELECT 'stats', COUNT(*) FROM stats;

-- Пользователи
SELECT id, name, email, role FROM users;

-- Автомобили с владельцами
SELECT c.brand, c.model, c.year, u.name as owner 
FROM cars c 
JOIN users u ON c.user_id = u.id;

-- Посты с автором
SELECT p.title, u.name as author, p.node, p.created_at
FROM posts p
JOIN users u ON p.author_id = u.id
ORDER BY p.created_at DESC;
```

---

### Очистка данных

#### Полная очистка (npm)

```bash
cd server
npm run seed:clean
```

#### Выборочная очистка (SQL)

```sql
-- Удалить только комментарии
TRUNCATE TABLE comments RESTART IDENTITY CASCADE;

-- Удалить посты (удалятся связанные поломки и комментарии)
TRUNCATE TABLE posts RESTART IDENTITY CASCADE;

-- Удалить пользователей (удалится всё связанное)
TRUNCATE TABLE users RESTART IDENTITY CASCADE;
```

---

### Обновление данных

Если нужно изменить существующие данные:

```sql
-- Изменить email пользователя
UPDATE users 
SET email = 'newemail@example.com' 
WHERE id = 2;

-- Увеличить пробег автомобиля
UPDATE cars 
SET mileage = mileage + 5000 
WHERE id = 1;

-- Подтвердить предсказание AI
UPDATE issues 
SET confirmed = TRUE, source = 'user' 
WHERE id = 11 AND source = 'ai';
```

---

## 🔑 Тестовые аккаунты

### Администратор

```json
{
  "email": "admin@autoguru.ru",
  "password": "password123",
  "role": "ADMIN"
}
```

**Возможности:**
- ✅ Управление пользователями
- ✅ Модерация постов
- ✅ Просмотр всей статистики
- ✅ Удаление контента

---

### Опытный механик

```json
{
  "email": "ivan.mechanikov@gmail.com",
  "password": "password123",
  "role": "USER"
}
```

**Данные:**
- 2 автомобиля (Toyota Camry, Nissan Qashqai)
- 2 поста с решенными проблемами
- Высокие рейтинги

---

### Активный пользователь

```json
{
  "email": "anna.v@yandex.ru",
  "password": "password123",
  "role": "USER"
}
```

**Данные:**
- 2 автомобиля (Ford Focus, Hyundai Solaris)
- 2 поста
- Несколько комментариев

---

## 💡 Примеры использования

### API Testing

#### Авторизация

```bash
# Получить JWT токен
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@autoguru.ru",
    "password": "password123"
  }'
```

Ответ:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "Администратор Системы",
    "email": "admin@autoguru.ru",
    "role": "ADMIN"
  }
}
```

---

#### Получение данных

```bash
# Список всех постов
curl http://localhost:4000/api/posts

# Посты конкретного пользователя
curl http://localhost:4000/api/posts?authorId=2

# Автомобили пользователя
curl http://localhost:4000/api/cars?userId=2

# Поиск по симптомам
curl "http://localhost:4000/api/issues/search?symptoms=троит+двигатель"

# Статистика по модели
curl http://localhost:4000/api/stats?brand=Toyota&model=Camry
```

---

#### Создание контента

```bash
# Создать комментарий (требуется токен)
curl -X POST http://localhost:4000/api/comments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "postId": 1,
    "body": "Спасибо за подробное описание!"
  }'

# Оценить пост
curl -X POST http://localhost:4000/api/ratings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "postId": 1,
    "rating": 5
  }'
```

---

### Тестирование поиска

```sql
-- Полнотекстовый поиск по постам
SELECT title, body, ts_rank(search_vector, query) AS rank
FROM posts, plainto_tsquery('russian', 'троит двигатель') query
WHERE search_vector @@ query
ORDER BY rank DESC;

-- Поиск автомобилей по марке
SELECT * FROM cars WHERE brand ILIKE '%toyota%';

-- Поиск гайдов по модели
SELECT * FROM guides WHERE model = 'Camry';
```

---

## 🔧 Troubleshooting

### Проблема: "relation does not exist"

**Симптомы:**
```
ERROR: relation "users" does not exist
```

**Причина:** Схема базы данных не создана.

**Решение:**
```bash
# Применить миграции
docker exec -it autoguru_db psql -U autoguru_user -d autoguru \
  -f /db/migrations/002_refactor_schema.sql

# Затем загрузить seed
cd server && npm run seed
```

---

### Проблема: "duplicate key value"

**Симптомы:**
```
ERROR: duplicate key value violates unique constraint "users_email_key"
```

**Причина:** Данные уже загружены.

**Решение 1:** Используйте `--force`
```bash
npm run seed:force
```

**Решение 2:** Очистите и загрузите заново
```bash
npm run seed:clean
npm run seed
```

---

### Проблема: Не загружаются данные при `docker-compose up`

**Причина:** Том PostgreSQL уже существует.

**Решение:**
```bash
# Удалить все контейнеры и тома
docker-compose down -v

# Запустить заново
docker-compose up --build

# Проверить
docker exec -it autoguru_db psql -U autoguru_user -d autoguru -c "SELECT COUNT(*) FROM users;"
```

---

### Проблема: "password authentication failed"

**Причина:** Неверные учетные данные в `.env`.

**Решение:** Проверьте файл `.env`:
```env
DATABASE_URL=postgres://autoguru_user:autoguru_pass@localhost:5432/autoguru
```

Для Docker:
```env
DATABASE_URL=postgres://autoguru_user:autoguru_pass@db:5432/autoguru
```

---

### Проблема: Команда `npm run seed` не работает

**Симптомы:**
```
Error: Cannot find module 'pg'
```

**Причина:** Не установлены зависимости.

**Решение:**
```bash
cd server
npm install
npm run seed
```

---

## 📚 Дополнительные ресурсы

- [Схема базы данных](./DATABASE_SCHEMA.md)
- [README базы данных](./README.md)
- [Seed README](./seed/README.md)
- [Docker Guide](../DOCKER_GUIDE.md)
- [API Documentation](../docs/api_endpoints.md)

---

## 🎯 Best Practices

### ✅ DO

- ✅ Всегда используйте `npm run seed` для первой загрузки
- ✅ Используйте `--force` только когда уверены
- ✅ Проверяйте данные после загрузки
- ✅ Делайте бэкап перед `seed:clean`
- ✅ Используйте тестовые аккаунты для разработки
- ✅ Документируйте изменения в seed-данных

### ❌ DON'T

- ❌ Не используйте seed-данные в продакшене
- ❌ Не храните реальные пароли в seed-файлах
- ❌ Не запускайте `seed:clean` на продакшене
- ❌ Не изменяйте ID вручную (используйте SERIAL)
- ❌ Не удаляйте существующие seed-данные без необходимости

---

**Готово!** 🎉 

Теперь вы знаете все о работе с seed-данными в проекте "АвтоГуру". 

Если возникли вопросы - смотрите [Troubleshooting](#troubleshooting) или создайте Issue в репозитории.
