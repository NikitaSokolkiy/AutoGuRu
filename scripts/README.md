# 📜 Скрипты для тестирования

## 🧪 test_analytics_ai_integration.js

Node.js скрипт для проверки интеграции БД, AI и аналитики.

### Использование:

```bash
# Вариант 1: Из директории server (рекомендуется)
cd server
npm install
node ../scripts/test_analytics_ai_integration.js

# Вариант 2: С использованием npm из server
cd server
npm run test:integration
```

### Зависимости:
- Требует установленные зависимости из `server/package.json`
- Использует `pg`, `axios`, `dotenv`

---

## 🚀 test_analytics_simple.sh

Bash скрипт для быстрой проверки API endpoints.

### Использование:

```bash
# Просто запустите
./scripts/test_analytics_simple.sh

# Или с переменными окружения
API_URL=http://localhost:4000/api AI_SERVICE_URL=http://localhost:8000 ./scripts/test_analytics_simple.sh
```

### Преимущества:
- ✅ Не требует Node.js зависимостей
- ✅ Использует только curl и jq (опционально)
- ✅ Быстрая проверка всех endpoints
- ✅ Понятный вывод

### Требования:
- `curl` (обычно установлен по умолчанию)
- `jq` (опционально, для форматирования JSON)

Установка jq:
```bash
# macOS
brew install jq

# Linux
sudo apt-get install jq
```

---

## 🔧 Исправление проблем

### Ошибка: "Cannot find package 'pg'"

**Решение:**
```bash
cd server
npm install
cd ..
node scripts/test_analytics_ai_integration.js
```

### Ошибка: "Docker daemon not running"

**Решение:**
```bash
colima start
docker ps  # Проверка
```

### Ошибка: "No such file or directory" для seed файла

**Решение:**
Используйте правильный путь:
```bash
# В Docker контейнере
docker-compose exec db psql -U autoguru_user -d autoguru -f /usr/src/app/db/seed/seed_data_v4_realistic.sql

# Или через volume
docker-compose exec server psql -U autoguru_user -d autoguru -f /usr/src/app/db/seed/seed_data_v4_realistic.sql
```

---

**Рекомендуется:** Использовать `test_analytics_simple.sh` для быстрой проверки, так как он не требует установки зависимостей.

