import { DataTypes } from 'sequelize';

/**
 * BreakdownStat
 * Статистика отказов по маркам и моделям
 */
export default (sequelize) => {
  const BreakdownStat = sequelize.define('BreakdownStat', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    vehicle_model_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'vehicle_models',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 2000,
      },
    },
    issue_category: {
      type: DataTypes.STRING(40),
      allowNull: false,
    },
    issue_name: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    frequency_per_1000: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 0,
      },
    },
    average_cost: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    average_downtime_days: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    risk_level: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    risk_mileage: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  }, {
    tableName: 'breakdown_stats',
    timestamps: false,
    indexes: [
      {
        fields: ['vehicle_model_id', 'year'],
      },
      {
        fields: ['issue_category'],
      },
      {
        fields: ['risk_level'],
      },
    ],
  });

  return BreakdownStat;
};


