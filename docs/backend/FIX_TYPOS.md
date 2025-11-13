# 🔧 Исправление опечаток в базе данных

## ❌ Найденные ошибки

### Ошибка: "Biение" вместо "Биение"
- **Где найдено:** В файле `seed_data_v3.sql` и возможно в БД
- **Проблема:** Латинская буква `B` вместо кириллической `Б`
- **Исправлено в:** `seed_data_v3.sql`

## 🔍 Как проверить

### Проверка в БД:

```sql
-- Проверить посты
SELECT id, title, body 
FROM posts 
WHERE title LIKE '%Biение%' OR body LIKE '%Biение%';

-- Проверить issues
SELECT id, symptoms 
FROM issues 
WHERE symptoms::text LIKE '%Biение%';

-- Проверить car_repairs
SELECT id, title, issue_description 
FROM car_repairs 
WHERE title LIKE '%Biение%' 
   OR issue_description LIKE '%Biение%';
```

## 🔧 Исправление

### Вариант 1: Через SQL скрипт (рекомендуется)

```bash
# Через Docker (правильный путь)
docker-compose exec db psql -U autoguru_user -d autoguru \
  -f /usr/src/app/db/scripts/fix_typos_in_db.sql

# Или через server контейнер
docker-compose exec server psql -U autoguru_user -d autoguru -h db \
  -f /usr/src/app/db/scripts/fix_typos_in_db.sql

# Или локально (если psql установлен)
psql -U autoguru_user -d autoguru -h localhost -p 5433 -f db/scripts/fix_typos_in_db.sql
```

### Вариант 2: Вручную через SQL

```sql
-- Исправить в постах
UPDATE posts 
SET 
  title = REPLACE(title, 'Biение', 'Биение'),
  body = REPLACE(body, 'Biение', 'Биение')
WHERE title LIKE '%Biение%' OR body LIKE '%Biение%';

-- Исправить в issues
UPDATE issues 
SET symptoms = REPLACE(symptoms::text, 'Biение', 'Биение')::text[]
WHERE symptoms::text LIKE '%Biение%';

-- Исправить в car_repairs
UPDATE car_repairs 
SET 
  title = REPLACE(title, 'Biение', 'Биение'),
  issue_description = REPLACE(issue_description, 'Biение', 'Биение'),
  solution_description = REPLACE(solution_description, 'Biение', 'Биение')
WHERE title LIKE '%Biение%' 
   OR issue_description LIKE '%Biение%' 
   OR solution_description LIKE '%Biение%';
```

## ✅ Проверка после исправления

```sql
-- Должно вернуть 0 записей
SELECT COUNT(*) FROM posts 
WHERE title LIKE '%Biение%' OR body LIKE '%Biение%';
```

## 📝 Другие возможные опечатки

Если найдете другие опечатки (смешанные латинские/кириллические символы), добавьте их в скрипт:

```sql
-- Пример: исправление других опечаток
UPDATE posts 
SET title = REPLACE(title, 'Vibration', 'Вибрация')
WHERE title LIKE '%Vibration%';
```

## 🚀 Автоматическая проверка

Скрипт `check_and_clean_db.js` теперь проверяет такие опечатки:

```bash
cd server
npm run db:check
```

---

**Дата создания:** Ноябрь 2025

