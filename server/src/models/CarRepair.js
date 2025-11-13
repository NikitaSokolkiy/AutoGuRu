import { DataTypes } from 'sequelize';

/**
 * CarRepair
 * История ремонтов конкретного автомобиля пользователя
 */
export default (sequelize) => {
  const CarRepair = sequelize.define('CarRepair', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    car_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'cars',
        key: 'id',
      },
      onDelete: 'CASCADE',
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
    title: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    issue_category: {
      type: DataTypes.STRING(40),
      allowNull: false,
    },
    issue_description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    solution_description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    repair_cost: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    repair_date: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    mileage_at_repair: {
      type: DataTypes.INTEGER,
      allowNull: true,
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
    tableName: 'car_repairs',
    timestamps: false,
    indexes: [
      {
        fields: ['car_id'],
      },
      {
        fields: ['user_id'],
      },
      {
        fields: ['issue_category'],
      },
    ],
  });

  CarRepair.addHook('beforeUpdate', (instance) => {
    instance.updated_at = new Date();
  });

  return CarRepair;
};


