/**
 * Breakdown Stats Sync Service
 * Синхронизация issues с breakdown_stats для аналитики
 */

import { Issue, BreakdownStat, VehicleCatalog } from '../models/index.js';
import { logger } from '../utils/logger.js';
import { Op } from 'sequelize';

/**
 * Синхронизация issues с breakdown_stats
 * Создает или обновляет статистику поломок на основе подтвержденных issues
 */
export async function syncIssuesToBreakdownStats() {
  try {
    logger.info('Начало синхронизации issues -> breakdown_stats');

    // Получаем все подтвержденные issues
    const confirmedIssues = await Issue.findAll({
      where: {
        confirmed: true,
        brand: { [Op.ne]: null },
        model: { [Op.ne]: null },
        node: { [Op.ne]: null },
      },
      attributes: ['brand', 'model', 'year', 'node', 'solution_cost', 'mileage_at_issue'],
    });

    if (confirmedIssues.length === 0) {
      logger.info('Нет подтвержденных issues для синхронизации');
      return { synced: 0, updated: 0, created: 0 };
    }

    // Группируем по марке, модели, году и узлу
    const grouped = {};
    for (const issue of confirmedIssues) {
      const key = `${issue.brand}|${issue.model}|${issue.year || 'unknown'}|${issue.node}`;
      if (!grouped[key]) {
        grouped[key] = {
          brand: issue.brand,
          model: issue.model,
          year: issue.year || new Date().getFullYear(),
          node: issue.node,
          issues: [],
          costs: [],
          mileages: [],
        };
      }
      grouped[key].issues.push(issue);
      if (issue.solution_cost) grouped[key].costs.push(parseFloat(issue.solution_cost));
      if (issue.mileage_at_issue) grouped[key].mileages.push(parseInt(issue.mileage_at_issue));
    }

    let created = 0;
    let updated = 0;

    // Для каждой группы находим vehicle_model_id и обновляем breakdown_stats
    for (const [key, group] of Object.entries(grouped)) {
      try {
        // Находим vehicle_model в каталоге
        const vehicleModel = await VehicleCatalog.findOne({
          where: {
            brand: { [Op.iLike]: group.brand },
            model: { [Op.iLike]: group.model },
          },
        });

        if (!vehicleModel) {
          logger.warn(`Vehicle model не найден: ${group.brand} ${group.model}`);
          continue;
        }

        // Вычисляем статистику
        const count = group.issues.length;
        const avgCost = group.costs.length > 0
          ? Math.round(group.costs.reduce((a, b) => a + b, 0) / group.costs.length)
          : null;
        const avgMileage = group.mileages.length > 0
          ? Math.round(group.mileages.reduce((a, b) => a + b, 0) / group.mileages.length)
          : null;

        // Оцениваем частоту (примерная оценка на основе количества issues)
        // Предполагаем что в базе ~1000 автомобилей каждой модели
        const frequencyPer1000 = Math.round((count / 10) * 100) / 100; // Упрощенная оценка

        // Определяем категорию и риск
        const issueCategory = group.node;
        const issueName = `Проблемы ${group.node} (${group.brand} ${group.model})`;
        const riskLevel = frequencyPer1000 > 15 ? 'high' : frequencyPer1000 > 8 ? 'medium' : 'low';

        // Ищем существующую запись
        const existing = await BreakdownStat.findOne({
          where: {
            vehicle_model_id: vehicleModel.id,
            year: group.year,
            issue_category: issueCategory,
          },
        });

        if (existing) {
          // Обновляем существующую запись
          existing.frequency_per_1000 = Math.max(
            existing.frequency_per_1000,
            frequencyPer1000
          );
          if (avgCost) existing.average_cost = Math.round(
            (existing.average_cost + avgCost) / 2
          );
          if (avgMileage) existing.risk_mileage = Math.round(
            (existing.risk_mileage || avgMileage + avgMileage) / 2
          );
          existing.risk_level = riskLevel;
          existing.notes = `Обновлено на основе ${count} подтвержденных issues`;
          await existing.save();
          updated++;
        } else {
          // Создаем новую запись
          await BreakdownStat.create({
            vehicle_model_id: vehicleModel.id,
            year: group.year,
            issue_category: issueCategory,
            issue_name: issueName,
            frequency_per_1000: frequencyPer1000,
            average_cost: avgCost,
            average_downtime_days: 2.0, // По умолчанию
            risk_level: riskLevel,
            risk_mileage: avgMileage,
            notes: `Создано на основе ${count} подтвержденных issues`,
          });
          created++;
        }
      } catch (error) {
        logger.error(`Ошибка синхронизации для ${key}: ${error.message}`);
      }
    }

    logger.success(`Синхронизация завершена: создано ${created}, обновлено ${updated}`);
    return { synced: Object.keys(grouped).length, created, updated };
  } catch (error) {
    logger.error(`Ошибка синхронизации breakdown_stats: ${error.message}`);
    throw error;
  }
}

/**
 * Получить AI рекомендации на основе breakdown_stats
 */
export async function getAIRecommendationsFromStats(vehicleModelId, year = null) {
  try {
    const where = { vehicle_model_id: vehicleModelId };
    if (year) where.year = year;

    const stats = await BreakdownStat.findAll({
      where,
      order: [['frequency_per_1000', 'DESC']],
      limit: 10,
    });

    return stats.map(stat => ({
      issue: stat.issue_name,
      category: stat.issue_category,
      frequency: stat.frequency_per_1000,
      cost: stat.average_cost,
      riskLevel: stat.risk_level,
      recommendedMileage: stat.risk_mileage,
      advice: stat.notes || `Обратите внимание на ${stat.issue_category}. Частота поломок: ${stat.frequency_per_1000} на 1000 автомобилей.`,
    }));
  } catch (error) {
    logger.error(`Ошибка получения AI рекомендаций: ${error.message}`);
    return [];
  }
}

export default {
  syncIssuesToBreakdownStats,
  getAIRecommendationsFromStats,
};

