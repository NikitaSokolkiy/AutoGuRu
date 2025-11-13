#!/bin/bash

# АвтоГуру - Автоматическое резервное копирование БД
# Скрипт для создания бэкапов PostgreSQL

set -e

# Цвета для вывода
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Конфигурация
BACKUP_DIR="${BACKUP_DIR:-./backups}"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="${DB_NAME:-autoguru}"
DB_USER="${DB_USER:-autoguru_user}"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5433}"
RETENTION_DAYS="${RETENTION_DAYS:-30}"

# Создаем директорию для бэкапов
mkdir -p "$BACKUP_DIR"

echo -e "${GREEN}🗄️  АвтоГуру - Резервное копирование БД${NC}"
echo "=========================================="
echo ""

# Проверяем подключение к БД
if ! docker-compose exec -T db pg_isready -U "$DB_USER" -d "$DB_NAME" > /dev/null 2>&1; then
    echo -e "${RED}❌ База данных недоступна${NC}"
    echo "Проверьте что контейнер db запущен: docker-compose ps"
    exit 1
fi

# Имя файла бэкапа
BACKUP_FILE="$BACKUP_DIR/backup_${DB_NAME}_${DATE}.sql"
BACKUP_FILE_GZ="$BACKUP_FILE.gz"

echo -e "${YELLOW}📦 Создание бэкапа...${NC}"

# Создаем бэкап
if docker-compose exec -T db pg_dump -U "$DB_USER" -d "$DB_NAME" > "$BACKUP_FILE" 2>/dev/null; then
    # Сжимаем бэкап
    gzip "$BACKUP_FILE"
    
    # Получаем размер файла
    SIZE=$(du -h "$BACKUP_FILE_GZ" | cut -f1)
    
    echo -e "${GREEN}✅ Бэкап создан успешно${NC}"
    echo "   Файл: $BACKUP_FILE_GZ"
    echo "   Размер: $SIZE"
    
    # Проверяем целостность бэкапа
    echo ""
    echo -e "${YELLOW}🔍 Проверка целостности...${NC}"
    if gunzip -t "$BACKUP_FILE_GZ" 2>/dev/null; then
        echo -e "${GREEN}✅ Бэкап корректен${NC}"
    else
        echo -e "${RED}❌ Ошибка: бэкап поврежден${NC}"
        rm -f "$BACKUP_FILE_GZ"
        exit 1
    fi
else
    echo -e "${RED}❌ Ошибка создания бэкапа${NC}"
    exit 1
fi

# Удаляем старые бэкапы
echo ""
echo -e "${YELLOW}🧹 Очистка старых бэкапов (старше $RETENTION_DAYS дней)...${NC}"
DELETED=$(find "$BACKUP_DIR" -name "backup_${DB_NAME}_*.sql.gz" -mtime +$RETENTION_DAYS -delete -print | wc -l | tr -d ' ')
if [ "$DELETED" -gt 0 ]; then
    echo -e "${GREEN}✅ Удалено старых бэкапов: $DELETED${NC}"
else
    echo -e "${GREEN}✅ Старых бэкапов не найдено${NC}"
fi

# Статистика
echo ""
echo "=========================================="
TOTAL_BACKUPS=$(ls -1 "$BACKUP_DIR"/backup_${DB_NAME}_*.sql.gz 2>/dev/null | wc -l | tr -d ' ')
TOTAL_SIZE=$(du -sh "$BACKUP_DIR" | cut -f1)
echo -e "${GREEN}📊 Статистика:${NC}"
echo "   Всего бэкапов: $TOTAL_BACKUPS"
echo "   Общий размер: $TOTAL_SIZE"
echo ""
echo -e "${GREEN}✅ Резервное копирование завершено${NC}"

