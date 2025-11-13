# 🔐 Environment Setup - АвтоГуру

Инструкция по настройке переменных окружения для проекта.

## Создание .env файла

В корне проекта создайте файл `.env` со следующим содержимым:

```env
# ===========================================
# АвтоГуру - Environment Variables
# ===========================================

# Node.js Backend Configuration
NODE_ENV=development
PORT=4000

# Database Configuration (PostgreSQL)
# Для Docker используйте 'db' как хост, для локальной установки 'localhost'
DATABASE_URL=postgres://autoguru_user:autoguru_pass@db:5432/autoguru
DB_HOST=db
DB_PORT=5432
DB_USER=autoguru_user
DB_PASSWORD=autoguru_pass
DB_NAME=autoguru

# JWT Authentication
JWT_SECRET=your_super_secret_jwt_key_change_in_production_12345
JWT_EXPIRES_IN=7d

# AI Service Configuration
# Для Docker используйте 'ai' как хост, для локальной установки 'localhost'
AI_SERVICE_URL=http://ai:5001

# File Upload Configuration
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880

# Client Configuration
VITE_API_URL=http://localhost:4000/api

# Flask AI Service
FLASK_ENV=development
FLASK_APP=app.py
FLASK_RUN_PORT=5001
FLASK_RUN_HOST=0.0.0.0
```

## Быстрая команда

### macOS/Linux:
```bash
cat > .env << 'ENVEOF'
NODE_ENV=development
PORT=4000
DATABASE_URL=postgres://autoguru_user:autoguru_pass@db:5432/autoguru
DB_HOST=db
DB_PORT=5432
DB_USER=autoguru_user
DB_PASSWORD=autoguru_pass
DB_NAME=autoguru
JWT_SECRET=your_super_secret_jwt_key_change_in_production_12345
JWT_EXPIRES_IN=7d
AI_SERVICE_URL=http://ai:5001
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
VITE_API_URL=http://localhost:4000/api
FLASK_ENV=development
FLASK_APP=app.py
FLASK_RUN_PORT=5001
FLASK_RUN_HOST=0.0.0.0
ENVEOF
```

### Windows PowerShell:
```powershell
@"
NODE_ENV=development
PORT=4000
DATABASE_URL=postgres://autoguru_user:autoguru_pass@db:5432/autoguru
DB_HOST=db
DB_PORT=5432
DB_USER=autoguru_user
DB_PASSWORD=autoguru_pass
DB_NAME=autoguru
JWT_SECRET=your_super_secret_jwt_key_change_in_production_12345
JWT_EXPIRES_IN=7d
AI_SERVICE_URL=http://ai:5001
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
VITE_API_URL=http://localhost:4000/api
FLASK_ENV=development
FLASK_APP=app.py
FLASK_RUN_PORT=5001
FLASK_RUN_HOST=0.0.0.0
"@ | Out-File -FilePath .env -Encoding utf8
```

## Для локального запуска (без Docker)

Если вы запускаете сервисы локально, измените следующие параметры:

```env
# Используйте localhost вместо имён сервисов Docker
DATABASE_URL=postgres://autoguru_user:autoguru_pass@localhost:5432/autoguru
DB_HOST=localhost
AI_SERVICE_URL=http://localhost:5001
```

## Production настройки

⚠️ **ВАЖНО для production:**

1. **Измените JWT_SECRET** на сильный случайный ключ:
```bash
# Сгенерировать случайный ключ
openssl rand -base64 32
```

2. **Измените пароль БД** на надёжный:
```env
DB_PASSWORD=сложный_случайный_пароль
```

3. **Установите NODE_ENV в production:**
```env
NODE_ENV=production
```

4. **Используйте SSL для базы данных:**
```env
DATABASE_URL=postgres://user:pass@host:5432/autoguru?sslmode=require
```

## Проверка конфигурации

После создания `.env` файла:

```bash
# Проверьте, что файл создан
ls -la .env

# Просмотрите содержимое (будьте осторожны с секретами!)
cat .env
```

## Безопасность

✅ **DO:**
- Добавьте `.env` в `.gitignore` (уже сделано)
- Используйте разные ключи для dev/staging/production
- Храните production секреты в защищённом месте
- Используйте менеджер секретов (AWS Secrets Manager, Azure Key Vault)

❌ **DON'T:**
- Не коммитьте `.env` в Git
- Не используйте одинаковые секреты в разных окружениях
- Не делитесь `.env` файлом
- Не храните секреты в открытом виде в коде

## Дополнительные переменные

### Для логирования:
```env
LOG_LEVEL=debug
LOG_FILE=./logs/app.log
```

### Для CORS:
```env
CORS_ORIGIN=http://localhost:5173,http://localhost:3000
```

### Для email:
```env
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your_email@example.com
SMTP_PASSWORD=your_password
```

---

**Готово! Теперь можно запустить проект! 🚀**
