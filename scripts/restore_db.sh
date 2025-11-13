#!/bin/bash

# АвтоГуру - Восстановление БД из бэкапа

set -e

# Цвета
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

BACKUP_DIR="${BACKUP_DIR:-./backups}"
DB_NAME="${DB_NAME:-autoguru}"
DB_USER="${DB_USER:-autoguru_user}"

echo -e "${GREEN}🔄 АвтоГуру - Восстановление БД${NC}"
echo "=========================================="
echo ""

# Проверяем наличие бэкапов
BACKUPS=$(ls -1t "$BACKUP_DIR"/backup_${DB_NAME}_*.sql.gz 2>/dev/null | head -5)

if [ -z "$BACKUPS" ]; then
    echo -e "${RED}❌ Бэкапы не найдены в $BACKUP_DIR${NC}"
    exit 1
fi

echo -e "${YELLOW}Доступные бэкапы:${NC}"
echo ""
i=1
for backup in $BACKUPS; do
    SIZE=$(du -h "$backup" | cut -f1)
    DATE=$(basename "$backup" | sed 's/backup_.*_\(.*\)\.sql\.gz/\1/')
    echo "  $i. $DATE ($SIZE)"
    i=$((i+1))
done

echo ""
read -p "Выберите номер бэкапа (1-5) или путь к файлу: " choice

if [[ "$choice" =~ ^[0-9]+$ ]]; then
    BACKUP_FILE=$(echo "$BACKUPS" | sed -n "${choice}p")
else
    BACKUP_FILE="$choice"
fi

if [ ! -f "$BACKUP_FILE" ]; then
    echo -e "${RED}❌ Файл не найден: $BACKUP_FILE${NC}"
    exit 1
fi

echo ""
echo -e "${YELLOW}⚠️  ВНИМАНИЕ: Это действие перезапишет текущую базу данных!${NC}"
read -p "Продолжить? (yes/no): " confirm

if [ "$confirm" != "yes" ]; then
    echo "Отменено"
    exit 0
fi

echo ""
echo -e "${YELLOW}📦 Восстановление из $BACKUP_FILE...${NC}"

# Распаковываем и восстанавливаем
if gunzip -c "$BACKUP_FILE" | docker-compose exec -T db psql -U "$DB_USER" -d "$DB_NAME" > /dev/null 2>&1; then
    echo -e "${GREEN}✅ База данных восстановлена успешно${NC}"
else
    echo -e "${RED}❌ Ошибка восстановления${NC}"
    exit 1
fi

