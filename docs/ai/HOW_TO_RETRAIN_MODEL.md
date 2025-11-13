# 🔄 Руководство по дообучению ML модели

## Обзор

Это руководство описывает различные способы дообучения ML модели для улучшения точности предсказаний.

---

## 📋 Содержание

1. [Быстрый старт](#быстрый-старт)
2. [Способы дообучения](#способы-дообучения)
3. [Добавление данных из БД](#добавление-данных-из-бд)
4. [Добавление данных вручную](#добавление-данных-вручную)
5. [Проверка качества модели](#проверка-качества-модели)

---

## 🚀 Быстрый старт

### Автоматическое дообучение из БД

```bash
# В Docker контейнере
docker-compose exec ai_service bash scripts/retrain_from_db.sh

# Или локально
cd ai_service
bash scripts/retrain_from_db.sh
```

Этот скрипт:
1. Экспортирует данные из БД (`issues` таблица)
2. Объединяет со старыми данными
3. Дообучает модель
4. Сохраняет бэкап старой модели

---

## 📚 Способы дообучения

### 1. Дообучение на новых данных из CSV

```bash
cd ai_service

# Дообучение с сохранением старой модели
python model/retrain_model.py \
    --old-data data/training_data.csv \
    --new-data data/new_training_data.csv \
    --model-dir model \
    --output model \
    --retrain-all
```

**Параметры:**
- `--old-data` - путь к старым данным (CSV)
- `--new-data` - путь к новым данным (CSV) **[обязательно]**
- `--model-dir` - директория с существующей моделью
- `--output` - директория для сохранения новой модели
- `--retrain-all` - полное переобучение на всех данных (рекомендуется)

### 2. Дообучение из базы данных

#### Шаг 1: Экспорт данных из БД

```bash
cd ai_service

# Экспорт только подтвержденных issues
python scripts/export_training_data_from_db.py \
    --db-url "postgres://autoguru_user:autoguru_pass@localhost:5433/autoguru" \
    --output data/training_data_from_db.csv

# Экспорт всех issues (включая неподтвержденные)
python scripts/export_training_data_from_db.py \
    --db-url "postgres://autoguru_user:autoguru_pass@localhost:5433/autoguru" \
    --output data/training_data_from_db.csv \
    --all
```

#### Шаг 2: Дообучение модели

```bash
python model/retrain_model.py \
    --old-data data/training_data.csv \
    --new-data data/training_data_from_db.csv \
    --model-dir model \
    --output model \
    --retrain-all
```

### 3. Добавление данных через API

Через API endpoint `/api/ai/train`:

```bash
curl -X POST http://localhost:4000/api/ai/train \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "symptoms": "двигатель троит на холостых оборотах",
    "fault_type": "Неисправность свечей зажигания",
    "node": "engine",
    "car_model": "Toyota Camry",
    "mileage": 150000
  }'
```

Данные сохраняются в `data/new_training_data.csv` и могут быть использованы для дообучения.

---

## 📊 Формат данных для обучения

### CSV файл должен содержать колонки:

| Колонка | Описание | Обязательно |
|---------|----------|-------------|
| `symptoms` | Описание симптомов | ✅ Да |
| `fault_type` | Тип поломки (диагноз) | ✅ Да |
| `node` | Узел автомобиля | ✅ Да |
| `mileage` | Пробег автомобиля | ⚠️ Опционально |
| `car_model` | Модель автомобиля | ⚠️ Опционально |

### Пример CSV:

```csv
symptoms,fault_type,node,mileage,car_model
"двигатель троит на холостых оборотах",Неисправность свечей зажигания,engine,150000,Toyota Camry
"скрип при торможении",Износ тормозных колодок,brakes,80000,Honda Accord
```

---

## 🔍 Проверка качества модели

После дообучения проверьте качество:

```bash
cd ai_service

# Детальная оценка модели
python model/evaluate_model.py

# Это покажет:
# - Confusion Matrix
# - Feature Importance
# - Cross-Validation результаты
# - Accuracy, Precision, Recall, F1-score
```

---

## 📝 Пошаговый процесс

### Вариант 1: Дообучение из БД (рекомендуется)

```bash
# 1. Остановите AI сервис (опционально)
docker-compose stop ai_service

# 2. Экспортируйте данные из БД
docker-compose exec ai_service python scripts/export_training_data_from_db.py \
    --output data/training_data_from_db.csv

# 3. Дообучите модель
docker-compose exec ai_service python model/retrain_model.py \
    --old-data data/training_data.csv \
    --new-data data/training_data_from_db.csv \
    --model-dir model \
    --output model \
    --retrain-all

# 4. Проверьте качество
docker-compose exec ai_service python model/evaluate_model.py

# 5. Перезапустите AI сервис
docker-compose restart ai_service
```

### Вариант 2: Добавление данных вручную

```bash
# 1. Создайте CSV файл с новыми данными
# data/new_cases.csv

# 2. Дообучите модель
docker-compose exec ai_service python model/retrain_model.py \
    --old-data data/training_data.csv \
    --new-data data/new_cases.csv \
    --model-dir model \
    --output model \
    --retrain-all

# 3. Перезапустите сервис
docker-compose restart ai_service
```

---

## 🔄 Автоматизация

### Cron для автоматического дообучения

Добавьте в crontab для автоматического дообучения каждую неделю:

```bash
# Каждую неделю в воскресенье в 2:00
0 2 * * 0 cd /path/to/project/ai_service && bash scripts/retrain_from_db.sh
```

---

## 📦 Структура файлов

```
ai_service/
├── model/
│   ├── model.pkl                    # Текущая модель
│   ├── vectorizer.pkl               # Векторaйзер
│   ├── metadata.json                # Метаданные модели
│   └── backups/                     # Бэкапы старых моделей
│       ├── model_20251106_120000.pkl
│       └── vectorizer_20251106_120000.pkl
├── data/
│   ├── training_data.csv            # Основные данные
│   ├── training_data_from_db.csv   # Данные из БД
│   └── new_training_data.csv       # Новые данные через API
└── scripts/
    ├── export_training_data_from_db.py
    └── retrain_from_db.sh
```

---

## ⚠️ Важные замечания

1. **Бэкап модели:** Старая модель автоматически сохраняется в `model/backups/`

2. **Минимум данных:** Рекомендуется минимум 50 записей для дообучения

3. **Качество данных:** 
   - Используйте только подтвержденные issues для лучшего качества
   - Проверяйте данные на дубликаты
   - Убедитесь что симптомы описаны подробно

4. **Перезапуск сервиса:** После дообучения обязательно перезапустите AI сервис:
   ```bash
   docker-compose restart ai_service
   ```

5. **Проверка качества:** Всегда проверяйте accuracy после дообучения

---

## 🐛 Решение проблем

### Проблема: Модель не загружается после дообучения

**Решение:**
```bash
# Проверьте что файлы сохранены
ls -la ai_service/model/model.pkl
ls -la ai_service/model/vectorizer.pkl

# Перезапустите сервис
docker-compose restart ai_service

# Проверьте логи
docker-compose logs ai_service
```

### Проблема: Низкая точность после дообучения

**Решение:**
1. Увеличьте количество данных
2. Проверьте качество данных (нет ли ошибок, опечаток)
3. Используйте `--retrain-all` для полного переобучения
4. Увеличьте `n_estimators` в `retrain_model.py`

### Проблема: Нет данных в БД для экспорта

**Решение:**
```bash
# Проверьте данные в БД
docker-compose exec db psql -U autoguru_user -d autoguru -c \
  "SELECT COUNT(*) FROM issues WHERE confirmed = TRUE AND symptoms IS NOT NULL;"

# Если данных мало, добавьте их через API или вручную
```

---

## 📈 Рекомендации

1. **Частота дообучения:** Раз в неделю или при накоплении 50+ новых подтвержденных cases

2. **Источники данных:**
   - Подтвержденные issues из БД (лучший вариант)
   - Данные из модерации постов
   - Ручной ввод экспертами

3. **Мониторинг качества:**
   - Отслеживайте accuracy после каждого дообучения
   - Сравнивайте с предыдущими версиями
   - Используйте `evaluate_model.py` для детального анализа

---

## 🎯 Примеры использования

### Пример 1: Быстрое дообучение на новых данных из БД

```bash
cd ai_service
bash scripts/retrain_from_db.sh
docker-compose restart ai_service
```

### Пример 2: Дообучение с конкретным файлом

```bash
docker-compose exec ai_service python model/retrain_model.py \
    --old-data data/training_data.csv \
    --new-data data/fortuner_training_data.csv \
    --model-dir model \
    --output model \
    --retrain-all
```

### Пример 3: Экспорт и проверка данных перед обучением

```bash
# 1. Экспорт
docker-compose exec ai_service python scripts/export_training_data_from_db.py \
    --output data/new_data.csv

# 2. Проверка данных
head -20 ai_service/data/new_data.csv

# 3. Дообучение
docker-compose exec ai_service python model/retrain_model.py \
    --old-data data/training_data.csv \
    --new-data data/new_data.csv \
    --model-dir model \
    --output model \
    --retrain-all
```

---

**Дата создания:** Ноябрь 2025  
**Последнее обновление:** Ноябрь 2025

