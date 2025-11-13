#!/usr/bin/env node
/**
 * Скрипт для проверки интеграции БД, AI и аналитики
 * Проверяет работу всех модулей с аналитикой по поломкам
 * 
 * Использование:
 *   cd server && npm install
 *   node ../scripts/test_analytics_ai_integration.js
 */

import { fileURLToPath } from 'url';
import path from 'path';
import { createRequire } from 'module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Используем require для загрузки зависимостей из server
// Проверяем что мы в правильной директории
const serverPath = path.resolve(__dirname, '../server');
const serverPackageJson = path.join(serverPath, 'package.json');

if (!require('fs').existsSync(serverPackageJson)) {
  console.error('❌ Ошибка: server/package.json не найден!');
  console.error('   Запустите скрипт из директории server:');
  console.error('   cd server && npm install && node ../scripts/test_analytics_ai_integration.js');
  process.exit(1);
}

const requireFromServer = createRequire(serverPackageJson);
const pg = requireFromServer('pg');
const axios = requireFromServer('axios');
const dotenv = requireFromServer('dotenv');

// Загружаем .env из корня проекта
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const { Client } = pg;

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

const API_URL = process.env.API_URL || 'http://localhost:4000/api';
const AI_URL = process.env.AI_SERVICE_URL || 'http://localhost:5000';
const DATABASE_URL = process.env.DATABASE_URL || 'postgres://autoguru_user:autoguru_pass@localhost:5432/autoguru';

async function testDatabaseConnection() {
  log('\n📊 Тест 1: Подключение к базе данных', 'cyan');
  const client = new Client({ connectionString: DATABASE_URL });
  
  try {
    await client.connect();
    log('✅ Подключение к БД успешно', 'green');
    
    // Проверка таблиц
    const tables = ['issues', 'breakdown_stats', 'stats', 'ai_training_data', 'posts'];
    for (const table of tables) {
      const result = await client.query(`SELECT COUNT(*) as count FROM ${table}`);
      log(`   ${table}: ${result.rows[0].count} записей`, 'blue');
    }
    
    await client.end();
    return true;
  } catch (error) {
    log(`❌ Ошибка подключения к БД: ${error.message}`, 'red');
    return false;
  }
}

async function testBreakdownStats() {
  log('\n📈 Тест 2: API Breakdown Stats', 'cyan');
  
  try {
    // Получить марки
    const brandsRes = await axios.get(`${API_URL}/vehicles/brands`);
    if (!brandsRes.data.success || brandsRes.data.data.length === 0) {
      log('⚠️  Нет марок в каталоге', 'yellow');
      return false;
    }
    
    const firstBrand = brandsRes.data.data[0];
    log(`   Используем марку: ${firstBrand}`, 'blue');
    
    // Получить модели
    const modelsRes = await axios.get(`${API_URL}/vehicles/brands/${firstBrand}/models`);
    if (!modelsRes.data.success || modelsRes.data.data.length === 0) {
      log('⚠️  Нет моделей для марки', 'yellow');
      return false;
    }
    
    const firstModel = modelsRes.data.data[0];
    log(`   Используем модель: ${firstModel.brand} ${firstModel.model}`, 'blue');
    
    // Получить breakdown stats
    const statsRes = await axios.get(`${API_URL}/vehicles/breakdowns`, {
      params: {
        vehicleModelId: firstModel.id,
      },
    });
    
    if (!statsRes.data.success) {
      log(`❌ Ошибка получения breakdown stats: ${statsRes.data.message}`, 'red');
      return false;
    }
    
    const { breakdowns, recommendations, trend } = statsRes.data.data;
    
    log(`   ✅ Breakdown stats получены: ${breakdowns?.length || 0} записей`, 'green');
    log(`   ✅ Рекомендации: ${recommendations?.length || 0}`, 'green');
    log(`   ✅ Тренд: ${trend?.length || 0} точек`, 'green');
    
    if (recommendations && recommendations.length > 0) {
      log('\n   Топ-3 рекомендации:', 'blue');
      recommendations.slice(0, 3).forEach((rec, i) => {
        log(`   ${i + 1}. ${rec.issue} (${rec.probabilityPercent}%, риск: ${rec.riskLevel})`, 'blue');
      });
    }
    
    return true;
  } catch (error) {
    log(`❌ Ошибка: ${error.message}`, 'red');
    if (error.response) {
      log(`   Ответ сервера: ${JSON.stringify(error.response.data)}`, 'yellow');
    }
    return false;
  }
}

async function testAIHealth() {
  log('\n🤖 Тест 3: Проверка AI сервиса', 'cyan');
  
  try {
    const healthRes = await axios.get(`${AI_URL}/health`);
    
    if (healthRes.data.status === 'healthy') {
      log('✅ AI сервис работает', 'green');
      log(`   Модель загружена: ${healthRes.data.model_loaded ? 'Да' : 'Нет'}`, 'blue');
      return true;
    } else {
      log(`⚠️  AI сервис в необычном состоянии: ${healthRes.data.status}`, 'yellow');
      return false;
    }
  } catch (error) {
    log(`❌ AI сервис недоступен: ${error.message}`, 'red');
    return false;
  }
}

async function testAIPrediction() {
  log('\n🔮 Тест 4: Предсказание AI', 'cyan');
  
  try {
    const predictionRes = await axios.post(`${API_URL}/ai/predict`, {
      car_brand: 'Toyota',
      car_model: 'Fortuner',
      mileage: 90000,
      symptoms: 'чек двигателя горит, ошибка P0401, закоксовался EGR клапан',
      node: 'engine',
    });
    
    if (!predictionRes.data.success) {
      log(`❌ Ошибка предсказания: ${predictionRes.data.message}`, 'red');
      return false;
    }
    
    const { prediction, probability, confidence, advice, source } = predictionRes.data.data;
    
    log('✅ Предсказание получено:', 'green');
    log(`   Диагноз: ${prediction}`, 'blue');
    log(`   Вероятность: ${(probability * 100).toFixed(1)}%`, 'blue');
    log(`   Уверенность: ${confidence}`, 'blue');
    log(`   Источник: ${source}`, 'blue');
    log(`   Советов: ${advice?.length || 0}`, 'blue');
    
    if (advice && advice.length > 0) {
      log('\n   Первый совет:', 'blue');
      log(`   ${advice[0]}`, 'blue');
    }
    
    return true;
  } catch (error) {
    log(`❌ Ошибка: ${error.message}`, 'red');
    if (error.response) {
      log(`   Ответ сервера: ${JSON.stringify(error.response.data)}`, 'yellow');
    }
    return false;
  }
}

async function testStatsAPI() {
  log('\n📊 Тест 5: API Статистики', 'cyan');
  
  try {
    // Dashboard stats
    const dashboardRes = await axios.get(`${API_URL}/stats/dashboard`);
    
    if (!dashboardRes.data.success) {
      log(`❌ Ошибка dashboard stats: ${dashboardRes.data.message}`, 'red');
      return false;
    }
    
    const { overview, top_brands, top_nodes } = dashboardRes.data.data;
    
    log('✅ Dashboard статистика получена:', 'green');
    log(`   Всего поломок: ${overview.total_issues}`, 'blue');
    log(`   Подтвержденных: ${overview.confirmed_issues}`, 'blue');
    log(`   Постов: ${overview.total_posts}`, 'blue');
    log(`   Средняя вероятность: ${overview.avg_probability}`, 'blue');
    
    if (top_brands && top_brands.length > 0) {
      log('\n   Топ-3 марки:', 'blue');
      top_brands.slice(0, 3).forEach((brand, i) => {
        log(`   ${i + 1}. ${brand.brand}: ${brand.total} поломок`, 'blue');
      });
    }
    
    if (top_nodes && top_nodes.length > 0) {
      log('\n   Топ-3 узла:', 'blue');
      top_nodes.slice(0, 3).forEach((node, i) => {
        log(`   ${i + 1}. ${node.node}: ${node.total} поломок`, 'blue');
      });
    }
    
    return true;
  } catch (error) {
    log(`❌ Ошибка: ${error.message}`, 'red');
    return false;
  }
}

async function testDataIntegration() {
  log('\n🔗 Тест 6: Интеграция данных', 'cyan');
  
  const client = new Client({ connectionString: DATABASE_URL });
  
  try {
    await client.connect();
    
    // Проверка что issues связаны с breakdown_stats через brand/model
    const issuesCheck = await client.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(DISTINCT brand) as brands,
        COUNT(DISTINCT model) as models,
        COUNT(DISTINCT node) as nodes
      FROM issues
      WHERE confirmed = TRUE
    `);
    
    log('✅ Issues в БД:', 'green');
    log(`   Всего: ${issuesCheck.rows[0].total}`, 'blue');
    log(`   Марок: ${issuesCheck.rows[0].brands}`, 'blue');
    log(`   Моделей: ${issuesCheck.rows[0].models}`, 'blue');
    log(`   Узлов: ${issuesCheck.rows[0].nodes}`, 'blue');
    
    // Проверка breakdown_stats
    const breakdownCheck = await client.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(DISTINCT vehicle_model_id) as models,
        COUNT(DISTINCT issue_category) as categories
      FROM breakdown_stats
    `);
    
    log('\n✅ Breakdown stats в БД:', 'green');
    log(`   Всего: ${breakdownCheck.rows[0].total}`, 'blue');
    log(`   Моделей: ${breakdownCheck.rows[0].models}`, 'blue');
    log(`   Категорий: ${breakdownCheck.rows[0].categories}`, 'blue');
    
    // Проверка AI training data
    const aiCheck = await client.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(DISTINCT brand) as brands,
        COUNT(DISTINCT model) as models,
        COUNT(*) FILTER (WHERE verified = TRUE) as verified
      FROM ai_training_data
    `);
    
    log('\n✅ AI training data в БД:', 'green');
    log(`   Всего: ${aiCheck.rows[0].total}`, 'blue');
    log(`   Марок: ${aiCheck.rows[0].brands}`, 'blue');
    log(`   Моделей: ${aiCheck.rows[0].models}`, 'blue');
    log(`   Проверено: ${aiCheck.rows[0].verified}`, 'blue');
    
    // Проверка связи issues с training data
    const linkageCheck = await client.query(`
      SELECT 
        COUNT(DISTINCT i.brand || ' ' || i.model) as linked_models
      FROM issues i
      INNER JOIN ai_training_data atd 
        ON i.brand = atd.brand 
        AND i.model = atd.model
      WHERE i.confirmed = TRUE
    `);
    
    log('\n✅ Связь issues ↔ AI training data:', 'green');
    log(`   Связанных моделей: ${linkageCheck.rows[0].linked_models}`, 'blue');
    
    await client.end();
    return true;
  } catch (error) {
    log(`❌ Ошибка: ${error.message}`, 'red');
    await client.end();
    return false;
  }
}

async function main() {
  log('=' .repeat(60), 'cyan');
  log('🧪 ТЕСТИРОВАНИЕ ИНТЕГРАЦИИ БД, AI И АНАЛИТИКИ', 'cyan');
  log('=' .repeat(60), 'cyan');
  
  const results = {
    database: await testDatabaseConnection(),
    breakdownStats: await testBreakdownStats(),
    aiHealth: await testAIHealth(),
    aiPrediction: await testAIPrediction(),
    statsAPI: await testStatsAPI(),
    dataIntegration: await testDataIntegration(),
  };
  
  log('\n' + '='.repeat(60), 'cyan');
  log('📋 ИТОГИ ТЕСТИРОВАНИЯ', 'cyan');
  log('='.repeat(60), 'cyan');
  
  const passed = Object.values(results).filter(Boolean).length;
  const total = Object.keys(results).length;
  
  Object.entries(results).forEach(([test, result]) => {
    const status = result ? '✅' : '❌';
    log(`${status} ${test}`, result ? 'green' : 'red');
  });
  
  log(`\n✅ Пройдено: ${passed}/${total}`, passed === total ? 'green' : 'yellow');
  
  if (passed === total) {
    log('\n🎉 Все тесты пройдены успешно!', 'green');
    process.exit(0);
  } else {
    log('\n⚠️  Некоторые тесты не пройдены. Проверьте конфигурацию.', 'yellow');
    process.exit(1);
  }
}

main().catch((error) => {
  log(`\n❌ Критическая ошибка: ${error.message}`, 'red');
  process.exit(1);
});

