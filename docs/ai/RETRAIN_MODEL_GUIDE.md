# 🔄 Как дообучить модель - Краткая инструкция

## 🚀 Самый простой способ

```bash
# Автоматическое дообучение из БД (1 команда)
docker-compose exec ai_service bash scripts/retrain_from_db.sh

# Перезапустить AI сервис
docker-compose restart ai_service
```

---

## 📝 Пошагово

### Шаг 1: Экспорт данных из БД

```bash
docker-compose exec ai_service python scripts/export_training_data_from_db.py \
    --output data/training_data_from_db.csv
```

### Шаг 2: Дообучение модели

```bash
docker-compose exec ai_service python model/retrain_model.py \
    --old-data data/training_data.csv \
    --new-data data/training_data_from_db.csv \
    --model-dir model \
    --output model \
    --retrain-all
```

### Шаг 3: Перезапуск сервиса

```bash
docker-compose restart ai_service
```

---

## 📊 Проверка качества

```bash
docker-compose exec ai_service python model/evaluate_model.py
```

---

## 📁 Добавление данных вручную

Создайте CSV файл `ai_service/data/new_cases.csv`:

```csv
symptoms,fault_type,node,mileage,car_model
"двигатель троит на холостых",Неисправность свечей,engine,150000,Toyota Camry
"скрип при торможении",Износ колодок,brakes,80000,Honda Accord
```

Затем дообучите:

```bash
docker-compose exec ai_service python model/retrain_model.py \
    --old-data data/training_data.csv \
    --new-data data/new_cases.csv \
    --model-dir model \
    --output model \
    --retrain-all
```

---

## 📖 Документация

- **Краткая инструкция:** [ai_service/QUICK_RETRAIN.md](./ai_service/QUICK_RETRAIN.md)
- **Подробное руководство:** [docs/ai/HOW_TO_RETRAIN_MODEL.md](./docs/ai/HOW_TO_RETRAIN_MODEL.md)
- **Быстрая справка:** [docs/ai/RETRAIN_QUICK.md](./docs/ai/RETRAIN_QUICK.md)

