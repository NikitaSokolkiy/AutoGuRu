# 🔄 Синхронизация постов с аналитикой поломок

## 📋 Проблема

Раньше новые посты не синхронизировались автоматически с данными в разделе "Аналитика по поломкам". Это происходило потому что:

1. Посты создавались, но не создавали соответствующие `issues`
2. `issues` не синхронизировались с `breakdown_stats`
3. Аналитика брала данные только из `breakdown_stats`

## ✅ Решение

Теперь реализована автоматическая синхронизация:

### 1. При создании поста

Когда пользователь создает пост с `car_id` и `node`:

```javascript
// server/src/controllers/postController.js
// Автоматически создается issue из поста
if (car_id && node) {
  const issue = await Issue.create({
    post_id: post.id,
    brand, model, year,
    node, symptoms,
    confirmed: false, // Требует подтверждения
  });
}
```

### 2. При одобрении поста админом

Когда админ одобряет пост:

```javascript
// server/src/controllers/adminController.js
// 1. Подтверждается связанный issue
issue.confirmed = true;

// 2. Синхронизируется с breakdown_stats
await syncIssuesToBreakdownStats();
```

### 3. При создании/подтверждении issue

Когда создается или подтверждается issue:

```javascript
// server/src/controllers/issueController.js
if (confirmed === true) {
  await syncIssuesToBreakdownStats();
}
```

## 🔄 Процесс синхронизации

Функция `syncIssuesToBreakdownStats()`:

1. **Находит все подтвержденные issues** (`confirmed: true`)
2. **Группирует их** по марке, модели, году и узлу
3. **Вычисляет статистику:**
   - Частота поломок (frequency_per_1000)
   - Средняя стоимость ремонта (average_cost)
   - Средний пробег (risk_mileage)
   - Уровень риска (risk_level)
4. **Обновляет или создает записи** в `breakdown_stats`

## 📊 Как это работает в аналитике

Аналитика использует данные из `breakdown_stats`:

```javascript
// GET /api/vehicles/breakdowns
// Возвращает данные из breakdown_stats
const stats = await BreakdownStat.findAll({
  where: { vehicle_model_id, year },
});
```

Когда синхронизируются новые посты:
- ✅ Создаются новые записи в `breakdown_stats`
- ✅ Обновляются существующие записи
- ✅ Аналитика автоматически показывает новые данные

## 🛠️ Ручная синхронизация

Админы могут запустить синхронизацию вручную:

```bash
# API endpoint
POST /api/admin/sync-breakdown-stats

# Ответ
{
  "success": true,
  "message": "Синхронизация завершена",
  "data": {
    "synced": 15,
    "created": 3,
    "updated": 12
  }
}
```

## 📝 Примеры

### Пример 1: Создание поста

```javascript
// Пользователь создает пост
POST /api/posts
{
  "car_id": 1,
  "node": "engine",
  "symptoms": ["чек двигателя горит", "P0401"],
  "title": "Проблема с EGR"
}

// Автоматически создается issue:
{
  "post_id": 123,
  "brand": "Toyota",
  "model": "Fortuner",
  "node": "engine",
  "confirmed": false
}

// После одобрения админом:
// - issue.confirmed = true
// - Синхронизация с breakdown_stats
// - Аналитика обновляется
```

### Пример 2: Прямое создание issue

```javascript
// Создание подтвержденного issue
POST /api/issues
{
  "brand": "Toyota",
  "model": "Fortuner",
  "year": 2020,
  "node": "engine",
  "confirmed": true
}

// Автоматически синхронизируется с breakdown_stats
```

## 🔍 Проверка синхронизации

### 1. Проверить количество issues

```sql
SELECT COUNT(*) FROM issues WHERE confirmed = true;
```

### 2. Проверить breakdown_stats

```sql
SELECT COUNT(*) FROM breakdown_stats;
SELECT * FROM breakdown_stats ORDER BY created_at DESC LIMIT 10;
```

### 3. Проверить через API

```bash
# Проверить аналитику
curl "http://localhost:4000/api/vehicles/breakdowns?vehicleModelId=1"

# Запустить синхронизацию
curl -X POST http://localhost:4000/api/admin/sync-breakdown-stats \
  -H "Authorization: Bearer <admin_token>"
```

## ⚠️ Важные моменты

1. **Только подтвержденные issues** синхронизируются
2. **Посты требуют одобрения** админа перед синхронизацией
3. **Синхронизация может занять время** при большом количестве issues
4. **Автоматическая синхронизация** происходит при:
   - Одобрении поста
   - Создании подтвержденного issue
   - Обновлении issue на confirmed: true

## 🚀 Рекомендации

1. **Регулярно одобряйте посты** - это обновит аналитику
2. **Используйте ручную синхронизацию** если нужно обновить старые данные
3. **Проверяйте логи** для отслеживания синхронизации

---

**Дата создания:** Ноябрь 2025  
**Обновлено:** После добавления автоматической синхронизации

