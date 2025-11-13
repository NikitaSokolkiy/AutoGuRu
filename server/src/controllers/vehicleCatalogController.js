import { Op, fn, col, literal } from 'sequelize';
import { VehicleCatalog, BreakdownStat } from '../models/index.js';
import { createError } from '../middlewares/errorHandler.js';
import { getAIRecommendationsFromStats } from '../services/breakdownStatsSync.js';
import { logger } from '../utils/logger.js';
import { getOrSetCache, deleteCachePattern } from '../services/cacheService.js';

export const getBrands = async (req, res, next) => {
  try {
    // Кэшируем список марок (TTL: 1 час)
    const brands = await getOrSetCache(
      'vehicle:brands',
      async () => {
        const brandsData = await VehicleCatalog.findAll({
          attributes: [[fn('DISTINCT', col('brand')), 'brand']],
          order: [[literal('brand'), 'ASC']],
        });
        return brandsData.map((row) => row.brand);
      },
      3600 // 1 час
    );

    res.json({ success: true, data: brands });
  } catch (error) {
    next(error);
  }
};

export const getModelsByBrand = async (req, res, next) => {
  try {
    const { brand } = req.params;
    const { year } = req.query;

    if (!brand) {
      throw createError.badRequest('Марка обязательна');
    }

    const where = {
      brand: { [Op.iLike]: brand },
    };

    if (year) {
      where[Op.and] = [
        {
          [Op.or]: [
            { start_year: { [Op.lte]: year } },
            { start_year: null },
          ],
        },
        {
          [Op.or]: [
            { end_year: { [Op.gte]: year } },
            { end_year: null },
          ],
        },
      ];
    }

    const models = await VehicleCatalog.findAll({
      where,
      order: [
        ['model', 'ASC'],
        ['generation', 'ASC'],
      ],
    });

    res.json({ success: true, data: models });
  } catch (error) {
    next(error);
  }
};

export const getBreakdownStats = async (req, res, next) => {
  try {
    const { brand, model, year, vehicleModelId } = req.query;
    
    // Создаем ключ кэша
    const cacheKey = `breakdown:stats:${vehicleModelId || `${brand}_${model}`}:${year || 'all'}`;

    let catalogEntry;

    if (vehicleModelId) {
      const numericId = Number(vehicleModelId);
      if (Number.isNaN(numericId) || numericId <= 0) {
        throw createError.badRequest('Некорректный идентификатор модели');
      }

      catalogEntry = await VehicleCatalog.findByPk(numericId);
      if (!catalogEntry) {
        throw createError.notFound('Модель не найдена в каталоге');
      }
    } else {
      if (!brand) {
        throw createError.badRequest('Марка обязательна (или передайте vehicleModelId)');
      }

      if (!model) {
        throw createError.badRequest('Модель обязательна (или передайте vehicleModelId)');
      }

      catalogEntry = await VehicleCatalog.findOne({
        where: {
          brand: { [Op.iLike]: brand },
          model: { [Op.iLike]: model },
        },
        order: [['start_year', 'DESC']],
      });

      if (!catalogEntry) {
        throw createError.notFound('Марка/модель не найдена в каталоге');
      }
    }

    const baseWhere = { vehicle_model_id: catalogEntry.id };
    const statsWhere = { ...baseWhere };

    let numericYear;
    if (year) {
      numericYear = Number(year);
      if (Number.isNaN(numericYear)) {
        throw createError.badRequest('Некорректный год');
      }
      statsWhere.year = numericYear;
    }

    const stats = await BreakdownStat.findAll({
      where: statsWhere,
      order: [['year', 'DESC'], ['frequency_per_1000', 'DESC']],
    });

    const trendSource = year
      ? await BreakdownStat.findAll({
          where: baseWhere,
          order: [['year', 'ASC'], ['issue_category', 'ASC']],
        })
      : stats;

    const plainTrendSource = trendSource.map((entry) => entry.get({ plain: true }));

    const categoriesSet = new Set(plainTrendSource.map((item) => item.issue_category).filter(Boolean));
    const categories = Array.from(categoriesSet).sort();

    const statsYears = plainTrendSource
      .map((item) => (Number.isInteger(item.year) ? item.year : null))
      .filter((value) => value !== null);

    const generationStartCandidate = Number.isInteger(catalogEntry.start_year)
      ? catalogEntry.start_year
      : null;
    const generationEndCandidate = Number.isInteger(catalogEntry.end_year)
      ? catalogEntry.end_year
      : null;

    const minStatsYear = statsYears.length ? Math.min(...statsYears) : null;
    const maxStatsYear = statsYears.length ? Math.max(...statsYears) : null;

    let startYear = generationStartCandidate ?? minStatsYear ?? null;
    let endYear = generationEndCandidate ?? maxStatsYear ?? null;

    if (startYear !== null && endYear === null) {
      endYear = generationStartCandidate !== null ? new Date().getFullYear() : startYear;
    }

    if (startYear === null && endYear !== null) {
      startYear = endYear;
    }

    const yearRange = [];
    if (Number.isInteger(startYear) && Number.isInteger(endYear) && endYear >= startYear) {
      for (let yearCursor = startYear; yearCursor <= endYear; yearCursor += 1) {
        yearRange.push(yearCursor);
      }
    }

    const trendByCategory = yearRange.map((yearEntry) => {
      const baseEntry = { year: yearEntry, total: 0 };
      categories.forEach((category) => {
        baseEntry[category] = 0;
      });
      return baseEntry;
    });

    const trendByYearMap = new Map(trendByCategory.map((item) => [item.year, item]));

    plainTrendSource.forEach((stat) => {
      if (!Number.isInteger(stat.year) || !stat.issue_category) {
        return;
      }
      const target = trendByYearMap.get(stat.year);
      if (!target) {
        return;
      }
      target[stat.issue_category] = (target[stat.issue_category] || 0) + (stat.frequency_per_1000 || 0);
      target.total += stat.frequency_per_1000 || 0;
    });

    const trend = trendByCategory.map((item) => ({
      year: item.year,
      value: item.total,
    }));

    const totalFrequency = stats.reduce((sum, stat) => sum + (stat.frequency_per_1000 || 0), 0);

    // Генерируем рекомендации на основе breakdown_stats
    let recommendations = stats
      .map((stat) => {
        const probability = totalFrequency
          ? Number((stat.frequency_per_1000 / totalFrequency).toFixed(2))
          : null;

        const probabilityPercent = probability !== null ? Math.round(probability * 100) : null;

        const mileage = stat.risk_mileage || null;
        const riskLevel = stat.risk_level || (probabilityPercent >= 25 ? 'high' : probabilityPercent >= 12 ? 'medium' : 'low');

        const focus = stat.issue_category;
        const issue = stat.issue_name;

        const advice = stat.notes
          ? stat.notes
          : `Обратите внимание на узел "${focus}". Проверяйте его каждые ${mileage ? mileage.toLocaleString('ru-RU') + ' км' : 'регламентные интервалы'} и контролируйте симптомы, связанные с "${issue}".`;

        return {
          issue,
          focus,
          probability,
          probabilityPercent,
          recommendedMileage: mileage,
          riskLevel,
          advice,
        };
      })
      .sort((a, b) => (b.probability || 0) - (a.probability || 0))
      .slice(0, 5);

    // Дополняем AI рекомендациями из breakdown_stats (если есть)
    try {
      const aiRecommendations = await getAIRecommendationsFromStats(catalogEntry.id, numericYear);
      if (aiRecommendations.length > 0) {
        // Добавляем уникальные рекомендации
        const existingFocuses = new Set(recommendations.map(r => r.focus));
        aiRecommendations.forEach(aiRec => {
          if (!existingFocuses.has(aiRec.category) && recommendations.length < 8) {
            recommendations.push({
              issue: aiRec.issue,
              focus: aiRec.category,
              probability: aiRec.frequency / 100,
              probabilityPercent: Math.round(aiRec.frequency / 10),
              recommendedMileage: aiRec.recommendedMileage,
              riskLevel: aiRec.riskLevel,
              advice: aiRec.advice,
              source: 'ai_enhanced',
            });
          }
        });
      }
    } catch (error) {
      // Игнорируем ошибки AI рекомендаций
      logger.warn(`Не удалось получить AI рекомендации: ${error.message}`);
    }

    res.json({
      success: true,
      data: {
        vehicle: catalogEntry,
        breakdowns: stats,
        trend,
        trendByCategory,
        trendCategories: categories,
        recommendations,
      },
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getBrands,
  getModelsByBrand,
  getBreakdownStats,
};


