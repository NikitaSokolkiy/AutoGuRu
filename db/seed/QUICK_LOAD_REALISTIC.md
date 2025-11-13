# ⚡ Быстрая загрузка реалистичных данных

## 🚀 Одна команда

```bash
# Docker
docker-compose exec db psql -U autoguru_user -d autoguru -f /db/seed/seed_data_v4_realistic.sql

# Локально
psql -U autoguru_user -d autoguru -f db/seed/seed_data_v4_realistic.sql
```

## ✅ Что загрузится

- **12 пользователей** (включая админа)
- **45+ моделей автомобилей** (10 марок)
- **14 автомобилей пользователей**
- **16 постов** с реальными кейсами
- **22 поломки** (16 подтвержденных)
- **1000+ записей breakdown_stats**
- **16 записей истории ремонтов**
- **23 записи для обучения AI**
- **14 комментариев**
- **23 оценки**

## 🔍 Проверка

```sql
SELECT 
  (SELECT COUNT(*) FROM users) as users,
  (SELECT COUNT(*) FROM vehicle_models) as models,
  (SELECT COUNT(*) FROM cars) as cars,
  (SELECT COUNT(*) FROM posts) as posts,
  (SELECT COUNT(*) FROM issues) as issues,
  (SELECT COUNT(*) FROM breakdown_stats) as breakdown_stats;
```

**Ожидаемые результаты:**
- users: 12
- models: 45+
- cars: 14
- posts: 16
- issues: 22
- breakdown_stats: 1000+

## 📊 Статистика по маркам

```sql
SELECT brand, COUNT(*) as models_count
FROM vehicle_models
GROUP BY brand
ORDER BY models_count DESC;
```

## 🎯 Реалистичность данных

- **Toyota** - низкая частота поломок (надежность)
- **Lada** - высокая частота поломок (особенно подвеска)
- **Nissan** - проблемы с вариаторами (×1.5)
- **Volkswagen** - проблемы с DSG (×1.3)
- **BMW** - дорогие запчасти (×2.5)

---

**Готово!** 🎉 Теперь у вас есть реалистичные данные для демонстрации.

