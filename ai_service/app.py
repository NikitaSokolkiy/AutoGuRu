"""
АвтоГуру AI-Agent
Анализ симптомов неисправностей автомобиля с помощью ML
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional
import joblib
import pandas as pd
import os
from datetime import datetime

from utils.preprocess import preprocess_text, extract_keywords
from utils.rule_engine import RuleEngine

app = FastAPI(
    title="АвтоГуру AI-Agent",
    description="Интеллектуальный анализ неисправностей автомобилей",
    version="1.0.0"
)

# CORS для интеграции с frontend/backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Загрузка модели и векторизатора
MODEL_PATH = "model/model.pkl"
VECTORIZER_PATH = "model/vectorizer.pkl"

try:
    if os.path.exists(MODEL_PATH) and os.path.exists(VECTORIZER_PATH):
        model = joblib.load(MODEL_PATH)
        vectorizer = joblib.load(VECTORIZER_PATH)
        print("✅ ML модель успешно загружена")
    else:
        model = None
        vectorizer = None
        print("⚠️ ML модель не найдена. Используется только rule-based система.")
except Exception as e:
    print(f"❌ Ошибка загрузки модели: {e}")
    model = None
    vectorizer = None

# Инициализация rule engine
rule_engine = RuleEngine()


# ═══════════════════════════════════════════════════════════════════
# MODELS
# ═══════════════════════════════════════════════════════════════════

class SymptomRequest(BaseModel):
    car_brand: Optional[str] = Field(default="Unknown", description="Марка автомобиля")
    car_model: Optional[str] = Field(default="Unknown", description="Модель автомобиля")
    mileage: int = Field(ge=0, le=1000000, description="Пробег в км")
    symptoms: str = Field(min_length=10, description="Описание симптомов")
    node: Optional[str] = Field(default=None, description="Узел автомобиля")


class PredictionResult(BaseModel):
    prediction: str
    probability: float
    confidence: str
    advice: List[str]
    keywords: List[str]
    source: str


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    timestamp: str


class TrainingRequest(BaseModel):
    symptoms: str
    fault_type: str
    node: str
    car_model: str
    mileage: int


# ═══════════════════════════════════════════════════════════════════
# ROUTES
# ═══════════════════════════════════════════════════════════════════

@app.get("/", response_model=HealthResponse)
async def root():
    """Health check"""
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "timestamp": datetime.now().isoformat()
    }


@app.post("/analyze", response_model=PredictionResult)
async def analyze_symptom(data: SymptomRequest):
    """
    Анализ симптомов неисправности
    
    Использует:
    1. Rule-based систему (экспертные правила)
    2. ML модель (если доступна)
    
    Возвращает наиболее вероятную причину поломки
    """
    
    # Предобработка симптомов
    processed_symptoms = preprocess_text(data.symptoms)
    keywords = extract_keywords(processed_symptoms)
    
    # 1. Попытка rule-based анализа
    car_model_full = f"{data.car_brand} {data.car_model}" if data.car_brand and data.car_model and data.car_brand != "Unknown" and data.car_model != "Unknown" else None
    rule_result = rule_engine.analyze(
        symptoms=processed_symptoms,
        node=data.node,
        mileage=data.mileage,
        car_model=car_model_full
    )
    
    # 2. Попытка ML анализа (если модель загружена)
    ml_result = None
    if model and vectorizer:
        try:
            ml_result = predict_with_ml(data, processed_symptoms)
        except Exception as e:
            print(f"ML prediction error: {e}")
    
    # Выбор лучшего результата (приоритет: Rule Engine с высокой уверенностью > ML с высокой вероятностью > Rule Engine средней уверенности > ML низкой вероятности)
    if rule_result['confidence'] > 0.7:
        # Rule-based система нашла четкое совпадение (высокая уверенность)
        result = rule_result
        source = "rule_engine"
    elif ml_result and ml_result['probability'] > 0.7:
        # ML модель очень уверена
        result = ml_result
        source = "ml_model"
    elif rule_result['confidence'] > 0.5:
        # Rule-based система нашла хорошее совпадение (средняя уверенность)
        result = rule_result
        source = "rule_engine"
    elif ml_result and ml_result['probability'] > 0.4:
        # ML модель достаточно уверена
        result = ml_result
        source = "ml_model_low_confidence"
    elif rule_result['confidence'] > 0.3:
        # Используем rule-based с низкой уверенностью
        result = rule_result
        source = "rule_engine_low_confidence"
    elif ml_result:
        # Используем ML даже с очень низкой вероятностью
        result = ml_result
        source = "ml_model_low_confidence"
    else:
        # Используем rule-based по умолчанию
        result = rule_result
        source = "rule_engine_default"
    
    # Формирование ответа
    confidence_level = get_confidence_level(result['probability'])
    
    return {
        "prediction": result['prediction'],
        "probability": round(result['probability'], 2),
        "confidence": confidence_level,
        "advice": result.get('advice', [
            "Проверьте соединения и крепления в указанном узле",
            "Осмотрите на наличие утечек жидкостей",
            "При необходимости обратитесь к специалисту"
        ]),
        "keywords": keywords[:5],
        "source": source
    }


@app.post("/train")
async def add_training_data(data: TrainingRequest):
    """
    Добавление новых данных для обучения модели
    
    Сохраняет данные в CSV для последующего переобучения
    """
    try:
        # Путь к файлу с новыми данными
        training_file = "data/new_training_data.csv"
        
        # Создаём dataframe
        new_data = pd.DataFrame([{
            'symptoms': data.symptoms,
            'fault_type': data.fault_type,
            'node': data.node,
            'car_model': data.car_model,
            'mileage': data.mileage,
            'timestamp': datetime.now().isoformat()
        }])
        
        # Добавляем к существующим данным
        if os.path.exists(training_file):
            existing_data = pd.read_csv(training_file)
            combined_data = pd.concat([existing_data, new_data], ignore_index=True)
        else:
            os.makedirs("data", exist_ok=True)
            combined_data = new_data
        
        combined_data.to_csv(training_file, index=False)
        
        return {
            "success": True,
            "message": "Данные добавлены для обучения",
            "total_records": len(combined_data)
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Ошибка сохранения данных: {str(e)}")


@app.get("/stats")
async def get_stats():
    """Статистика AI-агента"""
    training_file = "data/new_training_data.csv"
    
    stats = {
        "model_loaded": model is not None,
        "vectorizer_loaded": vectorizer is not None,
        "rule_engine_active": True,
        "new_training_records": 0
    }
    
    if os.path.exists(training_file):
        df = pd.read_csv(training_file)
        stats["new_training_records"] = len(df)
    
    return stats


# ═══════════════════════════════════════════════════════════════════
# HELPER FUNCTIONS
# ═══════════════════════════════════════════════════════════════════

def predict_with_ml(data: SymptomRequest, processed_symptoms: str) -> dict:
    """Предсказание с использованием ML модели"""
    
    # Векторизация симптомов
    symptoms_vec = vectorizer.transform([processed_symptoms])
    
    # Создание признаков - ВАЖНО: порядок должен совпадать с обучением
    # Сначала все symptom признаки, потом mileage
    features_data = {}
    for i in range(symptoms_vec.shape[1]):
        features_data[f'symptom_{i}'] = symptoms_vec.toarray()[0][i]
    features_data['mileage'] = data.mileage
    
    features = pd.DataFrame([features_data])
    
    # Предсказание
    prediction = model.predict(features)[0]
    proba = model.predict_proba(features).max()
    
    # Совет на основе вероятности
    advice = []
    if proba > 0.8:
        advice.append(f"Высокая вероятность: {prediction}")
        advice.append("Рекомендуется немедленная диагностика")
    elif proba > 0.6:
        advice.append(f"Вероятная причина: {prediction}")
        advice.append("Рекомендуется проверка в сервисе")
    else:
        advice.append(f"Возможная причина: {prediction}")
        advice.append("Требуется дополнительная диагностика")
    
    return {
        "prediction": prediction,
        "probability": float(proba),
        "advice": advice
    }


def get_confidence_level(probability: float) -> str:
    """Определение уровня уверенности"""
    if probability >= 0.8:
        return "Высокая"
    elif probability >= 0.6:
        return "Средняя"
    elif probability >= 0.4:
        return "Низкая"
    else:
        return "Очень низкая"


# ═══════════════════════════════════════════════════════════════════
# STARTUP
# ═══════════════════════════════════════════════════════════════════

if __name__ == "__main__":
    import uvicorn
    
    print("\n" + "=" * 60)
    print("🚗 АвтоГуру AI-Agent")
    print("=" * 60)
    print(f"ML модель: {'✅ Загружена' if model else '❌ Не найдена'}")
    print(f"Rule Engine: ✅ Активен")
    print("=" * 60 + "\n")
    
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)

