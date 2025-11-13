# ⚡ Исправление опечатки "Biение" - ПРЯМО СЕЙЧАС

## 🚀 Самый простой способ

```bash
# 1. Перейдите в корневую директорию проекта
cd "/Users/nikitasokolskiy/Documents/develop/Диплом ЮФУ Develop/VibecodeUse"

# 2. Выполните SQL через файл
docker-compose exec -T db psql -U autoguru_user -d autoguru < fix_typos.sql
```

## ✅ Или через один SQL запрос

```bash
docker-compose exec -T db psql -U autoguru_user -d autoguru -c "
UPDATE posts SET title = REPLACE(title, 'Biение', 'Биение'), body = REPLACE(body, 'Biение', 'Биение') WHERE title LIKE '%Biение%' OR body LIKE '%Biение%';
UPDATE issues SET symptoms = REPLACE(symptoms::text, 'Biение', 'Биение')::text[] WHERE symptoms::text LIKE '%Biение%';
SELECT 'Исправлено!' as result;
"
```

## 🔍 Проверка

```bash
# Проверить что опечатка исправлена
docker-compose exec -T db psql -U autoguru_user -d autoguru -c "
SELECT id, title FROM posts WHERE title LIKE '%Biение%' OR body LIKE '%Biение%';
"
```

Если ничего не вернулось - значит все исправлено! ✅

---

**Примечание:** Флаг `-T` отключает TTY режим, что позволяет использовать перенаправление ввода.

