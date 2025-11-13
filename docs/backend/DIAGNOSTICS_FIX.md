# 🔧 Исправление проблем диагностики

## Проблема: `Cannot find module '/usr/src/scripts/full_diagnostics.js'`

**Причина:** Volume для `scripts` не применился, так как контейнер уже был запущен.

**Решение:**

### Вариант 1: Перезапустить контейнеры (рекомендуется)

```bash
docker-compose restart server
docker-compose exec server npm run diagnostics
```

### Вариант 2: Использовать абсолютный путь из контейнера

```bash
# Проверить что volume работает
docker-compose exec server ls -la /usr/src/app/scripts/

# Если файл есть, запустить напрямую
docker-compose exec server node /usr/src/app/scripts/full_diagnostics.js
```

### Вариант 3: Скопировать скрипт в server директорию

```bash
cp scripts/full_diagnostics.js server/scripts/
docker-compose exec server npm run diagnostics
```

## Проверка volume

```bash
# Проверить что volume подключен
docker-compose exec server ls -la /usr/src/app/scripts/

# Должно показать файлы из ./scripts/
```

## Если volume не работает

Проверьте `docker-compose.yml`:

```yaml
volumes:
  - ./scripts:/usr/src/app/scripts
```

И перезапустите контейнеры:

```bash
docker-compose down
docker-compose up -d
```

---

**Дата создания:** Ноябрь 2025

