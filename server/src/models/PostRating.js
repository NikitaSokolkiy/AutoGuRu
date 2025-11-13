/**
 * PostRating Model
 * Модель оценки поста пользователем
 */

import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const PostRating = sequelize.define('PostRating', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    post_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'posts',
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
    rating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: {
          args: [1],
          msg: 'Оценка не может быть меньше 1',
        },
        max: {
          args: [5],
          msg: 'Оценка не может быть больше 5',
        },
        isInt: { msg: 'Оценка должна быть целым числом' },
      },
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  }, {
    tableName: 'post_ratings',
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ['post_id', 'user_id'],
        name: 'post_ratings_post_id_user_id_key',
      },
      {
        fields: ['post_id'],
      },
      {
        fields: ['user_id'],
      },
    ],
  });

  return PostRating;
};

