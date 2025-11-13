# 🚀 Быстрый старт - АвтоГуру

Пошаговая инструкция для запуска проекта на локальной машине.

## ✅ Предварительные требования

Убедитесь, что у вас установлены:

- **Node.js** 18 или выше → [Скачать](https://nodejs.org/)
- **Python** 3.9 или выше → [Скачать](https://www.python.org/)
- **PostgreSQL** 14 или выше → [Скачать](https://www.postgresql.org/)
- **Git** → [Скачать](https://git-scm.com/)

## 📦 Шаг 1: Настройка базы данных

### Создание базы данных

```bash
# Вариант 1: Через утилиту createdb
createdb autoguru

# Вариант 2: Через psql
psql -U postgres
CREATE DATABASE autoguru;
\q
```

### Применение миграций

```bash
cd db
psql -U postgres -d autoguru -f migrations/001_init.sql
```

### Загрузка тестовых данных (опционально)

```bash
psql -U postgres -d autoguru -f seed/seed_data.sql
```

**Тестовые пользователи:**
- Email: `admin@autoguru.com` / Пароль: `password123` (Админ)
- Email: `john.doe@example.com` / Пароль: `password123` (Пользователь)

---

## 🔧 Шаг 2: Настройка Backend

```bash
cd server

# Установка зависимостей
npm install

# Создание .env файла
cp .env.sample .env
```

### Редактирование .env файла

Откройте `.env` и настройте:

```env
PORT=4000
DATABASE_URL=postgres://postgres:password@localhost:5432/autoguru
JWT_SECRET=ваш_секретный_ключ
AI_SERVICE_URL=http://localhost:5000
```

### Запуск Backend

```bash
# Режим разработки (с автоперезагрузкой)
npm run dev

# Или обычный запуск
npm start
```

✅ Backend запущен на **http://localhost:4000**

Проверка: откройте `http://localhost:4000/health`

---

## 🤖 Шаг 3: Настройка AI Service

```bash
cd ai

# Создание виртуального окружения
python -m venv venv

# Активация виртуального окружения
# macOS/Linux:
source venv/bin/activate
# Windows:
venv\Scripts\activate

# Установка зависимостей
pip install -r requirements.txt
```

### Запуск AI Service

```bash
python app.py
```

✅ AI Service запущен на **http://localhost:5000**

Проверка: откройте `http://localhost:5000/health`

---

## 🎨 Шаг 4: Настройка Frontend

```bash
cd client

# Установка зависимостей
npm install
```

### Запуск Frontend

```bash
# Режим разработки
npm run dev
```

✅ Frontend запущен на **http://localhost:3000**

---

## 🎉 Готово!

Теперь все сервисы запущены:

| Сервис | URL | Статус |
|--------|-----|--------|
| **Frontend** | http://localhost:3000 | ✅ |
| **Backend API** | http://localhost:4000 | ✅ |
| **AI Service** | http://localhost:5000 | ✅ |
| **PostgreSQL** | localhost:5432 | ✅ |

---

## 🔍 Проверка работоспособности

### Проверка Backend

```bash
curl http://localhost:4000/health
# Ожидается: {"status":"OK","message":"Server is running"}
```

### Проверка AI Service

```bash
curl http://localhost:5000/health
# Ожидается: {"status":"OK","service":"AI Service"}
```

### Проверка Frontend

Откройте браузер и перейдите на http://localhost:3000

---

## 🐛 Решение проблем

### Ошибка подключения к PostgreSQL

```bash
# Проверьте, что PostgreSQL запущен
pg_isready

# Проверьте настройки подключения в .env
# Убедитесь, что пользователь и пароль правильные
```

### Порт уже занят

```bash
# Найдите процесс, занимающий порт (например, 4000)
# macOS/Linux:
lsof -i :4000
# Windows:
netstat -ano | findstr :4000

# Завершите процесс или измените порт в конфигурации
```

### Ошибка установки Python зависимостей

```bash
# Обновите pip
pip install --upgrade pip

# Установите зависимости заново
pip install -r requirements.txt
```

### Ошибка npm install

```bash
# Очистите кэш npm
npm cache clean --force

# Удалите node_modules и установите заново
rm -rf node_modules
npm install
```

---

## 🐳 Альтернатива: Запуск через Docker

Если у вас установлен Docker и Docker Compose:

```bash
# Запустить все сервисы одной командой
docker-compose up -d

# Просмотр логов
docker-compose logs -f

# Остановка всех сервисов
docker-compose down
```

---

## 📚 Дополнительные команды

### Backend
```bash
cd server
npm run dev      # Разработка с hot-reload
npm start        # Обычный запуск
npm test         # Запуск тестов (когда будут добавлены)
```

### Frontend
```bash
cd client
npm run dev      # Dev сервер
npm run build    # Сборка для production
npm run preview  # Просмотр production сборки
```

### AI Service
```bash
cd ai
python app.py              # Запуск сервиса
python model/train.py      # Обучение модели
```

### Database
```bash
# Создать бэкап
pg_dump -U postgres autoguru > backup.sql

# Восстановить из бэкапа
psql -U postgres -d autoguru < backup.sql

# Подключиться к БД
psql -U postgres -d autoguru
```

---

## 🎯 Следующие шаги

1. Изучите [API документацию](./docs/api_endpoints.md)
2. Ознакомьтесь с [архитектурой системы](./docs/system_architecture.md)
3. Прочитайте README для каждого модуля:
   - [Client README](./client/README.md) (будет добавлен)
   - [Server README](./server/README.md)
   - [AI README](./ai/README.md)
   - [Database README](./db/README.md)

---

## 💡 Полезные ссылки

- **Swagger UI** (планируется): http://localhost:4000/api-docs
- **Документация проекта**: [docs/](./docs/)
- **GitHub Issues**: Для вопросов и багов

---

**Приятной разработки! 🚀**

