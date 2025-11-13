"""
Утилиты для предобработки текста
"""

import re
from typing import List


def preprocess_text(text: str) -> str:
    """
    Очистка и нормализация текста
    
    Args:
        text: Исходный текст симптомов
    
    Returns:
        Очищенный текст
    """
    # Приводим к нижнему регистру
    text = text.lower()
    
    # Удаляем спецсимволы, оставляем буквы, цифры и пробелы
    text = re.sub(r"[^a-zа-яё0-9\s]", " ", text)
    
    # Удаляем множественные пробелы
    text = re.sub(r"\s+", " ", text)
    
    # Убираем пробелы в начале и конце
    return text.strip()


def extract_keywords(text: str) -> List[str]:
    """
    Извлечение ключевых слов из текста
    
    Args:
        text: Предобработанный текст
    
    Returns:
        Список ключевых слов
    """
    # Стоп-слова (можно расширить)
    stop_words = {
        'и', 'в', 'на', 'с', 'по', 'для', 'не', 'это', 'как', 'из', 'у', 'к', 'до',
        'от', 'за', 'о', 'что', 'при', 'а', 'но', 'или', 'то', 'же', 'если',
        'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for'
    }
    
    # Разбиваем на слова
    words = text.split()
    
    # Фильтруем стоп-слова и короткие слова
    keywords = [
        word for word in words 
        if word not in stop_words and len(word) > 2
    ]
    
    # Возвращаем уникальные ключевые слова
    return list(dict.fromkeys(keywords))


def normalize_node_name(node: str) -> str:
    """
    Нормализация названия узла автомобиля
    
    Args:
        node: Название узла
    
    Returns:
        Нормализованное название
    """
    node_mapping = {
        'engine': 'Двигатель',
        'transmission': 'Трансмиссия',
        'suspension': 'Подвеска',
        'brakes': 'Тормозная система',
        'electrical': 'Электрика',
        'cooling': 'Система охлаждения',
        'fuel': 'Топливная система',
        'exhaust': 'Выхлопная система',
        'body': 'Кузов'
    }
    
    return node_mapping.get(node.lower(), node)


def extract_numeric_values(text: str) -> List[int]:
    """
    Извлечение числовых значений из текста
    
    Args:
        text: Исходный текст
    
    Returns:
        Список числовых значений
    """
    numbers = re.findall(r'\d+', text)
    return [int(num) for num in numbers]


def detect_urgency_level(text: str, keywords: List[str]) -> str:
    """
    Определение уровня срочности по симптомам
    
    Args:
        text: Текст симптомов
        keywords: Ключевые слова
    
    Returns:
        Уровень срочности: 'high', 'medium', 'low'
    """
    # Критические слова
    critical_words = {
        'дым', 'smoke', 'утечка', 'leak', 'отказ', 'failure', 
        'не запускается', 'won\'t start', 'потеря', 'loss',
        'тормоза', 'brakes', 'руль', 'steering'
    }
    
    # Средней важности
    medium_words = {
        'шум', 'noise', 'вибрация', 'vibration', 'стук', 'knock',
        'скрип', 'squeak', 'запах', 'smell'
    }
    
    text_lower = text.lower()
    
    # Проверяем на критические слова
    if any(word in text_lower for word in critical_words):
        return 'high'
    
    # Проверяем на средней важности
    if any(word in text_lower for word in medium_words):
        return 'medium'
    
    return 'low'

