# ⚡ Быстрый перезапуск проекта

## 🚀 Одна команда

```bash
./scripts/restart_and_verify.sh
```

Этот скрипт автоматически:
- ✅ Проверяет Colima
- ✅ Останавливает старые контейнеры
- ✅ Запускает проект
- ✅ Проверяет все сервисы
- ✅ Показывает результаты

---

## 📋 Ручной перезапуск

### 1. Запустите Colima (если используете)

```bash
colima start
```

### 2. Перезапустите проект

```bash
docker-compose down
docker-compose up -d
```

### 3. Проверьте статус

```bash
docker-compose ps
```

Все контейнеры должны быть **"Up"**.

---

## ✅ Быстрая проверка

```bash
# Проверка API
curl http://localhost:4000/api/health

# Проверка AI
curl http://localhost:8000/health

# Полная проверка
./scripts/test_analytics_simple.sh
```

---

## 🌐 Откройте в браузере

- **Frontend:** http://localhost:5173
- **API:** http://localhost:4000/api
- **AI Swagger:** http://localhost:8000/docs

---

**Подробнее:** [docs/start/RESTART_AND_VERIFY.md](./docs/start/RESTART_AND_VERIFY.md)

