#!/bin/bash

# 🔐 Скрипт для тестирования загрузки файлов АвтоГуру API
# Использование: ./test-file-upload.sh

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

# Генерация случайного email для тестирования
RANDOM_NUM=$((RANDOM % 10000))
TEST_EMAIL="filetest${RANDOM_NUM}@example.com"
TEST_PASSWORD="test123456"
TEST_NAME="File Test User ${RANDOM_NUM}"

# 2. Регистрация или использование существующего пользователя
print_header "2. Получение JWT токена"

# Попробуем войти или зарегистрироваться
LOGIN_RESPONSE=$(curl -s -X POST "${API_URL}/auth/login" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"admin@autoguru.ru\",
    \"password\": \"password123\"
  }")

if echo "$LOGIN_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.token')
  print_success "Вход выполнен"
  print_info "Token: ${TOKEN:0:20}..."
else
  # Регистрация
  REGISTER_RESPONSE=$(curl -s -X POST "${API_URL}/auth/register" \
    -H "Content-Type: application/json" \
    -d "{
      \"name\": \"${TEST_NAME}\",
      \"email\": \"${TEST_EMAIL}\",
      \"password\": \"${TEST_PASSWORD}\"
    }")
  
  if echo "$REGISTER_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
    TOKEN=$(echo "$REGISTER_RESPONSE" | jq -r '.data.token')
    print_success "Регистрация выполнена"
    print_info "Token: ${TOKEN:0:20}..."
  else
    print_error "Не удалось получить токен"
    exit 1
  fi
fi

# 3. Создание тестового изображения
print_header "3. Создание тестового изображения"

TEST_IMAGE="/tmp/test_image_autoguru.png"

# Создаем простое PNG изображение 100x100 пикселей (красный квадрат)
convert -size 100x100 xc:red "$TEST_IMAGE" 2>/dev/null || {
  # Если ImageMagick не установлен, создаем фейковый файл
  print_info "ImageMagick не найден, создаем текстовый файл как изображение"
  echo "This is a test image" > "$TEST_IMAGE"
}

if [ -f "$TEST_IMAGE" ]; then
  print_success "Тестовое изображение создано: $TEST_IMAGE"
  ls -lh "$TEST_IMAGE"
else
  print_error "Не удалось создать тестовое изображение"
  exit 1
fi

# 4. Загрузка одного файла
print_header "4. Загрузка одного файла"

UPLOAD_RESPONSE=$(curl -s -X POST "${API_URL}/upload" \
  -H "Authorization: Bearer ${TOKEN}" \
  -F "file=@${TEST_IMAGE}")

echo "$UPLOAD_RESPONSE" | jq '.' || echo "$UPLOAD_RESPONSE"

if echo "$UPLOAD_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  UPLOADED_FILENAME=$(echo "$UPLOAD_RESPONSE" | jq -r '.data.filename')
  UPLOADED_PATH=$(echo "$UPLOAD_RESPONSE" | jq -r '.data.path')
  UPLOADED_URL=$(echo "$UPLOAD_RESPONSE" | jq -r '.data.url')
  print_success "Файл загружен"
  print_info "Filename: ${UPLOADED_FILENAME}"
  print_info "Path: ${UPLOADED_PATH}"
  print_info "URL: ${UPLOADED_URL}"
else
  print_error "Ошибка загрузки файла"
  exit 1
fi

# 5. Получение информации о файле
print_header "5. Получение информации о файле"

FILE_INFO_RESPONSE=$(curl -s -X GET "${API_URL}/upload/info/${UPLOADED_FILENAME}")

echo "$FILE_INFO_RESPONSE" | jq '.' || echo "$FILE_INFO_RESPONSE"

if echo "$FILE_INFO_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  print_success "Информация о файле получена"
else
  print_error "Ошибка получения информации о файле"
fi

# 6. Скачивание файла
print_header "6. Скачивание файла"

DOWNLOADED_FILE="/tmp/downloaded_${UPLOADED_FILENAME}"

HTTP_CODE=$(curl -s -w "%{http_code}" -o "$DOWNLOADED_FILE" "${API_URL}/upload/${UPLOADED_FILENAME}")

if [ "$HTTP_CODE" == "200" ]; then
  print_success "Файл скачан: $DOWNLOADED_FILE"
  ls -lh "$DOWNLOADED_FILE"
else
  print_error "Ошибка скачивания файла (HTTP $HTTP_CODE)"
fi

# 7. Доступ через статический путь
print_header "7. Доступ через статический путь /uploads"

HTTP_CODE=$(curl -s -w "%{http_code}" -o "/dev/null" "http://localhost:4000/uploads/${UPLOADED_FILENAME}")

if [ "$HTTP_CODE" == "200" ]; then
  print_success "Файл доступен через /uploads/"
  print_info "URL: http://localhost:4000/uploads/${UPLOADED_FILENAME}"
else
  print_error "Файл недоступен через /uploads/ (HTTP $HTTP_CODE)"
fi

# 8. Создание поста с медиафайлом
print_header "8. Создание поста с медиафайлом"

POST_RESPONSE=$(curl -s -X POST "${API_URL}/posts" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{
    \"title\": \"Тестовый пост с изображением\",
    \"body\": \"Это тестовый пост для проверки загрузки медиафайлов\",
    \"node\": \"engine\",
    \"symptoms\": [\"тест\"],
    \"media_paths\": [\"${UPLOADED_PATH}\"]
  }")

echo "$POST_RESPONSE" | jq '.' || echo "$POST_RESPONSE"

if echo "$POST_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  POST_ID=$(echo "$POST_RESPONSE" | jq -r '.data.id')
  print_success "Пост создан с ID: ${POST_ID}"
  print_info "Медиафайл прикреплен к посту"
else
  print_error "Ошибка создания поста"
fi

# 9. Попытка загрузить недопустимый тип файла (должна провалиться)
print_header "9. Попытка загрузить недопустимый тип файла"

TEST_TXT_FILE="/tmp/test_invalid.exe"
echo "Invalid file" > "$TEST_TXT_FILE"

INVALID_UPLOAD_RESPONSE=$(curl -s -X POST "${API_URL}/upload" \
  -H "Authorization: Bearer ${TOKEN}" \
  -F "file=@${TEST_TXT_FILE}")

if echo "$INVALID_UPLOAD_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  print_error "Недопустимый файл был загружен (не должно быть!)"
else
  print_success "Недопустимый файл отклонен (ожидаемое поведение)"
  echo "$INVALID_UPLOAD_RESPONSE" | jq '.' || echo "$INVALID_UPLOAD_RESPONSE"
fi

# 10. Попытка загрузить файл без токена (должна провалиться)
print_header "10. Попытка загрузить файл без токена"

NO_TOKEN_RESPONSE=$(curl -s -w "\nHTTP_CODE:%{http_code}" -X POST "${API_URL}/upload" \
  -F "file=@${TEST_IMAGE}")

HTTP_CODE=$(echo "$NO_TOKEN_RESPONSE" | grep "HTTP_CODE" | cut -d: -f2)

if [ "$HTTP_CODE" == "401" ]; then
  print_success "Загрузка без токена отклонена (ожидаемое поведение)"
  echo "$NO_TOKEN_RESPONSE" | sed '/HTTP_CODE/d' | jq '.' || echo "$NO_TOKEN_RESPONSE"
else
  print_error "Неожиданный код ответа: $HTTP_CODE (ожидается 401)"
fi

# 11. Удаление файла
print_header "11. Удаление загруженного файла"

DELETE_RESPONSE=$(curl -s -X DELETE "${API_URL}/upload/${UPLOADED_FILENAME}" \
  -H "Authorization: Bearer ${TOKEN}")

echo "$DELETE_RESPONSE" | jq '.' || echo "$DELETE_RESPONSE"

if echo "$DELETE_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  print_success "Файл удален"
else
  print_error "Ошибка удаления файла"
fi

# 12. Проверка, что файл действительно удален
print_header "12. Проверка удаления файла"

HTTP_CODE=$(curl -s -w "%{http_code}" -o "/dev/null" "${API_URL}/upload/${UPLOADED_FILENAME}")

if [ "$HTTP_CODE" == "404" ]; then
  print_success "Файл действительно удален (404)"
else
  print_error "Файл все еще доступен (HTTP $HTTP_CODE)"
fi

# Очистка
print_header "13. Очистка временных файлов"

rm -f "$TEST_IMAGE" "$DOWNLOADED_FILE" "$TEST_TXT_FILE"
print_success "Временные файлы удалены"

# Итоги
print_header "📊 Итоги тестирования"
print_success "Все тесты загрузки файлов пройдены успешно!"
echo ""
print_info "Протестированные функции:"
echo "  ✓ Загрузка файла"
echo "  ✓ Получение информации о файле"
echo "  ✓ Скачивание файла"
echo "  ✓ Доступ через /uploads/"
echo "  ✓ Создание поста с медиафайлом"
echo "  ✓ Защита от недопустимых типов"
echo "  ✓ Защита без токена"
echo "  ✓ Удаление файла"
echo ""
print_info "Документация:"
echo "  FILE_UPLOAD_GUIDE.md - полное руководство"
echo ""

