# ⚡ Быстрый тест интеграции

## 🚀 Самый простой способ

### Используйте bash скрипт (рекомендуется):

```bash
./scripts/test_analytics_simple.sh
```

Этот скрипт:
- ✅ Не требует Node.js зависимостей
- ✅ Работает если Docker запущен
- ✅ Проверяет все API endpoints
- ✅ Показывает понятные результаты

---

## 📋 Что проверяется

1. ✅ **API сервер** - `/api/health`
2. ✅ **AI сервис** - `/health`
3. ✅ **Марки автомобилей** - `/api/vehicles/brands`
4. ✅ **Модели** - `/api/vehicles/brands/:brand/models`
5. ✅ **Breakdown Stats** - `/api/vehicles/breakdowns`
6. ✅ **AI предсказание** - `/api/ai/predict`
7. ✅ **Dashboard** - `/api/stats/dashboard`
8. ✅ **Top Issues** - `/api/stats/top-issues`

---

## 🔧 Если скрипт не работает

### Проблема: "Permission denied"

```bash
chmod +x scripts/test_analytics_simple.sh
```

### Проблема: "jq: command not found"

Скрипт работает и без jq, просто JSON будет неформатированным.

Или установите jq:
```bash
brew install jq  # macOS
```

### Проблема: API недоступен

Убедитесь что Docker запущен:
```bash
colima start
docker-compose up -d
```

---

## 📊 Альтернатива: Node.js скрипт

Если нужны более детальные проверки:

```bash
cd server
npm install
npm run test:integration
```

---

**Рекомендуется:** Начните с `test_analytics_simple.sh` - он проще и быстрее!

