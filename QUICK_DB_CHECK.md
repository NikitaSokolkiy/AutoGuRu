# ⚡ Быстрая проверка БД

## 🚀 Запуск проверки

```bash
cd server
npm run db:check
```

Или через Docker:
```bash
docker-compose exec server npm run db:check
```

## 📋 Что проверяется

1. ✅ **Таблицы** - все таблицы и неиспользуемые (старая схема)
2. ✅ **Посты** - ошибки в текстах, HTML-теги, пустые поля
3. ✅ **Синхронизация** - posts → issues → breakdown_stats
4. ✅ **Статистика** - количество записей в каждой таблице

## 🔧 Что делать с результатами

### Если найдены неиспользуемые таблицы:
```bash
# Удалить пустые таблицы (старая схема UUID)
docker-compose exec db psql -U autoguru_user -d autoguru -f /usr/src/app/db/scripts/drop_unused_tables.sql
```

### Если найдены проблемы синхронизации:
```bash
# Запустить синхронизацию
curl -X POST http://localhost:4000/api/admin/sync-breakdown-stats \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### Если найдены ошибки в постах:
См. `docs/backend/DB_CHECK_AND_CLEAN.md` для SQL-запросов исправления.

---

**Подробная документация:** `docs/backend/DB_CHECK_AND_CLEAN.md`

