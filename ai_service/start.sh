#!/bin/bash

# Start script for AI Service

echo "================================"
echo "🤖 АвтоГуру AI-Agent"
echo "================================"

# Проверка Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 не установлен"
    exit 1
fi

# Проверка виртуального окружения
if [ ! -d "venv" ]; then
    echo "📦 Создание виртуального окружения..."
    python3 -m venv venv
fi

# Активация виртуального окружения
echo "🔄 Активация виртуального окружения..."
source venv/bin/activate

# Установка зависимостей
echo "📥 Установка зависимостей..."
pip install -r requirements.txt -q

# Проверка наличия модели
if [ ! -f "model/model.pkl" ]; then
    echo "🎓 Модель не найдена. Запуск обучения..."
    python model/train_model.py
fi

# Запуск сервера
echo ""
echo "================================"
echo "🚀 Запуск AI Service на порту 8000"
echo "================================"
echo ""

uvicorn app:app --reload --port 8000 --host 0.0.0.0

