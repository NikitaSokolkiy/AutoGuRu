#!/bin/bash
# Скрипт для полного перезапуска проекта АвтоГуру

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}🔄 ПЕРЕЗАПУСК ПРОЕКТА АВТОГУРУ${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Шаг 1: Остановка
echo -e "${YELLOW}1. Остановка контейнеров...${NC}"
docker-compose down
echo -e "${GREEN}✅ Контейнеры остановлены${NC}"
echo ""

# Шаг 2: Проверка Colima
echo -e "${YELLOW}2. Проверка Colima...${NC}"
if ! colima status &>/dev/null || [ "$(colima status 2>/dev/null | grep -c 'Running')" -eq 0 ]; then
    echo -e "${YELLOW}   Colima не запущен, запускаю...${NC}"
    colima start
    sleep 5
fi
echo -e "${GREEN}✅ Colima работает${NC}"
echo ""

# Шаг 3: Запуск
echo -e "${YELLOW}3. Запуск контейнеров...${NC}"
docker-compose up --build -d
echo -e "${GREEN}✅ Контейнеры запущены${NC}"
echo ""

# Шаг 4: Ожидание готовности
echo -e "${YELLOW}4. Ожидание готовности сервисов (30 секунд)...${NC}"
sleep 30
echo ""

# Шаг 5: Проверка статуса
echo -e "${YELLOW}5. Проверка статуса контейнеров...${NC}"
docker-compose ps
echo ""

# Шаг 6: Проверка API
echo -e "${YELLOW}6. Проверка API endpoints...${NC}"

# Backend API
if curl -s http://localhost:4000/api/health > /dev/null; then
    echo -e "${GREEN}✅ Backend API работает${NC}"
else
    echo -e "${RED}❌ Backend API не отвечает${NC}"
fi

# AI Service
if curl -s http://localhost:8000/health > /dev/null; then
    echo -e "${GREEN}✅ AI Service работает${NC}"
else
    echo -e "${RED}❌ AI Service не отвечает${NC}"
fi

# Frontend
if curl -s http://localhost:5173 > /dev/null; then
    echo -e "${GREEN}✅ Frontend работает${NC}"
else
    echo -e "${RED}❌ Frontend не отвечает${NC}"
fi

echo ""
echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}🎉 Перезапуск завершен!${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""
echo "Откройте в браузере:"
echo "  - Frontend: http://localhost:5173"
echo "  - API: http://localhost:4000/api"
echo "  - AI: http://localhost:8000"
echo ""
echo "Для полной проверки запустите:"
echo "  ./scripts/test_analytics_simple.sh"
