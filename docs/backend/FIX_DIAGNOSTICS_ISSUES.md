# 🔧 Исправление проблем диагностики

## Проблемы и решения

### 1. ❌ Ошибка: `password authentication failed`

**Причина:** Неправильный пароль или подключение с хоста вместо Docker сети

**Решение:**

#### Вариант 1: Запуск через Docker (рекомендуется)

```bash
# Запустить диагностику внутри контейнера
docker-compose exec server npm run diagnostics

# Или через скрипт
./scripts/run_diagnostics_in_docker.sh
```

#### Вариант 2: Проверка .env файла

Убедитесь что в `.env` файле правильный `DATABASE_URL`:

```bash
# Для локального запуска
DATABASE_URL=postgres://autoguru_user:autoguru_pass@localhost:5433/autoguru

# Для Docker (внутри контейнера)
DATABASE_URL=postgres://autoguru_user:autoguru_pass@db:5432/autoguru
```

#### Вариант 3: Проверка пароля БД

```bash
# Проверить пароль в docker-compose.yml
grep POSTGRES_PASSWORD docker-compose.yml

# Должно быть: autoguru_pass
```

### 2. ❌ AI Service недоступен

**Причина:** AI Service работает внутри Docker сети, но доступен через localhost

**Решение:**

#### Проверка доступности:

```bash
# Проверить что контейнер запущен
docker-compose ps ai_service

# Проверить логи
docker-compose logs ai_service | tail -20

# Проверить доступность через Docker
docker-compose exec ai_service curl http://localhost:8000/health
```

#### Если контейнер не запущен:

```bash
docker-compose up -d ai_service
docker-compose logs -f ai_service
```

### 3. ✅ Backend API работает

Это хорошо! Backend доступен и отвечает на запросы.

### 4. ✅ Frontend доступен

Это хорошо! Frontend работает корректно.

## 🚀 Правильный способ запуска диагностики

### Внутри Docker (рекомендуется):

```bash
docker-compose exec server npm run diagnostics
```

Это гарантирует:
- ✅ Правильные сетевые адреса (db, ai_service)
- ✅ Доступ к БД через Docker сеть
- ✅ Доступ к AI Service через Docker сеть

### Локально (если нужно):

```bash
cd server
npm run diagnostics
```

Но потребуется:
- Правильный `DATABASE_URL` в `.env`
- Доступ к `localhost:5433` для БД
- Доступ к `localhost:8000` для AI Service

## 🔍 Проверка подключения к БД

```bash
# Через Docker (правильно)
docker-compose exec -T db psql -U autoguru_user -d autoguru -c "SELECT version();"

# Локально (если psql установлен)
psql -U autoguru_user -d autoguru -h localhost -p 5433 -c "SELECT version();"
```

## 🔍 Проверка AI Service

```bash
# Через Docker (правильно)
docker-compose exec ai_service curl http://localhost:8000/health

# Локально
curl http://localhost:8000/health
```

## 📊 Итоги диагностики из вашего вывода

### ✅ Работает:
- Docker контейнеры запущены
- Backend API доступен
- Frontend доступен

### ❌ Требует внимания:
- Подключение к БД (password authentication failed)
- AI Service недоступен (но контейнер запущен)

### 💡 Решение:

Запустите диагностику **внутри Docker контейнера**:

```bash
docker-compose exec server npm run diagnostics
```

Это решит обе проблемы, так как:
1. БД будет доступна через Docker сеть (`db:5432`)
2. AI Service будет доступен через Docker сеть (`ai_service:8000`)

---

**Дата создания:** Ноябрь 2025

