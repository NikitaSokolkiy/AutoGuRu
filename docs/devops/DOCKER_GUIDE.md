# 🐳 Docker Guide - АвтоГуру

Полное руководство по запуску проекта АвтоГуру через Docker.

## 📋 Содержание

- [Предварительные требования](#предварительные-требования)
- [Быстрый старт](#быстрый-старт)
- [Структура Docker](#структура-docker)
- [Конфигурация](#конфигурация)
- [Команды Docker](#команды-docker)
- [Порты сервисов](#порты-сервисов)
- [Работа с volumes](#работа-с-volumes)
- [Troubleshooting](#troubleshooting)

---

## 🎯 Предварительные требования

### Установите Docker

**macOS:**
```bash
brew install --cask docker
```
Или скачайте [Docker Desktop для Mac](https://www.docker.com/products/docker-desktop)

**Linux:**
```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Или используйте Docker Desktop
```

**Windows:**
Скачайте [Docker Desktop для Windows](https://www.docker.com/products/docker-desktop)

### Проверка установки

```bash
docker --version
docker-compose --version
```

---

## 🚀 Быстрый старт

### 1. Создайте .env файл

```bash
# В корне проекта
cp .env.example .env
```

Или создайте `.env` вручную:

```env
# Node.js Backend
NODE_ENV=development
PORT=4000
DATABASE_URL=postgres://autoguru_user:autoguru_pass@db:5432/autoguru
JWT_SECRET=your_super_secret_jwt_key_change_in_production_12345

# AI Service
AI_SERVICE_URL=http://ai:5001
FLASK_RUN_PORT=5001

# Client
VITE_API_URL=http://localhost:4000/api
```

### 2. Запустите все сервисы

```bash
docker-compose up --build
```

### 3. Проверьте работу

Откройте в браузере:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:4000/health
- **AI Service:** http://localhost:5001/health

---

## 🏗️ Структура Docker

### Сервисы в docker-compose.yml

```yaml
services:
  db        # PostgreSQL 14
  ai        # Python Flask (AI Service)
  server    # Node.js Express (Backend)
  client    # React + Vite (Frontend)
```

### Dockerfiles

| Сервис | Dockerfile | Порт |
|--------|-----------|------|
| Backend | `server/Dockerfile` | 4000 |
| AI | `ai/Dockerfile` | 5001 |
| Frontend | `client/Dockerfile` | 5173 |
| Database | `postgres:14-alpine` | 5432 |

---

## ⚙️ Конфигурация

### Переменные окружения

#### Backend (server)
```env
NODE_ENV=development
PORT=4000
DATABASE_URL=postgres://autoguru_user:autoguru_pass@db:5432/autoguru
JWT_SECRET=your_secret_key
AI_SERVICE_URL=http://ai:5001
```

#### AI Service
```env
FLASK_ENV=development
FLASK_RUN_PORT=5001
FLASK_RUN_HOST=0.0.0.0
```

#### Frontend (client)
```env
VITE_API_URL=http://localhost:4000/api
```

#### Database (PostgreSQL)
```env
POSTGRES_DB=autoguru
POSTGRES_USER=autoguru_user
POSTGRES_PASSWORD=autoguru_pass
```

---

## 🔧 Команды Docker

### Основные команды

```bash
# Запустить все сервисы
docker-compose up

# Запустить с пересборкой образов
docker-compose up --build

# Запустить в фоновом режиме
docker-compose up -d

# Остановить все сервисы
docker-compose down

# Остановить и удалить volumes
docker-compose down -v

# Просмотр логов
docker-compose logs

# Следить за логами в реальном времени
docker-compose logs -f

# Логи конкретного сервиса
docker-compose logs -f server
docker-compose logs -f ai
docker-compose logs -f client
docker-compose logs -f db
```

### Управление контейнерами

```bash
# Список запущенных контейнеров
docker-compose ps

# Перезапустить конкретный сервис
docker-compose restart server

# Остановить конкретный сервис
docker-compose stop server

# Запустить конкретный сервис
docker-compose start server

# Пересоздать конкретный сервис
docker-compose up -d --build server
```

### Работа внутри контейнера

```bash
# Войти в контейнер backend
docker-compose exec server sh

# Войти в контейнер AI
docker-compose exec ai bash

# Войти в базу данных
docker-compose exec db psql -U autoguru_user -d autoguru

# Выполнить команду в контейнере
docker-compose exec server npm install axios
docker-compose exec ai pip install pandas
```

---

## 🌐 Порты сервисов

| Сервис | Внутренний порт | Внешний порт | URL |
|--------|----------------|--------------|-----|
| Frontend | 5173 | 5173 | http://localhost:5173 |
| Backend | 4000 | 4000 | http://localhost:4000 |
| AI Service | 5001 | 5001 | http://localhost:5001 |
| PostgreSQL | 5432 | 5432 | localhost:5432 |

### Тестирование эндпоинтов

```bash
# Backend health check
curl http://localhost:4000/health

# AI Service health check
curl http://localhost:5001/health

# Backend API info
curl http://localhost:4000/api

# AI prediction test
curl -X POST http://localhost:5001/predict \
  -H "Content-Type: application/json" \
  -d '{"description": "Engine noise", "symptoms": ["noise"]}'
```

---

## 💾 Работа с Volumes

### Volumes в проекте

```yaml
volumes:
  pg_data:          # PostgreSQL данные (persistent)
  ai_models:        # AI модели (persistent)
  
  # Bind mounts для development (hot-reload):
  ./server:/usr/src/app
  ./ai:/usr/src/ai
  ./client:/usr/src/client
```

### Управление volumes

```bash
# Список volumes
docker volume ls

# Информация о volume
docker volume inspect autoguru_pg_data

# Удалить все unused volumes
docker volume prune

# Удалить конкретный volume
docker volume rm autoguru_pg_data

# Удалить все volumes проекта
docker-compose down -v
```

### Backup базы данных

```bash
# Создать backup
docker-compose exec db pg_dump -U autoguru_user autoguru > backup.sql

# Восстановить из backup
docker-compose exec -T db psql -U autoguru_user autoguru < backup.sql
```

---

## 🔍 Troubleshooting

### Проблема: Порт уже занят

**Ошибка:**
```
Error: bind: address already in use
```

**Решение:**
```bash
# Найти процесс, использующий порт
lsof -i :5173  # или :4000, :5001, :5432

# Остановить процесс
kill -9 <PID>

# Или измените порт в docker-compose.yml
ports:
  - "5174:5173"  # Внешний:Внутренний
```

### Проблема: Контейнер не запускается

```bash
# Просмотрите логи
docker-compose logs <service_name>

# Пересоздайте контейнер
docker-compose up -d --force-recreate <service_name>

# Полная пересборка
docker-compose down
docker-compose build --no-cache
docker-compose up
```

### Проблема: База данных не инициализируется

```bash
# Удалите volume и пересоздайте
docker-compose down -v
docker-compose up -d db

# Проверьте логи инициализации
docker-compose logs db

# Вручную выполните init.sql
docker-compose exec db psql -U autoguru_user -d autoguru -f /docker-entrypoint-initdb.d/init.sql
```

### Проблема: node_modules или зависимости не обновляются

```bash
# Для backend
docker-compose exec server npm install
docker-compose restart server

# Для frontend
docker-compose exec client npm install
docker-compose restart client

# Для AI
docker-compose exec ai pip install -r requirements.txt
docker-compose restart ai
```

### Проблема: Hot reload не работает

**Для Vite (frontend):**
Убедитесь, что в `vite.config.js` указано:
```javascript
server: {
  host: '0.0.0.0',
  watch: {
    usePolling: true // Для Docker
  }
}
```

**Для Node.js:**
Используйте nodemon (уже настроен в `npm run dev`)

### Проблема: Не могу подключиться из контейнера к контейнеру

Используйте имена сервисов из `docker-compose.yml`, а не `localhost`:

**Правильно:**
```javascript
DATABASE_URL=postgres://user:pass@db:5432/autoguru
AI_SERVICE_URL=http://ai:5001
```

**Неправильно:**
```javascript
DATABASE_URL=postgres://user:pass@localhost:5432/autoguru  // ❌
AI_SERVICE_URL=http://localhost:5001                        // ❌
```

### Проблема: Недостаточно места на диске

```bash
# Очистить неиспользуемые образы
docker image prune -a

# Очистить неиспользуемые контейнеры
docker container prune

# Очистить всё неиспользуемое
docker system prune -a --volumes

# Посмотреть использование места
docker system df
```

---

## 📊 Мониторинг

### Просмотр использования ресурсов

```bash
# Статистика в реальном времени
docker stats

# Статистика конкретных контейнеров
docker stats autoguru_server autoguru_ai autoguru_client
```

### Healthchecks

Все сервисы имеют healthcheck эндпоинты:

```bash
# Backend
curl http://localhost:4000/health

# AI Service
curl http://localhost:5001/health

# Database (внутри сети)
docker-compose exec server pg_isready -h db -U autoguru_user
```

---

## 🎓 Production Deployment

Для production используйте отдельный `docker-compose.prod.yml`:

```bash
# Production сборка
docker-compose -f docker-compose.prod.yml up --build -d

# С переменными окружения из файла
docker-compose -f docker-compose.prod.yml --env-file .env.production up -d
```

**Рекомендации для production:**
- Используйте multi-stage builds для меньшего размера образов
- Не монтируйте volumes с исходным кодом
- Используйте specific версии образов (не `:latest`)
- Настройте proper logging
- Используйте secrets для чувствительных данных
- Настройте restart policies
- Используйте health checks
- Ограничьте ресурсы (CPU, memory)

---

## 📚 Дополнительные ресурсы

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Best Practices](https://docs.docker.com/develop/dev-best-practices/)

---

**Готово! Ваше приложение запущено в Docker! 🚀**

