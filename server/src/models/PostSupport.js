/**
 * PostSupport Model
 * Отметка "у меня было так же" для поста
 */

import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const PostSupport = sequelize.define('PostSupport', {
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
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  }, {
    tableName: 'post_supports',
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ['post_id', 'user_id'],
        name: 'post_supports_post_id_user_id_key',
      },
      { fields: ['post_id'] },
      { fields: ['user_id'] },
    ],
  });

  return PostSupport;
};


