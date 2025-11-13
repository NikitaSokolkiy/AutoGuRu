# 🌱 Seed-данные для проекта "АвтоГуру"

Этот модуль содержит тестовые данные для быстрого развертывания и демонстрации работы системы.

---

## 📦 Состав файлов

```
db/seed/
├── seed_data.sql               # Основной SQL-файл с тестовыми данными
├── seed_data_v2.sql            # Расширенная версия схемы (9 таблиц)
├── seed_data_v3.sql            # Версия v3 с каталогом моделей
├── seed_data_v4_realistic.sql  # ⭐ НОВОЕ: Реалистичные статистические данные
├── REALISTIC_DATA_README.md    # Документация по реалистичным данным
├── seed.js                     # Node.js скрипт для загрузки
└── README.md                   # Эта документация
```

### 🆕 Рекомендуется использовать: `seed_data_v4_realistic.sql`

Этот файл содержит:
- ✅ **Реальные статистические данные** о поломках на основе надежности марок
- ✅ **1000+ записей breakdown_stats** для всех моделей и годов
- ✅ **16 реальных кейсов** поломок с решениями
- ✅ **22 поломки** (16 подтвержденных + 6 AI-предположений)
- ✅ **Реалистичные цены** с учетом класса автомобиля
- ✅ **12 пользователей** и **14 автомобилей**

---

## 📊 Что включено в seed-данные

### 👥 Пользователи (8 человек)
- **Администратор**: `admin@autoguru.ru`
- **Пользователи**: Иван, Анна, Дмитрий, Ольга, Алексей, Мария, Сергей

**Пароль для всех**: `password123`

### 🚗 Автомобили (10 единиц)
Популярные модели с реальными VIN-кодами:
- Toyota Camry 2015
- Nissan Qashqai 2019
- Ford Focus 2012
- Hyundai Solaris 2018
- VW Polo 2017
- Renault Logan 2016
- Lada Vesta 2020
- Skoda Octavia 2018
- BMW 3 Series 2006
- VW Tiguan 2014

### 📝 Посты (10 записей)
Реальные кейсы ремонта с описанием:
- Проблемы с двигателем (троение, расход масла)
- Неисправности подвески (стуки, скрипы)
- Трансмиссия (рывки АКПП, сцепление)
- Тормозная система (вибрации)
- Электрика (ABS, стеклоподъемники)
- Система охлаждения (перегрев)

### ⚙️ Поломки (15 записей)
- 10 подтвержденных пользователями
- 5 предсказанных ИИ-моделью

### 📘 Руководства (13 записей)
- Официальные руководства для каждой модели
- 3 общих руководства по ремонту

### 📊 Статистика (26 записей)
Агрегированные данные по брендам, моделям и узлам

### 💬 Комментарии (10 записей)
Обсуждения под постами

### ⭐ Оценки постов (17 записей)
Рейтинги от пользователей (1-5 звезд)

### 🤖 AI Training Data (18 записей)
Подтвержденные данные для обучения ИИ-модели

---

## 🚀 Как использовать

### Вариант 1: Через npm (рекомендуется)

```bash
cd server

# Первая загрузка (только если база пустая)
npm run seed

# Принудительная загрузка (перезапись данных)
npm run seed:force

# Очистка базы данных
npm run seed:clean
```

### Вариант 2: Напрямую из PostgreSQL

```bash
# Подключиться к контейнеру PostgreSQL
docker exec -it autoguru_db psql -U autoguru_user -d autoguru

# Выполнить SQL-файл (рекомендуется v4)
\i /db/seed/seed_data_v4_realistic.sql

# Или вне контейнера
psql -U autoguru_user -d autoguru -f db/seed/seed_data_v4_realistic.sql
```

### ⭐ Вариант 3: Реалистичные данные (рекомендуется)

```bash
# Загрузить реалистичные статистические данные
docker-compose exec db psql -U autoguru_user -d autoguru -f /db/seed/seed_data_v4_realistic.sql

# Или локально
psql -U autoguru_user -d autoguru -f db/seed/seed_data_v4_realistic.sql
```

**Преимущества v4:**
- 📊 Реальная статистика поломок по маркам
- 💰 Реалистичные цены ремонта
- 🚗 45+ моделей автомобилей
- 📈 1000+ записей статистики
- 🎯 Типичные проблемы для каждой марки

📖 **Подробнее:** [REALISTIC_DATA_README.md](./REALISTIC_DATA_README.md)

### Вариант 4: Через docker-compose (при первом запуске)

Если файл `db/init.sql` настроен правильно, данные загрузятся автоматически:

```bash
docker-compose down -v
docker-compose up --build
```

---

## ⚙️ Настройка скриптов

### Переменные окружения

Скрипт `seed.js` использует переменную `DATABASE_URL` из файла `.env`:

```env
DATABASE_URL=postgres://autoguru_user:autoguru_pass@localhost:5432/autoguru
```

Для Docker-контейнеров:
```env
DATABASE_URL=postgres://autoguru_user:autoguru_pass@db:5432/autoguru
```

### Автоопределение версии схемы

Скрипт автоматически определяет версию схемы базы данных:
- **v1**: Старая схема (5 таблиц)
- **v2**: Новая схема (9 таблиц) — **по умолчанию**

Загружается соответствующий файл:
- `seed_data.sql` для основной версии
- `seed_data_v2.sql` для расширенной версии

---

## 🔍 Проверка загруженных данных

После загрузки можно проверить данные через SQL:

```sql
-- Посмотреть пользователей
SELECT id, name, email, role FROM users;

-- Посмотреть автомобили с владельцами
SELECT c.id, u.name as owner, c.brand, c.model, c.year, c.mileage
FROM cars c
JOIN users u ON c.user_id = u.id;

-- Посмотреть посты
SELECT p.id, u.name as author, p.title, p.node, p.created_at
FROM posts p
JOIN users u ON p.author_id = u.id;

-- Статистика по таблицам
SELECT 
  (SELECT COUNT(*) FROM users) as users,
  (SELECT COUNT(*) FROM cars) as cars,
  (SELECT COUNT(*) FROM posts) as posts,
  (SELECT COUNT(*) FROM issues) as issues,
  (SELECT COUNT(*) FROM guides) as guides,
  (SELECT COUNT(*) FROM stats) as stats;
```

---

## 🧹 Очистка данных

### Через npm

```bash
cd server
npm run seed:clean
```

### Вручную через SQL

```sql
-- Очистить все данные с CASCADE (удалит связанные записи)
TRUNCATE TABLE 
  ai_training_data, 
  post_ratings, 
  comments, 
  stats, 
  guides, 
  issues, 
  posts, 
  cars, 
  users 
RESTART IDENTITY CASCADE;
```

**⚠️ Внимание**: Команда `TRUNCATE ... CASCADE` удалит **все данные** из всех таблиц!

---

## 🎯 Тестирование API с seed-данными

После загрузки данных можно сразу тестировать API:

### Авторизация

```bash
# Вход администратора
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@autoguru.ru","password":"password123"}'

# Вход пользователя
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ivan.mechanikov@gmail.com","password":"password123"}'
```

### Получение данных

```bash
# Список постов
curl http://localhost:4000/api/posts

# Автомобили пользователя
curl http://localhost:4000/api/cars?userId=2

# Поиск поломок
curl http://localhost:4000/api/issues?brand=Toyota&model=Camry
```

---

## 📝 Добавление своих данных

Вы можете расширить `seed_data.sql`:

1. Скопируйте структуру существующих INSERT запросов
2. Добавьте свои данные в конец файла
3. Запустите `npm run seed:force`

Пример:

```sql
-- Добавить нового пользователя
INSERT INTO users (name, email, password_hash, role)
VALUES ('Новый Пользователь', 'new@example.com', '$2b$10$...', 'USER');

-- Добавить автомобиль
INSERT INTO cars (user_id, vin, brand, model, year, engine, mileage)
VALUES (9, 'VIN123NEW', 'Toyota', 'RAV4', 2020, '2.0L', 50000);
```

---

## 🐛 Решение проблем

### Ошибка: "relation does not exist"

**Причина**: Схема базы данных не создана.

**Решение**: Сначала примените миграции:

```bash
psql -U autoguru_user -d autoguru -f db/migrations/002_refactor_schema.sql
```

### Ошибка: "duplicate key value violates unique constraint"

**Причина**: Данные уже загружены.

**Решение**: Используйте `npm run seed:clean`, затем `npm run seed`

### Ошибка: "password authentication failed"

**Причина**: Неверные учетные данные в `.env`

**Решение**: Проверьте `DATABASE_URL` в файле `.env`

---

## 📚 Дополнительные ресурсы

- [Схема базы данных](../DATABASE_SCHEMA.md)
- [Инструкция по миграциям](../README.md)
- [API документация](../../docs/api_endpoints.md)
- [Docker guide](../../DOCKER_GUIDE.md)

---

## 🤝 Вклад в проект

Если вы хотите добавить больше тестовых данных:

1. Используйте реалистичные данные (реальные модели авто, симптомы)
2. Добавляйте комментарии для ясности
3. Обновляйте счетчики в конце файла
4. Тестируйте скрипт перед коммитом

---

**Готово!** 🎉 Теперь у вас есть полный набор тестовых данных для разработки и демонстрации проекта "АвтоГуру".
