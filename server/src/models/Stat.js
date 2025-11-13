/**
 * Stat Model
 * Модель статистики по поломкам
 */

import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const Stat = sequelize.define('Stat', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    brand: {
      type: DataTypes.STRING(50),
    },
    model: {
      type: DataTypes.STRING(50),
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
    count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: {
        min: {
          args: [0],
          msg: 'Количество не может быть отрицательным',
        },
      },
    },
    avg_repair_time: {
      type: DataTypes.FLOAT,
      validate: {
        min: {
          args: [0],
          msg: 'Время ремонта не может быть отрицательным',
        },
      },
    },
    avg_probability: {
      type: DataTypes.FLOAT,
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
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  }, {
    tableName: 'stats',
    timestamps: false,
    indexes: [
      {
        fields: ['brand', 'model', 'node'],
        unique: true,
      },
    ],
  });

  return Stat;
};

