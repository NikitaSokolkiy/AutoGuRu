"""
Скрипт для дообучения ML модели с новыми данными
Поддерживает инкрементальное обучение на основе существующей модели
"""

import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score
import joblib
import os
import sys
from datetime import datetime

# Добавляем путь к utils
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from utils.preprocess import preprocess_text


def load_existing_model(model_dir='model'):
    """Загрузка существующей модели и векторaйзера"""
    model_path = os.path.join(model_dir, 'model.pkl')
    vectorizer_path = os.path.join(model_dir, 'vectorizer.pkl')
    
    if os.path.exists(model_path) and os.path.exists(vectorizer_path):
        print(f"📂 Загрузка существующей модели из {model_dir}")
        model = joblib.load(model_path)
        vectorizer = joblib.load(vectorizer_path)
        return model, vectorizer
    else:
        print("⚠️  Существующая модель не найдена, будет создана новая")
        return None, None


def combine_datasets(old_data_path, new_data_path):
    """Объединение старых и новых данных"""
    datasets = []
    
    # Загружаем старые данные
    if old_data_path and os.path.exists(old_data_path):
        print(f"📂 Загрузка старых данных: {old_data_path}")
        old_data = pd.read_csv(old_data_path)
        datasets.append(old_data)
        print(f"   Записей: {len(old_data)}")
    
    # Загружаем новые данные
    if new_data_path and os.path.exists(new_data_path):
        print(f"📂 Загрузка новых данных: {new_data_path}")
        new_data = pd.read_csv(new_data_path)
        datasets.append(new_data)
        print(f"   Записей: {len(new_data)}")
    
    if not datasets:
        raise ValueError("Не найдено данных для обучения")
    
    # Объединяем и удаляем дубликаты
    combined = pd.concat(datasets, ignore_index=True)
    
    # Удаляем дубликаты по симптомам
    before_dedup = len(combined)
    combined = combined.drop_duplicates(subset=['symptoms'], keep='last')
    after_dedup = len(combined)
    
    if before_dedup != after_dedup:
        print(f"🔄 Удалено дубликатов: {before_dedup - after_dedup}")
    
    print(f"📊 Всего уникальных записей: {len(combined)}")
    return combined


def retrain_model(
    old_data_path=None,
    new_data_path=None,
    existing_model_dir='model',
    output_dir='model',
    retrain_all=True
):
    """
    Дообучение модели с новыми данными
    
    Args:
        old_data_path: Путь к старым данным (CSV)
        new_data_path: Путь к новым данным (CSV)
        existing_model_dir: Директория с существующей моделью
        output_dir: Директория для сохранения новой модели
        retrain_all: Если True - переобучение на всех данных, если False - только на новых
    """
    
    print("\n" + "=" * 60)
    print("🔄 Дообучение ML модели АвтоГуру")
    print("=" * 60 + "\n")
    
    # Загружаем существующую модель
    existing_model, existing_vectorizer = load_existing_model(existing_model_dir)
    
    # Объединяем данные
    data = combine_datasets(old_data_path, new_data_path)
    
    # Проверяем обязательные колонки
    required_columns = ['symptoms', 'fault_type', 'node']
    missing_columns = [col for col in required_columns if col not in data.columns]
    if missing_columns:
        raise ValueError(f"Отсутствуют обязательные колонки: {missing_columns}")
    
    # Добавляем mileage если отсутствует
    if 'mileage' not in data.columns:
        print("⚠️  Колонка 'mileage' отсутствует, генерируем случайные значения")
        data['mileage'] = np.random.randint(50000, 300000, len(data))
    
    # Предобработка
    print("\n🔄 Предобработка текста...")
    data['symptoms_processed'] = data['symptoms'].apply(preprocess_text)
    
    # Разделение на train/test (80/20)
    print("\n🔄 Разделение на train/test...")
    from sklearn.model_selection import train_test_split
    
    # Проверяем можно ли использовать stratify
    # Нужно минимум 2 примера каждого класса для stratify
    use_stratify = False
    if len(data) > 40:
        class_counts = data['fault_type'].value_counts()
        min_class_count = class_counts.min()
        if min_class_count >= 2:
            use_stratify = True
            print(f"   Используется стратификация (минимум примеров в классе: {min_class_count})")
        else:
            print(f"   Стратификация отключена (некоторые классы имеют < 2 примеров)")
    else:
        print(f"   Стратификация отключена (мало данных: {len(data)})")
    
    X_train, X_test, y_train, y_test = train_test_split(
        data[['symptoms_processed', 'mileage']],
        data['fault_type'],
        test_size=0.2,
        random_state=42,
        stratify=data['fault_type'] if use_stratify else None
    )
    
    print(f"📊 Train: {len(X_train)}, Test: {len(X_test)}")
    
    # Векторизация
    print("\n🔄 Векторизация симптомов...")
    if existing_vectorizer and not retrain_all:
        # Используем существующий векторaйзер
        print("   Использование существующего векторaйзера")
        vectorizer = existing_vectorizer
        symptoms_train_vec = vectorizer.transform(X_train['symptoms_processed'])
        symptoms_test_vec = vectorizer.transform(X_test['symptoms_processed'])
    else:
        # Создаем новый векторaйзер на всех данных
        print("   Создание нового векторaйзера на всех данных")
        vectorizer = TfidfVectorizer(
            max_features=1000,
            ngram_range=(1, 2),
            min_df=1
        )
        symptoms_train_vec = vectorizer.fit_transform(X_train['symptoms_processed'])
        symptoms_test_vec = vectorizer.transform(X_test['symptoms_processed'])
    
    # Объединение признаков
    X_train_features = pd.DataFrame(
        symptoms_train_vec.toarray(),
        columns=[f'symptom_{i}' for i in range(symptoms_train_vec.shape[1])]
    )
    X_train_features['mileage'] = X_train['mileage'].values
    
    X_test_features = pd.DataFrame(
        symptoms_test_vec.toarray(),
        columns=[f'symptom_{i}' for i in range(symptoms_test_vec.shape[1])]
    )
    X_test_features['mileage'] = X_test['mileage'].values
    
    # Обучение модели
    print("\n🎓 Обучение модели...")
    if existing_model and not retrain_all:
        # Дообучение существующей модели (warm_start)
        print("   Дообучение существующей модели...")
        model = existing_model
        # Для Random Forest нужно переобучить полностью
        # Но можно использовать warm_start для добавления деревьев
        if hasattr(model, 'warm_start'):
            model.warm_start = True
            model.n_estimators += 50  # Добавляем 50 деревьев
        model.fit(X_train_features, y_train)
    else:
        # Полное переобучение
        print("   Полное переобучение модели...")
        model = RandomForestClassifier(
            n_estimators=150,  # Увеличиваем количество деревьев
            max_depth=12,
            random_state=42,
            n_jobs=-1,
            class_weight='balanced' if len(data) > 100 else None
        )
        model.fit(X_train_features, y_train)
    
    # Оценка
    print("\n📊 Оценка модели на тестовых данных:")
    y_pred = model.predict(X_test_features)
    accuracy = accuracy_score(y_test, y_pred)
    
    print(f"✅ Accuracy: {accuracy:.2%}")
    print(f"📊 Уникальных классов: {data['fault_type'].nunique()}")
    print(f"📊 Всего записей: {len(data)}")
    
    print("\n" + classification_report(y_test, y_pred, zero_division=0))
    
    # Сохранение модели
    os.makedirs(output_dir, exist_ok=True)
    
    # Создаем бэкап старой модели
    if os.path.exists(os.path.join(existing_model_dir, 'model.pkl')):
        backup_dir = os.path.join(output_dir, 'backups')
        os.makedirs(backup_dir, exist_ok=True)
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        
        import shutil
        old_model = os.path.join(existing_model_dir, 'model.pkl')
        old_vectorizer = os.path.join(existing_model_dir, 'vectorizer.pkl')
        
        backup_model = os.path.join(backup_dir, f'model_{timestamp}.pkl')
        backup_vectorizer = os.path.join(backup_dir, f'vectorizer_{timestamp}.pkl')
        
        shutil.copy(old_model, backup_model)
        shutil.copy(old_vectorizer, backup_vectorizer)
        print(f"\n💾 Бэкап старой модели: {backup_model}")
    
    # Сохраняем новую модель
    model_path = os.path.join(output_dir, 'model.pkl')
    vectorizer_path = os.path.join(output_dir, 'vectorizer.pkl')
    
    joblib.dump(model, model_path)
    joblib.dump(vectorizer, vectorizer_path)
    
    print(f"\n💾 Новая модель сохранена:")
    print(f"   - {model_path}")
    print(f"   - {vectorizer_path}")
    
    # Сохраняем метаданные
    metadata = {
        'trained_at': datetime.now().isoformat(),
        'total_records': len(data),
        'unique_classes': data['fault_type'].nunique(),
        'accuracy': float(accuracy),
        'train_size': len(X_train),
        'test_size': len(X_test),
    }
    
    import json
    metadata_path = os.path.join(output_dir, 'metadata.json')
    with open(metadata_path, 'w', encoding='utf-8') as f:
        json.dump(metadata, f, indent=2, ensure_ascii=False)
    
    print(f"   - {metadata_path}")
    
    print("\n" + "=" * 60)
    print("✅ Дообучение завершено успешно!")
    print("=" * 60 + "\n")
    
    return model, vectorizer


if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description='Дообучение ML модели')
    parser.add_argument('--old-data', type=str, 
                       default='data/training_data.csv',
                       help='Путь к старым данным (CSV)')
    parser.add_argument('--new-data', type=str, required=True,
                       help='Путь к новым данным (CSV)')
    parser.add_argument('--model-dir', type=str, default='model',
                       help='Директория с существующей моделью')
    parser.add_argument('--output', type=str, default='model',
                       help='Директория для сохранения новой модели')
    parser.add_argument('--retrain-all', action='store_true',
                       help='Полное переобучение на всех данных')
    
    args = parser.parse_args()
    
    retrain_model(
        old_data_path=args.old_data,
        new_data_path=args.new_data,
        existing_model_dir=args.model_dir,
        output_dir=args.output,
        retrain_all=args.retrain_all
    )

