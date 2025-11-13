# AI Service Dockerfile - FastAPI + ML Model
FROM python:3.10-slim

# Установка рабочей директории
WORKDIR /app

# Установка системных зависимостей
RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Копирование requirements.txt
COPY requirements.txt .

# Установка Python зависимостей
RUN pip install --no-cache-dir -r requirements.txt

# Копирование всех файлов приложения
COPY . .

# Создание директорий для моделей и данных
RUN mkdir -p saved_models data

# Обучение модели при сборке (опционально, можно закомментировать)
RUN python model/train_model.py || echo "⚠️ Training skipped - will train on first request"

# Открыть порт 8000
EXPOSE 8000

# Запуск FastAPI сервера
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]

