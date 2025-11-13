# 🔄 Перезапуск проекта и проверка работоспособности

## 📋 Пошаговая инструкция

### Шаг 1: Остановка текущих контейнеров

```bash
# Остановить все контейнеры
docker-compose down

# Или если нужно удалить volumes (ОСТОРОЖНО: удалит данные БД!)
# docker-compose down -v
```

---

### Шаг 2: Запуск Colima (если используете)

```bash
# Проверить статус
colima status

# Если не запущен, запустить
colima start

# Проверить что Docker работает
docker ps
```

**Ожидаемый результат:**
```
STATUS: Running
```

---

### Шаг 3: Запуск проекта

```bash
# Запуск всех сервисов
docker-compose up -d

# Или с пересборкой (если были изменения)
docker-compose up --build -d
```

**Что происходит:**
- ✅ PostgreSQL база данных (порт 5433)
- ✅ AI сервис (FastAPI, порт 8000)
- ✅ Backend сервер (Node.js, порт 4000)
- ✅ Frontend клиент (React, порт 5173)

---

### Шаг 4: Проверка статуса контейнеров

```bash
# Проверить что все контейнеры запущены
docker-compose ps
```

**Ожидаемый результат:**
```
NAME                STATUS          PORTS
autoguru_db         Up (healthy)    0.0.0.0:5433->5432/tcp
autoguru_ai         Up              0.0.0.0:8000->8000/tcp
autoguru_server     Up              0.0.0.0:4000->4000/tcp
autoguru_client     Up              0.0.0.0:5173->5173/tcp
```

---

### Шаг 5: Проверка логов

```bash
# Логи всех сервисов
docker-compose logs -f

# Логи конкретного сервиса
docker-compose logs -f server
docker-compose logs -f ai_service
docker-compose logs -f db
docker-compose logs -f client
```

**Что искать:**
- ✅ `✅ Server is running on port 4000`
- ✅ `✅ AI service is running on port 8000`
- ✅ `✅ Database connected`
- ✅ `✅ Frontend dev server running`

---

### Шаг 6: Проверка API endpoints

#### 6.1. Проверка Backend API

```bash
# Health check
curl http://localhost:4000/api/health

# Ожидаемый результат:
# {"status":"healthy","timestamp":"..."}
```

#### 6.2. Проверка AI сервиса

```bash
# AI Health check
curl http://localhost:8000/health

# Ожидаемый результат:
# {"status":"healthy","model_loaded":true/false}
```

#### 6.3. Проверка Frontend

```bash
# Откройте в браузере
open http://localhost:5173

# Или проверьте через curl
curl http://localhost:5173
```

---

### Шаг 7: Проверка базы данных

```bash
# Подключиться к БД
docker-compose exec db psql -U autoguru_user -d autoguru

# Проверить данные
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM cars;
SELECT COUNT(*) FROM posts;
SELECT COUNT(*) FROM issues;
SELECT COUNT(*) FROM breakdown_stats;

# Выйти
\q
```

**Ожидаемые результаты:**
- `users`: 12+
- `cars`: 14+
- `posts`: 16+
- `issues`: 22+
- `breakdown_stats`: 1000+

---

### Шаг 8: Загрузка данных (если нужно)

Если база данных пустая:

```bash
# Загрузить реалистичные данные
docker-compose exec server psql -U autoguru_user -d autoguru -f /usr/src/app/db/seed/seed_data_v4_realistic.sql

# Или через Node.js скрипт
docker-compose exec server npm run seed:force
```

---

### Шаг 9: Автоматическая проверка (скрипт)

```bash
# Использовать простой bash скрипт
./scripts/test_analytics_simple.sh

# Или Node.js скрипт (требует npm install в server)
cd server
npm install
npm run test:integration
```

---

## 🔍 Детальная проверка модулей

### 1. Проверка БД и аналитики

```bash
# Проверить breakdown stats API
curl "http://localhost:4000/api/vehicles/brands"
curl "http://localhost:4000/api/vehicles/brands/Toyota/models"
curl "http://localhost:4000/api/vehicles/breakdowns?vehicleModelId=1"

# Проверить статистику
curl "http://localhost:4000/api/stats/dashboard"
curl "http://localhost:4000/api/stats/top-issues"
```

### 2. Проверка AI

```bash
# Тест AI предсказания
curl -X POST http://localhost:4000/api/ai/predict \
  -H "Content-Type: application/json" \
  -d '{
    "symptoms": "чек двигателя горит, ошибка P0401",
    "car_brand": "Toyota",
    "car_model": "Fortuner",
    "mileage": 90000,
    "node": "engine"
  }'

# Проверить AI health
curl http://localhost:4000/api/ai/health
```

### 3. Проверка Frontend

```bash
# Открыть в браузере
open http://localhost:5173

# Проверить что страницы загружаются:
# - Главная страница
# - Страница аналитики: http://localhost:5173/analytics
# - ИИ диагностика: http://localhost:5173/ai-diagnosis
```

---

## ⚠️ Решение проблем

### Проблема: Контейнеры не запускаются

```bash
# Проверить логи ошибок
docker-compose logs

# Пересобрать контейнеры
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

### Проблема: БД не подключается

```bash
# Проверить статус БД
docker-compose exec db pg_isready -U autoguru_user

# Проверить подключение
docker-compose exec db psql -U autoguru_user -d autoguru -c "SELECT 1;"
```

### Проблема: AI сервис не отвечает

```bash
# Проверить логи
docker-compose logs ai_service

# Перезапустить AI сервис
docker-compose restart ai_service
```

### Проблема: Port уже занят

```bash
# Проверить что использует порт
lsof -i :4000
lsof -i :8000
lsof -i :5173

# Остановить процесс или изменить порт в docker-compose.yml
```

---

## ✅ Чеклист успешного запуска

- [ ] Colima запущен (`colima status`)
- [ ] Все контейнеры запущены (`docker-compose ps`)
- [ ] Backend API отвечает (`curl http://localhost:4000/api/health`)
- [ ] AI сервис отвечает (`curl http://localhost:8000/health`)
- [ ] Frontend доступен (`open http://localhost:5173`)
- [ ] БД содержит данные (проверка через psql)
- [ ] Breakdown stats API работает
- [ ] AI предсказания работают
- [ ] Frontend страницы загружаются

---

## 🚀 Быстрая команда для перезапуска

```bash
# Полный перезапуск одной командой
docker-compose down && colima start && docker-compose up --build -d && sleep 10 && ./scripts/test_analytics_simple.sh
```

Или создайте alias в `.zshrc`:

```bash
alias restart-autoguru='docker-compose down && colima start && docker-compose up --build -d && sleep 10 && docker-compose logs --tail=20'
```

---

## 📊 Проверка работоспособности после перезапуска

### Минимальная проверка (30 секунд):

```bash
# 1. Проверить контейнеры
docker-compose ps

# 2. Проверить API
curl http://localhost:4000/api/health

# 3. Проверить AI
curl http://localhost:8000/health

# 4. Открыть Frontend
open http://localhost:5173
```

### Полная проверка (2-3 минуты):

```bash
# Запустить автоматический тест
./scripts/test_analytics_simple.sh
```

---

## 🎯 Что проверить в браузере

1. **Главная страница** → http://localhost:5173
   - Должна загрузиться без ошибок

2. **Аналитика** → http://localhost:5173/analytics
   - Выбрать марку и модель
   - Должны загрузиться breakdown stats
   - Должны показаться рекомендации

3. **ИИ Диагностика** → http://localhost:5173/ai-diagnosis
   - Ввести симптомы: "чек двигателя горит, ошибка P0401"
   - Выбрать: Toyota, Fortuner, 90000 км
   - Должно появиться предсказание

4. **Посты** → http://localhost:5173/posts
   - Должны отображаться посты о поломках

---

**Время перезапуска:** ~2-3 минуты  
**Время проверки:** ~1-2 минуты

---

**Дата создания:** Ноябрь 2025
