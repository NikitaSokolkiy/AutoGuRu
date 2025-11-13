# ⚡ Быстрая диагностика проекта

## 🚀 Запуск

### ✅ Рекомендуется (внутри Docker):

```bash
docker-compose exec server npm run diagnostics
```

Это гарантирует правильные сетевые адреса и доступ к БД и AI Service.

### Или локально:

```bash
cd server
npm run diagnostics
```

**Примечание:** При локальном запуске убедитесь что:
- БД доступна на `localhost:5433`
- AI Service доступен на `localhost:8000`
- Правильный `DATABASE_URL` в `.env`

## 📊 Что проверяется

1. ✅ **База данных** - PostgreSQL (единственная БД)
2. ✅ **Backend API** - Node.js сервер
3. ✅ **AI Service** - Python сервис
4. ✅ **Frontend** - React приложение
5. ✅ **Docker** - Все контейнеры
6. ✅ **Синхронизация** - Posts → Issues → Breakdown Stats

## 📋 Используемые базы данных

**Только PostgreSQL 14:**
- База: `autoguru`
- Пользователь: `autoguru_user`
- Порт: `5433` (host) → `5432` (container)
- 12 таблиц

## 🔗 Взаимодействие

```
Frontend → Backend API → PostgreSQL
                ↓
           AI Service → ML Models
```

---

**Подробная документация:** `docs/backend/FULL_DIAGNOSTICS.md`

