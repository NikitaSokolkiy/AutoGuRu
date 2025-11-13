/**
 * AI Controller
 * Контроллер для взаимодействия с AI сервисом
 */

import axios from 'axios';
import { Issue, AITrainingData, AIDiagnosis, Post, User, Car, sequelize } from '../models/index.js';
import { createError } from '../middlewares/errorHandler.js';
import { logger } from '../utils/logger.js';
import { Op } from 'sequelize';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

/**
 * POST /api/ai/predict
 * Предсказание поломки на основе симптомов
 */
export const predictIssue = async (req, res, next) => {
  try {
    // Поддержка обоих вариантов параметров: brand/car_brand, model/car_model
    const { 
      symptoms, 
      brand: brandParam, 
      model: modelParam, 
      year, 
      node,
      car_brand,
      car_model,
    } = req.body;
    
    const brand = brandParam || car_brand;
    const model = modelParam || car_model;

    if (!symptoms) {
      throw createError.badRequest('Симптомы обязательны');
    }

    // Попытка отправить запрос к AI сервису
    try {
      const response = await axios.post(`${AI_SERVICE_URL}/analyze`, {
        symptoms,
        car_brand: brand,
        car_model: model,
        mileage: year ? (new Date().getFullYear() - year) * 15000 : 100000,
        node,
      }, {
        timeout: 10000, // 10 секунд таймаут
      });

      logger.success(`AI prediction successful: ${response.data.prediction}`);

      // Сохраняем диагноз в ai_diagnoses
      let savedDiagnosis = null;
      if (req.user) {
        savedDiagnosis = await AIDiagnosis.create({
          userId: req.user.id,
          carId: req.body.carId || null,
          symptoms,
          node,
          carBrand: brand,
          carModel: model,
          mileage: year ? (new Date().getFullYear() - year) * 15000 : req.body.mileage || 100000,
          prediction: response.data.prediction,
          probability: response.data.probability,
          confidence: response.data.confidence,
          source: response.data.source,
          advice: response.data.advice,
          keywords: response.data.keywords,
        });

        // Если вероятность высокая, также сохраняем как Issue
        if (response.data.probability > 0.6) {
          await Issue.create({
            brand,
            model,
            year,
            node,
            symptoms,
            probability: response.data.probability,
            confirmed: false,
            source: 'ai',
          });
        }
      }

      res.json({
        success: true,
        data: {
          ...response.data,
          diagnosisId: savedDiagnosis ? savedDiagnosis.id : null,
        },
      });
    } catch (aiError) {
      logger.error(`AI service error: ${aiError.message}`);

      // Если AI сервис недоступен, возвращаем заглушку
      if (aiError.code === 'ECONNREFUSED' || aiError.code === 'ETIMEDOUT') {
        return res.json({
          success: true,
          data: {
            message: 'AI сервис временно недоступен',
            predictions: [],
            fallback: true,
          },
        });
      }

      throw createError.internal('Ошибка AI сервиса: ' + aiError.message);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/ai/train
 * Добавить данные для обучения AI
 */
export const addTrainingData = async (req, res, next) => {
  try {
    const { brand, model, year, node, symptoms, solution, verified } = req.body;

    if (!brand || !model || !node || !symptoms || !solution) {
      throw createError.badRequest('Все поля обязательны');
    }

    const trainingData = await AITrainingData.create({
      brand,
      model,
      year: year || null,
      node,
      symptoms,
      solution,
      verified: verified || false,
    });

    logger.success(`Training data added: ${trainingData.id}`);

    res.status(201).json({
      success: true,
      message: 'Данные для обучения добавлены',
      data: trainingData,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/ai/training-data
 * Получить данные для обучения
 */
export const getTrainingData = async (req, res, next) => {
  try {
    const { verified, brand, model } = req.query;

    const where = {};
    if (verified !== undefined) where.verified = verified === 'true';
    if (brand) where.brand = brand;
    if (model) where.model = model;

    const trainingData = await AITrainingData.findAll({
      where,
      order: [['created_at', 'DESC']],
      limit: 100,
    });

    res.json({
      success: true,
      data: trainingData,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/ai/training-data/:id/verify
 * Подтвердить данные для обучения
 */
export const verifyTrainingData = async (req, res, next) => {
  try {
    const trainingData = await AITrainingData.findByPk(req.params.id);

    if (!trainingData) {
      throw createError.notFound('Данные не найдены');
    }

    trainingData.verified = true;
    await trainingData.save();

    logger.info(`Training data verified: ${req.params.id}`);

    res.json({
      success: true,
      message: 'Данные подтверждены',
      data: trainingData,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/ai/health
 * Проверка состояния AI сервиса
 */
export const checkAIHealth = async (req, res, next) => {
  try {
    const response = await axios.get(`${AI_SERVICE_URL}/`, {
      timeout: 5000,
    });

    res.json({
      success: true,
      message: 'AI сервис доступен',
      data: response.data,
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      message: 'AI сервис недоступен',
      error: error.message,
    });
  }
};

/**
 * GET /api/ai/similar
 * Найти похожие кейсы
 */
export const findSimilarCases = async (req, res, next) => {
  try {
    const { symptoms, brand, model, node } = req.query;

    if (!symptoms) {
      throw createError.badRequest('Симптомы обязательны');
    }

    // Поиск похожих подтвержденных поломок
    const similarIssues = await Issue.findAll({
      where: {
        symptoms: {
          [Op.iLike]: `%${symptoms}%`,
        },
        confirmed: true,
        ...(brand && { brand }),
        ...(model && { model }),
        ...(node && { node }),
      },
      order: [['probability', 'DESC']],
      limit: 10,
    });

    // Поиск в тренировочных данных
    const similarTraining = await AITrainingData.findAll({
      where: {
        symptoms: {
          [Op.iLike]: `%${symptoms}%`,
        },
        verified: true,
        ...(brand && { brand }),
        ...(model && { model }),
        ...(node && { node }),
      },
      limit: 5,
    });

    res.json({
      success: true,
      data: {
        similar_issues: similarIssues,
        similar_solutions: similarTraining,
        total: similarIssues.length + similarTraining.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/ai/diagnoses
 * Получить историю диагнозов пользователя
 */
export const getUserDiagnoses = async (req, res, next) => {
  try {
    if (!req.user) {
      throw createError.unauthorized('Требуется авторизация');
    }

    const { limit = 10, offset = 0 } = req.query;

    const diagnoses = await AIDiagnosis.findAll({
      where: { userId: req.user.id },
      include: [
        {
          model: Car,
          as: 'car',
          attributes: ['id', 'brand', 'model', 'year'],
        },
        {
          model: Post,
          as: 'createdPost',
          attributes: ['id', 'title'],
        },
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    const total = await AIDiagnosis.count({
      where: { userId: req.user.id },
    });

    res.json({
      success: true,
      data: {
        diagnoses,
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/ai/diagnoses/:id
 * Получить детали конкретного диагноза
 */
export const getDiagnosisById = async (req, res, next) => {
  try {
    const diagnosis = await AIDiagnosis.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: Car,
          as: 'car',
          attributes: ['id', 'brand', 'model', 'year'],
        },
        {
          model: Post,
          as: 'createdPost',
          attributes: ['id', 'title', 'body'],
        },
      ],
    });

    if (!diagnosis) {
      throw createError.notFound('Диагноз не найден');
    }

    // Проверка прав доступа
    if (req.user && diagnosis.userId !== req.user.id) {
      throw createError.forbidden('Доступ запрещён');
    }

    res.json({
      success: true,
      data: diagnosis,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/ai/diagnoses/:id/feedback
 * Оставить обратную связь по диагнозу
 */
export const addDiagnosisFeedback = async (req, res, next) => {
  try {
    if (!req.user) {
      throw createError.unauthorized('Требуется авторизация');
    }

    const { helpful, actualDiagnosis, feedback } = req.body;

    const diagnosis = await AIDiagnosis.findByPk(req.params.id);

    if (!diagnosis) {
      throw createError.notFound('Диагноз не найден');
    }

    if (diagnosis.userId !== req.user.id) {
      throw createError.forbidden('Доступ запрещён');
    }

    // Обновляем обратную связь
    diagnosis.userConfirmed = helpful === true ? true : helpful === false ? false : null;
    diagnosis.actualDiagnosis = actualDiagnosis || null;
    diagnosis.userFeedback = feedback || null;
    diagnosis.feedbackAt = new Date();
    await diagnosis.save();

    // Если пользователь подтвердил диагноз, добавляем в обучающую выборку
    if (helpful === true) {
      try {
        await AITrainingData.create({
          brand: diagnosis.carBrand,
          model: diagnosis.carModel,
          node: diagnosis.node,
          symptoms: diagnosis.symptoms,
          solution: actualDiagnosis || diagnosis.prediction,
          verified: true,
        });
        logger.success(`Training data added from confirmed diagnosis ${diagnosis.id}`);
      } catch (error) {
        logger.error(`Failed to add training data: ${error.message}`);
      }
    }

    logger.info(`Feedback added for diagnosis ${req.params.id}: ${helpful ? 'helpful' : 'not helpful'}`);

    res.json({
      success: true,
      message: 'Обратная связь сохранена',
      data: diagnosis,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/ai/diagnoses/:id/similar-posts
 * Найти похожие посты для диагноза
 */
export const getSimilarPostsForDiagnosis = async (req, res, next) => {
  try {
    const diagnosis = await AIDiagnosis.findByPk(req.params.id);

    if (!diagnosis) {
      throw createError.notFound('Диагноз не найден');
    }

    // Поиск похожих постов
    const similarPosts = await Post.findAll({
      where: {
        [Op.or]: [
          {
            node: diagnosis.node,
            body: {
              [Op.iLike]: `%${diagnosis.prediction.substring(0, 20)}%`,
            },
          },
          {
            node: diagnosis.node,
            title: {
              [Op.iLike]: `%${diagnosis.keywords && diagnosis.keywords[0] ? diagnosis.keywords[0] : ''}%`,
            },
          },
        ],
        is_public: true,
      },
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'name'],
        },
        {
          model: Car,
          as: 'car',
          attributes: ['brand', 'model', 'year'],
        },
      ],
      limit: 5,
      order: [['created_at', 'DESC']],
    });

    // Отмечаем что пользователь просмотрел похожие посты
    diagnosis.viewedSimilarPosts = true;
    await diagnosis.save();

    res.json({
      success: true,
      data: {
        similar_posts: similarPosts,
        total: similarPosts.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/ai/stats
 * Статистика AI диагностики
 */
export const getAIStats = async (req, res, next) => {
  try {
    const totalDiagnoses = await AIDiagnosis.count();
    
    const confirmedCount = await AIDiagnosis.count({
      where: { userConfirmed: true },
    });

    const rejectedCount = await AIDiagnosis.count({
      where: { userConfirmed: false },
    });

    const accuracy = totalDiagnoses > 0 
      ? ((confirmedCount / (confirmedCount + rejectedCount)) * 100).toFixed(1)
      : 0;

    // Средняя вероятность
    const avgProbability = await AIDiagnosis.findOne({
      attributes: [[sequelize.fn('AVG', sequelize.col('probability')), 'avg']],
      raw: true,
    });

    // Топ предсказаний
    const topPredictions = await AIDiagnosis.findAll({
      attributes: [
        'prediction',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      group: ['prediction'],
      order: [[sequelize.literal('count'), 'DESC']],
      limit: 5,
      raw: true,
    });

    res.json({
      success: true,
      data: {
        totalDiagnoses,
        confirmedCount,
        rejectedCount,
        accuracy: parseFloat(accuracy),
        avgProbability: avgProbability?.avg ? (avgProbability.avg * 100).toFixed(1) : 0,
        topPredictions,
      },
    });
  } catch (error) {
    next(error);
  }
};

export default {
  predictIssue,
  addTrainingData,
  getTrainingData,
  verifyTrainingData,
  checkAIHealth,
  findSimilarCases,
  getUserDiagnoses,
  getDiagnosisById,
  addDiagnosisFeedback,
  getSimilarPostsForDiagnosis,
  getAIStats,
};

