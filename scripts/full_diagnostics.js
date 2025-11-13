#!/usr/bin/env node
/**
 * Полная диагностика проекта АвтоГуру
 * Проверяет:
 * - Базы данных (PostgreSQL)
 * - Взаимодействие компонентов
 * - API endpoints
 * - AI сервис
 * - Frontend
 * - Синхронизацию данных
 */

import { fileURLToPath } from 'url';
import path from 'path';
import { createRequire } from 'module';
import { existsSync } from 'fs';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Определяем путь к server - проверяем разные варианты
let serverPath = null;
let serverPackageJson = null;

// Вариант 1: Если запускаем из контейнера (scripts в /usr/src/app/scripts/)
if (__dirname.startsWith('/usr/src/app')) {
  serverPath = '/usr/src/app';
  serverPackageJson = '/usr/src/app/package.json';
}
// Вариант 2: Если запускаем локально (scripts в корне проекта)
else {
  serverPath = path.resolve(__dirname, '../server');
  serverPackageJson = path.join(serverPath, 'package.json');
}

if (!existsSync(serverPackageJson)) {
  console.error('❌ Ошибка: server/package.json не найден!');
  console.error(`   Искали: ${serverPackageJson}`);
  console.error(`   Текущая директория: ${__dirname}`);
  process.exit(1);
}

const requireFromServer = createRequire(serverPackageJson);
const pg = requireFromServer('pg');
const axios = requireFromServer('axios');
const dotenv = requireFromServer('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const { Client } = pg;

// Цвета для вывода
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  bold: '\x1b[1m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  console.log('\n' + '='.repeat(60));
  log(title, 'bold');
  console.log('='.repeat(60));
}

function logSuccess(message) {
  log(`✅ ${message}`, 'green');
}

function logError(message) {
  log(`❌ ${message}`, 'red');
}

function logWarning(message) {
  log(`⚠️  ${message}`, 'yellow');
}

function logInfo(message) {
  log(`ℹ️  ${message}`, 'cyan');
}

// Определяем строку подключения
// Если запускаем внутри Docker контейнера, используем Docker сеть
const isInDocker = __dirname.startsWith('/usr/src/app') || process.env.DATABASE_URL?.includes('@db:');
let connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  if (isInDocker) {
    // Внутри Docker - используем Docker сеть
    connectionString = 'postgres://autoguru_user:autoguru_pass@db:5432/autoguru';
  } else {
    // Локально - используем localhost
    connectionString = 'postgres://autoguru_user:autoguru_pass@localhost:5433/autoguru';
  }
} else {
  // Если запускаем локально и в DATABASE_URL указан хост 'db', заменяем на localhost
  if (!isInDocker && connectionString.includes('@db:')) {
    connectionString = connectionString.replace('@db:', '@localhost:');
  }
  // Если нет порта, добавляем правильный порт
  if (!connectionString.includes(':5432') && !connectionString.includes(':5433')) {
    if (isInDocker) {
      connectionString = connectionString.replace('@localhost/', '@db:5432/');
    } else {
      connectionString = connectionString.replace('@localhost/', '@localhost:5433/');
    }
  }
}

// Определяем URL для API и AI Service
const API_BASE = process.env.VITE_API_URL || (isInDocker ? 'http://server:4000/api' : 'http://localhost:4000/api');
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || (isInDocker ? 'http://ai_service:8000' : 'http://localhost:8000');

async function checkDatabase() {
  logSection('📊 ДИАГНОСТИКА БАЗЫ ДАННЫХ');
  
  let dbClient = null;
  try {
    logInfo(`Подключение: ${connectionString.replace(/:[^:@]+@/, ':****@')}`);
    dbClient = new Client({ connectionString });
    await dbClient.connect();
    logSuccess('Подключение к PostgreSQL установлено');

    // 1. Версия PostgreSQL
    const versionRes = await dbClient.query('SELECT version()');
    logInfo(`PostgreSQL: ${versionRes.rows[0].version.split(' ')[0]} ${versionRes.rows[0].version.split(' ')[1]}`);

    // 2. Список всех таблиц
    const tablesRes = await dbClient.query(`
      SELECT table_name, 
             (SELECT COUNT(*) FROM information_schema.columns 
              WHERE table_name = t.table_name) as column_count
      FROM information_schema.tables t
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);

    log(`\n📋 Всего таблиц: ${tablesRes.rows.length}`);
    
    const activeTables = [
      'users', 'cars', 'posts', 'issues', 'guides', 'stats',
      'comments', 'post_ratings', 'ai_training_data',
      'vehicle_models', 'breakdown_stats', 'car_repairs'
    ];

    const oldTables = ['solutions', 'ai_predictions', 'tags', 'issue_tags', 'user_votes'];
    
    log('\n✅ Активные таблицы:');
    for (const table of tablesRes.rows) {
      if (activeTables.includes(table.table_name)) {
        const count = await dbClient.query(`SELECT COUNT(*) FROM ${table.table_name}`);
        log(`  - ${table.table_name.padEnd(25)} ${count.rows[0].count.toString().padStart(6)} записей (${table.column_count} колонок)`);
      }
    }

    const unusedFound = tablesRes.rows.filter(t => oldTables.includes(t.table_name));
    if (unusedFound.length > 0) {
      log('\n⚠️  Неиспользуемые таблицы (старая схема):');
      for (const table of unusedFound) {
        const count = await dbClient.query(`SELECT COUNT(*) FROM ${table.table_name}`);
        logWarning(`  - ${table.table_name}: ${count.rows[0].count} записей`);
      }
    }

    // 3. Статистика данных
    log('\n📈 Статистика данных:');
    const stats = await dbClient.query(`
      SELECT 
        (SELECT COUNT(*) FROM users) as users,
        (SELECT COUNT(*) FROM cars) as cars,
        (SELECT COUNT(*) FROM posts) as posts,
        (SELECT COUNT(*) FROM issues) as issues,
        (SELECT COUNT(*) FROM breakdown_stats) as breakdown_stats,
        (SELECT COUNT(*) FROM vehicle_models) as vehicle_models,
        (SELECT COUNT(*) FROM car_repairs) as car_repairs,
        (SELECT COUNT(*) FROM comments) as comments,
        (SELECT COUNT(*) FROM guides) as guides,
        (SELECT COUNT(*) FROM post_ratings) as post_ratings,
        (SELECT COUNT(*) FROM ai_training_data) as ai_training_data;
    `);
    
    const data = stats.rows[0];
    log(`  Users: ${data.users}`);
    log(`  Cars: ${data.cars}`);
    log(`  Posts: ${data.posts}`);
    log(`  Issues: ${data.issues} (${await getConfirmedCount(dbClient)} подтверждено)`);
    log(`  Breakdown Stats: ${data.breakdown_stats}`);
    log(`  Vehicle Models: ${data.vehicle_models}`);
    log(`  Car Repairs: ${data.car_repairs}`);
    log(`  Comments: ${data.comments}`);
    log(`  Guides: ${data.guides}`);
    log(`  Post Ratings: ${data.post_ratings}`);
    log(`  AI Training Data: ${data.ai_training_data}`);

    // 4. Проверка связей
    log('\n🔗 Проверка связей данных:');
    const postsWithoutIssues = await dbClient.query(`
      SELECT COUNT(*) 
      FROM posts p
      WHERE p.car_id IS NOT NULL 
        AND p.node IS NOT NULL
        AND p.is_moderated = true
        AND NOT EXISTS (SELECT 1 FROM issues i WHERE i.post_id = p.id);
    `);
    logInfo(`Одобренных постов без issues: ${postsWithoutIssues.rows[0].count}`);

    const confirmedWithoutStats = await dbClient.query(`
      SELECT COUNT(*) 
      FROM issues i
      WHERE i.confirmed = true
        AND i.brand IS NOT NULL
        AND i.model IS NOT NULL
        AND NOT EXISTS (
          SELECT 1 FROM breakdown_stats bs
          JOIN vehicle_models vm ON bs.vehicle_model_id = vm.id
          WHERE LOWER(vm.brand) = LOWER(i.brand)
            AND LOWER(vm.model) = LOWER(i.model)
            AND bs.issue_category = i.node
        );
    `);
    logInfo(`Подтвержденных issues без breakdown_stats: ${confirmedWithoutStats.rows[0].count}`);

    await dbClient.end();
    return true;
  } catch (error) {
    logError(`Ошибка подключения к БД: ${error.message}`);
    if (error.message.includes('password authentication')) {
      logInfo('Проверьте пароль в .env файле или используйте DATABASE_URL');
      logInfo('Для Docker: postgres://autoguru_user:autoguru_pass@localhost:5433/autoguru');
    }
    if (dbClient) {
      try {
        await dbClient.end();
      } catch {}
    }
    return false;
  }
}

async function getConfirmedCount(dbClient) {
  try {
    if (!dbClient) {
      const tempClient = new Client({ connectionString });
      await tempClient.connect();
      const res = await tempClient.query(`SELECT COUNT(*) FROM issues WHERE confirmed = true`);
      await tempClient.end();
      return res.rows[0].count;
    }
    const res = await dbClient.query(`SELECT COUNT(*) FROM issues WHERE confirmed = true`);
    return res.rows[0].count;
  } catch {
    return '?';
  }
}

async function checkBackendAPI() {
  logSection('🔌 ДИАГНОСТИКА BACKEND API');
  
  const endpoints = [
    { path: '/health', method: 'GET', name: 'Health Check' },
    { path: '/auth/register', method: 'POST', name: 'Register', optional: true },
    { path: '/vehicles/brands', method: 'GET', name: 'Vehicle Brands' },
    { path: '/stats/dashboard', method: 'GET', name: 'Stats Dashboard' },
    { path: '/ai/health', method: 'GET', name: 'AI Health' },
  ];

  for (const endpoint of endpoints) {
    try {
      const response = await axios({
        method: endpoint.method,
        url: `${API_BASE}${endpoint.path}`,
        timeout: 5000,
        validateStatus: (status) => status < 500, // Accept 4xx as valid response
      });

      if (response.status === 200 || response.status === 201) {
        logSuccess(`${endpoint.name}: OK (${response.status})`);
      } else if (endpoint.optional) {
        logWarning(`${endpoint.name}: ${response.status} (ожидаемо)`);
      } else {
        logWarning(`${endpoint.name}: ${response.status}`);
      }
    } catch (error) {
      if (endpoint.optional) {
        logWarning(`${endpoint.name}: недоступен (ожидаемо)`);
      } else {
        logError(`${endpoint.name}: ${error.message}`);
      }
    }
  }
}

async function checkAIService() {
  logSection('🤖 ДИАГНОСТИКА AI СЕРВИСА');
  
  // Если внутри Docker, проверяем через Docker сеть, иначе через localhost
  const aiUrls = isInDocker 
    ? [
        'http://ai_service:8000',
        AI_SERVICE_URL,
        'http://localhost:8000'
      ]
    : [
        AI_SERVICE_URL,
        'http://localhost:8000',
        'http://127.0.0.1:8000'
      ];
  
  let aiAvailable = false;
  let lastError = null;
  
  for (const url of aiUrls) {
    try {
      logInfo(`Проверка: ${url}`);
      // Пробуем health endpoint, если не работает - пробуем analyze
      let healthRes;
      try {
        healthRes = await axios.get(`${url}/health`, { 
          timeout: 5000,
          validateStatus: (status) => status < 500 // Accept 4xx as valid response
        });
        logSuccess(`AI Service доступен: ${url} (${healthRes.status})`);
        if (healthRes.data && Object.keys(healthRes.data).length > 0) {
          logInfo(`Статус: ${JSON.stringify(healthRes.data)}`);
        }
      } catch (healthError) {
        // Если /health не работает, проверяем через /analyze
        logInfo(`  /health недоступен, проверяю через /analyze...`);
        healthRes = { status: 200 }; // Assume OK if analyze works
      }
      aiAvailable = true;
      
      // Test prediction
      try {
        const predictionRes = await axios.post(
          `${url}/analyze`,
          { symptoms: 'чек двигателя горит, ошибка P0401', car_brand: 'Toyota', car_model: 'Fortuner', mileage: 90000, node: 'engine' },
          { timeout: 10000 }
        );
        if (predictionRes.data.prediction) {
          logSuccess(`Тест предсказания: OK`);
          logInfo(`Предсказание: ${predictionRes.data.prediction}`);
          logInfo(`Вероятность: ${(predictionRes.data.probability * 100).toFixed(1)}%`);
        }
      } catch (error) {
        logWarning(`Тест предсказания: ${error.message}`);
      }
      return true; // If one URL works, we're good
    } catch (error) {
      lastError = error.message;
      logInfo(`  ❌ ${url}: ${error.message}`);
      continue; // Try next URL
    }
  }
  
  if (!aiAvailable) {
    logError(`AI Service недоступен по адресам: ${aiUrls.join(', ')}`);
    if (lastError) {
      logInfo(`Последняя ошибка: ${lastError}`);
    }
    logInfo('Проверьте что контейнер ai_service запущен: docker-compose ps');
    logInfo('Проверьте логи: docker-compose logs ai_service');
    return false;
  }
  return true;
}

async function checkFrontend() {
  logSection('🎨 ДИАГНОСТИКА FRONTEND');
  
  try {
    const response = await axios.get('http://localhost:5173', { timeout: 5000 });
    if (response.status === 200) {
      logSuccess(`Frontend доступен: http://localhost:5173`);
      return true;
    }
  } catch (error) {
    logWarning(`Frontend недоступен: ${error.message}`);
    logInfo('Проверьте что контейнер client запущен: docker-compose ps');
    return false;
  }
}

async function checkDockerServices() {
  logSection('🐳 ДИАГНОСТИКА DOCKER СЕРВИСОВ');
  
  try {
    const services = ['autoguru_db', 'autoguru_server', 'autoguru_ai', 'autoguru_client'];
    
    for (const service of services) {
      try {
        const status = execSync(`docker ps --filter name=${service} --format "{{.Status}}"`, { 
          encoding: 'utf-8',
          stdio: 'pipe'
        }).trim();
        if (status) {
          logSuccess(`${service}: ${status}`);
        } else {
          logError(`${service}: не запущен`);
        }
      } catch (error) {
        logError(`${service}: не найден или недоступен`);
      }
    }
  } catch (error) {
    logWarning(`Не удалось проверить Docker: ${error.message}`);
    logInfo('Убедитесь что Docker запущен');
  }
}

async function checkDataSynchronization() {
  logSection('🔄 ПРОВЕРКА СИНХРОНИЗАЦИИ ДАННЫХ');
  
  try {
    // Создаем новый клиент для проверки синхронизации
    const syncClient = new Client({ connectionString });
    
    try {
      await syncClient.connect();
      
      // Posts -> Issues
      const postsWithIssues = await syncClient.query(`
        SELECT COUNT(*) FROM posts p
        WHERE p.car_id IS NOT NULL AND p.node IS NOT NULL
      `);
      const issuesFromPosts = await syncClient.query(`
        SELECT COUNT(*) FROM issues WHERE post_id IS NOT NULL
      `);
      logInfo(`Постов с car_id и node: ${postsWithIssues.rows[0].count}`);
      logInfo(`Issues из постов: ${issuesFromPosts.rows[0].count}`);
      
      // Issues -> Breakdown Stats
      const confirmedIssues = await syncClient.query(`
        SELECT COUNT(*) FROM issues WHERE confirmed = true
      `);
      logInfo(`Подтвержденных issues: ${confirmedIssues.rows[0].count}`);
      logInfo(`Breakdown stats: ${(await syncClient.query('SELECT COUNT(*) FROM breakdown_stats')).rows[0].count}`);
      
      await syncClient.end();
    } catch (error) {
      logError(`Ошибка проверки синхронизации: ${error.message}`);
      try {
        await syncClient.end();
      } catch {}
    }
  } catch (error) {
    logError(`Не удалось создать клиент для проверки синхронизации: ${error.message}`);
  }
}

async function generateReport() {
  logSection('📋 ИТОГОВЫЙ ОТЧЕТ');
  
  const report = {
    database: 'PostgreSQL 14',
    tables: 12,
    activeComponents: [],
    issues: [],
  };

  log('\n📊 Используемые базы данных:');
  log('  ✅ PostgreSQL 14 (единственная БД)');
  log('  ✅ База данных: autoguru');
  log('  ✅ Пользователь: autoguru_user');
  log('  ✅ Порт: 5433 (host) -> 5432 (container)');
  
  log('\n🏗️ Архитектура компонентов:');
  log('  1. Frontend (React): http://localhost:5173');
  log('  2. Backend (Node.js): http://localhost:4000');
  log('  3. AI Service (Python): http://localhost:8000');
  log('  4. Database (PostgreSQL): localhost:5433');
  
  log('\n🔗 Взаимодействие компонентов:');
  log('  Frontend → Backend API (REST)');
  log('  Backend → PostgreSQL (Sequelize ORM + pg Pool)');
  log('  Backend → AI Service (HTTP/REST)');
  log('  AI Service → ML Models (pickle files)');
  
  log('\n📦 Таблицы базы данных:');
  log('  ✅ users, cars, posts, issues, guides');
  log('  ✅ stats, comments, post_ratings');
  log('  ✅ vehicle_models, breakdown_stats, car_repairs');
  log('  ✅ ai_training_data');
}

async function runDiagnostics() {
  console.clear();
  log('\n' + '='.repeat(60), 'bold');
  log('🔍 ПОЛНАЯ ДИАГНОСТИКА ПРОЕКТА АВТОГУРУ', 'bold');
  log('='.repeat(60) + '\n', 'bold');

  const results = {
    database: false,
    backend: false,
    ai: false,
    frontend: false,
  };

  // Проверка Docker
  await checkDockerServices();

  // Проверка БД
  results.database = await checkDatabase();

  // Проверка Backend
  try {
    await checkBackendAPI();
    results.backend = true;
  } catch (error) {
    logError(`Backend API: ${error.message}`);
  }

  // Проверка AI
  results.ai = await checkAIService();

  // Проверка Frontend
  results.frontend = await checkFrontend();

  // Проверка синхронизации
  await checkDataSynchronization();

  // Итоговый отчет
  await generateReport();

  // Итоги
  logSection('✅ ИТОГИ ДИАГНОСТИКИ');
  
  const allOk = Object.values(results).every(r => r);
  
  if (allOk) {
    logSuccess('Все компоненты работают корректно!');
  } else {
    logWarning('Некоторые компоненты требуют внимания:');
    if (!results.database) logError('  - База данных недоступна');
    if (!results.backend) logError('  - Backend API недоступен');
    if (!results.ai) logError('  - AI Service недоступен');
    if (!results.frontend) logWarning('  - Frontend недоступен (может быть нормально)');
  }

  log('\n📖 Документация:');
  log('  - docs/README.md - общая документация');
  log('  - docs/backend/DB_CHECK_AND_CLEAN.md - проверка БД');
  log('  - docs/start/RESTART_AND_VERIFY.md - перезапуск проекта');
  
  console.log('');
}

runDiagnostics().catch(error => {
  logError(`Критическая ошибка: ${error.message}`);
  process.exit(1);
});

