# 🔧 Исправление частых проблем

## 🐳 Docker Issues

### Проблема: "Cannot connect to the Docker daemon"

**Ошибка:**
```
Cannot connect to the Docker daemon at unix:///Users/.../.colima/default/docker.sock
```

**Решение:**

1. **Проверьте статус Colima:**
```bash
colima status
```

2. **Если Colima не запущен, запустите:**
```bash
colima start
```

3. **Проверьте что Docker работает:**
```bash
docker ps
```

4. **Если Colima запущен но Docker не работает:**
```bash
colima stop
colima start
```

---

## 📦 Проблемы с зависимостями

### Проблема: "Cannot find package 'pg'"

**Ошибка:**
```
Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'pg'
```

**Решение:**

1. **Установите зависимости в server:**
```bash
cd server
npm install
cd ..
```

2. **Или используйте простой bash скрипт:**
```bash
./scripts/test_analytics_simple.sh
```

3. **Для Node.js скрипта запустите из server директории:**
```bash
cd server
node ../scripts/test_analytics_ai_integration.js
```

---

## 🗄️ Проблемы с БД

### Проблема: "No such file or directory" для seed файла

**Ошибка:**
```
psql: error: /db/seed/seed_data_v4_realistic.sql: No such file or directory
```

**Решение:**

1. **Проверьте что файл существует:**
```bash
ls -la db/seed/seed_data_v4_realistic.sql
```

2. **Используйте правильный путь:**
```bash
# В Docker контейнере
docker-compose exec db psql -U autoguru_user -d autoguru -f /app/db/seed/seed_data_v4_realistic.sql

# Или локально (если psql установлен)
psql -U autoguru_user -d autoguru -f db/seed/seed_data_v4_realistic.sql
```

3. **Проверьте volume mounts в docker-compose.yml:**
```yaml
volumes:
  - ./db:/app/db
```

---

## 🚀 Запуск проекта

### Правильный порядок запуска:

1. **Запустите Colima (если используете):**
```bash
colima start
```

2. **Запустите Docker Compose:**
```bash
docker-compose up -d
```

3. **Проверьте статус контейнеров:**
```bash
docker-compose ps
```

4. **Проверьте логи:**
```bash
docker-compose logs -f
```

---

## ✅ Быстрая проверка работоспособности

### Используйте простой bash скрипт:

```bash
./scripts/test_analytics_simple.sh
```

Этот скрипт:
- ✅ Не требует Node.js зависимостей
- ✅ Использует только curl
- ✅ Проверяет все основные endpoints
- ✅ Показывает понятные результаты

---

## 🔍 Диагностика

### Проверка всех сервисов:

```bash
# 1. Проверка Docker
docker ps

# 2. Проверка API
curl http://localhost:4000/api/health

# 3. Проверка AI
curl http://localhost:8000/health

# 4. Проверка БД
docker-compose exec db psql -U autoguru_user -d autoguru -c "SELECT COUNT(*) FROM issues;"
```

---

## 📝 Логи для отладки

### Просмотр логов всех сервисов:

```bash
# Все сервисы
docker-compose logs

# Только API
docker-compose logs server

# Только AI
docker-compose logs ai_service

# Только БД
docker-compose logs db
```

---

## 🆘 Если ничего не помогает

1. **Остановите все:**
```bash
docker-compose down
colima stop
```

2. **Очистите и пересоздайте:**
```bash
docker-compose down -v
colima start
docker-compose up --build
```

3. **Проверьте .env файл:**
```bash
cat .env
```

---

**Дата создания:** Ноябрь 2025

