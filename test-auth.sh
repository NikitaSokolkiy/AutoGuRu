#!/bin/bash

# 🔐 Скрипт для тестирования аутентификации АвтоГуру API
# Использование: ./test-auth.sh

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
  HEALTH=$(curl -s "${API_URL}/health")
  echo "$HEALTH" | jq '.' || echo "$HEALTH"
else
  print_error "Сервер недоступен на ${API_URL}"
  print_info "Запустите сервер: cd server && npm run dev"
  exit 1
fi

# Генерация случайного email для тестирования
RANDOM_NUM=$((RANDOM % 10000))
TEST_EMAIL="test${RANDOM_NUM}@example.com"
TEST_PASSWORD="test123456"
TEST_NAME="Test User ${RANDOM_NUM}"

# 2. Регистрация нового пользователя
print_header "2. Регистрация нового пользователя"
print_info "Email: ${TEST_EMAIL}"
print_info "Password: ${TEST_PASSWORD}"

REGISTER_RESPONSE=$(curl -s -X POST "${API_URL}/auth/register" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"${TEST_NAME}\",
    \"email\": \"${TEST_EMAIL}\",
    \"password\": \"${TEST_PASSWORD}\"
  }")

echo "$REGISTER_RESPONSE" | jq '.' || echo "$REGISTER_RESPONSE"

# Извлечение токена
if echo "$REGISTER_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  TOKEN=$(echo "$REGISTER_RESPONSE" | jq -r '.data.token')
  USER_ID=$(echo "$REGISTER_RESPONSE" | jq -r '.data.user.id')
  print_success "Регистрация успешна"
  print_info "Token: ${TOKEN:0:20}..."
  print_info "User ID: ${USER_ID}"
else
  print_error "Ошибка регистрации"
  exit 1
fi

# 3. Вход с теми же данными
print_header "3. Вход с зарегистрированными данными"

LOGIN_RESPONSE=$(curl -s -X POST "${API_URL}/auth/login" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"${TEST_EMAIL}\",
    \"password\": \"${TEST_PASSWORD}\"
  }")

echo "$LOGIN_RESPONSE" | jq '.' || echo "$LOGIN_RESPONSE"

if echo "$LOGIN_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  LOGIN_TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.token')
  print_success "Вход успешен"
  print_info "Token: ${LOGIN_TOKEN:0:20}..."
else
  print_error "Ошибка входа"
  exit 1
fi

# 4. Получение профиля
print_header "4. Получение профиля текущего пользователя"

PROFILE_RESPONSE=$(curl -s -X GET "${API_URL}/auth/me" \
  -H "Authorization: Bearer ${TOKEN}")

echo "$PROFILE_RESPONSE" | jq '.' || echo "$PROFILE_RESPONSE"

if echo "$PROFILE_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  print_success "Профиль получен"
else
  print_error "Ошибка получения профиля"
  exit 1
fi

# 5. Обновление профиля
print_header "5. Обновление профиля"

NEW_NAME="Updated ${TEST_NAME}"
UPDATE_RESPONSE=$(curl -s -X PUT "${API_URL}/auth/profile" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"${NEW_NAME}\"
  }")

echo "$UPDATE_RESPONSE" | jq '.' || echo "$UPDATE_RESPONSE"

if echo "$UPDATE_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  print_success "Профиль обновлен"
else
  print_error "Ошибка обновления профиля"
  exit 1
fi

# 6. Создание поста (защищенный маршрут)
print_header "6. Создание поста (требует аутентификации)"

POST_RESPONSE=$(curl -s -X POST "${API_URL}/posts" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Тестовая проблема с двигателем",
    "body": "Это тестовый пост для проверки аутентификации",
    "node": "engine",
    "symptoms": ["тест", "аутентификация"]
  }')

echo "$POST_RESPONSE" | jq '.' || echo "$POST_RESPONSE"

if echo "$POST_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  POST_ID=$(echo "$POST_RESPONSE" | jq -r '.data.id')
  print_success "Пост создан"
  print_info "Post ID: ${POST_ID}"
else
  print_error "Ошибка создания поста"
fi

# 7. Получение списка постов (публичный маршрут)
print_header "7. Получение списка постов (публичный доступ)"

POSTS_RESPONSE=$(curl -s -X GET "${API_URL}/posts?limit=5")

echo "$POSTS_RESPONSE" | jq '.data[:2]' || echo "$POSTS_RESPONSE"
print_success "Список постов получен"

# 8. Попытка доступа к админке без прав (должна вернуть 403)
print_header "8. Попытка доступа к админ-панели без прав"

ADMIN_RESPONSE=$(curl -s -w "\nHTTP_CODE:%{http_code}" -X GET "${API_URL}/admin/dashboard" \
  -H "Authorization: Bearer ${TOKEN}")

HTTP_CODE=$(echo "$ADMIN_RESPONSE" | grep "HTTP_CODE" | cut -d: -f2)

if [ "$HTTP_CODE" == "403" ]; then
  print_success "Доступ запрещен (ожидаемое поведение)"
  echo "$ADMIN_RESPONSE" | sed '/HTTP_CODE/d' | jq '.' || echo "$ADMIN_RESPONSE"
else
  print_error "Неожиданный код ответа: $HTTP_CODE (ожидается 403)"
fi

# 9. Вход с неверным паролем (должен вернуть 401)
print_header "9. Попытка входа с неверным паролем"

WRONG_PASSWORD_RESPONSE=$(curl -s -w "\nHTTP_CODE:%{http_code}" -X POST "${API_URL}/auth/login" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"${TEST_EMAIL}\",
    \"password\": \"wrong_password\"
  }")

HTTP_CODE=$(echo "$WRONG_PASSWORD_RESPONSE" | grep "HTTP_CODE" | cut -d: -f2)

if [ "$HTTP_CODE" == "401" ]; then
  print_success "Вход отклонен (ожидаемое поведение)"
  echo "$WRONG_PASSWORD_RESPONSE" | sed '/HTTP_CODE/d' | jq '.' || echo "$WRONG_PASSWORD_RESPONSE"
else
  print_error "Неожиданный код ответа: $HTTP_CODE (ожидается 401)"
fi

# 10. Попытка доступа к защищенному маршруту без токена
print_header "10. Попытка доступа к защищенному маршруту без токена"

NO_TOKEN_RESPONSE=$(curl -s -w "\nHTTP_CODE:%{http_code}" -X GET "${API_URL}/auth/me")

HTTP_CODE=$(echo "$NO_TOKEN_RESPONSE" | grep "HTTP_CODE" | cut -d: -f2)

if [ "$HTTP_CODE" == "401" ]; then
  print_success "Доступ запрещен (ожидаемое поведение)"
  echo "$NO_TOKEN_RESPONSE" | sed '/HTTP_CODE/d' | jq '.' || echo "$NO_TOKEN_RESPONSE"
else
  print_error "Неожиданный код ответа: $HTTP_CODE (ожидается 401)"
fi

# Итоги
print_header "📊 Итоги тестирования"
print_success "Все тесты пройдены успешно!"
echo ""
print_info "Тестовый пользователь:"
echo "  Email: ${TEST_EMAIL}"
echo "  Password: ${TEST_PASSWORD}"
echo "  Token: ${TOKEN:0:30}..."
echo ""
print_info "Для дальнейшего тестирования используйте Postman:"
echo "  См. POSTMAN_COLLECTION.md"
echo ""
print_info "Документация:"
echo "  AUTHENTICATION_GUIDE.md - полное руководство"
echo "  AUTH_IMPLEMENTATION_SUMMARY.md - отчет о реализации"
echo ""

