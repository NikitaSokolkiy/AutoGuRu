#!/bin/bash
# Простой скрипт для проверки интеграции БД, AI и аналитики
# Использует curl для проверки API endpoints

set -e

API_URL="${API_URL:-http://localhost:4000/api}"
AI_URL="${AI_SERVICE_URL:-http://localhost:8000}"

echo "=========================================="
echo "🧪 ТЕСТИРОВАНИЕ ИНТЕГРАЦИИ БД, AI И АНАЛИТИКИ"
echo "=========================================="
echo ""

# Цвета
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Счетчик успешных тестов
PASSED=0
FAILED=0

test_api() {
    local name=$1
    local url=$2
    local method=${3:-GET}
    local data=$4
    
    echo -e "${BLUE}📊 Тест: $name${NC}"
    
    if [ "$method" = "POST" ]; then
        response=$(curl -s -w "\n%{http_code}" -X POST "$url" \
            -H "Content-Type: application/json" \
            -d "$data" 2>&1)
    else
        response=$(curl -s -w "\n%{http_code}" "$url" 2>&1)
    fi
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$http_code" -ge 200 ] && [ "$http_code" -lt 300 ]; then
        echo -e "${GREEN}✅ Успешно (HTTP $http_code)${NC}"
        echo "$body" | jq '.' 2>/dev/null || echo "$body" | head -5
        PASSED=$((PASSED + 1))
        return 0
    else
        echo -e "${RED}❌ Ошибка (HTTP $http_code)${NC}"
        echo "$body" | head -5
        FAILED=$((FAILED + 1))
        return 1
    fi
    echo ""
}

# Тест 1: Проверка API сервера
echo "=========================================="
echo "1. Проверка API сервера"
echo "=========================================="
test_api "Health check" "$API_URL/health" || echo "⚠️  API сервер недоступен"
echo ""

# Тест 2: Проверка AI сервиса
echo "=========================================="
echo "2. Проверка AI сервиса"
echo "=========================================="
test_api "AI Health" "$AI_URL/health" || echo "⚠️  AI сервис недоступен"
echo ""

# Тест 3: Получение марок
echo "=========================================="
echo "3. Получение марок автомобилей"
echo "=========================================="
BRANDS_RESPONSE=$(curl -s "$API_URL/vehicles/brands")
echo "$BRANDS_RESPONSE" | jq '.' 2>/dev/null || echo "$BRANDS_RESPONSE"

FIRST_BRAND=$(echo "$BRANDS_RESPONSE" | jq -r '.data[0]' 2>/dev/null || echo "Toyota")
echo -e "${BLUE}Используем марку: $FIRST_BRAND${NC}"
echo ""

# Тест 4: Получение моделей
echo "=========================================="
echo "4. Получение моделей для марки"
echo "=========================================="
MODELS_RESPONSE=$(curl -s "$API_URL/vehicles/brands/$FIRST_BRAND/models")
echo "$MODELS_RESPONSE" | jq '.' 2>/dev/null || echo "$MODELS_RESPONSE"

MODEL_ID=$(echo "$MODELS_RESPONSE" | jq -r '.data[0].id' 2>/dev/null || echo "1")
echo -e "${BLUE}Используем модель ID: $MODEL_ID${NC}"
echo ""

# Тест 5: Breakdown Stats
echo "=========================================="
echo "5. Breakdown Stats"
echo "=========================================="
test_api "Breakdown Stats" "$API_URL/vehicles/breakdowns?vehicleModelId=$MODEL_ID"
echo ""

# Тест 6: AI Prediction
echo "=========================================="
echo "6. AI Предсказание"
echo "=========================================="
AI_DATA='{
  "symptoms": "чек двигателя горит, ошибка P0401, закоксовался EGR клапан",
  "car_brand": "Toyota",
  "car_model": "Fortuner",
  "mileage": 90000,
  "node": "engine"
}'
test_api "AI Prediction" "$API_URL/ai/predict" "POST" "$AI_DATA"
echo ""

# Тест 7: Dashboard Stats
echo "=========================================="
echo "7. Dashboard Statistics"
echo "=========================================="
test_api "Dashboard Stats" "$API_URL/stats/dashboard"
echo ""

# Тест 8: Top Issues
echo "=========================================="
echo "8. Top Issues"
echo "=========================================="
test_api "Top Issues" "$API_URL/stats/top-issues"
echo ""

# Итоги
echo "=========================================="
echo "📋 ИТОГИ ТЕСТИРОВАНИЯ"
echo "=========================================="
echo -e "${GREEN}✅ Пройдено: $PASSED${NC}"
echo -e "${RED}❌ Провалено: $FAILED${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}🎉 Все тесты пройдены успешно!${NC}"
    exit 0
else
    echo -e "${YELLOW}⚠️  Некоторые тесты не пройдены. Проверьте конфигурацию.${NC}"
    exit 1
fi

