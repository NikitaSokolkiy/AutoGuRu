#!/usr/bin/env python3
"""
Экспорт обучающих данных из PostgreSQL для ML модели
"""

import psycopg2
import pandas as pd
import os
from datetime import datetime

# Параметры подключения к БД
DB_CONFIG = {
    'host': 'localhost',
    'port': 5433,
    'database': 'autoguru',
    'user': 'autoguru_user',
    'password': 'autoguru_pass'
}

def export_training_data():
    """Экспортирует данные из БД в CSV"""
    
    print("=" * 60)
    print("🔄 Экспорт обучающих данных из PostgreSQL")
    print("=" * 60)
    print()
    
    try:
        # Подключение к БД
        conn = psycopg2.connect(**DB_CONFIG)
        print("✅ Подключение к PostgreSQL успешно")
        
        # SQL запрос для экспорта подтвержденных issues
        query = """
        SELECT 
          COALESCE(i.symptoms, p.title || ': ' || COALESCE(p.body, '')) as symptoms,
          COALESCE(i.solution_description, 'Требуется диагностика') as fault_type,
          COALESCE(i.node, p.node, 'engine') as node,
          COALESCE(i.mileage_at_issue, (2024 - COALESCE(i.year, c.year, 2020)) * 15000, 150000) as mileage,
          COALESCE(i.brand || ' ' || COALESCE(i.model, ''), c.brand || ' ' || c.model, 'Unknown') as car_model
        FROM issues i
        LEFT JOIN posts p ON i.post_id = p.id
        LEFT JOIN cars c ON p.car_id = c.id
        WHERE i.confirmed = true 
          AND i.symptoms IS NOT NULL 
          AND i.solution_description IS NOT NULL
        
        UNION ALL
        
        -- Также берём подтвержденные посты с симптомами
        SELECT 
          p.title || ': ' || COALESCE(p.body, '') as symptoms,
          CASE 
            WHEN p.body LIKE '%износ%' THEN 'Износ компонента'
            WHEN p.body LIKE '%замена%' THEN 'Требуется замена'
            WHEN p.body LIKE '%ремонт%' THEN 'Требуется ремонт'
            ELSE 'Диагностика требуется'
          END as fault_type,
          COALESCE(p.node, 'engine') as node,
          (2024 - COALESCE(c.year, 2020)) * 15000 as mileage,
          c.brand || ' ' || c.model as car_model
        FROM posts p
        LEFT JOIN cars c ON p.car_id = c.id
        WHERE p.is_public = true 
          AND p.node IS NOT NULL
          AND c.brand IS NOT NULL
        LIMIT 50;
        """
        
        # Загрузка данных
        df = pd.read_sql_query(query, conn)
        conn.close()
        
        print(f"📊 Загружено записей: {len(df)}")
        print()
        
        # Очистка данных
        print("🔄 Очистка и обработка данных...")
        
        # Удаление дубликатов по симптомам
        before_dedup = len(df)
        df = df.drop_duplicates(subset=['symptoms'], keep='first')
        after_dedup = len(df)
        
        if before_dedup != after_dedup:
            print(f"   Удалено дубликатов: {before_dedup - after_dedup}")
        
        # Обрезка слишком длинных symptoms
        df['symptoms'] = df['symptoms'].str[:500]
        
        # Заполнение пропусков
        df['node'] = df['node'].fillna('engine')
        df['mileage'] = df['mileage'].fillna(150000)
        df['car_model'] = df['car_model'].fillna('Unknown')
        
        print(f"   Итого записей после очистки: {len(df)}")
        print()
        
        # Статистика
        print("📈 Статистика:")
        print(f"   Уникальных fault_type: {df['fault_type'].nunique()}")
        print(f"   Уникальных узлов: {df['node'].nunique()}")
        print(f"   Диапазон пробега: {int(df['mileage'].min())} - {int(df['mileage'].max())} км")
        print()
        
        print("🔝 Топ-5 узлов:")
        print(df['node'].value_counts().head())
        print()
        
        # Сохранение
        output_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data')
        os.makedirs(output_dir, exist_ok=True)
        output_file = os.path.join(output_dir, 'training_data_from_postgres.csv')
        df.to_csv(output_file, index=False)
        
        print(f"💾 Данные сохранены: {output_file}")
        print(f"   Записей: {len(df)}")
        print(f"   Размер файла: {os.path.getsize(output_file) / 1024:.2f} KB")
        print()
        
        print("=" * 60)
        print("✅ Экспорт завершён успешно!")
        print("=" * 60)
        print()
        print("📋 Следующий шаг:")
        print("   cd /Users/nikitasokolskiy/Documents/develop/Диплом\\ ЮФУ\\ Develop/VibecodeUse/ai_service")
        print("   source venv/bin/activate")
        print("   python model/retrain_model.py \\")
        print("     --old-data data/synthetic_training_data.csv \\")
        print("     --new-data data/training_data_from_postgres.csv \\")
        print("     --retrain-all")
        print()
        
        return df
        
    except Exception as e:
        print(f"❌ Ошибка: {e}")
        import traceback
        traceback.print_exc()
        return None

if __name__ == "__main__":
    export_training_data()

