#!/bin/bash

# Скрипт для автоматического дообучения модели из данных БД

set -e

# Цвета
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}🔄 Автоматическое дообучение модели из БД${NC}"
echo "=========================================="
echo ""

# Проверка окружения
if [ -z "$DATABASE_URL" ]; then
    echo -e "${YELLOW}⚠️  DATABASE_URL не установлен, используем значения по умолчанию${NC}"
    export DATABASE_URL="postgres://autoguru_user:autoguru_pass@localhost:5433/autoguru"
fi

# Директории
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
AI_SERVICE_DIR="$(dirname "$SCRIPT_DIR")"
DATA_DIR="$AI_SERVICE_DIR/data"
MODEL_DIR="$AI_SERVICE_DIR/model"

cd "$AI_SERVICE_DIR"

echo -e "${YELLOW}📊 Шаг 1: Экспорт данных из БД...${NC}"
python scripts/export_training_data_from_db.py \
    --db-url "$DATABASE_URL" \
    --output "$DATA_DIR/training_data_from_db.csv" \
    --all

if [ ! -f "$DATA_DIR/training_data_from_db.csv" ]; then
    echo -e "${RED}❌ Ошибка: Не удалось экспортировать данные${NC}"
    exit 1
fi

echo ""
echo -e "${YELLOW}🔄 Шаг 2: Дообучение модели...${NC}"

# Определяем файл со старыми данными
OLD_DATA="$DATA_DIR/training_data.csv"
if [ ! -f "$OLD_DATA" ]; then
    OLD_DATA="$DATA_DIR/training_data_combined.csv"
fi

if [ -f "$OLD_DATA" ]; then
    echo "   Используем старые данные: $OLD_DATA"
    python model/retrain_model.py \
        --old-data "$OLD_DATA" \
        --new-data "$DATA_DIR/training_data_from_db.csv" \
        --model-dir "$MODEL_DIR" \
        --output "$MODEL_DIR" \
        --retrain-all
else
    echo "   Старых данных нет, обучение только на новых"
    python model/retrain_model.py \
        --new-data "$DATA_DIR/training_data_from_db.csv" \
        --model-dir "$MODEL_DIR" \
        --output "$MODEL_DIR" \
        --retrain-all
fi

echo ""
echo -e "${GREEN}✅ Дообучение завершено!${NC}"
echo ""
echo "📋 Следующие шаги:"
echo "   1. Проверьте качество модели: python model/evaluate_model.py"
echo "   2. Перезапустите AI сервис: docker-compose restart ai_service"

