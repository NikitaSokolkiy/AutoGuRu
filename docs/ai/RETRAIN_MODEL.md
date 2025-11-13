# 🔄 Дообучение ML модели - Полное руководство

## 📋 Содержание

1. [Быстрый старт](#быстрый-старт)
2. [Способы дообучения](#способы-дообучения)
3. [Формат данных](#формат-данных)
4. [Проверка качества](#проверка-качества)
5. [Автоматизация](#автоматизация)

---

## 🚀 Быстрый старт

### Автоматический способ (рекомендуется)

```bash
# 1. Автоматическое дообучение из БД
docker-compose exec ai_service bash scripts/retrain_from_db.sh

# 2. Перезапустить AI сервис
docker-compose restart ai_service
```

Этот скрипт автоматически:
- ✅ Экспортирует данные из БД (`ai_training_data` и `issues`)
- ✅ Объединяет со старыми данными
- ✅ Дообучает модель
- ✅ Создает бэкап старой модели
- ✅ Сохраняет метаданные

---

## 📚 Способы дообучения

### 1. Дообучение из базы данных

#### Шаг 1: Экспорт данных

```bash
# Экспорт только подтвержденных issues (рекомендуется)
docker-compose exec ai_service python scripts/export_training_data_from_db.py \
    --output data/training_data_from_db.csv

# Экспорт всех issues (включая неподтвержденные)
docker-compose exec ai_service python scripts/export_training_data_from_db.py \
    --output data/training_data_from_db.csv \
    --all
```

#### Шаг 2: Дообучение

```bash
docker-compose exec ai_service python model/retrain_model.py \
    --old-data data/training_data.csv \
    --new-data data/training_data_from_db.csv \
    --model-dir model \
    --output model \
    --retrain-all
```

### 2. Дообучение на новых CSV данных

Создайте файл `ai_service/data/new_cases.csv`:

```csv
symptoms,fault_type,node,mileage,car_model
"двигатель троит на холостых оборотах",Неисправность свечей зажигания,engine,150000,Toyota Camry
"скрип при торможении на высокой скорости",Износ тормозных колодок,brakes,80000,Honda Accord
"вибрация руля на скорости 100 км/ч",Дисбаланс колес,suspension,120000,Ford Focus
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

### 3. Добавление данных через API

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

## 📊 Формат данных

### CSV файл должен содержать:

| Колонка | Тип | Обязательно | Описание |
|---------|-----|-------------|----------|
| `symptoms` | текст | ✅ Да | Описание симптомов поломки |
| `fault_type` | текст | ✅ Да | Тип поломки (диагноз) |
| `node` | текст | ✅ Да | Узел автомобиля (engine, brakes, etc.) |
| `mileage` | число | ⚠️ Опционально | Пробег автомобиля |
| `car_model` | текст | ⚠️ Опционально | Модель автомобиля |

### Пример CSV:

```csv
symptoms,fault_type,node,mileage,car_model
"двигатель троит на холостых оборотах",Неисправность свечей зажигания,engine,150000,Toyota Camry
"скрип при торможении",Износ тормозных колодок,brakes,80000,Honda Accord
"вибрация руля",Дисбаланс колес,suspension,120000,Ford Focus
```

---

## 🔍 Проверка качества модели

После дообучения обязательно проверьте качество:

```bash
docker-compose exec ai_service python model/evaluate_model.py
```

Это покажет:
- ✅ **Confusion Matrix** - визуализация ошибок
- ✅ **Feature Importance** - важность признаков
- ✅ **Cross-Validation** - оценка на кросс-валидации
- ✅ **Accuracy, Precision, Recall, F1-score** - метрики качества

---

## ⚙️ Параметры дообучения

### `retrain_model.py` параметры:

- `--old-data` - Путь к старым данным (CSV)
- `--new-data` - Путь к новым данным (CSV) **[обязательно]**
- `--model-dir` - Директория с существующей моделью (по умолчанию: `model`)
- `--output` - Директория для сохранения новой модели (по умолчанию: `model`)
- `--retrain-all` - Полное переобучение на всех данных (рекомендуется)

### Что происходит:

1. **Загрузка существующей модели** (если есть)
2. **Объединение данных** (старые + новые)
3. **Удаление дубликатов** по симптомам
4. **Предобработка текста** (нормализация, удаление стоп-слов)
5. **Векторизация** (TF-IDF)
6. **Обучение модели** (Random Forest)
7. **Оценка качества**
8. **Создание бэкапа** старой модели
9. **Сохранение новой модели**

---

## 🔄 Автоматизация

### Cron для автоматического дообучения

Добавьте в crontab для еженедельного дообучения:

```bash
# Каждое воскресенье в 2:00
0 2 * * 0 cd /path/to/project && docker-compose exec -T ai_service bash scripts/retrain_from_db.sh
```

---

## 📁 Структура файлов

```
ai_service/
├── model/
│   ├── model.pkl                    # Текущая модель
│   ├── vectorizer.pkl               # Векторaйзер
│   ├── metadata.json                # Метаданные (accuracy, дата, etc.)
│   └── backups/                     # Бэкапы старых моделей
│       ├── model_20251106_120000.pkl
│       └── vectorizer_20251106_120000.pkl
├── data/
│   ├── training_data.csv            # Основные данные
│   ├── training_data_from_db.csv   # Данные из БД
│   ├── new_training_data.csv        # Новые данные через API
│   └── new_cases.csv                # Ручные данные
└── scripts/
    ├── export_training_data_from_db.py  # Экспорт из БД
    └── retrain_from_db.sh               # Автоматический скрипт
```

---

## ⚠️ Важные замечания

1. **Минимум данных:** Рекомендуется минимум 50 записей для дообучения

2. **Качество данных:**
   - Используйте только подтвержденные issues
   - Проверяйте данные на дубликаты
   - Убедитесь что симптомы описаны подробно

3. **Бэкап модели:** Старая модель автоматически сохраняется в `model/backups/`

4. **Перезапуск сервиса:** После дообучения обязательно перезапустите:
   ```bash
   docker-compose restart ai_service
   ```

5. **Проверка качества:** Всегда проверяйте accuracy после дообучения

---

## 🐛 Решение проблем

### Проблема: Низкая точность после дообучения

**Причины:**
- Мало данных для обучения
- Много уникальных классов с 1-2 примерами
- Низкое качество данных

**Решение:**
1. Увеличьте количество данных (минимум 100+ записей)
2. Используйте только подтвержденные issues
3. Проверьте качество данных (нет ли ошибок)

### Проблема: Модель не загружается после дообучения

**Решение:**
```bash
# Проверьте файлы
docker-compose exec ai_service ls -la model/

# Должны быть:
# - model.pkl
# - vectorizer.pkl
# - metadata.json

# Перезапустите сервис
docker-compose restart ai_service

# Проверьте логи
docker-compose logs ai_service
```

### Проблема: Нет данных в БД для экспорта

**Решение:**
```bash
# Проверьте данные
docker-compose exec db psql -U autoguru_user -d autoguru -c \
  "SELECT COUNT(*) FROM issues WHERE confirmed = TRUE AND symptoms IS NOT NULL;"

# Если данных мало, добавьте их через:
# 1. API: POST /api/ai/train
# 2. Модерацию постов (они создают issues)
# 3. Ручной ввод в таблицу ai_training_data
```

---

## 📈 Рекомендации

1. **Частота дообучения:**
   - Раз в неделю при достаточном количестве данных
   - При накоплении 50+ новых подтвержденных cases

2. **Источники данных (по приоритету):**
   1. ✅ `ai_training_data` (проверенные экспертами)
   2. ✅ Подтвержденные `issues` с `solution_description`
   3. ✅ Данные из модерации постов

3. **Мониторинг качества:**
   - Отслеживайте accuracy после каждого дообучения
   - Сравнивайте с предыдущими версиями
   - Используйте `evaluate_model.py` для детального анализа

---

## 🎯 Примеры использования

### Пример 1: Быстрое дообучение на новых данных из БД

```bash
docker-compose exec ai_service bash scripts/retrain_from_db.sh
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
docker-compose exec ai_service head -20 data/new_data.csv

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

