"""
Экспорт данных обучения из базы данных PostgreSQL в CSV
Используется для дообучения модели на данных из БД
"""

import pandas as pd
import psycopg2
import os
import sys
from datetime import datetime

# Добавляем путь к корню проекта
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def export_training_data(
    db_url=None,
    output_file='data/training_data_from_db.csv',
    confirmed_only=True
):
    """
    Экспорт данных для обучения из БД
    
    Args:
        db_url: Строка подключения к БД (опционально)
        output_file: Путь к выходному CSV файлу
        confirmed_only: Экспортировать только подтвержденные issues
    """
    
    print("\n" + "=" * 60)
    print("📊 Экспорт данных обучения из БД")
    print("=" * 60 + "\n")
    
    # Параметры подключения
    if not db_url:
        db_url = os.getenv('DATABASE_URL', 
            'postgres://autoguru_user:autoguru_pass@localhost:5433/autoguru')
    
    print(f"🔌 Подключение к БД...")
    print(f"   URL: {db_url.split('@')[1] if '@' in db_url else 'локальная БД'}")
    
    try:
        conn = psycopg2.connect(db_url)
        cursor = conn.cursor()
        
        # SQL запрос для получения данных
        # Приоритет: ai_training_data > issues с solution_description
        if confirmed_only:
            # Сначала берем данные из ai_training_data (лучшее качество)
            query = """
                SELECT 
                    atd.symptoms,
                    atd.solution as fault_type,
                    atd.node,
                    100000 as mileage,
                    CONCAT(atd.brand, ' ', atd.model) as car_model
                FROM ai_training_data atd
                WHERE atd.verified = TRUE
                  AND atd.symptoms IS NOT NULL
                  AND atd.symptoms != ''
                  AND atd.solution IS NOT NULL
                  AND atd.solution != ''
                  AND atd.node IS NOT NULL
                
                UNION
                
                SELECT 
                    i.symptoms,
                    i.solution_description as fault_type,
                    i.node,
                    COALESCE(c.mileage, i.mileage_at_issue, 100000) as mileage,
                    COALESCE(CONCAT(vm.brand, ' ', vm.model), i.brand || ' ' || COALESCE(i.model, ''), 'Unknown') as car_model
                FROM issues i
                LEFT JOIN posts p ON i.post_id = p.id
                LEFT JOIN cars c ON p.car_id = c.id
                LEFT JOIN vehicle_models vm ON c.vehicle_model_id = vm.id
                WHERE i.confirmed = TRUE
                  AND i.symptoms IS NOT NULL
                  AND i.symptoms != ''
                  AND i.node IS NOT NULL
                  AND i.solution_description IS NOT NULL
                  AND i.solution_description != ''
            """
        else:
            # Все данные из обеих таблиц
            query = """
                SELECT 
                    atd.symptoms,
                    atd.solution as fault_type,
                    atd.node,
                    100000 as mileage,
                    CONCAT(atd.brand, ' ', atd.model) as car_model
                FROM ai_training_data atd
                WHERE atd.symptoms IS NOT NULL
                  AND atd.symptoms != ''
                  AND atd.solution IS NOT NULL
                  AND atd.solution != ''
                  AND atd.node IS NOT NULL
                
                UNION
                
                SELECT 
                    i.symptoms,
                    COALESCE(i.solution_description, 'Неизвестная поломка') as fault_type,
                    i.node,
                    COALESCE(c.mileage, i.mileage_at_issue, 100000) as mileage,
                    COALESCE(CONCAT(vm.brand, ' ', vm.model), i.brand || ' ' || COALESCE(i.model, ''), 'Unknown') as car_model
                FROM issues i
                LEFT JOIN posts p ON i.post_id = p.id
                LEFT JOIN cars c ON p.car_id = c.id
                LEFT JOIN vehicle_models vm ON c.vehicle_model_id = vm.id
                WHERE i.symptoms IS NOT NULL
                  AND i.symptoms != ''
                  AND i.node IS NOT NULL
            """
        
        print(f"📊 Выполнение запроса...")
        cursor.execute(query)
        
        # Получаем данные
        columns = [desc[0] for desc in cursor.description]
        rows = cursor.fetchall()
        
        if not rows:
            print("⚠️  Данных для экспорта не найдено")
            return None
        
        # Создаем DataFrame
        df = pd.DataFrame(rows, columns=columns)
        
        # Очистка данных
        print(f"🔄 Обработка данных...")
        print(f"   Записей до очистки: {len(df)}")
        
        # Удаляем пустые значения
        df = df.dropna(subset=['symptoms', 'fault_type', 'node'])
        
        # Удаляем дубликаты
        df = df.drop_duplicates(subset=['symptoms'], keep='first')
        
        # Заполняем mileage если отсутствует
        if df['mileage'].isna().any():
            df['mileage'] = df['mileage'].fillna(100000)
        
        # Заполняем car_model если отсутствует
        if df['car_model'].isna().any():
            df['car_model'] = df['car_model'].fillna('Unknown')
        
        # Преобразуем mileage в int
        df['mileage'] = df['mileage'].astype(int)
        
        print(f"   Записей после очистки: {len(df)}")
        print(f"   Уникальных типов поломок: {df['fault_type'].nunique()}")
        print(f"   Узлов: {df['node'].unique().tolist()}")
        
        # Сохраняем в CSV
        os.makedirs(os.path.dirname(output_file) if os.path.dirname(output_file) else '.', exist_ok=True)
        df.to_csv(output_file, index=False, encoding='utf-8')
        
        print(f"\n💾 Данные сохранены в: {output_file}")
        print(f"   Всего записей: {len(df)}")
        
        cursor.close()
        conn.close()
        
        print("\n" + "=" * 60)
        print("✅ Экспорт завершен успешно!")
        print("=" * 60 + "\n")
        
        return df
        
    except Exception as e:
        print(f"\n❌ Ошибка при экспорте: {e}")
        raise


if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description='Экспорт данных обучения из БД')
    parser.add_argument('--db-url', type=str,
                       help='Строка подключения к PostgreSQL')
    parser.add_argument('--output', type=str,
                       default='data/training_data_from_db.csv',
                       help='Путь к выходному CSV файлу')
    parser.add_argument('--all', action='store_true',
                       help='Экспортировать все issues (не только подтвержденные)')
    
    args = parser.parse_args()
    
    export_training_data(
        db_url=args.db_url,
        output_file=args.output,
        confirmed_only=not args.all
    )

