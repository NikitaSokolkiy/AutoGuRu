# 📁 Структура документации

## Организация файлов по категориям

Документация организована по категориям для удобной навигации:

```
docs/
├── README.md                    # Центральная навигация
│
├── start/                       # 🚀 Запуск проекта
│   ├── README.md
│   ├── START_HERE.md
│   ├── HOW_TO_START.md
│   ├── QUICK_START.md
│   ├── QUICK_START_AFTER_CLOSE.md
│   └── LAUNCH_INSTRUCTIONS.md
│
├── project/                     # 📋 Обзор проекта
│   ├── README.md
│   ├── PROJECT_OVERVIEW.md
│   ├── PROJECT_READINESS.md
│   ├── SUMMARY_ANALYSIS.md
│   ├── COMPREHENSIVE_CODE_REVIEW.md
│   └── DOCUMENTATION_INDEX.md
│
├── thesis/                      # 🎓 Магистерская работа
│   ├── README.md
│   └── MASTER_THESIS_REQUIREMENTS.md
│
├── backend/                     # 🖥️ Backend документация
│   ├── README.md
│   ├── BACKEND_SETUP.md
│   ├── AUTHENTICATION_GUIDE.md
│   ├── AUTH_ARCHITECTURE.md
│   ├── ORM_GUIDE.md
│   ├── API_DOCUMENTATION.md
│   ├── api_endpoints.md
│   ├── POSTMAN_COLLECTION.md
│   └── ADMIN_PANEL_GUIDE.md
│
├── frontend/                    # 🎨 Frontend документация
│   ├── README.md
│   ├── UI_KIT_GUIDE.md
│   ├── FILE_UPLOAD_GUIDE.md
│   ├── README.md (client)
│   └── AI_DIAGNOSIS_README.md
│
├── ai/                          # 🤖 ИИ документация
│   ├── README.md
│   ├── AI_PRINCIPLE.md
│   ├── AI_PRINCIPLE_SHORT.md
│   ├── HOW_TO_TEST_AI.md
│   ├── AI_TEST_QUICK.md
│   ├── ML_MODEL_EVALUATION.md
│   ├── README.md (ai_service)
│   ├── QUICK_START_EVALUATION.md
│   └── README_EVALUATION.md
│
├── devops/                      # 🐳 DevOps документация
│   ├── README.md
│   ├── DOCKER_GUIDE.md
│   └── ENV_SETUP.md
│
└── architecture/                # 🏗️ Архитектура
    ├── README.md
    └── system_architecture.md
```

## 📂 Категории

### 🚀 start/ - Запуск проекта
Все инструкции по запуску и быстрому старту

### 📋 project/ - Обзор проекта
Общие документы о проекте, его состоянии и анализе

### 🎓 thesis/ - Магистерская работа
Специальные документы для магистерской работы

### 🖥️ backend/ - Backend
Документация серверной части, API, аутентификация

### 🎨 frontend/ - Frontend
Документация клиентской части, UI компоненты

### 🤖 ai/ - Искусственный интеллект
Документация AI сервиса, ML модели, тестирование

### 🐳 devops/ - DevOps
Docker, настройка окружения, развертывание

### 🏗️ architecture/ - Архитектура
Архитектура системы, компоненты, потоки данных

## 🔍 Как найти документ?

1. **По категории** - зайдите в соответствующую папку
2. **По README** - в каждой папке есть README.md с описанием
3. **По индексу** - см. `project/DOCUMENTATION_INDEX.md`

## 📝 Примечания

- Файлы в `db/` и `server/` остались на своих местах (они связаны с кодом)
- Файлы в `client/` и `ai_service/` остались на своих местах
- Все общие MD файлы перемещены в `docs/` по категориям

