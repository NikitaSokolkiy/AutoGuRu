/**
 * User Model
 * Модель пользователя системы
 */

import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Имя не может быть пустым' },
        len: {
          args: [2, 100],
          msg: 'Имя должно быть от 2 до 100 символов',
        },
      },
    },
    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: {
        name: 'users_email_key',
        msg: 'Email уже используется',
      },
      validate: {
        isEmail: { msg: 'Неверный формат email' },
        notEmpty: { msg: 'Email не может быть пустым' },
      },
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Хэш пароля обязателен' },
      },
    },
    role: {
      type: DataTypes.ENUM('USER', 'ADMIN'),
      defaultValue: 'USER',
      validate: {
        isIn: {
          args: [['USER', 'ADMIN']],
          msg: 'Роль должна быть USER или ADMIN',
        },
      },
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  }, {
    tableName: 'users',
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ['email'],
      },
      {
        fields: ['role'],
      },
    ],
  });

  return User;
};
