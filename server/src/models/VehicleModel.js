import { DataTypes } from 'sequelize';

/**
 * VehicleModel
 * Справочник марок и моделей автомобилей
 */
export default (sequelize) => {
  const VehicleModel = sequelize.define('VehicleModel', {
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
    generation: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    body_type: {
      type: DataTypes.STRING(30),
      allowNull: true,
    },
    start_year: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1970,
      },
    },
    end_year: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    engine_types: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: [],
    },
    transmission_types: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: [],
    },
    drivetrain: {
      type: DataTypes.STRING(30),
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
    tableName: 'vehicle_models',
    timestamps: false,
    indexes: [
      {
        fields: ['brand'],
      },
      {
        unique: true,
        fields: ['brand', 'model', 'generation'],
      },
    ],
  });

  VehicleModel.addHook('beforeUpdate', (model) => {
    model.updated_at = new Date();
  });

  return VehicleModel;
};


