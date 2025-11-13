/**
 * Sequelize модель для AI диагностик
 */

import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const AIDiagnosis = sequelize.define('AIDiagnosis', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  
  // Связи
  userId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'user_id',
  },
  carId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'car_id',
  },
  
  // Входные данные
  symptoms: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  node: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  carBrand: {
    type: DataTypes.STRING(50),
    allowNull: true,
    field: 'car_brand',
  },
  carModel: {
    type: DataTypes.STRING(50),
    allowNull: true,
    field: 'car_model',
  },
  mileage: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  
  // Результат диагностики
  prediction: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  probability: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  confidence: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  source: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  advice: {
    type: DataTypes.ARRAY(DataTypes.TEXT),
    allowNull: true,
  },
  keywords: {
    type: DataTypes.ARRAY(DataTypes.TEXT),
    allowNull: true,
  },
  
  // Обратная связь
  userConfirmed: {
    type: DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: null,
    field: 'user_confirmed',
  },
  actualDiagnosis: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'actual_diagnosis',
  },
  userFeedback: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'user_feedback',
  },
  feedbackAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'feedback_at',
  },
  
  // Действия
  createdPostId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'created_post_id',
  },
  viewedSimilarPosts: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'viewed_similar_posts',
  },
  
  // Метаданные
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'created_at',
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'updated_at',
  },
}, {
  tableName: 'ai_diagnoses',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

  return AIDiagnosis;
};

