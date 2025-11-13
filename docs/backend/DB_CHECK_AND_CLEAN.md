# 🔍 Проверка и очистка базы данных

## 📋 Что проверяется

### 1. Структура БД
- Список всех таблиц
- Неиспользуемые таблицы (старая схема UUID)
- Статистика по таблицам

### 2. Посты
- Ошибки в текстах (HTML-теги, пустые поля)
- Проверка длины текстов
- Подозрительные символы

### 3. Синхронизация
- Posts → Issues
- Issues → Breakdown Stats
- Проверка связей

## 🚀 Использование

### Вариант 1: Через npm (рекомендуется)

```bash
cd server
npm run db:check
```

### Вариант 2: Напрямую

```bash
node scripts/check_and_clean_db.js
```

### Вариант 3: Через Docker

```bash
docker-compose exec server npm run db:check
```

## 📊 Пример вывода

```
✅ Подключение к БД установлено

📊 СПИСОК ВСЕХ ТАБЛИЦ В БД:
  - ai_predictions
  - breakdown_stats
  - cars
  - comments
  - guides
  - issues
  - posts
  - solutions
  - tags
  - users
  - vehicle_models

🔍 ПРОВЕРКА НЕИСПОЛЬЗУЕМЫХ ТАБЛИЦ:
  ⚠️  solutions: существует (0 записей) - НЕ ИСПОЛЬЗУЕТСЯ
  ⚠️  ai_predictions: существует (0 записей) - НЕ ИСПОЛЬЗУЕТСЯ
  ⚠️  tags: существует (0 записей) - НЕ ИСПОЛЬЗУЕТСЯ

  💡 Пустые неиспользуемые таблицы для удаления: solutions, ai_predictions, tags

📝 ПРОВЕРКА ПОСТОВ НА ОШИБКИ:
  ✅ Ошибок не найдено

🔄 ПРОВЕРКА СИНХРОНИЗАЦИИ:
  Issues всего: 22
  Issues подтверждено: 16
  Issues из постов: 12
  Breakdown stats: 1200
  Одобренных постов без issues: 2
  ⚠️  Есть посты, которые нужно синхронизировать!

📈 СТАТИСТИКА ДАННЫХ:
  Users: 12
  Cars: 14
  Posts: 16
  Issues: 22
  Breakdown Stats: 1200
  Vehicle Models: 40
  Car Repairs: 8
  Comments: 5
  Guides: 3

💡 РЕКОМЕНДАЦИИ:
  1. Удалить пустые неиспользуемые таблицы: solutions, ai_predictions, tags
  2. Синхронизировать 2 постов с issues
  3. Запустить синхронизацию breakdown_stats
```

## 🗑️ Удаление неиспользуемых таблиц

### Шаг 1: Проверка

```bash
npm run db:check
```

### Шаг 2: Удаление (только пустые таблицы)

```bash
# Через Docker
docker-compose exec db psql -U autoguru_user -d autoguru -f /usr/src/app/db/scripts/drop_unused_tables.sql

# Или локально
psql -U autoguru_user -d autoguru -f scripts/drop_unused_tables.sql
```

**⚠️ ВНИМАНИЕ:** Скрипт удаляет только пустые таблицы!

### Неиспользуемые таблицы (старая схема UUID):

- `solutions` - заменена на `posts`
- `ai_predictions` - заменена на `issues` с `source='ai'`
- `tags` - не используется
- `issue_tags` - не используется
- `user_votes` - заменена на `post_ratings`

## 🔄 Исправление синхронизации

### Если найдены посты без issues:

```bash
# Запустить синхронизацию через API
curl -X POST http://localhost:4000/api/admin/sync-breakdown-stats \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### Если найдены issues без breakdown_stats:

Также запустите синхронизацию через API (см. выше).

## 📝 Исправление ошибок в постах

Если найдены ошибки в постах:

1. **HTML-теги в тексте:**
   ```sql
   UPDATE posts 
   SET title = REGEXP_REPLACE(title, '<[^>]+>', '', 'g'),
       body = REGEXP_REPLACE(body, '<[^>]+>', '', 'g')
   WHERE title ~ '<[^>]+>' OR body ~ '<[^>]+>';
   ```

2. **Очень длинные тексты:**
   ```sql
   UPDATE posts 
   SET body = LEFT(body, 10000)
   WHERE LENGTH(body) > 10000;
   ```

3. **Пустые заголовки:**
   ```sql
   UPDATE posts 
   SET title = COALESCE(body, 'Без названия')
   WHERE title IS NULL OR LENGTH(TRIM(title)) < 5;
   ```

## 🔍 Регулярные проверки

Рекомендуется запускать проверку:

- Перед обновлением БД
- После загрузки seed данных
- После массовых изменений
- Перед бэкапом

## ⚙️ Автоматизация

Можно добавить в cron:

```bash
# Проверка каждый день в 3:00
0 3 * * * cd /path/to/project/server && npm run db:check >> /var/log/db_check.log 2>&1
```

---

**Дата создания:** Ноябрь 2025

