"""
Скрипт обучения ML модели для анализа неисправностей
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score
import joblib
import os
import sys

# Добавляем путь к utils
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from utils.preprocess import preprocess_text


def create_sample_dataset():
    """Создание примерного датасета для демонстрации"""
    
    data = {
        'symptoms': [
            # Двигатель
            'машина не заводится утром, стартер крутит но не схватывает',
            'двигатель троит на холостых оборотах, вибрация сильная',
            'синий дым из выхлопной трубы, расход масла высокий',
            'стук в двигателе при разгоне, металлический звук',
            'перегрев двигателя, температура выше нормы',
            
            # Трансмиссия
            'коробка передач плохо переключается, хруст при переключении',
            'рывки при переключении передач, задержка включения',
            'утечка масла из коробки передач, пятна под машиной',
            'сцепление буксует, машина не едет при нажатии газа',
            'странные звуки из коробки при движении',
            
            # Подвеска
            'стук в передней подвеске на ямах и кочках',
            'скрип при повороте руля, шум в передней части',
            'машину уводит в сторону при торможении',
            'вибрация на скорости, руль трясет',
            'проседание задней части автомобиля',
            
            # Тормоза
            'скрип при торможении, металлический звук',
            'педаль тормоза мягкая, проваливается в пол',
            'тормоза не эффективны, тормозной путь увеличился',
            'вибрация при торможении на скорости',
            'утечка тормозной жидкости, низкий уровень',
            
            # Электрика
            'аккумулятор быстро разряжается, не держит заряд',
            'фары не горят, мигают лампочки на приборной панели',
            'стартер не крутит, щелчок при попытке завести',
            'генератор не дает зарядку, индикатор горит',
            'не работает стеклоподъемник, предохранитель целый',
            
            # Охлаждение
            'двигатель перегревается в пробках, температура высокая',
            'утечка антифриза, уровень падает',
            'не работает вентилятор охлаждения',
            'термостат заклинил, температура не поднимается',
            'печка дует холодным воздухом зимой',
            
            # Топливная система
            'большой расход топлива, упала динамика',
            'двигатель глохнет на холостых, плавают обороты',
            'провалы при разгоне, машина дергается',
            'запах бензина в салоне, утечка топлива',
            'трудный запуск горячего двигателя',
            
            # Выхлопная система
            'громкий звук из глушителя, рев двигателя',
            'черный дым из выхлопной трубы',
            'запах выхлопных газов в салоне',
            'катализатор забит, потеря мощности',
            'дребезжание под машиной при работе двигателя',
        ],
        'fault_type': [
            # Двигатель
            'Проблема с системой зажигания',
            'Неисправность цилиндра',
            'Износ поршневых колец',
            'Износ подшипников коленвала',
            'Неисправность системы охлаждения',
            
            # Трансмиссия
            'Износ синхронизаторов КПП',
            'Неисправность АКПП',
            'Утечка трансмиссионного масла',
            'Износ диска сцепления',
            'Износ подшипников КПП',
            
            # Подвеска
            'Износ амортизаторов',
            'Износ рулевой рейки',
            'Неисправность тормозной системы',
            'Дисбаланс колес',
            'Износ пружин подвески',
            
            # Тормоза
            'Износ тормозных колодок',
            'Утечка тормозной жидкости',
            'Износ тормозных дисков',
            'Деформация тормозных дисков',
            'Повреждение тормозных шлангов',
            
            # Электрика
            'Износ аккумулятора',
            'Неисправность проводки',
            'Неисправность стартера',
            'Неисправность генератора',
            'Перегоревший предохранитель',
            
            # Охлаждение
            'Неисправность термостата',
            'Утечка охлаждающей жидкости',
            'Неисправность вентилятора',
            'Заклинивший термостат',
            'Засорение радиатора печки',
            
            # Топливная система
            'Засорение топливного фильтра',
            'Неисправность топливного насоса',
            'Засорение форсунок',
            'Утечка топлива',
            'Неисправность датчика температуры',
            
            # Выхлопная система
            'Прогар глушителя',
            'Неисправность лямбда-зонда',
            'Негерметичность выхлопной системы',
            'Засорение катализатора',
            'Повреждение креплений выхлопной',
        ],
        'node': [
            'engine', 'engine', 'engine', 'engine', 'engine',
            'transmission', 'transmission', 'transmission', 'transmission', 'transmission',
            'suspension', 'suspension', 'suspension', 'suspension', 'suspension',
            'brakes', 'brakes', 'brakes', 'brakes', 'brakes',
            'electrical', 'electrical', 'electrical', 'electrical', 'electrical',
            'cooling', 'cooling', 'cooling', 'cooling', 'cooling',
            'fuel', 'fuel', 'fuel', 'fuel', 'fuel',
            'exhaust', 'exhaust', 'exhaust', 'exhaust', 'exhaust',
        ],
        'mileage': np.random.randint(50000, 300000, 40),
        'car_model': np.random.choice([
            'Toyota Camry', 'Honda Accord', 'Ford Focus',
            'Volkswagen Polo', 'Hyundai Solaris'
        ], 40)
    }
    
    return pd.DataFrame(data)


def train_model(data_path=None, output_dir='model'):
    """
    Обучение ML модели
    
    Args:
        data_path: Путь к CSV файлу с данными (опционально)
        output_dir: Директория для сохранения модели
    """
    
    print("\n" + "=" * 60)
    print("🤖 Обучение ML модели АвтоГуру")
    print("=" * 60 + "\n")
    
    # Загрузка данных
    if data_path and os.path.exists(data_path):
        print(f"📂 Загрузка данных из {data_path}")
        data = pd.read_csv(data_path)
    else:
        print("📂 Использование примерного датасета")
        data = create_sample_dataset()
        
        # Сохраняем примерный датасет
        os.makedirs('data', exist_ok=True)
        data.to_csv('data/training_data.csv', index=False)
        print("💾 Примерный датасет сохранен в data/training_data.csv")
    
    print(f"📊 Всего записей: {len(data)}")
    print(f"📊 Уникальных типов поломок: {data['fault_type'].nunique()}")
    
    # Предобработка симптомов
    print("\n🔄 Предобработка текста...")
    data['symptoms_processed'] = data['symptoms'].apply(preprocess_text)
    
    # Разделение на train/test
    X_train, X_test, y_train, y_test = train_test_split(
        data[['symptoms_processed', 'mileage']],
        data['fault_type'],
        test_size=0.2,
        random_state=42,
        stratify=data['fault_type'] if len(data) > 40 else None
    )
    
    print(f"📊 Train: {len(X_train)}, Test: {len(X_test)}")
    
    # Векторизация текста
    print("\n🔄 Векторизация симптомов...")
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
    print("\n🎓 Обучение Random Forest...")
    model = RandomForestClassifier(
        n_estimators=100,
        max_depth=10,
        random_state=42,
        n_jobs=-1
    )
    
    model.fit(X_train_features, y_train)
    
    # Оценка модели
    print("\n📊 Оценка модели на тестовых данных:")
    y_pred = model.predict(X_test_features)
    accuracy = accuracy_score(y_test, y_pred)
    
    print(f"Accuracy: {accuracy:.2%}")
    print("\n" + classification_report(y_test, y_pred, zero_division=0))
    
    # Сохранение модели
    os.makedirs(output_dir, exist_ok=True)
    model_path = os.path.join(output_dir, 'model.pkl')
    vectorizer_path = os.path.join(output_dir, 'vectorizer.pkl')
    
    joblib.dump(model, model_path)
    joblib.dump(vectorizer, vectorizer_path)
    
    print(f"\n💾 Модель сохранена:")
    print(f"   - {model_path}")
    print(f"   - {vectorizer_path}")
    
    print("\n" + "=" * 60)
    print("✅ Обучение завершено успешно!")
    print("=" * 60 + "\n")
    
    return model, vectorizer


if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description='Обучение ML модели')
    parser.add_argument('--data', type=str, help='Путь к CSV файлу с данными')
    parser.add_argument('--output', type=str, default='model', help='Директория для сохранения')
    
    args = parser.parse_args()
    
    train_model(data_path=args.data, output_dir=args.output)

