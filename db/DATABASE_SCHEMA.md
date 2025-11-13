- **[DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)** - Подробное описание схемы БД (эта страница)

## 🗺️ ER-диаграмма (Entity-Relationship Diagram)

```
┌──────────┐         ┌──────────┐         ┌──────────┐
│  USERS   │ 1    ∞  │   CARS   │ 1    ∞  │  POSTS   │
│          │─────────│          │─────────│          │
│ id       │         │ id       │         │ id       │
│ name     │         │ user_id  │         │ author_id│
│ email    │         │ vin      │         │ car_id   │
│ password │         │ brand    │         │ title    │
│ role     │         │ model    │         │ body     │
└──────────┘         │ year     │         │ node     │
      │              └──────────┘         │ symptoms │
      │                    │              └──────────┘
      │                    │                    │
      │                    │                    │ 1
      │                    │                    │
      │ 1                  │ 1                  │
      │                    │                    │
      │                    │                    ∞
      │              ┌──────────┐         ┌──────────┐
      │              │  ISSUES  │         │COMMENTS  │
      └──────────────│          │         │          │
                     │ id       │         │ id       │
                     │ post_id  │─────────│ post_id  │
                     │ user_id  │         │ user_id  │
                     │ car_id   │         │ content  │
                     │ brand    │         └──────────┘
                     │ model    │
                     │ node     │
                     │ symptoms │
                     │ diagnosis│
                     │confirmed │
                     │ resolved │
                     └──────────┘
                           │
                           │ ∞
                           │
                           │ 1
                     ┌──────────┐
                     │  STATS   │
                     │          │
                     │ id       │
                     │ brand    │
                     │ model    │
                     │ node     │
                     │ count    │
                     │ avg_*    │
                     └──────────┘

                     ┌──────────┐
                     │  GUIDES  │
                     │          │
                     │ id       │
                     │ title    │
                     │ brand    │
                     │ model    │
                     │ file_path│
                     │ url      │
                     └──────────┘

        ┌──────────────┐         ┌─────────────────┐
        │POST_RATINGS  │         │AI_TRAINING_DATA │
        │              │         │                 │
        │ post_id      │         │ issue_id        │
        │ user_id      │         │ input_features  │
        │ rating       │         │ output_label    │
        └──────────────┘         │ confidence      │
                                 └─────────────────┘
```

---

## 📊 Таблицы базы данных

### 1. 👤 USERS - Пользователи

**Описание:** Таблица пользователей системы

| Поле | Тип | Описание | Ограничения |
|------|-----|----------|-------------|
| `id` | SERIAL | Уникальный идентификатор | PRIMARY KEY |
| `name` | VARCHAR(100) | Имя пользователя | NOT NULL |
| `email` | VARCHAR(150) | Email адрес | UNIQUE, NOT NULL |
| `password_hash` | VARCHAR(255) | Хэш пароля (bcrypt) | NOT NULL |
| `role` | VARCHAR(10) | Роль пользователя | DEFAULT 'USER', CHECK IN ('USER', 'ADMIN') |
| `avatar_url` | TEXT | URL аватара | - |
| `is_active` | BOOLEAN | Активен ли аккаунт | DEFAULT TRUE |
| `created_at` | TIMESTAMP | Дата создания | DEFAULT NOW() |
| `updated_at` | TIMESTAMP | Дата обновления | DEFAULT NOW() |

**Индексы:**
- `idx_users_email` - быстрый поиск по email
- `idx_users_role` - фильтрация по роли

**Связи:**
- Один пользователь → Много автомобилей (cars)
- Один пользователь → Много постов (posts)
- Один пользователь → Много проблем (issues)

---

### 2. 🚗 CARS - Автомобили

**Описание:** Автомобили, принадлежащие пользователям

| Поле | Тип | Описание | Ограничения |
|------|-----|----------|-------------|
| `id` | SERIAL | Уникальный идентификатор | PRIMARY KEY |
| `user_id` | INTEGER | ID владельца | FK → users(id), ON DELETE CASCADE |
| `vin` | VARCHAR(50) | VIN номер | - |
| `brand` | VARCHAR(50) | Марка автомобиля | NOT NULL |
| `model` | VARCHAR(50) | Модель | NOT NULL |
| `year` | INT | Год выпуска | CHECK (year >= 1900 AND year <= 2100) |
| `engine` | VARCHAR(50) | Двигатель | - |
| `transmission` | VARCHAR(30) | Коробка передач | - |
| `fuel_type` | VARCHAR(20) | Тип топлива | - |
| `mileage` | INT | Пробег (км) | DEFAULT 0, CHECK (mileage >= 0) |
| `color` | VARCHAR(30) | Цвет | - |
| `created_at` | TIMESTAMP | Дата добавления | DEFAULT NOW() |
| `updated_at` | TIMESTAMP | Дата обновления | DEFAULT NOW() |

**Индексы:**
- `idx_cars_user_id` - поиск автомобилей пользователя
- `idx_cars_brand_model` - поиск по марке и модели
- `idx_cars_vin` - поиск по VIN

**Связи:**
- Один автомобиль → Много постов (posts)
- Один автомобиль → Много проблем (issues)

---

### 3. 📝 POSTS - Пользовательские гайды

**Описание:** Пользовательские гайды, отчёты о ремонте, описания поломок

| Поле | Тип | Описание | Ограничения |
|------|-----|----------|-------------|
| `id` | SERIAL | Уникальный идентификатор | PRIMARY KEY |
| `author_id` | INTEGER | ID автора | FK → users(id), ON DELETE CASCADE |
| `car_id` | INTEGER | ID автомобиля | FK → cars(id), ON DELETE SET NULL |
| `title` | TEXT | Заголовок поста | NOT NULL |
| `body` | TEXT | Содержание поста | - |
| `node` | VARCHAR(50) | Узел системы | engine, suspension, brakes, etc. |
| `symptoms` | TEXT[] | Массив симптомов | - |
| `media_paths` | TEXT[] | Пути к фото/видео | - |
| `tags` | TEXT[] | Теги для поиска | - |
| `views_count` | INT | Количество просмотров | DEFAULT 0 |
| `likes_count` | INT | Количество лайков | DEFAULT 0 |
| `is_public` | BOOLEAN | Публичный пост | DEFAULT TRUE |
| `is_moderated` | BOOLEAN | Прошёл модерацию | DEFAULT FALSE |
| `moderator_notes` | TEXT | Заметки модератора | - |
| `created_at` | TIMESTAMP | Дата создания | DEFAULT NOW() |
| `updated_at` | TIMESTAMP | Дата обновления | DEFAULT NOW() |

**Индексы:**
- `idx_posts_author_id` - посты пользователя
- `idx_posts_car_id` - посты об автомобиле
- `idx_posts_node` - фильтр по узлу
- `idx_posts_is_public` - публичные посты
- `idx_posts_created_at` - сортировка по дате
- `idx_posts_search` - полнотекстовый поиск (GIN)

**Связи:**
- Один пост → Много проблем (issues)
- Один пост → Много комментариев (comments)
- Один пост → Много оценок (post_ratings)

---

### 4. ⚠️ ISSUES - Зарегистрированные поломки

**Описание:** Поломки, зарегистрированные пользователями или определённые AI

| Поле | Тип | Описание | Ограничения |
|------|-----|----------|-------------|
| `id` | SERIAL | Уникальный идентификатор | PRIMARY KEY |
| `post_id` | INTEGER | ID поста | FK → posts(id), ON DELETE SET NULL |
| `user_id` | INTEGER | ID пользователя | FK → users(id), ON DELETE SET NULL |
| `car_id` | INTEGER | ID автомобиля | FK → cars(id), ON DELETE SET NULL |
| `brand` | VARCHAR(50) | Марка | - |
| `model` | VARCHAR(50) | Модель | - |
| `year` | INT | Год | - |
| `node` | VARCHAR(50) | Узел системы | - |
| `symptoms` | TEXT | Описание симптомов | - |
| `diagnosis` | TEXT | Диагноз | - |
| `solution` | TEXT | Решение проблемы | - |
| `repair_cost` | DECIMAL(10,2) | Стоимость ремонта | - |
| `repair_time` | FLOAT | Время ремонта (часы) | - |
| `probability` | FLOAT | Вероятность от ML | DEFAULT 0.0, CHECK (0-1) |
| `confidence_score` | FLOAT | Уверенность AI | - |
| `confirmed` | BOOLEAN | Подтверждено | DEFAULT FALSE |
| `resolved` | BOOLEAN | Решено | DEFAULT FALSE |
| `source` | VARCHAR(50) | Источник | DEFAULT 'user', CHECK IN ('user', 'ai', 'admin') |
| `severity` | VARCHAR(20) | Серьёзность | DEFAULT 'medium', CHECK IN ('low', 'medium', 'high', 'critical') |
| `created_at` | TIMESTAMP | Дата создания | DEFAULT NOW() |
| `updated_at` | TIMESTAMP | Дата обновления | DEFAULT NOW() |

**Индексы:**
- `idx_issues_post_id`, `idx_issues_user_id`, `idx_issues_car_id`
- `idx_issues_brand_model` - поиск по марке/модели
- `idx_issues_node` - фильтр по узлу
- `idx_issues_confirmed`, `idx_issues_resolved`, `idx_issues_source`

**Связи:**
- Одна проблема → Одна запись в AI training data

---

### 5. 📚 GUIDES - Официальные руководства

**Описание:** Руководства, книги, PDF, видео, ссылки

| Поле | Тип | Описание | Ограничения |
|------|-----|----------|-------------|
| `id` | SERIAL | Уникальный идентификатор | PRIMARY KEY |
| `title` | TEXT | Название | NOT NULL |
| `description` | TEXT | Описание | - |
| `brand` | VARCHAR(50) | Марка | - |
| `model` | VARCHAR(50) | Модель | - |
| `year_from` | INT | Год с | - |
| `year_to` | INT | Год по | - |
| `year_range` | TEXT | Диапазон лет | - |
| `category` | VARCHAR(50) | Категория | repair, maintenance, diagnostic |
| `file_path` | TEXT | Путь к файлу | - |
| `file_size` | BIGINT | Размер файла (байты) | - |
| `file_type` | VARCHAR(20) | Тип файла | pdf, doc, video |
| `url` | TEXT | Внешняя ссылка | - |
| `language` | VARCHAR(10) | Язык | DEFAULT 'ru' |
| `pages_count` | INT | Количество страниц | - |
| `author` | VARCHAR(100) | Автор | - |
| `publisher` | VARCHAR(100) | Издатель | - |
| `isbn` | VARCHAR(20) | ISBN | - |
| `is_official` | BOOLEAN | Официальное | DEFAULT FALSE |
| `is_verified` | BOOLEAN | Проверено | DEFAULT FALSE |
| `downloads_count` | INT | Количество загрузок | DEFAULT 0 |
| `rating` | DECIMAL(3,2) | Рейтинг | DEFAULT 0.0 |
| `created_at` | TIMESTAMP | Дата добавления | DEFAULT NOW() |
| `updated_at` | TIMESTAMP | Дата обновления | DEFAULT NOW() |

**Индексы:**
- `idx_guides_brand_model` - поиск по марке/модели
- `idx_guides_category` - фильтр по категории
- `idx_guides_is_official` - официальные руководства
- `idx_guides_rating` - сортировка по рейтингу
- `idx_guides_search` - полнотекстовый поиск (GIN)

---

### 6. 📈 STATS - Агрегированная статистика

**Описание:** Статистика поломок по брендам, моделям и узлам

| Поле | Тип | Описание | Ограничения |
|------|-----|----------|-------------|
| `id` | SERIAL | Уникальный идентификатор | PRIMARY KEY |
| `brand` | VARCHAR(50) | Марка | - |
| `model` | VARCHAR(50) | Модель | - |
| `year` | INT | Год | - |
| `node` | VARCHAR(50) | Узел системы | - |
| `issue_count` | INT | Количество проблем | DEFAULT 0 |
| `resolved_count` | INT | Решено проблем | DEFAULT 0 |
| `avg_repair_time` | FLOAT | Среднее время ремонта | - |
| `avg_repair_cost` | DECIMAL(10,2) | Средняя стоимость | - |
| `avg_probability` | FLOAT | Средняя вероятность ML | - |
| `total_mileage` | BIGINT | Общий пробег | - |
| `avg_mileage` | INT | Средний пробег | - |
| `last_updated` | TIMESTAMP | Последнее обновление | DEFAULT NOW() |
| `created_at` | TIMESTAMP | Дата создания | DEFAULT NOW() |

**Индексы:**
- `idx_stats_brand_model` - группировка по марке/модели
- `idx_stats_node` - группировка по узлу
- `idx_stats_year` - группировка по году
- `idx_stats_issue_count` - сортировка по количеству
- `idx_stats_unique` - уникальность комбинации (brand, model, year, node)

---

### 7. 💬 COMMENTS - Комментарии

**Описание:** Комментарии к постам

| Поле | Тип | Описание | Ограничения |
|------|-----|----------|-------------|
| `id` | SERIAL | Уникальный идентификатор | PRIMARY KEY |
| `post_id` | INTEGER | ID поста | FK → posts(id), ON DELETE CASCADE |
| `user_id` | INTEGER | ID пользователя | FK → users(id), ON DELETE CASCADE |
| `parent_id` | INTEGER | ID родительского комментария | FK → comments(id), ON DELETE CASCADE |
| `content` | TEXT | Содержание комментария | NOT NULL |
| `is_moderated` | BOOLEAN | Прошёл модерацию | DEFAULT FALSE |
| `created_at` | TIMESTAMP | Дата создания | DEFAULT NOW() |
| `updated_at` | TIMESTAMP | Дата обновления | DEFAULT NOW() |

---

### 8. ⭐ POST_RATINGS - Оценки постов

**Описание:** Пользовательские оценки постов

| Поле | Тип | Описание | Ограничения |
|------|-----|----------|-------------|
| `id` | SERIAL | Уникальный идентификатор | PRIMARY KEY |
| `post_id` | INTEGER | ID поста | FK → posts(id), ON DELETE CASCADE |
| `user_id` | INTEGER | ID пользователя | FK → users(id), ON DELETE CASCADE |
| `rating` | INT | Оценка | CHECK (rating >= 1 AND rating <= 5) |
| `created_at` | TIMESTAMP | Дата оценки | DEFAULT NOW() |
| - | - | Уникальность | UNIQUE(post_id, user_id) |

---

### 9. 🤖 AI_TRAINING_DATA - Данные для обучения AI

**Описание:** Данные для обучения и дообучения ML моделей

| Поле | Тип | Описание | Ограничения |
|------|-----|----------|-------------|
| `id` | SERIAL | Уникальный идентификатор | PRIMARY KEY |
| `issue_id` | INTEGER | ID проблемы | FK → issues(id), ON DELETE SET NULL |
| `input_features` | JSONB | Входные данные для модели | - |
| `output_label` | VARCHAR(100) | Метка класса | - |
| `confidence` | FLOAT | Уверенность модели | - |
| `is_validated` | BOOLEAN | Проверено экспертом | DEFAULT FALSE |
| `created_at` | TIMESTAMP | Дата создания | DEFAULT NOW() |

**Особенности:**
- JSONB для гибкого хранения признаков
- Позволяет хранить любую структуру данных
- Поддержка индексов для быстрого поиска

---

## 🔍 Views (Представления)

### popular_issues
Популярные проблемы по маркам и моделям

```sql
SELECT brand, model, node, COUNT(*) as issue_count,
       AVG(probability) as avg_probability,
       COUNT(CASE WHEN resolved = TRUE THEN 1 END) as resolved_count
FROM issues
WHERE confirmed = TRUE
GROUP BY brand, model, node
ORDER BY issue_count DESC;
```

### user_stats
Статистика пользователей

```sql
SELECT u.id, u.name, u.email,
       COUNT(DISTINCT c.id) as cars_count,
       COUNT(DISTINCT p.id) as posts_count,
       COUNT(DISTINCT i.id) as issues_count
FROM users u
LEFT JOIN cars c ON u.id = c.user_id
LEFT JOIN posts p ON u.id = p.author_id
LEFT JOIN issues i ON u.id = i.user_id
GROUP BY u.id, u.name, u.email;
```

---

## 🔧 Триггеры (Triggers)

### update_updated_at_column()
Автоматическое обновление поля `updated_at` при изменении записи

**Применяется к таблицам:**
- users
- cars
- posts
- issues
- guides
- comments

**Логика:**
```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';
```

---

## 📐 Типы узлов системы (node)

Стандартные значения для поля `node`:

| Значение | Описание (RU) | Описание (EN) |
|----------|---------------|---------------|
| `engine` | Двигатель | Engine |
| `transmission` | Трансмиссия | Transmission |
| `suspension` | Подвеска | Suspension |
| `brakes` | Тормозная система | Braking System |
| `exhaust` | Выхлопная система | Exhaust System |
| `electrical` | Электрика | Electrical System |
| `cooling` | Система охлаждения | Cooling System |
| `fuel` | Топливная система | Fuel System |
| `steering` | Рулевое управление | Steering |
| `body` | Кузов | Body |
| `interior` | Салон | Interior |
| `hvac` | Климат-контроль | HVAC |

---

## 🚀 Примеры запросов

### 1. Найти все проблемы Toyota Camry с двигателем

```sql
SELECT * FROM issues
WHERE brand = 'Toyota' AND model = 'Camry' AND node = 'engine'
ORDER BY created_at DESC;
```

### 2. Топ-5 самых частых проблем

```sql
SELECT brand, model, node, COUNT(*) as count
FROM issues
WHERE confirmed = TRUE
GROUP BY brand, model, node
ORDER BY count DESC
LIMIT 5;
```

### 3. Средняя стоимость ремонта по маркам

```sql
SELECT brand, AVG(repair_cost) as avg_cost, COUNT(*) as repairs_count
FROM issues
WHERE repair_cost IS NOT NULL
GROUP BY brand
ORDER BY avg_cost DESC;
```

### 4. Посты пользователя с наибольшим количеством лайков

```sql
SELECT p.title, p.likes_count, u.name as author
FROM posts p
JOIN users u ON p.author_id = u.id
WHERE u.id = 2
ORDER BY p.likes_count DESC;
```

### 5. Полнотекстовый поиск по постам

```sql
SELECT * FROM posts
WHERE to_tsvector('russian', title || ' ' || body) @@ to_tsquery('russian', 'двигатель & троит');
```

---

## 📊 Размер базы данных

После загрузки seed данных:

| Таблица | Примерное количество записей |
|---------|------------------------------|
| users | 5 |
| cars | 6 |
| posts | 5 |
| issues | 7 |
| guides | 5 |
| stats | 7 |
| comments | 6 |
| post_ratings | 15 |
| ai_training_data | 5 |

**Итого:** ~61 запись для тестирования

---

## 🔐 Безопасность

1. **Пароли:** Хешируются с bcrypt (cost 10)
2. **SQL Injection:** Защита через параметризованные запросы
3. **Cascading Deletes:** Настроены для целостности данных
4. **Индексы:** Оптимизируют производительность
5. **Check Constraints:** Валидация данных на уровне БД

---

## 📚 Дополнительная информация

- [README.md](./README.md) - Основная документация БД
- [migrations/](./migrations/) - SQL миграции
- [seed/](./seed/) - Тестовые данные

---

**Схема базы данных версия 2.0** | Обновлено: 30.10.2025

