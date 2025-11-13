# 🗄️ База данных проекта "АвтоГуру"

PostgreSQL база данных для хранения информации о пользователях, автомобилях, постах, поломках и руководствах.

---

## 📁 Структура директории

```
db/
├── migrations/                    # SQL миграции
│   ├── 001_init.sql              # Старая схема (UUID-based)
│   └── 002_refactor_schema.sql   # Новая схема (SERIAL-based) ✨
├── seed/                          # Тестовые данные
│   ├── seed_data.sql             # Старые seed данные
│   └── seed_data_v2.sql          # Новые seed данные ✨
├── init.sql                       # Для Docker (старая схема)
├── init_v2.sql                    # Для Docker (новая схема) ✨
├── DATABASE_SCHEMA.md             # Подробная документация схемы ✨
└── README.md                      # Этот файл
```

---

## 🎯 Версии схемы

### ⚙️ Версия 1.0 (Текущая в Docker)
- Использует **UUID** для ID
- Таблицы: users, cars, issues, solutions, comments, ai_predictions, tags
- Файлы: `init.sql`, `migrations/001_init.sql`, `seed/seed_data.sql`

### ✨ Версия 2.0 (Новая, рекомендуемая)
- Использует **SERIAL** для ID (автоинкремент)
- Таблицы: users, cars, posts, issues, guides, stats, comments, post_ratings, ai_training_data
- Файлы: `init_v2.sql`, `migrations/002_refactor_schema.sql`, `seed/seed_data_v2.sql`
- **Расширенный функционал:** полнотекстовый поиск, рейтинги, AI training data

📖 **Подробное описание версии 2.0:** [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)

---

## 📊 Основные таблицы (Версия 2.0)

### 6 ключевых таблиц:

| Таблица | Описание | Записей |
|---------|----------|---------|
| **users** | Пользователи системы | 5 |
| **cars** | Автомобили пользователей | 6 |
| **posts** | Пользовательские гайды и отчёты | 5 |
| **issues** | Зарегистрированные поломки | 7 |
| **guides** | Официальные руководства | 5 |
| **stats** | Агрегированная статистика | 7 |

### 3 дополнительные таблицы:

| Таблица | Описание |
|---------|----------|
| **comments** | Комментарии к постам |
| **post_ratings** | Оценки постов пользователями |
| **ai_training_data** | Данные для обучения ML моделей |

---

## 🔗 Связи между таблицами

```
users (1) ──< cars (N)
users (1) ──< posts (N)
users (1) ──< issues (N)
cars (1) ──< posts (N)
posts (1) ──< issues (N)
posts (1) ──< comments (N)
issues (*) ──> stats (агрегация)
```

**Подробная ER-диаграмма:** [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md#ER-диаграмма)

---

## 🚀 Установка и настройка

### Предварительные требования

- PostgreSQL 14 или выше
- Клиент `psql` или GUI инструмент (pgAdmin, DBeaver)

### Вариант 1: Локальная установка (Версия 2.0)

#### 1. Создание базы данных

```bash
# Создать базу данных
createdb autoguru

# Или через psql
psql -U postgres
CREATE DATABASE autoguru;
\q
```

#### 2. Применение миграции

```bash
# Применить новую схему
psql -U postgres -d autoguru -f migrations/002_refactor_schema.sql
```

#### 3. Загрузка seed-данных

```bash
# Загрузить тестовые данные
psql -U postgres -d autoguru -f seed/seed_data_v2.sql
```

### Вариант 2: Docker (Используется автоматически)

Docker Compose автоматически применяет `init.sql` при первом запуске контейнера.

**Для использования новой схемы (v2):**

Отредактируйте `docker-compose.yml`:

```yaml
db:
  volumes:
    - ./db/init_v2.sql:/docker-entrypoint-initdb.d/init.sql:ro  # Изменить на init_v2.sql
```

Затем:

```bash
# Удалить старый volume и пересоздать
docker-compose down -v
docker-compose up --build
```

---

## 🔍 Проверка работоспособности

### Подключение к БД

```bash
# Локально
psql -U postgres -d autoguru

# В Docker
docker-compose exec db psql -U autoguru_user -d autoguru
```

### Проверка таблиц

```sql
-- Список таблиц
\dt

-- Количество записей
SELECT 
  'users' as table_name, COUNT(*) as count FROM users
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
```

**Ожидаемый результат (с seed данными v2):**

| table_name | count |
|------------|-------|
| users | 5 |
| cars | 6 |
| posts | 5 |
| issues | 7 |
| guides | 5 |
| stats | 7 |

### Тестовые запросы

```sql
-- Получить всех пользователей
SELECT id, name, email, role FROM users;

-- Получить автомобили пользователя
SELECT c.*, u.name as owner
FROM cars c
JOIN users u ON c.user_id = u.id
WHERE u.email = 'ivan.petrov@example.com';

-- Популярные проблемы
SELECT * FROM popular_issues LIMIT 5;

-- Статистика пользователей
SELECT * FROM user_stats;
```

---

## 🔐 Тестовые пользователи

**Пароль для всех:** `password123`

| Email | Роль | Описание |
|-------|------|----------|
| admin@autoguru.com | ADMIN | Администратор |
| ivan.petrov@example.com | USER | Обычный пользователь |
| maria.sidorova@example.com | USER | Обычный пользователь |
| alex.mechanic@example.com | USER | Пользователь-механик |
| kate.volkova@example.com | USER | Обычный пользователь |

---

## 📚 Примеры использования

### 1. Найти все проблемы конкретного автомобиля

```sql
SELECT i.*, c.brand, c.model, c.year, u.name as owner
FROM issues i
LEFT JOIN cars c ON i.car_id = c.id
LEFT JOIN users u ON c.user_id = u.id
WHERE c.id = 1;
```

### 2. Топ-5 самых частых поломок

```sql
SELECT brand, model, node, COUNT(*) as frequency
FROM issues
WHERE confirmed = TRUE
GROUP BY brand, model, node
ORDER BY frequency DESC
LIMIT 5;
```

### 3. Посты с наибольшим количеством просмотров

```sql
SELECT p.title, p.views_count, p.likes_count, u.name as author
FROM posts p
JOIN users u ON p.author_id = u.id
WHERE p.is_public = TRUE
ORDER BY p.views_count DESC
LIMIT 10;
```

### 4. Средняя стоимость ремонта по брендам

```sql
SELECT brand, 
       COUNT(*) as repairs_count,
       AVG(repair_cost) as avg_cost,
       MIN(repair_cost) as min_cost,
       MAX(repair_cost) as max_cost
FROM issues
WHERE repair_cost IS NOT NULL AND resolved = TRUE
GROUP BY brand
ORDER BY avg_cost DESC;
```

### 5. Полнотекстовый поиск по постам

```sql
SELECT title, body, node
FROM posts
WHERE to_tsvector('russian', title || ' ' || COALESCE(body, '')) 
      @@ to_tsquery('russian', 'двигатель & расход & топлива');
```

---

## 🔧 Управление БД

### Резервное копирование

```bash
# Создать backup
pg_dump -U postgres autoguru > backup_$(date +%Y%m%d).sql

# В Docker
docker-compose exec db pg_dump -U autoguru_user autoguru > backup_$(date +%Y%m%d).sql
```

### Восстановление

```bash
# Восстановить из backup
psql -U postgres -d autoguru < backup_20251030.sql

# В Docker
docker-compose exec -T db psql -U autoguru_user autoguru < backup_20251030.sql
```

### Очистка данных

```bash
# Удалить все данные (сохранить структуру)
TRUNCATE TABLE ai_training_data, post_ratings, comments, stats, guides, issues, posts, cars, users RESTART IDENTITY CASCADE;

# Полностью пересоздать БД
DROP DATABASE autoguru;
CREATE DATABASE autoguru;
psql -U postgres -d autoguru -f migrations/002_refactor_schema.sql
psql -U postgres -d autoguru -f seed/seed_data_v2.sql
```

---

## 📊 Производительность

### Индексы

База данных включает следующие типы индексов:

- **B-tree** индексы для primary keys и foreign keys
- **GIN (Generalized Inverted Index)** для полнотекстового поиска
- **Unique** индексы для уникальных полей (email, VIN)
- **Composite** индексы для часто используемых комбинаций (brand+model)

### Анализ производительности

```sql
-- Размер таблиц
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- План выполнения запроса
EXPLAIN ANALYZE
SELECT * FROM issues WHERE brand = 'Toyota' AND model = 'Camry';
```

---

## 🎓 Для дипломной работы

### Что можно включить в работу:

1. **ER-диаграмма** - визуальное представление схемы
2. **Описание таблиц** - назначение и структура
3. **Индексы** - оптимизация производительности
4. **Триггеры** - автоматизация обновления данных
5. **Views** - упрощение сложных запросов
6. **Миграции** - управление версиями схемы
7. **Seed данные** - тестирование и разработка
8. **Примеры запросов** - использование БД

### Материалы для отчёта:

- ✅ Полная документация схемы: [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)
- ✅ SQL миграции: `migrations/002_refactor_schema.sql`
- ✅ Тестовые данные: `seed/seed_data_v2.sql`
- ✅ Примеры запросов (выше)

---

## 🔗 Дополнительные ресурсы

- **[DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)** - Подробная документация схемы БД
- **[PostgreSQL Documentation](https://www.postgresql.org/docs/)** - Официальная документация
- **[pgAdmin](https://www.pgadmin.org/)** - GUI инструмент для управления PostgreSQL
- **[DBeaver](https://dbeaver.io/)** - Универсальный клиент БД

---

## 📝 История изменений

| Версия | Дата | Описание |
|--------|------|----------|
| 1.0 | 2025-10-30 | Начальная схема с UUID |
| 2.0 | 2025-10-30 | Рефакторинг: SERIAL ID, новые таблицы (posts, guides, stats), полнотекстовый поиск |

---

## ✅ Checklist миграции на v2.0

- [ ] Backup текущей БД
- [ ] Применить миграцию 002_refactor_schema.sql
- [ ] Загрузить seed_data_v2.sql
- [ ] Обновить backend код для работы с новой схемой
- [ ] Обновить docker-compose.yml для использования init_v2.sql
- [ ] Протестировать все запросы
- [ ] Обновить документацию API

---

**База данных готова к использованию! 🚀**

**Для вопросов см.:** [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)
