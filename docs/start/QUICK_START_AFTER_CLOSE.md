# ⚡ Быстрый запуск после закрытия

## 🚀 Одна команда (Docker)

```bash
# 1. Запустите Colima (если используете macOS)
colima start

# 2. Запустите проект
cd "/Users/nikitasokolskiy/Documents/develop/Диплом ЮФУ Develop/VibecodeUse"
docker-compose up
```

**Готово!** Откройте http://localhost:5173

---

## 📋 Чеклист

- [ ] Colima запущен (`colima status` показывает "running")
- [ ] Вы в директории проекта
- [ ] Файл `.env` существует
- [ ] Порты 4000, 5173, 8000 свободны

---

## 🔍 Проверка

```bash
# Статус Colima
colima status

# Статус контейнеров
docker-compose ps

# Проверка сервисов
curl http://localhost:4000/health
curl http://localhost:8000/
```

---

## ⚠️ Если не работает

### Ошибка: "Cannot connect to Docker daemon"
```bash
colima start
```

### Ошибка: "Port already in use"
```bash
# Найдите процесс
lsof -i :5173

# Остановите его
kill -9 <PID>
```

---

📖 **Подробная инструкция:** [HOW_TO_START.md](./HOW_TO_START.md)

