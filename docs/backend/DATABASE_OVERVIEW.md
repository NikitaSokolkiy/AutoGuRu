# 📊 Обзор баз данных проекта АвтоГуру

## 🗄️ Используемые базы данных

### PostgreSQL 14 (единственная БД)

**Параметры подключения:**
- **База данных:** `autoguru`
- **Пользователь:** `autoguru_user`
- **Пароль:** `autoguru_pass`
- **Порт:** `5433` (host) → `5432` (container)
- **Хост:** `db` (в Docker) или `localhost` (локально)

**Connection String:**
```
postgres://autoguru_user:autoguru_pass@db:5432/autoguru
```

## 📋 Таблицы базы данных

### Активные таблицы (12)

| Таблица | Описание | Записей* | Связи |
|---------|----------|----------|-------|
| `users` | Пользователи системы | 12+ | → cars, posts, issues |
| `cars` | Автомобили пользователей | 14+ | ← users, → posts |
| `posts` | Посты о поломках | 16+ | ← users, cars, → issues, comments |
| `issues` | Зарегистрированные поломки | 22+ | ← posts, → breakdown_stats |
| `guides` | Официальные руководства | 3+ | - |
| `stats` | Агрегированная статистика | 7+ | ← issues |
| `comments` | Комментарии к постам | 5+ | ← users, posts |
| `post_ratings` | Оценки постов | 0+ | ← users, posts |
| `vehicle_models` | Каталог моделей автомобилей | 40+ | → breakdown_stats |
| `breakdown_stats` | Статистика поломок | 1200+ | ← vehicle_models, issues |
| `car_repairs` | История ремонтов | 8+ | ← cars, users |
| `ai_training_data` | Данные для ML | 100+ | - |

*Количество записей примерное, зависит от загруженных seed данных

### Неиспользуемые таблицы (старая схема)

Эти таблицы могут существовать, но не используются:
- `solutions` → заменена на `posts`
- `ai_predictions` → заменена на `issues` с `source='ai'`
- `tags` → не используется
- `issue_tags` → не используется
- `user_votes` → заменена на `post_ratings`

## 🔗 Связи между таблицами

```
users (1) ──< cars (N)
users (1) ──< posts (N)
users (1) ──< issues (N)
users (1) ──< comments (N)
users (1) ──< post_ratings (N)
users (1) ──< car_repairs (N)

cars (1) ──< posts (N)
cars (1) ──< car_repairs (N)
cars (N) ──> vehicle_models (1) [через vehicle_model_id]

posts (1) ──< issues (N)
posts (1) ──< comments (N)
posts (1) ──< post_ratings (N)

vehicle_models (1) ──< breakdown_stats (N)

issues (N) ──> breakdown_stats (агрегация через синхронизацию)
```

## 🔄 Синхронизация данных

### Posts → Issues → Breakdown Stats

**Процесс:**
1. Пользователь создает **пост** с `car_id` и `node`
2. Автоматически создается **issue** (неподтвержденный)
3. Админ одобряет пост → issue становится `confirmed: true`
4. Автоматически синхронизируется с **breakdown_stats**

**Функция синхронизации:**
- `syncIssuesToBreakdownStats()` в `server/src/services/breakdownStatsSync.js`
- Запускается автоматически при:
  - Одобрении поста
  - Подтверждении issue
  - Создании подтвержденного issue

## 🛠️ Подключение к БД

### Backend использует два способа:

1. **Sequelize ORM** (`server/src/models/index.js`)
   - Для работы с моделями
   - Автоматические связи
   - Миграции и синхронизация

2. **pg Pool** (`server/src/config/db.js`)
   - Для прямых SQL запросов
   - Максимум 20 соединений
   - Timeout: 30 секунд

## 📊 Статистика (примерная)

При загрузке `seed_data_v4_realistic.sql`:
- Users: 12
- Cars: 14
- Posts: 16
- Issues: 22 (16 подтверждено)
- Breakdown Stats: 1200+ (для 40 моделей × 6 лет × 8 категорий)
- Vehicle Models: 40
- Car Repairs: 8
- Comments: 5
- Guides: 3

## 🔍 Проверка БД

### Через скрипт:
```bash
cd server
npm run db:check
```

### Через SQL:
```bash
docker-compose exec -T db psql -U autoguru_user -d autoguru -c "
SELECT 
  (SELECT COUNT(*) FROM users) as users,
  (SELECT COUNT(*) FROM cars) as cars,
  (SELECT COUNT(*) FROM posts) as posts,
  (SELECT COUNT(*) FROM issues) as issues,
  (SELECT COUNT(*) FROM breakdown_stats) as breakdown_stats;
"
```

## 📖 Дополнительная информация

- **Схема БД:** `db/DATABASE_SCHEMA.md`
- **Seed данные:** `db/seed/README.md`
- **Проверка БД:** `docs/backend/DB_CHECK_AND_CLEAN.md`
- **Синхронизация:** `docs/backend/SYNC_BREAKDOWN_STATS.md`

---

**Дата создания:** Ноябрь 2025

