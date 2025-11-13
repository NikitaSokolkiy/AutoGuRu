/**
 * Models Index
 * Инициализация Sequelize и настройка всех моделей и связей
 */

import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
import { logger } from '../utils/logger.js';

// Импорт моделей
import UserModel from './User.js';
import CarModel from './Car.js';
import PostModel from './Post.js';
import IssueModel from './Issue.js';
import GuideModel from './Guide.js';
import StatModel from './Stat.js';
import CommentModel from './Comment.js';
import PostRatingModel from './PostRating.js';
import PostSupportModel from './PostSupport.js';
import AITrainingDataModel from './AITrainingData.js';
import AIDiagnosisModel from './AIDiagnosis.js';
import VehicleModel from './VehicleModel.js';
import BreakdownStatModel from './BreakdownStat.js';
import CarRepairModel from './CarRepair.js';

dotenv.config();

/**
 * Инициализация Sequelize
 */
export const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: process.env.NODE_ENV === 'development' ? (msg) => logger.debug(msg) : false,
  pool: {
    max: 20,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  define: {
    timestamps: false, // По умолчанию отключаем timestamps (используем свои поля)
    underscored: true,  // Используем snake_case для полей
  },
});

/**
 * Инициализация моделей
 */
export const User = UserModel(sequelize);
export const Car = CarModel(sequelize);
export const Post = PostModel(sequelize);
export const Issue = IssueModel(sequelize);
export const Guide = GuideModel(sequelize);
export const Stat = StatModel(sequelize);
export const Comment = CommentModel(sequelize);
export const PostRating = PostRatingModel(sequelize);
export const PostSupport = PostSupportModel(sequelize);
export const AITrainingData = AITrainingDataModel(sequelize);
export const AIDiagnosis = AIDiagnosisModel(sequelize);
export const VehicleCatalog = VehicleModel(sequelize);
export const BreakdownStat = BreakdownStatModel(sequelize);
export const CarRepair = CarRepairModel(sequelize);

/**
 * Настройка связей между моделями
 */

// User -> Cars (one-to-many)
User.hasMany(Car, { 
  foreignKey: 'user_id', 
  as: 'cars',
  onDelete: 'CASCADE' 
});
Car.belongsTo(User, { 
  foreignKey: 'user_id', 
  as: 'owner' 
});

// User -> Posts (one-to-many)
User.hasMany(Post, { 
  foreignKey: 'author_id', 
  as: 'posts',
  onDelete: 'CASCADE' 
});
Post.belongsTo(User, { 
  foreignKey: 'author_id', 
  as: 'author' 
});

// Vehicle catalog
VehicleCatalog.hasMany(Car, {
  foreignKey: 'vehicle_model_id',
  as: 'cars',
  onDelete: 'SET NULL',
});
Car.belongsTo(VehicleCatalog, {
  foreignKey: 'vehicle_model_id',
  as: 'catalogEntry',
});

// Car -> Posts (one-to-many)
Car.hasMany(Post, { 
  foreignKey: 'car_id', 
  as: 'posts',
  onDelete: 'SET NULL' 
});
Post.belongsTo(Car, { 
  foreignKey: 'car_id', 
  as: 'car' 
});

// Post -> Issues (one-to-many)
Post.hasMany(Issue, { 
  foreignKey: 'post_id', 
  as: 'issues',
  onDelete: 'SET NULL' 
});
Issue.belongsTo(Post, { 
  foreignKey: 'post_id', 
  as: 'post' 
});

// Post -> Comments (one-to-many)
Post.hasMany(Comment, { 
  foreignKey: 'post_id', 
  as: 'comments',
  onDelete: 'CASCADE' 
});
Comment.belongsTo(Post, { 
  foreignKey: 'post_id', 
  as: 'post' 
});

// User -> Comments (one-to-many)
User.hasMany(Comment, { 
  foreignKey: 'author_id', 
  as: 'comments',
  onDelete: 'CASCADE' 
});
Comment.belongsTo(User, { 
  foreignKey: 'author_id', 
  as: 'author' 
});

// Post -> PostRatings (one-to-many)
Post.hasMany(PostRating, { 
  foreignKey: 'post_id', 
  as: 'ratings',
  onDelete: 'CASCADE' 
});
PostRating.belongsTo(Post, { 
  foreignKey: 'post_id', 
  as: 'post' 
});

// Post -> PostSupports (one-to-many)
Post.hasMany(PostSupport, {
  foreignKey: 'post_id',
  as: 'supports',
  onDelete: 'CASCADE'
});
PostSupport.belongsTo(Post, {
  foreignKey: 'post_id',
  as: 'post'
});

// User -> PostRatings (one-to-many)
User.hasMany(PostRating, { 
  foreignKey: 'user_id', 
  as: 'ratings',
  onDelete: 'CASCADE' 
});
PostRating.belongsTo(User, { 
  foreignKey: 'user_id', 
  as: 'user' 
});

// User -> PostSupports (one-to-many)
User.hasMany(PostSupport, {
  foreignKey: 'user_id',
  as: 'postSupports',
  onDelete: 'CASCADE'
});
PostSupport.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

// Vehicle catalog -> Breakdown stats
VehicleCatalog.hasMany(BreakdownStat, {
  foreignKey: 'vehicle_model_id',
  as: 'breakdowns',
  onDelete: 'CASCADE',
});
BreakdownStat.belongsTo(VehicleCatalog, {
  foreignKey: 'vehicle_model_id',
  as: 'vehicleModel',
});

// Car -> Repairs history
Car.hasMany(CarRepair, {
  foreignKey: 'car_id',
  as: 'repairs',
  onDelete: 'CASCADE',
});
CarRepair.belongsTo(Car, {
  foreignKey: 'car_id',
  as: 'car',
});

User.hasMany(CarRepair, {
  foreignKey: 'user_id',
  as: 'repairRecords',
  onDelete: 'CASCADE',
});
CarRepair.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

// User -> AI Diagnoses (one-to-many)
User.hasMany(AIDiagnosis, {
  foreignKey: 'user_id',
  as: 'aiDiagnoses',
  onDelete: 'CASCADE',
});
AIDiagnosis.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

// Car -> AI Diagnoses (one-to-many)
Car.hasMany(AIDiagnosis, {
  foreignKey: 'car_id',
  as: 'diagnoses',
  onDelete: 'SET NULL',
});
AIDiagnosis.belongsTo(Car, {
  foreignKey: 'car_id',
  as: 'car',
});

// Post -> AI Diagnoses (one-to-one, если создан пост на основе диагноза)
AIDiagnosis.belongsTo(Post, {
  foreignKey: 'created_post_id',
  as: 'createdPost',
});

/**
 * Инициализация базы данных
 * @param {Object} options - Опции синхронизации
 * @param {boolean} options.force - Удалить и пересоздать таблицы
 * @param {boolean} options.alter - Изменить таблицы по моделям
 */
export const initDB = async (options = {}) => {
  try {
    // Проверка подключения
    await sequelize.authenticate();
    logger.success('Sequelize: Connection to PostgreSQL established');

    // Синхронизация моделей
    const syncOptions = {
      force: options.force || false,
      alter: options.alter || false,
    };

    if (syncOptions.force) {
      logger.warning('Sequelize: Force sync enabled - ALL DATA WILL BE DELETED!');
    }

    await sequelize.sync(syncOptions);
    
    if (syncOptions.force || syncOptions.alter) {
      logger.success('Sequelize: Models synchronized successfully');
    } else {
      logger.info('Sequelize: Models checked (no sync)');
    }

    // Вывод статистики моделей
    const models = Object.keys(sequelize.models);
    logger.info(`Sequelize: ${models.length} models loaded: ${models.join(', ')}`);

  } catch (err) {
    logger.error(`Sequelize: Failed to initialize database`);
    logger.error(err.message);
    throw err;
  }
};

/**
 * Закрытие соединения с БД
 */
export const closeDB = async () => {
  try {
    await sequelize.close();
    logger.info('Sequelize: Database connection closed');
  } catch (err) {
    logger.error('Sequelize: Error closing database connection');
    logger.error(err.message);
  }
};

/**
 * Тестирование подключения
 */
export const testConnection = async () => {
  try {
    await sequelize.authenticate();
    return { success: true, message: 'Connection successful' };
  } catch (err) {
    return { success: false, message: err.message };
  }
};

/**
 * Экспорт всех моделей
 */
export const models = {
  User,
  Car,
  Post,
  Issue,
  Guide,
  Stat,
  Comment,
  PostRating,
  PostSupport,
  AITrainingData,
  AIDiagnosis,
  VehicleCatalog,
  BreakdownStat,
  CarRepair,
};

export default {
  sequelize,
  models,
  initDB,
  closeDB,
  testConnection,
};

