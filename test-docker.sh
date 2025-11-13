#!/bin/bash

# АвтоГуру - Docker Services Test Script
# Проверяет работоспособность всех сервисов

echo "🐳 АвтоГуру - Проверка Docker сервисов"
echo "========================================"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Counters
PASSED=0
FAILED=0

# Test function
test_service() {
    local name=$1
    local url=$2
    local expected=$3
    
    echo -n "Проверка $name... "
    
    response=$(curl -s -o /dev/null -w "%{http_code}" "$url" 2>/dev/null)
    
    if [ "$response" = "$expected" ]; then
        echo -e "${GREEN}✓ Работает${NC} (HTTP $response)"
        ((PASSED++))
        return 0
    else
        echo -e "${RED}✗ Ошибка${NC} (HTTP $response, ожидалось $expected)"
        ((FAILED++))
        return 1
    fi
}

# Wait for services to start
echo "⏳ Ожидание запуска сервисов..."
sleep 5
echo ""

# Test PostgreSQL
echo -n "Проверка PostgreSQL... "
if docker-compose exec -T db pg_isready -U autoguru_user -d autoguru > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Работает${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗ Недоступна${NC}"
    ((FAILED++))
fi

# Test Backend API
test_service "Backend API" "http://localhost:4000/health" "200"

# Test AI Service
test_service "AI Service" "http://localhost:5001/health" "200"

# Test Frontend
test_service "Frontend" "http://localhost:5173" "200"

echo ""
echo "========================================"
echo "Результаты:"
echo -e "  ${GREEN}Успешно: $PASSED${NC}"
echo -e "  ${RED}Ошибок: $FAILED${NC}"
echo ""

# Check database data
echo "Проверка данных в БД..."
USER_COUNT=$(docker-compose exec -T db psql -U autoguru_user -d autoguru -t -c "SELECT COUNT(*) FROM users;" 2>/dev/null | tr -d ' ')

if [ "$USER_COUNT" = "4" ]; then
    echo -e "${GREEN}✓ БД содержит тестовых пользователей: $USER_COUNT${NC}"
    ((PASSED++))
else
    echo -e "${YELLOW}⚠ Количество пользователей: $USER_COUNT (ожидалось 4)${NC}"
fi

echo ""
echo "========================================"
echo ""

# Test API endpoints
echo "🔍 Тестирование API эндпоинтов..."
echo ""

# Test Backend info
echo -n "GET /api... "
API_RESPONSE=$(curl -s http://localhost:4000/api)
if echo "$API_RESPONSE" | grep -q "АвтоГуру"; then
    echo -e "${GREEN}✓${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗${NC}"
    ((FAILED++))
fi

# Test AI prediction
echo -n "POST /predict (AI)... "
AI_RESPONSE=$(curl -s -X POST http://localhost:5001/predict \
    -H "Content-Type: application/json" \
    -d '{"description":"test","symptoms":["test"]}')
if echo "$AI_RESPONSE" | grep -q "prediction"; then
    echo -e "${GREEN}✓${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗${NC}"
    ((FAILED++))
fi

echo ""
echo "========================================"
echo ""

# Final summary
if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}🎉 Все тесты пройдены успешно!${NC}"
    echo ""
    echo "Приложение доступно:"
    echo "  🎨 Frontend:  http://localhost:5173"
    echo "  🔧 Backend:   http://localhost:4000"
    echo "  🤖 AI Service: http://localhost:5001"
    echo ""
    exit 0
else
    echo -e "${RED}⚠ Некоторые тесты не прошли.${NC}"
    echo ""
    echo "Для просмотра логов используйте:"
    echo "  docker-compose logs -f"
    echo ""
    exit 1
fi

