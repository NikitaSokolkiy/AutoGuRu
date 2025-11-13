# 🚀 Быстрое дообучение модели

## ⚡ Самый простой способ (1 команда)

```bash
docker-compose exec ai_service bash scripts/retrain_from_db.sh
docker-compose restart ai_service
```

Это автоматически:
1. Экспортирует данные из БД
2. Дообучает модель
3. Сохраняет бэкап старой модели

---

## 📝 Вручную (3 шага)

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

## 🔍 Проверка качества

```bash
docker-compose exec ai_service python model/evaluate_model.py
```

---

## 📊 Добавление данных вручную

Создайте CSV файл `data/new_cases.csv`:

```csv
symptoms,fault_type,node,mileage,car_model
"двигатель троит на холостых",Неисправность свечей,engine,150000,Toyota Camry
"скрип при торможении",Износ колодок,brakes,80000,Honda Accord
```

Затем:

```bash
docker-compose exec ai_service python model/retrain_model.py \
    --old-data data/training_data.csv \
    --new-data data/new_cases.csv \
    --model-dir model \
    --output model \
    --retrain-all
```

---

📖 **Подробная инструкция:** [HOW_TO_RETRAIN_MODEL.md](./HOW_TO_RETRAIN_MODEL.md)

