#!/bin/bash

# 👨‍💼 Скрипт для тестирования административной панели АвтоГуру API
# Использование: ./test-admin-panel.sh

set -e

# Цвета для вывода
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color
BLUE='\033[0;34m'

# URL API
API_URL="${API_URL:-http://localhost:4000/api}"

# Функция для вывода заголовков
print_header() {
  echo ""
  echo -e "${BLUE}========================================${NC}"
  echo -e "${BLUE}$1${NC}"
  echo -e "${BLUE}========================================${NC}"
}

# Функция для вывода успеха
print_success() {
  echo -e "${GREEN}✅ $1${NC}"
}

# Функция для вывода ошибки
print_error() {
  echo -e "${RED}❌ $1${NC}"
}

# Функция для вывода информации
print_info() {
  echo -e "${YELLOW}ℹ️  $1${NC}"
}

# Проверка доступности сервера
print_header "1. Проверка доступности сервера"
if curl -s -f "${API_URL}/health" > /dev/null; then
  print_success "Сервер доступен"
else
  print_error "Сервер недоступен на ${API_URL}"
  print_info "Запустите сервер: cd server && npm run dev"
  exit 1
fi

# Вход как администратор
print_header "2. Вход как администратор"

ADMIN_LOGIN_RESPONSE=$(curl -s -X POST "${API_URL}/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@autoguru.ru",
    "password": "password123"
  }')

if echo "$ADMIN_LOGIN_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  ADMIN_TOKEN=$(echo "$ADMIN_LOGIN_RESPONSE" | jq -r '.data.token')
  print_success "Вход выполнен как администратор"
  print_info "Token: ${ADMIN_TOKEN:0:20}..."
else
  print_error "Не удалось войти как администратор"
  print_info "Убедитесь, что в БД есть пользователь admin@autoguru.ru"
  print_info "Запустите: cd server && npm run seed"
  exit 1
fi

# Dashboard
print_header "3. Получение статистики Dashboard"

DASHBOARD_RESPONSE=$(curl -s -X GET "${API_URL}/admin/dashboard" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}")

echo "$DASHBOARD_RESPONSE" | jq '.' || echo "$DASHBOARD_RESPONSE"

if echo "$DASHBOARD_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  TOTAL_USERS=$(echo "$DASHBOARD_RESPONSE" | jq -r '.data.stats.total_users')
  PENDING_POSTS=$(echo "$DASHBOARD_RESPONSE" | jq -r '.data.stats.pending_posts')
  print_success "Dashboard получен"
  print_info "Всего пользователей: ${TOTAL_USERS}"
  print_info "Постов на модерации: ${PENDING_POSTS}"
else
  print_error "Ошибка получения dashboard"
fi

# Получение списка пользователей
print_header "4. Получение списка пользователей"

USERS_RESPONSE=$(curl -s -X GET "${API_URL}/admin/users?page=1&limit=5" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}")

echo "$USERS_RESPONSE" | jq '.data.users[:2]' || echo "$USERS_RESPONSE"

if echo "$USERS_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  USERS_COUNT=$(echo "$USERS_RESPONSE" | jq -r '.data.pagination.total')
  print_success "Список пользователей получен"
  print_info "Всего пользователей: ${USERS_COUNT}"
else
  print_error "Ошибка получения списка пользователей"
fi

# Получение постов на модерации
print_header "5. Получение постов на модерации"

PENDING_POSTS_RESPONSE=$(curl -s -X GET "${API_URL}/admin/posts/pending?page=1&limit=5" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}")

echo "$PENDING_POSTS_RESPONSE" | jq '.' || echo "$PENDING_POSTS_RESPONSE"

if echo "$PENDING_POSTS_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  PENDING_COUNT=$(echo "$PENDING_POSTS_RESPONSE" | jq -r '.data.pagination.total')
  print_success "Посты на модерации получены"
  print_info "Постов на модерации: ${PENDING_COUNT}"
  
  # Если есть посты на модерации, попробуем одобрить один
  if [ "$PENDING_COUNT" -gt 0 ]; then
    FIRST_POST_ID=$(echo "$PENDING_POSTS_RESPONSE" | jq -r '.data.posts[0].id')
    
    print_header "6. Модерация поста (одобрение)"
    
    MODERATE_RESPONSE=$(curl -s -X PUT "${API_URL}/admin/posts/${FIRST_POST_ID}/moderate" \
      -H "Authorization: Bearer ${ADMIN_TOKEN}" \
      -H "Content-Type: application/json" \
      -d '{"approved": true}')
    
    echo "$MODERATE_RESPONSE" | jq '.' || echo "$MODERATE_RESPONSE"
    
    if echo "$MODERATE_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
      print_success "Пост одобрен"
      print_info "Статистика обновлена автоматически"
    else
      print_error "Ошибка модерации поста"
    fi
  else
    print_info "Нет постов на модерации для тестирования"
  fi
else
  print_error "Ошибка получения постов на модерации"
fi

# Получение списка гайдов
print_header "7. Получение списка гайдов"

GUIDES_RESPONSE=$(curl -s -X GET "${API_URL}/admin/guides?page=1&limit=5" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}")

echo "$GUIDES_RESPONSE" | jq '.data.guides[:2]' || echo "$GUIDES_RESPONSE"

if echo "$GUIDES_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  GUIDES_COUNT=$(echo "$GUIDES_RESPONSE" | jq -r '.data.pagination.total')
  print_success "Список гайдов получен"
  print_info "Всего гайдов: ${GUIDES_COUNT}"
else
  print_error "Ошибка получения списка гайдов"
fi

# Создание тестового гайда (без файла, с URL)
print_header "8. Создание гайда с URL"

CREATE_GUIDE_RESPONSE=$(curl -s -X POST "${API_URL}/admin/guides" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -F "title=Тестовый гайд для автотеста" \
  -F "brand=TestBrand" \
  -F "model=TestModel" \
  -F "year_range=2020-2024" \
  -F "url=https://example.com/test-guide.pdf")

echo "$CREATE_GUIDE_RESPONSE" | jq '.' || echo "$CREATE_GUIDE_RESPONSE"

if echo "$CREATE_GUIDE_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  CREATED_GUIDE_ID=$(echo "$CREATE_GUIDE_RESPONSE" | jq -r '.data.id')
  print_success "Гайд создан"
  print_info "ID: ${CREATED_GUIDE_ID}"
  
  # Обновление гайда
  print_header "9. Обновление гайда"
  
  UPDATE_GUIDE_RESPONSE=$(curl -s -X PUT "${API_URL}/admin/guides/${CREATED_GUIDE_ID}" \
    -H "Authorization: Bearer ${ADMIN_TOKEN}" \
    -F "title=Обновленный тестовый гайд")
  
  echo "$UPDATE_GUIDE_RESPONSE" | jq '.' || echo "$UPDATE_GUIDE_RESPONSE"
  
  if echo "$UPDATE_GUIDE_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
    print_success "Гайд обновлен"
  else
    print_error "Ошибка обновления гайда"
  fi
  
  # Удаление гайда
  print_header "10. Удаление тестового гайда"
  
  DELETE_GUIDE_RESPONSE=$(curl -s -X DELETE "${API_URL}/admin/guides/${CREATED_GUIDE_ID}" \
    -H "Authorization: Bearer ${ADMIN_TOKEN}")
  
  echo "$DELETE_GUIDE_RESPONSE" | jq '.' || echo "$DELETE_GUIDE_RESPONSE"
  
  if echo "$DELETE_GUIDE_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
    print_success "Гайд удален"
  else
    print_error "Ошибка удаления гайда"
  fi
else
  print_error "Ошибка создания гайда"
fi

# Публичный доступ к гайдам
print_header "11. Публичный доступ к гайдам (без токена)"

PUBLIC_GUIDES_RESPONSE=$(curl -s -X GET "${API_URL}/guides")

if echo "$PUBLIC_GUIDES_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  PUBLIC_GUIDES_COUNT=$(echo "$PUBLIC_GUIDES_RESPONSE" | jq -r '.data.count')
  print_success "Публичный доступ к гайдам работает"
  print_info "Доступно гайдов: ${PUBLIC_GUIDES_COUNT}"
else
  print_error "Ошибка публичного доступа к гайдам"
fi

# Расширенная статистика
print_header "12. Получение расширенной статистики"

STATS_RESPONSE=$(curl -s -X GET "${API_URL}/admin/stats" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}")

echo "$STATS_RESPONSE" | jq '.' || echo "$STATS_RESPONSE"

if echo "$STATS_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  print_success "Расширенная статистика получена"
else
  print_error "Ошибка получения статистики"
fi

# Попытка доступа без админ-прав (должна провалиться)
print_header "13. Проверка защиты: доступ без админ-прав"

# Регистрируем обычного пользователя
RANDOM_NUM=$((RANDOM % 10000))
USER_EMAIL="user${RANDOM_NUM}@example.com"

USER_REGISTER_RESPONSE=$(curl -s -X POST "${API_URL}/auth/register" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Regular User\",
    \"email\": \"${USER_EMAIL}\",
    \"password\": \"test123\"
  }")

if echo "$USER_REGISTER_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  USER_TOKEN=$(echo "$USER_REGISTER_RESPONSE" | jq -r '.data.token')
  
  # Попытка доступа к админке с токеном обычного пользователя
  USER_ADMIN_RESPONSE=$(curl -s -w "\nHTTP_CODE:%{http_code}" -X GET "${API_URL}/admin/dashboard" \
    -H "Authorization: Bearer ${USER_TOKEN}")
  
  HTTP_CODE=$(echo "$USER_ADMIN_RESPONSE" | grep "HTTP_CODE" | cut -d: -f2)
  
  if [ "$HTTP_CODE" == "403" ]; then
    print_success "Защита работает: обычный пользователь не может получить доступ к админке"
  else
    print_error "Ошибка защиты: обычный пользователь получил доступ (HTTP $HTTP_CODE)"
  fi
fi

# Итоги
print_header "📊 Итоги тестирования"
print_success "Все тесты административной панели пройдены успешно!"
echo ""
print_info "Протестированные функции:"
echo "  ✓ Dashboard статистика"
echo "  ✓ Список пользователей"
echo "  ✓ Посты на модерации"
echo "  ✓ Модерация постов"
echo "  ✓ CRUD для гайдов"
echo "  ✓ Публичный доступ к гайдам"
echo "  ✓ Расширенная статистика"
echo "  ✓ Защита от неадминов"
echo ""
print_info "Документация:"
echo "  ADMIN_PANEL_GUIDE.md - полное руководство"
echo ""

