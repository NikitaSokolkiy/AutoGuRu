/**
 * Guide Model
 * Модель официального руководства
 */

import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const Guide = sequelize.define('Guide', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    title: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Заголовок не может быть пустым' },
      },
    },
    brand: {
      type: DataTypes.STRING(50),
    },
    model: {
      type: DataTypes.STRING(50),
    },
    year_range: {
      type: DataTypes.STRING,
    },
    file_path: {
      type: DataTypes.TEXT,
      validate: {
        isValidPath(value) {
          if (value && !value.match(/\.(pdf|doc|docx|txt)$/i)) {
            throw new Error('Файл должен быть PDF, DOC, DOCX или TXT');
          }
        },
      },
    },
    url: {
      type: DataTypes.TEXT,
      validate: {
        isUrl: {
          msg: 'Неверный формат URL',
        },
      },
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  }, {
    tableName: 'guides',
    timestamps: false,
    indexes: [
      {
        fields: ['brand', 'model'],
      },
    ],
    validate: {
      hasFileOrUrl() {
        if (!this.file_path && !this.url) {
          throw new Error('Должен быть указан либо файл, либо URL');
        }
      },
    },
  });

  return Guide;
};

