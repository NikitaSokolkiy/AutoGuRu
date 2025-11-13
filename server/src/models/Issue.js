/**
 * Issue Model
 * Модель поломки/проблемы
 */

import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const Issue = sequelize.define('Issue', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    post_id: {
      type: DataTypes.INTEGER,
      references: {
        model: 'posts',
        key: 'id',
      },
      onDelete: 'SET NULL',
    },
    brand: {
      type: DataTypes.STRING(50),
    },
    model: {
      type: DataTypes.STRING(50),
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
      validate: {
        isIn: {
          args: [['engine', 'transmission', 'suspension', 'brakes', 'electrical', 'cooling', 'body', 'interior', 'other']],
          msg: 'Неверный узел автомобиля',
        },
      },
    },
    symptoms: {
      type: DataTypes.TEXT,
    },
    mileage_at_issue: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    solution_description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    solution_cost: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    probability: {
      type: DataTypes.FLOAT,
      defaultValue: 0.0,
      validate: {
        min: {
          args: [0],
          msg: 'Вероятность не может быть отрицательной',
        },
        max: {
          args: [1],
          msg: 'Вероятность не может быть больше 1',
        },
      },
    },
    confirmed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    source: {
      type: DataTypes.STRING(50),
      defaultValue: 'user',
      validate: {
        isIn: {
          args: [['user', 'ai', 'admin']],
          msg: 'Источник должен быть user, ai или admin',
        },
      },
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    resolved_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  }, {
    tableName: 'issues',
    timestamps: false,
    indexes: [
      {
        fields: ['post_id'],
      },
      {
        fields: ['brand', 'model'],
      },
      {
        fields: ['node'],
      },
      {
        fields: ['confirmed'],
      },
      {
        fields: ['source'],
      },
    ],
  });

  return Issue;
};
