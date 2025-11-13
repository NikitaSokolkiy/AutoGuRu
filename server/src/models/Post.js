/**
 * Post Model
 * Модель поста (пользовательский гайд/отчет о ремонте)
 */

import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const Post = sequelize.define('Post', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    author_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    car_id: {
      type: DataTypes.INTEGER,
      references: {
        model: 'cars',
        key: 'id',
      },
      onDelete: 'SET NULL',
    },
    title: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Заголовок не может быть пустым' },
        len: {
          args: [5, 500],
          msg: 'Заголовок должен быть от 5 до 500 символов',
        },
      },
    },
    body: {
      type: DataTypes.TEXT,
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
      type: DataTypes.ARRAY(DataTypes.TEXT),
      defaultValue: [],
    },
    media_paths: {
      type: DataTypes.ARRAY(DataTypes.TEXT),
      defaultValue: [],
    },
    is_public: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    is_moderated: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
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
    tableName: 'posts',
    timestamps: false,
    indexes: [
      {
        fields: ['author_id'],
      },
      {
        fields: ['car_id'],
      },
      {
        fields: ['node'],
      },
      {
        fields: ['is_public', 'is_moderated'],
      },
      {
        fields: ['created_at'],
      },
    ],
  });

  return Post;
};

