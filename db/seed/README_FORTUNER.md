# 🚗 Toyota Fortuner - Инструкция по загрузке данных

## 📋 Обзор

Файл `toyota_fortuner_data.sql` содержит детальные данные о Toyota Fortuner, основанные на реальном исследовании типичных поломок и проблем этой модели.

## 🎯 Что включено

- ✅ **5 автомобилей Fortuner** для пользователей
- ✅ **10 постов** с реальными кейсами поломок
- ✅ **10 поломок (issues)** с детальными решениями
- ✅ **72 записи breakdown_stats** (9 годов × 8 категорий)
- ✅ **8 записей истории ремонтов**
- ✅ **18 записей для AI обучения**
- ✅ **24 комментария** к постам
- ✅ **30 оценок** постов
- ✅ **5 гайдов** по Fortuner

## 📊 Типичные проблемы Fortuner

### Критические (дорогие):
1. **Турбина** - 280,000 руб. (90,000-120,000 км)
2. **ТНВД** - 220,000 руб. (100,000-120,000 км)
3. **DPF** - 180,000 руб. (100,000-130,000 км)

### Высокие:
4. **Дифференциал** - 95,000 руб. (100,000-120,000 км)
5. **EGR клапан** - 45,000 руб. (80,000-100,000 км)

### Средние:
6. **Амортизаторы** - 42,000 руб. (80,000-100,000 км)
7. **Раздаточная коробка** - 35,000 руб. (100,000-130,000 км)
8. **Тормозные диски** - 32,000 руб. (90,000-100,000 км)

## 🚀 Загрузка данных

### Вариант 1: После основной загрузки

```bash
# Сначала загрузите основные данные
docker-compose exec db psql -U autoguru_user -d autoguru -f /db/seed/seed_data_v4_realistic.sql

# Затем загрузите данные Fortuner
docker-compose exec db psql -U autoguru_user -d autoguru -f /db/seed/toyota_fortuner_data.sql
```

### Вариант 2: Локально

```bash
psql -U autoguru_user -d autoguru -f db/seed/toyota_fortuner_data.sql
```

## ✅ Проверка загрузки

```sql
-- Проверить автомобили Fortuner
SELECT id, brand, model, year, mileage, engine
FROM cars 
WHERE brand = 'Toyota' AND model = 'Fortuner';

-- Проверить посты
SELECT id, title, node, created_at
FROM posts 
WHERE title LIKE '%Fortuner%' OR EXISTS (
  SELECT 1 FROM cars c WHERE c.id = posts.car_id 
  AND c.brand = 'Toyota' AND c.model = 'Fortuner'
);

-- Проверить поломки
SELECT id, node, symptoms, solution_cost, probability
FROM issues 
WHERE brand = 'Toyota' AND model = 'Fortuner';

-- Статистика breakdown_stats
SELECT issue_category, COUNT(*) as count, AVG(frequency_per_1000) as avg_freq
FROM breakdown_stats bs
JOIN vehicle_models vm ON bs.vehicle_model_id = vm.id
WHERE vm.brand = 'Toyota' AND vm.model = 'Fortuner'
GROUP BY issue_category
ORDER BY count DESC;
```

## 📈 Ожидаемые результаты

После загрузки вы должны увидеть:

- **Автомобили:** 5 Fortuner
- **Посты:** 10
- **Поломки:** 10
- **Breakdown stats:** 72 (9 годов × 8 категорий)
- **Ремонты:** 8
- **AI данные:** 18
- **Комментарии:** 24
- **Оценки:** 30
- **Гайды:** 5

## 🔄 Обновление AI модели

После загрузки данных обновите модель:

```bash
cd ai_service/model
python train_model.py --data ../data/training_data_with_fortuner.csv
```

## 📖 Дополнительная информация

Подробное исследование: [docs/ai/TOYOTA_FORTUNER_RESEARCH.md](../../docs/ai/TOYOTA_FORTUNER_RESEARCH.md)

---

**Готово!** 🎉 Теперь у вас есть полные данные о Toyota Fortuner в системе.

