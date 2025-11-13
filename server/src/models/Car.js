/**
 * Car Model
 * Модель автомобиля
 */

import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const Car = sequelize.define('Car', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    vehicle_model_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'vehicle_models',
        key: 'id',
      },
      onDelete: 'SET NULL',
    },
    vin: {
      type: DataTypes.STRING(50),
      validate: {
        len: {
          args: [17, 17],
          msg: 'VIN должен быть 17 символов',
        },
      },
    },
    brand: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Марка не может быть пустой' },
      },
    },
    model: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Модель не может быть пустой' },
      },
    },
    year: {
      type: DataTypes.INTEGER,
      validate: {
        min: {
          args: [1900],
          msg: 'Год не может быть меньше 1900',
        },
        max: {
          args: [new Date().getFullYear() + 1],
          msg: 'Год не может быть больше текущего',
        },
      },
    },
    engine: {
      type: DataTypes.STRING(50),
    },
    transmission: {
      type: DataTypes.STRING(30),
    },
    fuel_type: {
      type: DataTypes.STRING(30),
    },
    mileage: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: {
        min: {
          args: [0],
          msg: 'Пробег не может быть отрицательным',
        },
      },
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  }, {
    tableName: 'cars',
    timestamps: false,
    indexes: [
      {
        fields: ['user_id'],
      },
      {
        fields: ['brand', 'model'],
      },
      {
        fields: ['vehicle_model_id'],
      },
    ],
  });

  Car.addHook('beforeUpdate', (instance) => {
    instance.updated_at = new Date();
  });

  return Car;
};
