#!/bin/bash
# Запуск диагностики внутри Docker контейнера
# Это гарантирует правильные сетевые адреса и доступ к БД

echo "🔍 Запуск диагностики внутри Docker контейнера..."
echo ""

docker-compose exec server npm run diagnostics

