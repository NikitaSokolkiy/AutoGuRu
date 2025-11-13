/**
 * AITrainingData Model
 * Модель данных для обучения AI
 */

import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const AITrainingData = sequelize.define('AITrainingData', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    brand: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    model: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    year: {
      type: DataTypes.INTEGER,
      validate: {
        min: {
          args: [1900],
          msg: 'Год не может быть меньше 1900',
        },
      },
    },
    node: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        isIn: {
          args: [['engine', 'transmission', 'suspension', 'brakes', 'electrical', 'cooling', 'body', 'interior', 'other']],
          msg: 'Неверный узел автомобиля',
        },
      },
    },
    symptoms: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Симптомы не могут быть пустыми' },
      },
    },
    solution: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Решение не может быть пустым' },
      },
    },
    verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  }, {
    tableName: 'ai_training_data',
    timestamps: false,
    indexes: [
      {
        fields: ['brand', 'model', 'node'],
      },
      {
        fields: ['verified'],
      },
    ],
  });

  return AITrainingData;
};

