# ⚡ Быстрый старт: Аналитика и AI

## 🚀 Проверка работы системы

### 1. Запуск тестового скрипта

```bash
node scripts/test_analytics_ai_integration.js
```

Скрипт проверит:
- ✅ Подключение к БД
- ✅ API Breakdown Stats
- ✅ AI сервис
- ✅ AI предсказания
- ✅ API статистики
- ✅ Интеграцию данных

### 2. Проверка API вручную

```bash
# Breakdown stats
curl http://localhost:4000/api/vehicles/breakdowns?vehicleModelId=1

# AI предсказание
curl -X POST http://localhost:4000/api/ai/predict \
  -H "Content-Type: application/json" \
  -d '{
    "symptoms": "чек двигателя горит, ошибка P0401",
    "car_brand": "Toyota",
    "car_model": "Fortuner",
    "mileage": 90000,
    "node": "engine"
  }'

# Статистика
curl http://localhost:4000/api/stats/dashboard
```

### 3. Синхронизация данных

Если нужно синхронизировать issues -> breakdown_stats:

```javascript
// В Node.js
import { syncIssuesToBreakdownStats } from './server/src/services/breakdownStatsSync.js';

const result = await syncIssuesToBreakdownStats();
console.log(result); // { synced: 10, created: 5, updated: 3 }
```

---

## ✅ Чеклист работоспособности

- [ ] БД запущена и доступна
- [ ] Есть данные в `issues` (подтвержденные)
- [ ] Есть данные в `breakdown_stats`
- [ ] API сервер запущен на порту 4000
- [ ] AI сервис запущен на порту 8000
- [ ] Тестовый скрипт проходит все проверки

---

## 🔧 Troubleshooting

**Проблема:** Нет данных в breakdown_stats

**Решение:**
1. Загрузите seed данные: `npm run seed`
2. Запустите синхронизацию: `syncIssuesToBreakdownStats()`

**Проблема:** AI не отвечает

**Решение:**
1. Проверьте что AI сервис запущен: `docker-compose ps`
2. Проверьте `AI_SERVICE_URL` в `.env`

---

**Подробнее:** [ANALYTICS_AI_INTEGRATION.md](./ANALYTICS_AI_INTEGRATION.md)

