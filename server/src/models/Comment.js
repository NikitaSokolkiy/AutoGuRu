/**
 * Comment Model
 * Модель комментария к посту
 */

import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const Comment = sequelize.define('Comment', {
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
    author_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    body: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Комментарий не может быть пустым' },
        len: {
          args: [1, 5000],
          msg: 'Комментарий должен быть от 1 до 5000 символов',
        },
      },
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  }, {
    tableName: 'comments',
    timestamps: false,
    indexes: [
      {
        fields: ['post_id'],
      },
      {
        fields: ['author_id'],
      },
      {
        fields: ['created_at'],
      },
    ],
  });

  return Comment;
};

