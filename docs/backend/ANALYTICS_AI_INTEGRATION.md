# 🔗 Интеграция БД, AI и аналитики по поломкам

## 📋 Обзор

Система интегрирует три основных компонента:
1. **База данных** - хранение данных о поломках (issues, breakdown_stats)
2. **AI сервис** - предсказание поломок на основе симптомов
3. **Аналитика** - статистика и рекомендации по поломкам

---

## 🔄 Поток данных

```
┌─────────────┐
│   Issues    │ ────┐
│ (подтвержденные) │    │
└─────────────┘    │    │
                   │    │ Синхронизация
┌─────────────┐    │    │
│ Breakdown   │ ◄──┘    │
│   Stats     │         │
└─────────────┘         │
                        │
┌─────────────┐         │
│ AI Service  │ ◄───────┘
│ (ML Model)  │
└─────────────┘
        │
        │ Предсказания
        ▼
┌─────────────┐
│  Analytics  │
│  API        │
└─────────────┘
```

---

## 📊 Таблицы базы данных

### 1. `issues` - Поломки
- Хранит подтвержденные и AI-предсказанные поломки
- Связь: `brand`, `model`, `year`, `node`

### 2. `breakdown_stats` - Статистика поломок
- Частота поломок на 1000 автомобилей
- Средняя стоимость ремонта
- Риск поломки по пробегу
- Связь: `vehicle_model_id`, `year`, `issue_category`

### 3. `stats` - Агрегированная статистика
- Агрегированные данные по маркам/моделям/узлам
- Обновляется автоматически при создании issues

### 4. `ai_training_data` - Данные для обучения AI
- Подтвержденные кейсы для обучения ML модели
- Связь с issues через `brand`, `model`, `node`

---

## 🔌 API Endpoints

### Breakdown Stats

```http
GET /api/vehicles/breakdowns?vehicleModelId=1&year=2020
```

**Ответ:**
```json
{
  "success": true,
  "data": {
    "vehicle": { ... },
    "breakdowns": [
      {
        "issue_category": "engine",
        "issue_name": "Проблемы с двигателем",
        "frequency_per_1000": 12.5,
        "average_cost": 35000,
        "risk_level": "medium",
        "risk_mileage": 80000
      }
    ],
    "trend": [ ... ],
    "recommendations": [
      {
        "issue": "Проблемы с двигателем",
        "focus": "engine",
        "probability": 0.25,
        "probabilityPercent": 25,
        "recommendedMileage": 80000,
        "riskLevel": "medium",
        "advice": "..."
      }
    ]
  }
}
```

### AI Prediction

```http
POST /api/ai/predict
Content-Type: application/json

{
  "symptoms": "чек двигателя горит, ошибка P0401",
  "car_brand": "Toyota",
  "car_model": "Fortuner",
  "mileage": 90000,
  "node": "engine"
}
```

**Ответ:**
```json
{
  "success": true,
  "data": {
    "prediction": "Закоксовался клапан EGR",
    "probability": 0.92,
    "confidence": "high",
    "advice": [ ... ],
    "source": "rule_engine"
  }
}
```

### Statistics Dashboard

```http
GET /api/stats/dashboard
```

**Ответ:**
```json
{
  "success": true,
  "data": {
    "overview": {
      "total_issues": 150,
      "confirmed_issues": 120,
      "total_posts": 200,
      "avg_probability": 0.75
    },
    "top_brands": [ ... ],
    "top_nodes": [ ... ]
  }
}
```

---

## 🔄 Синхронизация данных

### Автоматическая синхронизация

При создании подтвержденного `issue`:
1. Обновляется таблица `stats` (агрегированная статистика)
2. Можно запустить синхронизацию в `breakdown_stats`

### Ручная синхронизация

```javascript
import { syncIssuesToBreakdownStats } from './services/breakdownStatsSync.js';

// Синхронизация issues -> breakdown_stats
const result = await syncIssuesToBreakdownStats();
console.log(`Создано: ${result.created}, Обновлено: ${result.updated}`);
```

---

## 🤖 Интеграция AI

### 1. Rule-Based Engine

Использует экспертные правила для быстрого анализа:
- Высокая точность для известных симптомов
- Модель-специфичные правила (например, для Toyota Fortuner)

### 2. ML Model

Обучена на `ai_training_data`:
- TF-IDF векторизация симптомов
- Random Forest классификатор
- Учитывает пробег автомобиля

### 3. Hybrid подход

Система выбирает лучший результат:
- Если ML уверена (>0.7) → использует ML
- Если Rule-based уверена (>0.6) → использует правила
- Иначе → комбинирует результаты

---

## 📈 Аналитика

### Рекомендации на основе breakdown_stats

Рекомендации генерируются из:
1. **Частота поломок** (`frequency_per_1000`)
2. **Риск по пробегу** (`risk_mileage`, `risk_level`)
3. **Средняя стоимость** (`average_cost`)

Формула вероятности:
```
probability = frequency_per_1000 / total_frequency
```

### Тренды

Аналитика показывает тренды по годам:
- Общий тренд поломок
- Тренд по категориям (engine, transmission, etc.)

---

## 🧪 Тестирование

Используйте скрипт для проверки интеграции:

```bash
node scripts/test_analytics_ai_integration.js
```

Скрипт проверяет:
1. ✅ Подключение к БД
2. ✅ API Breakdown Stats
3. ✅ AI сервис
4. ✅ AI предсказания
5. ✅ API статистики
6. ✅ Интеграцию данных

---

## 🔧 Настройка

### Переменные окружения

```env
# База данных
DATABASE_URL=postgres://user:pass@localhost:5432/autoguru

# AI сервис
AI_SERVICE_URL=http://localhost:8000

# API
API_URL=http://localhost:4000/api
```

### Запуск синхронизации

Можно добавить в cron или запускать периодически:

```javascript
// В server/src/jobs/syncBreakdownStats.js
import cron from 'node-cron';
import { syncIssuesToBreakdownStats } from '../services/breakdownStatsSync.js';

// Каждый день в 2:00
cron.schedule('0 2 * * *', async () => {
  await syncIssuesToBreakdownStats();
});
```

---

## 📝 Примеры использования

### Получение рекомендаций для автомобиля

```javascript
// 1. Получить breakdown stats
const stats = await axios.get('/api/vehicles/breakdowns', {
  params: { vehicleModelId: 1, year: 2020 }
});

// 2. Получить AI предсказание
const prediction = await axios.post('/api/ai/predict', {
  symptoms: 'чек двигателя горит',
  car_brand: 'Toyota',
  car_model: 'Fortuner',
  mileage: 90000,
  node: 'engine'
});

// 3. Объединить рекомендации
const recommendations = [
  ...stats.data.recommendations,
  {
    source: 'ai',
    prediction: prediction.data.prediction,
    probability: prediction.data.probability
  }
];
```

---

## ✅ Проверка работоспособности

### Чеклист:

- [ ] БД содержит данные в `issues`, `breakdown_stats`, `stats`
- [ ] API `/api/vehicles/breakdowns` возвращает данные
- [ ] API `/api/ai/predict` работает и возвращает предсказания
- [ ] API `/api/stats/dashboard` показывает статистику
- [ ] Рекомендации генерируются на основе breakdown_stats
- [ ] AI учитывает модель автомобиля (Toyota Fortuner)
- [ ] Синхронизация issues -> breakdown_stats работает

---

## 🐛 Troubleshooting

### Проблема: Нет рекомендаций в breakdown_stats

**Решение:**
1. Проверьте что есть данные в `breakdown_stats`
2. Запустите синхронизацию: `syncIssuesToBreakdownStats()`
3. Проверьте что `vehicle_model_id` корректный

### Проблема: AI не отвечает

**Решение:**
1. Проверьте что AI сервис запущен: `curl http://localhost:8000/health`
2. Проверьте `AI_SERVICE_URL` в `.env`
3. Проверьте логи AI сервиса

### Проблема: Нет данных в статистике

**Решение:**
1. Убедитесь что есть подтвержденные issues
2. Загрузите seed данные: `npm run seed`
3. Проверьте что `updateStatistics()` вызывается при создании issues

---

**Дата создания:** Ноябрь 2025  
**Версия:** 1.0

