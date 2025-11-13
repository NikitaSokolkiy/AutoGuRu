# ⚡ Быстрое исправление опечатки "Biение"

## 🔧 Исправление в БД

### Вариант 1: Через Docker (рекомендуется)

```bash
# Через server контейнер с правильным путем
docker-compose exec server psql -U autoguru_user -d autoguru -h db \
  -f /usr/src/app/db/scripts/fix_typos_in_db.sql
```

### Вариант 2: Прямой SQL (самый простой)

```bash
docker-compose exec db psql -U autoguru_user -d autoguru << 'EOF'
UPDATE posts 
SET 
  title = REPLACE(title, 'Biение', 'Биение'),
  body = REPLACE(body, 'Biение', 'Биение')
WHERE title LIKE '%Biение%' OR body LIKE '%Biение%';

UPDATE issues 
SET symptoms = REPLACE(symptoms::text, 'Biение', 'Биение')::text[]
WHERE symptoms::text LIKE '%Biение%';

UPDATE car_repairs 
SET 
  title = REPLACE(title, 'Biение', 'Биение'),
  issue_description = REPLACE(issue_description, 'Biение', 'Биение'),
  solution_description = REPLACE(solution_description, 'Biение', 'Биение')
WHERE title LIKE '%Biение%' 
   OR issue_description LIKE '%Biение%' 
   OR solution_description LIKE '%Biение%';

-- Проверка
SELECT COUNT(*) as remaining_typos FROM posts 
WHERE title LIKE '%Biение%' OR body LIKE '%Biение%';
EOF
```

### Вариант 3: Через API или перезагрузка seed данных

```bash
# Перезагрузить seed данные (исправит все опечатки)
docker-compose exec server npm run seed:force
```

## ✅ Проверка

```bash
# Проверить через Docker
docker-compose exec server npm run db:check

# Или проверить вручную
docker-compose exec db psql -U autoguru_user -d autoguru -c "
SELECT id, title, body 
FROM posts 
WHERE title LIKE '%Biение%' OR body LIKE '%Biение%';
"
```

---

**Время:** ~30 секунд  
**Примечание:** Если запускаете локально, используйте `localhost:5433` вместо `db`
