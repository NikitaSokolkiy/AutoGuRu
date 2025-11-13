"""
Детальная оценка качества ML модели
Включает: confusion matrix, feature importance, cross-validation
"""

import pandas as pd
import numpy as np
import joblib
import os
import sys
import json
from datetime import datetime
from pathlib import Path

# Машинное обучение
from sklearn.model_selection import train_test_split, cross_val_score, KFold
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    roc_curve
)
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer

# Визуализация
import matplotlib
matplotlib.use('Agg')  # Для использования без GUI
import matplotlib.pyplot as plt
import seaborn as sns

# Добавляем путь к utils
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from utils.preprocess import preprocess_text

# Настройка стиля для графиков
sns.set_style("whitegrid")
plt.rcParams['figure.figsize'] = (12, 8)
plt.rcParams['font.size'] = 10

# Для русских шрифтов в matplotlib
plt.rcParams['font.family'] = 'DejaVu Sans'


class ModelEvaluator:
    """Класс для детальной оценки качества ML модели"""
    
    def __init__(self, model_path='model/model.pkl', vectorizer_path='model/vectorizer.pkl', 
                 data_path='data/training_data.csv', results_dir='results'):
        """
        Инициализация оценщика модели
        
        Args:
            model_path: Путь к обученной модели
            vectorizer_path: Путь к векторизатору
            data_path: Путь к данным для оценки
            results_dir: Директория для сохранения результатов
        """
        self.model_path = model_path
        self.vectorizer_path = vectorizer_path
        self.data_path = data_path
        self.results_dir = results_dir
        
        # Создаем директорию для результатов
        os.makedirs(results_dir, exist_ok=True)
        
        # Инициализируем переменные
        self.model = None
        self.vectorizer = None
        self.data = None
        self.X_train = None
        self.X_test = None
        self.y_train = None
        self.y_test = None
        self.X_train_features = None
        self.X_test_features = None
        
        # Результаты оценки
        self.metrics = {}
        self.cv_scores = None
        self.feature_importance = None
        
    def load_model(self):
        """Загрузка модели и векторизатора"""
        print("📥 Загрузка модели и векторизатора...")
        
        if not os.path.exists(self.model_path):
            raise FileNotFoundError(f"Модель не найдена: {self.model_path}")
        if not os.path.exists(self.vectorizer_path):
            raise FileNotFoundError(f"Векторизатор не найден: {self.vectorizer_path}")
            
        self.model = joblib.load(self.model_path)
        self.vectorizer = joblib.load(self.vectorizer_path)
        print("✅ Модель и векторизатор загружены")
        
    def load_data(self):
        """Загрузка и подготовка данных"""
        print("📥 Загрузка данных...")
        
        if not os.path.exists(self.data_path):
            raise FileNotFoundError(f"Данные не найдены: {self.data_path}")
            
        self.data = pd.read_csv(self.data_path)
        
        # Предобработка
        print("🔄 Предобработка данных...")
        self.data['symptoms_processed'] = self.data['symptoms'].apply(preprocess_text)
        
        print(f"📊 Всего записей: {len(self.data)}")
        print(f"📊 Уникальных классов: {self.data['fault_type'].nunique()}")
        
    def prepare_features(self):
        """Подготовка признаков для модели"""
        print("🔄 Подготовка признаков...")
        
        # Разделение на train/test
        X = self.data[['symptoms_processed', 'mileage']]
        y = self.data['fault_type']
        
        self.X_train, self.X_test, self.y_train, self.y_test = train_test_split(
            X, y,
            test_size=0.2,
            random_state=42,
            stratify=y if len(self.data) > 50 else None
        )
        
        print(f"📊 Train: {len(self.X_train)}, Test: {len(self.X_test)}")
        
        # Векторизация текста
        symptoms_train_vec = self.vectorizer.transform(self.X_train['symptoms_processed'])
        symptoms_test_vec = self.vectorizer.transform(self.X_test['symptoms_processed'])
        
        # Объединение признаков
        self.X_train_features = pd.DataFrame(
            symptoms_train_vec.toarray(),
            columns=[f'symptom_{i}' for i in range(symptoms_train_vec.shape[1])]
        )
        self.X_train_features['mileage'] = self.X_train['mileage'].values
        
        self.X_test_features = pd.DataFrame(
            symptoms_test_vec.toarray(),
            columns=[f'symptom_{i}' for i in range(symptoms_test_vec.shape[1])]
        )
        self.X_test_features['mileage'] = self.X_test['mileage'].values
        
        print("✅ Признаки подготовлены")
        
    def calculate_basic_metrics(self):
        """Расчет базовых метрик"""
        print("\n📊 Расчет базовых метрик...")
        
        y_pred = self.model.predict(self.X_test_features)
        
        self.metrics = {
            'accuracy': accuracy_score(self.y_test, y_pred),
            'precision_macro': precision_score(self.y_test, y_pred, average='macro', zero_division=0),
            'precision_weighted': precision_score(self.y_test, y_pred, average='weighted', zero_division=0),
            'recall_macro': recall_score(self.y_test, y_pred, average='macro', zero_division=0),
            'recall_weighted': recall_score(self.y_test, y_pred, average='weighted', zero_division=0),
            'f1_macro': f1_score(self.y_test, y_pred, average='macro', zero_division=0),
            'f1_weighted': f1_score(self.y_test, y_pred, average='weighted', zero_division=0),
        }
        
        # Вывод метрик
        print("\n" + "=" * 60)
        print("📈 БАЗОВЫЕ МЕТРИКИ")
        print("=" * 60)
        print(f"Accuracy:           {self.metrics['accuracy']:.4f} ({self.metrics['accuracy']*100:.2f}%)")
        print(f"Precision (macro):  {self.metrics['precision_macro']:.4f}")
        print(f"Precision (weight): {self.metrics['precision_weighted']:.4f}")
        print(f"Recall (macro):     {self.metrics['recall_macro']:.4f}")
        print(f"Recall (weight):    {self.metrics['recall_weighted']:.4f}")
        print(f"F1-score (macro):   {self.metrics['f1_macro']:.4f}")
        print(f"F1-score (weight):  {self.metrics['f1_weighted']:.4f}")
        print("=" * 60)
        
        # Детальный classification report
        print("\n📋 ДЕТАЛЬНЫЙ ОТЧЕТ ПО КЛАССАМ:")
        print(classification_report(self.y_test, y_pred, zero_division=0))
        
        return y_pred
        
    def cross_validation(self, cv=5):
        """Проведение кросс-валидации"""
        print(f"\n🔄 Кросс-валидация (CV={cv})...")
        
        kfold = KFold(n_splits=cv, shuffle=True, random_state=42)
        
        # Метрики для кросс-валидации
        cv_accuracy = cross_val_score(
            self.model, self.X_train_features, self.y_train,
            cv=kfold, scoring='accuracy', n_jobs=-1
        )
        
        cv_precision = cross_val_score(
            self.model, self.X_train_features, self.y_train,
            cv=kfold, scoring='precision_macro', n_jobs=-1
        )
        
        cv_recall = cross_val_score(
            self.model, self.X_train_features, self.y_train,
            cv=kfold, scoring='recall_macro', n_jobs=-1
        )
        
        cv_f1 = cross_val_score(
            self.model, self.X_train_features, self.y_train,
            cv=kfold, scoring='f1_macro', n_jobs=-1
        )
        
        self.cv_scores = {
            'accuracy': {
                'mean': cv_accuracy.mean(),
                'std': cv_accuracy.std(),
                'scores': cv_accuracy.tolist()
            },
            'precision': {
                'mean': cv_precision.mean(),
                'std': cv_precision.std(),
                'scores': cv_precision.tolist()
            },
            'recall': {
                'mean': cv_recall.mean(),
                'std': cv_recall.std(),
                'scores': cv_recall.tolist()
            },
            'f1': {
                'mean': cv_f1.mean(),
                'std': cv_f1.std(),
                'scores': cv_f1.tolist()
            }
        }
        
        # Вывод результатов
        print("\n" + "=" * 60)
        print("📊 РЕЗУЛЬТАТЫ КРОСС-ВАЛИДАЦИИ")
        print("=" * 60)
        print(f"Accuracy:  {self.cv_scores['accuracy']['mean']:.4f} (±{self.cv_scores['accuracy']['std']:.4f})")
        print(f"Precision: {self.cv_scores['precision']['mean']:.4f} (±{self.cv_scores['precision']['std']:.4f})")
        print(f"Recall:    {self.cv_scores['recall']['mean']:.4f} (±{self.cv_scores['recall']['std']:.4f})")
        print(f"F1-score:  {self.cv_scores['f1']['mean']:.4f} (±{self.cv_scores['f1']['std']:.4f})")
        print("=" * 60)
        
        # Добавляем в общие метрики
        self.metrics['cv_accuracy_mean'] = self.cv_scores['accuracy']['mean']
        self.metrics['cv_accuracy_std'] = self.cv_scores['accuracy']['std']
        
    def plot_confusion_matrix(self, y_pred):
        """Визуализация confusion matrix"""
        print("\n📊 Создание confusion matrix...")
        
        # Получаем confusion matrix
        cm = confusion_matrix(self.y_test, y_pred)
        
        # Нормализованная версия
        cm_normalized = cm.astype('float') / cm.sum(axis=1)[:, np.newaxis]
        
        # Получаем уникальные классы
        classes = sorted(self.y_test.unique())
        
        # Создаем figure с двумя subplot
        fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(16, 7))
        
        # Confusion matrix (абсолютные значения)
        sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', 
                   xticklabels=classes, yticklabels=classes,
                   ax=ax1, cbar_kws={'label': 'Количество'})
        ax1.set_title('Confusion Matrix (Absolute)', fontsize=14, fontweight='bold')
        ax1.set_xlabel('Предсказанный класс', fontsize=12)
        ax1.set_ylabel('Реальный класс', fontsize=12)
        ax1.tick_params(axis='x', rotation=45, labelsize=8)
        ax1.tick_params(axis='y', rotation=0, labelsize=8)
        
        # Confusion matrix (нормализованная)
        sns.heatmap(cm_normalized, annot=True, fmt='.2%', cmap='Blues',
                   xticklabels=classes, yticklabels=classes,
                   ax=ax2, cbar_kws={'label': 'Процент'})
        ax2.set_title('Confusion Matrix (Normalized)', fontsize=14, fontweight='bold')
        ax2.set_xlabel('Предсказанный класс', fontsize=12)
        ax2.set_ylabel('Реальный класс', fontsize=12)
        ax2.tick_params(axis='x', rotation=45, labelsize=8)
        ax2.tick_params(axis='y', rotation=0, labelsize=8)
        
        plt.tight_layout()
        
        # Сохраняем
        output_path = os.path.join(self.results_dir, 'confusion_matrix.png')
        plt.savefig(output_path, dpi=300, bbox_inches='tight')
        print(f"💾 Сохранено: {output_path}")
        plt.close()
        
    def analyze_feature_importance(self, top_n=20):
        """Анализ важности признаков"""
        print(f"\n📊 Анализ важности признаков (топ-{top_n})...")
        
        if not hasattr(self.model, 'feature_importances_'):
            print("⚠️ Модель не поддерживает feature importance (не Random Forest)")
            return
            
        # Получаем важность признаков
        importances = self.model.feature_importances_
        feature_names = self.X_train_features.columns.tolist()
        
        # Создаем DataFrame для удобства
        importance_df = pd.DataFrame({
            'feature': feature_names,
            'importance': importances
        }).sort_values('importance', ascending=False)
        
        self.feature_importance = importance_df
        
        # Вывод топ признаков
        print("\n" + "=" * 60)
        print(f"🔝 ТОП-{top_n} ВАЖНЕЙШИХ ПРИЗНАКОВ")
        print("=" * 60)
        for idx, row in importance_df.head(top_n).iterrows():
            print(f"{row['feature']:30s}: {row['importance']:.6f}")
        print("=" * 60)
        
        # Визуализация
        fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(16, 7))
        
        # Топ признаков (bar plot)
        top_features = importance_df.head(top_n)
        ax1.barh(range(len(top_features)), top_features['importance'].values)
        ax1.set_yticks(range(len(top_features)))
        ax1.set_yticklabels(top_features['feature'].values, fontsize=9)
        ax1.invert_yaxis()
        ax1.set_xlabel('Важность признака', fontsize=12)
        ax1.set_title(f'Топ-{top_n} важнейших признаков', fontsize=14, fontweight='bold')
        ax1.grid(axis='x', alpha=0.3)
        
        # Распределение важности (гистограмма)
        ax2.hist(importances, bins=50, edgecolor='black', alpha=0.7)
        ax2.set_xlabel('Важность признака', fontsize=12)
        ax2.set_ylabel('Количество признаков', fontsize=12)
        ax2.set_title('Распределение важности признаков', fontsize=14, fontweight='bold')
        ax2.grid(axis='y', alpha=0.3)
        
        # Статистика
        ax2.axvline(importances.mean(), color='red', linestyle='--', 
                   label=f'Среднее: {importances.mean():.6f}')
        ax2.axvline(np.median(importances), color='green', linestyle='--',
                   label=f'Медиана: {np.median(importances):.6f}')
        ax2.legend()
        
        plt.tight_layout()
        
        # Сохраняем
        output_path = os.path.join(self.results_dir, 'feature_importance.png')
        plt.savefig(output_path, dpi=300, bbox_inches='tight')
        print(f"💾 Сохранено: {output_path}")
        plt.close()
        
        # Анализ признака пробега
        mileage_idx = self.X_train_features.columns.get_loc('mileage')
        mileage_importance = importances[mileage_idx]
        print(f"\n📊 Важность признака 'mileage': {mileage_importance:.6f}")
        print(f"📊 Место в рейтинге: {importance_df.index.get_loc(mileage_idx) + 1} из {len(importance_df)}")
        
    def plot_cv_results(self):
        """Визуализация результатов кросс-валидации"""
        if self.cv_scores is None:
            print("⚠️ Кросс-валидация еще не проведена")
            return
            
        print("\n📊 Создание графиков кросс-валидации...")
        
        fig, axes = plt.subplots(2, 2, figsize=(14, 10))
        axes = axes.flatten()
        
        metrics_to_plot = ['accuracy', 'precision', 'recall', 'f1']
        titles = ['Accuracy', 'Precision', 'Recall', 'F1-Score']
        
        for idx, (metric, title) in enumerate(zip(metrics_to_plot, titles)):
            scores = self.cv_scores[metric]['scores']
            mean = self.cv_scores[metric]['mean']
            std = self.cv_scores[metric]['std']
            
            ax = axes[idx]
            
            # Box plot
            bp = ax.boxplot(scores, patch_artist=True, labels=['CV Scores'])
            bp['boxes'][0].set_facecolor('lightblue')
            
            # Добавляем среднее значение
            ax.axhline(mean, color='red', linestyle='--', 
                      label=f'Mean: {mean:.4f}')
            ax.axhline(mean + std, color='gray', linestyle=':', alpha=0.5)
            ax.axhline(mean - std, color='gray', linestyle=':', alpha=0.5)
            
            ax.set_title(f'{title} (CV)', fontsize=12, fontweight='bold')
            ax.set_ylabel('Score', fontsize=10)
            ax.legend()
            ax.grid(axis='y', alpha=0.3)
            
        plt.tight_layout()
        
        # Сохраняем
        output_path = os.path.join(self.results_dir, 'cross_validation_results.png')
        plt.savefig(output_path, dpi=300, bbox_inches='tight')
        print(f"💾 Сохранено: {output_path}")
        plt.close()
        
    def save_results(self):
        """Сохранение всех результатов в JSON"""
        print("\n💾 Сохранение результатов...")
        
        results = {
            'timestamp': datetime.now().isoformat(),
            'model_path': self.model_path,
            'data_path': self.data_path,
            'metrics': self.metrics,
            'cross_validation': self.cv_scores,
            'dataset_info': {
                'total_samples': len(self.data),
                'train_samples': len(self.X_train),
                'test_samples': len(self.X_test),
                'num_classes': self.data['fault_type'].nunique(),
                'classes': sorted(self.data['fault_type'].unique().tolist())
            }
        }
        
        # Добавляем feature importance если есть
        if self.feature_importance is not None:
            results['feature_importance'] = {
                'top_20': self.feature_importance.head(20).to_dict('records'),
                'total_features': len(self.feature_importance)
            }
        
        # Сохраняем JSON
        output_path = os.path.join(self.results_dir, 'evaluation_results.json')
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(results, f, ensure_ascii=False, indent=2)
        
        print(f"💾 Сохранено: {output_path}")
        
    def generate_report(self):
        """Генерация текстового отчета"""
        print("\n📝 Генерация текстового отчета...")
        
        report_path = os.path.join(self.results_dir, 'evaluation_report.txt')
        
        with open(report_path, 'w', encoding='utf-8') as f:
            f.write("=" * 80 + "\n")
            f.write("ОТЧЕТ ОБ ОЦЕНКЕ КАЧЕСТВА ML МОДЕЛИ\n")
            f.write("=" * 80 + "\n\n")
            f.write(f"Дата: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n")
            f.write(f"Модель: {self.model_path}\n")
            f.write(f"Данные: {self.data_path}\n\n")
            
            # Информация о датасете
            f.write("-" * 80 + "\n")
            f.write("ИНФОРМАЦИЯ О ДАТАСЕТЕ\n")
            f.write("-" * 80 + "\n")
            f.write(f"Всего записей: {len(self.data)}\n")
            f.write(f"Обучение: {len(self.X_train)}\n")
            f.write(f"Тест: {len(self.X_test)}\n")
            f.write(f"Количество классов: {self.data['fault_type'].nunique()}\n\n")
            
            # Базовые метрики
            f.write("-" * 80 + "\n")
            f.write("БАЗОВЫЕ МЕТРИКИ (TEST SET)\n")
            f.write("-" * 80 + "\n")
            for key, value in self.metrics.items():
                if 'cv_' not in key:
                    f.write(f"{key:30s}: {value:.4f}\n")
            f.write("\n")
            
            # Кросс-валидация
            if self.cv_scores:
                f.write("-" * 80 + "\n")
                f.write("РЕЗУЛЬТАТЫ КРОСС-ВАЛИДАЦИИ\n")
                f.write("-" * 80 + "\n")
                for metric in ['accuracy', 'precision', 'recall', 'f1']:
                    scores = self.cv_scores[metric]
                    f.write(f"{metric:20s}: {scores['mean']:.4f} (±{scores['std']:.4f})\n")
                f.write("\n")
            
            # Feature importance
            if self.feature_importance is not None:
                f.write("-" * 80 + "\n")
                f.write("ТОП-20 ВАЖНЕЙШИХ ПРИЗНАКОВ\n")
                f.write("-" * 80 + "\n")
                for idx, row in self.feature_importance.head(20).iterrows():
                    f.write(f"{row['feature']:30s}: {row['importance']:.6f}\n")
                f.write("\n")
            
            f.write("=" * 80 + "\n")
            f.write("Визуализации сохранены в:\n")
            f.write(f"  - confusion_matrix.png\n")
            f.write(f"  - feature_importance.png\n")
            if self.cv_scores:
                f.write(f"  - cross_validation_results.png\n")
            f.write("=" * 80 + "\n")
        
        print(f"💾 Сохранено: {report_path}")
        
    def run_full_evaluation(self):
        """Запуск полной оценки модели"""
        print("\n" + "=" * 80)
        print("🚀 ЗАПУСК ПОЛНОЙ ОЦЕНКИ КАЧЕСТВА ML МОДЕЛИ")
        print("=" * 80 + "\n")
        
        try:
            # 1. Загрузка модели
            self.load_model()
            
            # 2. Загрузка данных
            self.load_data()
            
            # 3. Подготовка признаков
            self.prepare_features()
            
            # 4. Базовые метрики
            y_pred = self.calculate_basic_metrics()
            
            # 5. Кросс-валидация
            self.cross_validation(cv=5)
            
            # 6. Confusion matrix
            self.plot_confusion_matrix(y_pred)
            
            # 7. Feature importance
            self.analyze_feature_importance(top_n=20)
            
            # 8. CV визуализация
            self.plot_cv_results()
            
            # 9. Сохранение результатов
            self.save_results()
            self.generate_report()
            
            print("\n" + "=" * 80)
            print("✅ ОЦЕНКА ЗАВЕРШЕНА УСПЕШНО!")
            print("=" * 80)
            print(f"\n📁 Все результаты сохранены в: {self.results_dir}/")
            print("   - confusion_matrix.png")
            print("   - feature_importance.png")
            print("   - cross_validation_results.png")
            print("   - evaluation_results.json")
            print("   - evaluation_report.txt")
            
        except Exception as e:
            print(f"\n❌ ОШИБКА: {str(e)}")
            import traceback
            traceback.print_exc()
            raise


def main():
    """Главная функция"""
    import argparse
    
    parser = argparse.ArgumentParser(description='Детальная оценка качества ML модели')
    parser.add_argument('--model', type=str, default='model/model.pkl',
                       help='Путь к модели')
    parser.add_argument('--vectorizer', type=str, default='model/vectorizer.pkl',
                       help='Путь к векторизатору')
    parser.add_argument('--data', type=str, default='data/training_data.csv',
                       help='Путь к данным')
    parser.add_argument('--results', type=str, default='results',
                       help='Директория для результатов')
    parser.add_argument('--cv', type=int, default=5,
                       help='Количество folds для кросс-валидации')
    
    args = parser.parse_args()
    
    evaluator = ModelEvaluator(
        model_path=args.model,
        vectorizer_path=args.vectorizer,
        data_path=args.data,
        results_dir=args.results
    )
    
    evaluator.run_full_evaluation()


if __name__ == "__main__":
    main()

