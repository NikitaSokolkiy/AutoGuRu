# 🚗 АвтоГуру

**АвтоГуру** - это инновационный веб-сервис для поддержки ремонта автомобилей, объединяющий краудсорсинговую базу знаний с искусственным интеллектом.

## 🎯 Особенности

- 🤖 **AI-предсказания** - Локальная машинное обучение для диагностики проблем
- 👥 **Краудсорсинг** - Сообщество автолюбителей и механиков делятся решениями
- 📊 **Аналитика** - Статистика по проблемам и решениям
- 🔍 **Умный поиск** - Быстрый поиск решений по симптомам
- 💬 **Обсуждения** - Комментарии и голосование за лучшие решения
- 🏷️ **Теги и категории** - Структурированная база знаний
- 🛠️ **Личный гараж** - Добавляйте свои автомобили, пробег и историю ремонтов
- 📚 **Каталог моделей** - 100+ моделей (10 брендов × 10 моделей) с частотами поломок по годам

## 🏗️ Архитектура проекта

```
autoguru/
├── client/          # React frontend (Vite)
├── server/          # Node.js backend (Express)
├── ai_service/      # Python AI service (FastAPI)
├── db/              # PostgreSQL миграции и seed-данные
└── docs/            # Документация проекта
```

### Технологический стек

**Frontend:**
- React 18
- Vite
- Axios
- React Router

**Backend:**
- Node.js + Express
- PostgreSQL
- JWT аутентификация
- bcrypt

**AI Service:**
- Python 3.9+
- FastAPI
- scikit-learn
- pandas

**Database:**
- PostgreSQL 14+
- 12 таблиц
- 100+ моделей автомобилей
- 900+ записей статистики поломок

## 🚀 Быстрый старт

### 🔄 Перезапуск проекта (рекомендуется)

**Автоматический перезапуск и проверка:**

```bash
./scripts/restart_and_verify.sh
```

Этот скрипт автоматически перезапустит проект и проверит все компоненты.

---

### 🐳 Вариант 1: Docker (Рекомендуется)

**Запустите весь проект одной командой:**

```bash
# 1. Запустите Colima (если используете macOS)
colima start

# 2. Запустите все сервисы
docker-compose up -d

# 3. Проверьте статус
docker-compose ps
```

**Готово!** Откройте http://localhost:5173

**📖 Подробная инструкция:** [docs/start/RESTART_AND_VERIFY.md](./docs/start/RESTART_AND_VERIFY.md)

🌱 **Загрузить тестовые данные:**
```bash
cd server
npm run seed
```

📖 **Подробнее:** [DOCKER_GUIDE.md](./DOCKER_GUIDE.md) | [ENV_SETUP.md](./ENV_SETUP.md) | [db/SEED_GUIDE.md](./db/SEED_GUIDE.md)

---

### 💻 Вариант 2: Локальная установка

#### Предварительные требования

- Node.js 18+
- Python 3.9+
- PostgreSQL 14+
- npm или yarn

#### 1. Клонирование репозитория

```bash
git clone <repository-url>
cd VibecodeUse
```

#### 2. Настройка базы данных

```bash
# Создать базу данных
createdb autoguru

# Применить миграции
cd db
psql -U postgres -d autoguru -f migrations/002_refactor_schema.sql

# Загрузить seed-данные (рекомендуется)
cd ../server
npm run seed
```

#### 3. Запуск Backend

```bash
cd server
npm install
cp .env.sample .env
# Отредактируйте .env файл с вашими настройками
npm run dev
```

Backend запустится на `http://localhost:4000`

#### 4. Запуск AI Service

```bash
cd ai
python -m venv venv
source venv/bin/activate  # На Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

AI Service запустится на `http://localhost:5001`

#### 5. Запуск Frontend

```bash
cd client
npm install
npm run dev
```

Frontend запустится на `http://localhost:5173`

---

## 📚 Документация

**📖 Центральная навигация:** **[docs/README.md](./docs/README.md)** - вся документация организована по категориям

**📋 Полный индекс:** **[docs/project/DOCUMENTATION_INDEX.md](./docs/project/DOCUMENTATION_INDEX.md)**

### 🚀 Быстрый старт
- **[docs/start/START_HERE.md](./docs/start/START_HERE.md)** - Начните отсюда
- **[docs/start/QUICK_START.md](./docs/start/QUICK_START.md)** - Быстрый старт
- **[docs/start/HOW_TO_START.md](./docs/start/HOW_TO_START.md)** - Как запустить после закрытия

### 📋 Обзор проекта
- **[docs/project/PROJECT_OVERVIEW.md](./docs/project/PROJECT_OVERVIEW.md)** - Обзор проекта
- **[docs/project/COMPREHENSIVE_CODE_REVIEW.md](./docs/project/COMPREHENSIVE_CODE_REVIEW.md)** - Код-ревью

### 🎓 Магистерская работа
- **[docs/thesis/MASTER_THESIS_REQUIREMENTS.md](./docs/thesis/MASTER_THESIS_REQUIREMENTS.md)** - Требования для магистерской

### 🖥️ Backend
- **[docs/backend/API_DOCUMENTATION.md](./docs/backend/API_DOCUMENTATION.md)** - REST API (1219 строк)
- **[docs/backend/BACKEND_SETUP.md](./docs/backend/BACKEND_SETUP.md)** - Настройка backend
- **[docs/backend/AUTHENTICATION_GUIDE.md](./docs/backend/AUTHENTICATION_GUIDE.md)** - JWT Auth
- **[docs/backend/ORM_GUIDE.md](./docs/backend/ORM_GUIDE.md)** - Sequelize ORM

### 🎨 Frontend
- **[docs/frontend/UI_KIT_GUIDE.md](./docs/frontend/UI_KIT_GUIDE.md)** - Компоненты UI
- **[docs/frontend/AI_DIAGNOSIS_README.md](./docs/frontend/AI_DIAGNOSIS_README.md)** - ИИ Диагностика

### 🤖 AI/ML
- **[docs/ai/AI_PRINCIPLE.md](./docs/ai/AI_PRINCIPLE.md)** - Принцип работы ИИ
- **[docs/ai/HOW_TO_TEST_AI.md](./docs/ai/HOW_TO_TEST_AI.md)** - Тестирование ИИ
- **[docs/ai/ML_MODEL_EVALUATION.md](./docs/ai/ML_MODEL_EVALUATION.md)** - Оценка ML модели

### 🐳 DevOps
- **[docs/devops/DOCKER_GUIDE.md](./docs/devops/DOCKER_GUIDE.md)** - Docker
- **[docs/devops/ENV_SETUP.md](./docs/devops/ENV_SETUP.md)** - Переменные окружения

### 🏗️ Архитектура
- **[docs/architecture/system_architecture.md](./docs/architecture/system_architecture.md)** - Архитектура системы

### 💾 Database
- **[db/README.md](./db/README.md)** - Обзор БД
- **[db/DATABASE_SCHEMA.md](./db/DATABASE_SCHEMA.md)** - Схема
- **[db/SEED_GUIDE.md](./db/SEED_GUIDE.md)** - Seed данные

**📁 Структура документации:** [docs/DOCUMENTATION_STRUCTURE.md](./docs/DOCUMENTATION_STRUCTURE.md)

**Всего:** 28 MD документов

## 🎮 Использование

### 🌱 Тестовые данные

После запуска проекта рекомендуется загрузить тестовые данные:

```bash
cd server
npm run seed
```

**Тестовые аккаунты:**
- **Администратор**: `admin@autoguru.ru` / `password123`
- **Пользователь**: `ivan.mechanikov@gmail.com` / `password123`

📖 **Подробнее**: [SEED_QUICKSTART.md](./SEED_QUICKSTART.md)

---

### 🔐 Работа с аутентификацией

#### Быстрый пример с cURL

**1. Регистрация нового пользователя:**
```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Иван Петров",
    "email": "ivan@example.com",
    "password": "secure123"
  }'
```

**2. Вход (получение JWT токена):**
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ivan@example.com",
    "password": "secure123"
  }'
```

**Ответ содержит JWT токен:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Иван Петров",
      "email": "ivan@example.com",
      "role": "USER"
    }
  }
}
```

**3. Использование токена для защищенных запросов:**
```bash
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Получить профиль
curl -X GET http://localhost:4000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"

# Создать пост
curl -X POST http://localhost:4000/api/posts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Проблема с двигателем",
    "body": "После замены масла появился стук",
    "node": "engine",
    "symptoms": ["стук", "вибрация"]
  }'
```

📖 **Полное руководство**: [AUTHENTICATION_GUIDE.md](./AUTHENTICATION_GUIDE.md)

---

### Регистрация и вход (Web UI)

1. Откройте `http://localhost:5173`
2. Зарегистрируйте новый аккаунт или используйте тестовый
3. Войдите в систему

### Добавление автомобиля

1. Перейдите в профиль
2. Добавьте информацию о вашем автомобиле
3. Укажите марку, модель, год и VIN

### Создание проблемы

1. Выберите автомобиль
2. Опишите проблему
3. AI автоматически предложит возможные причины
4. Получите решения от сообщества

### Предложение решения

1. Найдите интересующую проблему
2. Предложите свое решение
3. Укажите стоимость и время ремонта
4. Получайте голоса от других пользователей

## 🔧 Разработка

### Структура проекта

#### Client (`/client`)
```
client/
├── src/
│   ├── pages/         # Страницы приложения
│   ├── components/    # React компоненты
│   ├── api/           # API клиент
│   └── assets/        # Статические ресурсы
├── package.json
└── vite.config.js
```

#### Server (`/server`)
```
server/
├── src/
│   ├── routes/        # Express маршруты
│   ├── controllers/   # Бизнес-логика
│   ├── models/        # Модели данных
│   ├── middlewares/   # Middleware функции
│   └── services/      # Сервисные слои
├── package.json
└── .env.sample
```

#### AI (`/ai`)
```
ai/
├── model/
│   ├── train.py      # Обучение модели
│   └── predict.py    # Предсказания
├── data/             # Датасеты
├── app.py            # Flask приложение
└── requirements.txt
```

### Команды для разработки

**Backend:**
```bash
npm run dev     # Запуск в режиме разработки
npm start       # Запуск в production режиме
```

**Frontend:**
```bash
npm run dev     # Запуск dev сервера
npm run build   # Сборка для production
npm run preview # Предпросмотр production сборки
```

**AI Service:**
```bash
python app.py           # Запуск Flask сервера
python model/train.py   # Обучение модели
```

## 🐳 Docker

**Запуск с Docker:**

```bash
# Создайте .env файл
cp .env.example .env  # Или см. ENV_SETUP.md

# Запустите все сервисы
docker-compose up --build
```

**Сервисы будут доступны:**
- 🎨 Frontend: http://localhost:5173
- 🔧 Backend: http://localhost:4000
- 🤖 AI Service: http://localhost:5001
- 💾 PostgreSQL: localhost:5432

**Полезные команды:**
```bash
docker-compose up -d          # Запустить в фоновом режиме
docker-compose logs -f        # Просмотр логов
docker-compose down           # Остановить все сервисы
docker-compose restart server # Перезапустить сервис
```

📖 **Подробнее:** [DOCKER_GUIDE.md](./DOCKER_GUIDE.md)

## 🧪 Тестирование

```bash
# Backend tests
cd server
npm test

# AI Service tests
cd ai
pytest
```

## 📊 API Эндпоинты

### Аутентификация
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход

### Автомобили
- `GET /api/cars` - Список автомобилей
- `POST /api/cars` - Добавить автомобиль
- `GET /api/cars/:id` - Информация об автомобиле
- `PUT /api/cars/:id` - Обновить автомобиль
- `DELETE /api/cars/:id` - Удалить автомобиль

### Проблемы
- `GET /api/issues` - Список проблем
- `POST /api/issues` - Создать проблему
- `GET /api/issues/:id` - Информация о проблеме
- `PUT /api/issues/:id` - Обновить проблему
- `DELETE /api/issues/:id` - Удалить проблему

### AI
- `POST /api/ai/predict` - Предсказание типа проблемы
- `POST /api/ai/recommend` - Рекомендации

Полная документация API: [docs/api_endpoints.md](./docs/api_endpoints.md)

## 🤝 Участие в разработке

1. Fork проект
2. Создайте feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit изменения (`git commit -m 'Add some AmazingFeature'`)
4. Push в branch (`git push origin feature/AmazingFeature`)
5. Откройте Pull Request

## 📝 Лицензия

Этот проект лицензирован под MIT License - см. файл [LICENSE](LICENSE) для деталей.

## 👨‍💻 Автор

Дипломный проект ЮФУ

## 🙏 Благодарности

- Сообществу разработчиков за открытые библиотеки
- Всем контрибьюторам проекта

## 📞 Контакты

Для вопросов и предложений создайте Issue в репозитории.

---

**Создано с ❤️ для автолюбителей**

