#!/bin/bash
# Скрипт для перезапуска проекта и проверки работоспособности

set -e

# Цвета
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${CYAN}=========================================="
echo "🔄 ПЕРЕЗАПУСК ПРОЕКТА И ПРОВЕРКА"
echo "==========================================${NC}"
echo ""

# Функция для проверки команды
check_command() {
    if ! command -v $1 &> /dev/null; then
        echo -e "${RED}❌ $1 не установлен${NC}"
        return 1
    fi
    return 0
}

# Функция для проверки статуса
check_status() {
    local name=$1
    local command=$2
    echo -e "${BLUE}📊 Проверка: $name${NC}"
    
    if eval "$command" &> /dev/null; then
        echo -e "${GREEN}✅ $name работает${NC}"
        return 0
    else
        echo -e "${RED}❌ $name не работает${NC}"
        return 1
    fi
}

# Проверка необходимых команд
echo -e "${CYAN}1. Проверка окружения${NC}"
check_command "docker" || exit 1
check_command "docker-compose" || exit 1
echo ""

# Проверка Colima
echo -e "${CYAN}2. Проверка Colima${NC}"
if colima status &> /dev/null; then
    echo -e "${GREEN}✅ Colima запущен${NC}"
else
    echo -e "${YELLOW}⚠️  Colima не запущен, запускаю...${NC}"
    colima start
    echo "Ожидание 15 секунд..."
    sleep 15
fi
echo ""

# Остановка существующих контейнеров
echo -e "${CYAN}3. Остановка существующих контейнеров${NC}"
docker-compose down 2>/dev/null || echo "Контейнеры уже остановлены"
echo ""

# Запуск проекта
echo -e "${CYAN}4. Запуск проекта${NC}"
echo "Запускаю docker-compose..."
docker-compose up -d

echo "Ожидание 30 секунд для инициализации..."
sleep 30
echo ""

# Проверка статуса контейнеров
echo -e "${CYAN}5. Проверка статуса контейнеров${NC}"
docker-compose ps
echo ""

# Проверка здоровья контейнеров
echo -e "${CYAN}6. Проверка здоровья сервисов${NC}"

PASSED=0
FAILED=0

# Проверка БД
if check_status "База данных" "docker-compose exec -T db pg_isready -U autoguru_user"; then
    PASSED=$((PASSED + 1))
else
    FAILED=$((FAILED + 1))
fi

# Проверка API
if check_status "API сервер" "curl -s http://localhost:4000/api/health | grep -q ok"; then
    PASSED=$((PASSED + 1))
else
    FAILED=$((FAILED + 1))
fi

# Проверка AI
if check_status "AI сервис" "curl -s http://localhost:8000/health | grep -q healthy"; then
    PASSED=$((PASSED + 1))
else
    FAILED=$((FAILED + 1))
fi

# Проверка Frontend
if check_status "Frontend" "curl -s http://localhost:5173 | grep -q html"; then
    PASSED=$((PASSED + 1))
else
    FAILED=$((FAILED + 1))
fi

echo ""

# Проверка данных в БД
echo -e "${CYAN}7. Проверка данных в БД${NC}"
DB_CHECK=$(docker-compose exec -T db psql -U autoguru_user -d autoguru -t -c "SELECT COUNT(*) FROM users;" 2>/dev/null | tr -d ' ' || echo "0")
if [ "$DB_CHECK" -gt "0" ]; then
    echo -e "${GREEN}✅ В БД есть данные (пользователей: $DB_CHECK)${NC}"
    PASSED=$((PASSED + 1))
else
    echo -e "${YELLOW}⚠️  В БД нет данных или БД недоступна${NC}"
    FAILED=$((FAILED + 1))
fi
echo ""

# Итоги
echo -e "${CYAN}=========================================="
echo "📋 ИТОГИ ПРОВЕРКИ"
echo "==========================================${NC}"
echo -e "${GREEN}✅ Пройдено: $PASSED${NC}"
echo -e "${RED}❌ Провалено: $FAILED${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}🎉 Все проверки пройдены! Проект работает корректно.${NC}"
    echo ""
    echo -e "${CYAN}Доступные URL:${NC}"
    echo -e "  Frontend: ${BLUE}http://localhost:5173${NC}"
    echo -e "  API:      ${BLUE}http://localhost:4000/api${NC}"
    echo -e "  AI:       ${BLUE}http://localhost:8000${NC}"
    echo ""
    exit 0
else
    echo -e "${YELLOW}⚠️  Некоторые проверки не пройдены.${NC}"
    echo ""
    echo -e "${CYAN}Полезные команды для диагностики:${NC}"
    echo "  docker-compose logs"
    echo "  docker-compose ps"
    echo "  ./scripts/test_analytics_simple.sh"
    echo ""
    exit 1
fi

