# 🚀 Как запустить проект после закрытия

> **📌 Быстрый перезапуск:** Используйте скрипт `./scripts/restart_and_verify.sh` для автоматического перезапуска и проверки.

---

## 🔄 Быстрый перезапуск (рекомендуется)

### Автоматический скрипт:

```bash
./scripts/restart_and_verify.sh
```

Этот скрипт:
- ✅ Проверяет Colima
- ✅ Останавливает старые контейнеры
- ✅ Запускает проект
- ✅ Проверяет все сервисы
- ✅ Показывает статус

---

## 📋 Ручной перезапуск

## 📋 Быстрый ответ

### Если использовали Docker:
```bash
cd /Users/nikitasokolskiy/Documents/develop/Диплом\ ЮФУ\ Develop/VibecodeUse
docker-compose up
```

### Если использовали локальный запуск:
Запустите каждый сервис в отдельном терминале (см. подробности ниже)

---

## 🐳 Вариант 1: Docker (Самый простой)

### Шаг 1: Откройте терминал

Перейдите в директорию проекта:
```bash
cd "/Users/nikitasokolskiy/Documents/develop/Диплом ЮФУ Develop/VibecodeUse"
```

### Шаг 1.5: Запустите Colima (macOS)

Если используете macOS с Colima (альтернатива Docker Desktop):

```bash
# Проверьте статус
colima status

# Если не запущен, запустите
colima start

# Дождитесь сообщения "READY"
```

**Примечание:** Если используете Docker Desktop, пропустите этот шаг.

### Шаг 2: Проверьте .env файл

Убедитесь, что файл `.env` существует:
```bash
ls -la .env
```

Если файла нет, создайте его:
```bash
cat > .env << 'EOF'
NODE_ENV=development
PORT=4000
DATABASE_URL=postgres://autoguru_user:autoguru_pass@db:5432/autoguru
JWT_SECRET=your_super_secret_jwt_key_12345
AI_SERVICE_URL=http://ai_service:8000
VITE_API_URL=http://localhost:4000/api
EOF
```

### Шаг 3: Запустите Docker

**Обычный запуск:**
```bash
docker-compose up
```

**Запуск в фоновом режиме:**
```bash
docker-compose up -d
```

**С пересборкой (если были изменения):**
```bash
docker-compose up --build
```

### Шаг 4: Дождитесь запуска

Дождитесь сообщений о готовности всех сервисов. Обычно это занимает 30-60 секунд.

### Шаг 5: Откройте в браузере

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:4000
- **AI Service:** http://localhost:8000/docs (Swagger)

### Проверка статуса

```bash
# Проверить, что все контейнеры запущены
docker-compose ps

# Посмотреть логи
docker-compose logs -f

# Проверить конкретный сервис
docker-compose logs server
docker-compose logs ai_service
docker-compose logs client
```

---

## 💻 Вариант 2: Локальный запуск (Без Docker)

### Требования

Убедитесь, что установлены:
- Node.js 18+
- Python 3.9+
- PostgreSQL 14+

### Шаг 1: Откройте 4 терминала

Вам нужно будет запустить 4 сервиса в отдельных терминалах.

### Терминал 1: PostgreSQL (если не запущен как служба)

```bash
# Проверьте, запущен ли PostgreSQL
pg_isready

# Если не запущен, запустите (зависит от вашей ОС)
# macOS: brew services start postgresql@14
# Linux: sudo systemctl start postgresql
# Windows: запустите через Services
```

### Терминал 2: Backend Server

```bash
cd "/Users/nikitasokolskiy/Documents/develop/Диплом ЮФУ Develop/VibecodeUse/server"

# Установите зависимости (только первый раз)
npm install

# Проверьте .env файл
cat .env

# Если .env нет, создайте:
cp .env.sample .env
# Отредактируйте .env с вашими настройками

# Запустите сервер
npm run dev
```

Backend будет доступен на: **http://localhost:4000**

### Терминал 3: AI Service

```bash
cd "/Users/nikitasokolskiy/Documents/develop/Диплом ЮФУ Develop/VibecodeUse/ai_service"

# Активируйте виртуальное окружение
source venv/bin/activate  # macOS/Linux
# или
venv\Scripts\activate  # Windows

# Установите зависимости (только первый раз)
pip install -r requirements.txt

# Убедитесь, что модель обучена
python model/train_model.py

# Запустите AI сервис
uvicorn app:app --host 0.0.0.0 --port 8000 --reload
```

AI Service будет доступен на: **http://localhost:8000**

### Терминал 4: Frontend Client

```bash
cd "/Users/nikitasokolskiy/Documents/develop/Диплом ЮФУ Develop/VibecodeUse/client"

# Установите зависимости (только первый раз)
npm install

# Запустите dev сервер
npm run dev
```

Frontend будет доступен на: **http://localhost:5173**

---

## ✅ Проверка работоспособности

### После запуска проверьте:

```bash
# 1. Backend
curl http://localhost:4000/health

# 2. AI Service
curl http://localhost:8000/

# 3. Frontend (откройте в браузере)
open http://localhost:5173
```

### Ожидаемые ответы:

**Backend:**
```json
{
  "status": "ok",
  "timestamp": "..."
}
```

**AI Service:**
```json
{
  "status": "healthy",
  "model_loaded": true,
  "timestamp": "..."
}
```

---

## 🛠️ Полезные команды

### Docker команды:

```bash
# Остановить все сервисы
docker-compose down

# Остановить и удалить volumes (БД будет очищена!)
docker-compose down -v

# Перезапустить конкретный сервис
docker-compose restart server
docker-compose restart ai_service
docker-compose restart client

# Посмотреть логи конкретного сервиса
docker-compose logs -f server
docker-compose logs -f ai_service
docker-compose logs -f client

# Войти в контейнер
docker-compose exec server bash
docker-compose exec ai_service bash

# Загрузить seed данные (после запуска)
docker-compose exec server npm run seed
```

### Локальный запуск:

```bash
# Остановить процесс: Ctrl+C в каждом терминале

# Проверить, что порты свободны
lsof -i :4000  # Backend
lsof -i :8000  # AI Service
lsof -i :5173  # Frontend
lsof -i :5432  # PostgreSQL

# Убить процесс на порту (если занят)
kill -9 $(lsof -t -i:4000)
```

---

## ⚠️ Решение проблем

### Проблема 0: "Cannot connect to the Docker daemon" (Colima)

**Ошибка:**
```
Cannot connect to the Docker daemon at unix:///Users/.../.colima/default/docker.sock
Is the docker daemon running?
```

**Решение:**
```bash
# Запустите Colima
colima start

# Проверьте статус
colima status

# Если все еще не работает, перезапустите
colima stop
colima start
```

### Проблема 1: Порт уже занят

**Решение:**
```bash
# Найдите процесс, использующий порт
lsof -i :5173  # или другой порт

# Убейте процесс
kill -9 <PID>

# Или измените порт в docker-compose.yml
```

### Проблема 2: Docker контейнеры не запускаются

**Решение:**
```bash
# Остановите все контейнеры
docker-compose down

# Удалите все volumes (осторожно - удалит БД!)
docker-compose down -v

# Пересоберите образы
docker-compose build --no-cache

# Запустите заново
docker-compose up
```

### Проблема 3: База данных не подключена

**Решение:**
```bash
# Проверьте, что БД запущена
docker-compose ps db

# Проверьте логи БД
docker-compose logs db

# Пересоздайте БД (удалит все данные!)
docker-compose down -v
docker-compose up db
```

### Проблема 4: AI модель не найдена

**Решение:**
```bash
# В Docker:
docker-compose exec ai_service python model/train_model.py

# Локально:
cd ai_service
source venv/bin/activate
python model/train_model.py
```

### Проблема 5: Зависимости не установлены

**Решение:**
```bash
# Backend
cd server
rm -rf node_modules
npm install

# Frontend
cd client
rm -rf node_modules
npm install

# AI Service
cd ai_service
rm -rf venv
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

---

## 📝 Чеклист перед запуском

Перед запуском убедитесь:

- [ ] Docker установлен и запущен (если используете Docker)
- [ ] Файл `.env` существует и заполнен
- [ ] Порты 4000, 5173, 8000, 5432 свободны
- [ ] PostgreSQL установлен и запущен (для локального запуска)
- [ ] Node.js и Python установлены (для локального запуска)
- [ ] Все зависимости установлены (`npm install`, `pip install`)

---

## 🎯 Быстрая шпаргалка

### Docker (рекомендуется):
```bash
cd "/Users/nikitasokolskiy/Documents/develop/Диплом ЮФУ Develop/VibecodeUse"
docker-compose up
# Откройте: http://localhost:5173
```

### Локально:
```bash
# Терминал 1: Backend
cd server && npm run dev

# Терминал 2: AI Service  
cd ai_service && source venv/bin/activate && uvicorn app:app --host 0.0.0.0 --port 8000 --reload

# Терминал 3: Frontend
cd client && npm run dev
```

---

## 📚 Дополнительная документация

- **[START_HERE.md](./START_HERE.md)** - Первый запуск
- **[README.md](./README.md)** - Полная документация
- **[DOCKER_GUIDE.md](./DOCKER_GUIDE.md)** - Подробно о Docker
- **[ENV_SETUP.md](./ENV_SETUP.md)** - Настройка переменных окружения

---

**Готово!** Проект должен запуститься через 30-60 секунд после выполнения команд.

