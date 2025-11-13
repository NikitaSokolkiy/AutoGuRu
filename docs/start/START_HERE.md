# 🚀 START HERE - АвтоГуру

Добро пожаловать в проект **АвтоГуру**!

## ⚡ Быстрый старт (60 секунд)

### Шаг 1: Создайте .env файл

```bash
cat > .env << 'EOF'
NODE_ENV=development
PORT=4000
DATABASE_URL=postgres://autoguru_user:autoguru_pass@db:5432/autoguru
JWT_SECRET=your_super_secret_jwt_key_12345
AI_SERVICE_URL=http://ai:5001
VITE_API_URL=http://localhost:4000/api
FLASK_RUN_PORT=5001
EOF
```

### Шаг 2: Запустите Docker

```bash
docker-compose up --build
```

### Шаг 3: Откройте в браузере

🎨 **Frontend:** http://localhost:5173

---

## 📋 Что это за проект?

**АвтоГуру** - веб-сервис для поддержки ремонта автомобилей с:
- 🤖 AI-предсказаниями проблем
- 👥 Краудсорсинговой базой знаний
- 📊 Аналитикой и статистикой
- 🔍 Умным поиском решений

---

## 📦 Что запускается?

| Сервис | URL | Технология |
|--------|-----|------------|
| Frontend | http://localhost:5173 | React + Vite |
| Backend | http://localhost:4000 | Node.js + Express |
| AI Service | http://localhost:5001 | Python + Flask |
| Database | localhost:5432 | PostgreSQL 14 |

---

## ✅ Проверка работоспособности

### Автоматический тест:

```bash
./test-docker.sh
```

### Ручная проверка:

```bash
# Backend
curl http://localhost:4000/health

# AI Service
curl http://localhost:5001/health
```

---

## 🔐 Тестовые пользователи

| Email | Password | Role |
|-------|----------|------|
| admin@autoguru.com | password123 | admin |
| john.doe@example.com | password123 | user |

---

## 📚 Документация

### 🐳 Docker
- **[DOCKER_QUICKSTART.md](./DOCKER_QUICKSTART.md)** ← Начните здесь!
- [DOCKER_GUIDE.md](./DOCKER_GUIDE.md) - Полное руководство
- [ENV_SETUP.md](./ENV_SETUP.md) - Настройка окружения

### 📖 Общее
- [README.md](./README.md) - Главная документация
- [QUICK_START.md](./QUICK_START.md) - Локальная установка
- [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md) - Обзор проекта

### 🔧 Техническое
- [docs/api_endpoints.md](./docs/api_endpoints.md) - API документация
- [docs/system_architecture.md](./docs/system_architecture.md) - Архитектура
- [db/README.md](./db/README.md) - База данных

---

## 🛠️ Полезные команды

```bash
# Остановить
docker-compose down

# Запустить после закрытия
docker-compose up

# Перезапустить
docker-compose restart

# Логи
docker-compose logs -f

# Очистить всё
docker-compose down -v
```

📖 **Подробнее о запуске после закрытия:** [HOW_TO_START.md](./HOW_TO_START.md)

---

## 🆘 Проблемы?

### "Cannot connect to the Docker daemon" (Colima)?
Если используете macOS с Colima:
```bash
colima start
# Дождитесь "READY"
```

### Порт занят?
Измените порты в `docker-compose.yml`:
```yaml
ports:
  - "5174:5173"  # Вместо 5173
```

### База не инициализировалась?
```bash
docker-compose down -v
docker-compose up --build
```

### Нет Docker?
См. [QUICK_START.md](./QUICK_START.md) для локальной установки

---

## 📞 Поддержка

- 📖 [Документация](./README.md)
- 🐛 [Issues](https://github.com/your-repo/issues)
- 💬 [Discussions](https://github.com/your-repo/discussions)

---

## 📄 Лицензия

MIT License - см. [LICENSE](./LICENSE)

---

**Готово! Приятной разработки! 🚀**

**Следующий шаг:** [DOCKER_QUICKSTART.md](./DOCKER_QUICKSTART.md)

