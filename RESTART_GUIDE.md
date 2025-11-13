# 🔄 Руководство по перезапуску проекта

## ⚡ Быстрый способ (1 команда)

```bash
./restart.sh
```

---

## 📋 Ручной способ (пошагово)

### 1. Остановка проекта

```bash
docker-compose down
```

### 2. Запуск Colima (если используете)

```bash
colima start
```

### 3. Запуск проекта

```bash
docker-compose up -d
```

### 4. Проверка

```bash
# Статус контейнеров
docker-compose ps

# Проверка API
curl http://localhost:4000/api/health

# Проверка AI
curl http://localhost:8000/health

# Открыть Frontend
open http://localhost:5173
```

---

## ✅ Полная проверка работоспособности

```bash
# Автоматический тест
./scripts/test_analytics_simple.sh
```

---

## 📖 Подробная инструкция

См. [docs/start/RESTART_AND_VERIFY.md](docs/start/RESTART_AND_VERIFY.md)

---

**Время:** ~2-3 минуты

