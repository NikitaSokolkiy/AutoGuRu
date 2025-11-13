# 🚀 Быстрый старт - Оценка качества модели

## Шаг 1: Установка зависимостей

```bash
cd ai_service
pip install -r requirements.txt
```

Это установит все необходимые библиотеки, включая `matplotlib` и `seaborn` для визуализаций.

## Шаг 2: Обучение модели (если еще не обучена)

```bash
python model/train_model.py
```

Это создаст:
- `model/model.pkl` - обученная модель
- `model/vectorizer.pkl` - векторизатор
- `data/training_data.csv` - данные для оценки

## Шаг 3: Запуск оценки

```bash
python model/evaluate_model.py
```

## Шаг 4: Просмотр результатов

После выполнения откройте директорию `results/`:

```bash
ls results/
```

Вы увидите:
- ✅ `confusion_matrix.png` - матрица ошибок
- ✅ `feature_importance.png` - важность признаков  
- ✅ `cross_validation_results.png` - результаты CV
- ✅ `evaluation_results.json` - все метрики
- ✅ `evaluation_report.txt` - текстовый отчет

## Пример вывода в консоли

```
🚀 ЗАПУСК ПОЛНОЙ ОЦЕНКИ КАЧЕСТВА ML МОДЕЛИ
================================================================================

📥 Загрузка модели и векторизатора...
✅ Модель и векторизатор загружены

📥 Загрузка данных...
📊 Всего записей: 40

📊 Расчет базовых метрик...
============================================================
📈 БАЗОВЫЕ МЕТРИКИ
============================================================
Accuracy:           0.8750 (87.50%)
Precision (macro):  0.8500
Recall (macro):     0.8200
F1-score (macro):   0.8300
============================================================

🔄 Кросс-валидация (CV=5)...
📊 Accuracy:  0.8125 (±0.0500)

📊 Создание confusion matrix...
💾 Сохранено: results/confusion_matrix.png

📊 Анализ важности признаков...
💾 Сохранено: results/feature_importance.png

✅ ОЦЕНКА ЗАВЕРШЕНА УСПЕШНО!
```

## Что дальше?

1. **Откройте графики** - просмотрите PNG файлы для визуального анализа
2. **Прочитайте отчет** - `evaluation_report.txt` содержит текстовую сводку
3. **Используйте в работе** - добавьте графики и метрики в магистерскую работу

## Полезные параметры

```bash
# Изменить количество folds для CV
python model/evaluate_model.py --cv 10

# Указать другие пути
python model/evaluate_model.py \
  --model model/model.pkl \
  --vectorizer model/vectorizer.pkl \
  --data data/training_data.csv \
  --results my_results
```

## Troubleshooting

### Ошибка: "Модель не найдена"
```bash
# Сначала обучите модель
python model/train_model.py
```

### Ошибка: "matplotlib backend"
Если возникают проблемы с matplotlib, попробуйте:
```bash
pip install --upgrade matplotlib
```

### Ошибка: "Данные не найдены"
Убедитесь, что файл `data/training_data.csv` существует после обучения модели.

---

**Готово!** Теперь у вас есть полная оценка качества модели с визуализациями.

