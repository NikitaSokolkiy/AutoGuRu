#!/usr/bin/env node
/**
 * АвтоГуру - Database Seeder
 * Автоматическая загрузка seed-данных в базу данных
 * 
 * Использование:
 *   npm run seed
 *   node src/utils/seed.js
 */

import pg from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// ES modules equivalent of __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const { Client } = pg;

// ANSI colors
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

/**
 * Detect which schema version is in use
 * Priority:
 * 1) DB_SCHEMA_VERSION env override
 * 2) If posts table exists AND cars has column 'transmission' → v2, else v1
 */
async function detectSchemaVersion(client) {
  try {
    // 1) Manual override
    const override = process.env.DB_SCHEMA_VERSION && process.env.DB_SCHEMA_VERSION.trim();
    if (['v1', 'v2', 'v3'].includes(override)) {
      return override;
    }

    const vehicleModelsRes = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_name = 'vehicle_models'
      ) as has_vehicle_models;
    `);

    if (vehicleModelsRes.rows[0].has_vehicle_models) {
      return 'v3';
    }

    // 2) Heuristic detection
    const postsRes = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
          AND table_name = 'posts'
      ) as has_posts_table;
    `);

    if (!postsRes.rows[0].has_posts_table) {
      return 'v1';
    }

    // If posts exist, check for v2-only columns in cars
    const carsColumnRes = await client.query(`
      SELECT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'cars'
          AND column_name = 'transmission'
      ) as has_transmission;
    `);

    return carsColumnRes.rows[0].has_transmission ? 'v2' : 'v1';
  } catch (err) {
    log('⚠️  Не удалось определить версию схемы, используем v3', 'yellow');
    return 'v3';
  }
}

/**
 * Check if seed data already exists
 */
async function checkExistingData(client) {
  try {
    const result = await client.query('SELECT COUNT(*) as count FROM users;');
    return parseInt(result.rows[0].count) > 0;
  } catch (err) {
    return false;
  }
}

/**
 * Get statistics about loaded data
 */
async function getStatistics(client, version) {
  const stats = {};
  
  let tables = ['users', 'cars', 'issues'];

  if (version === 'v1') {
    tables.push('solutions', 'comments');
  } else if (version === 'v2') {
    tables.push('posts', 'guides', 'stats');
  } else if (version === 'v3') {
    tables = tables.concat([
      'posts',
      'guides',
      'stats',
      'vehicle_models',
      'breakdown_stats',
      'car_repairs',
    ]);
  }
  
  for (const table of tables) {
    try {
      const result = await client.query(`SELECT COUNT(*) as count FROM ${table};`);
      stats[table] = parseInt(result.rows[0].count);
    } catch (err) {
      stats[table] = 0;
    }
  }
  
  return stats;
}

/**
 * Run seed SQL file
 */
async function runSQLFile(client, filePath) {
  try {
    log(`\n📄 Чтение файла: ${path.basename(filePath)}`, 'blue');
    const sql = fs.readFileSync(filePath, 'utf-8');
    
    log('💾 Выполнение SQL запросов...', 'blue');
    await client.query(sql);
    
    return true;
  } catch (err) {
    throw new Error(`Ошибка при выполнении SQL файла: ${err.message}`);
  }
}

/**
 * Main seed function
 */
async function runSeed() {
  const startTime = Date.now();
  const client = new Client({
    connectionString: process.env.DATABASE_URL || 'postgres://autoguru_user:autoguru_pass@localhost:5432/autoguru',
  });
  
  log('\n🌱 АвтоГуру - Загрузка seed-данных', 'cyan');
  log('=' .repeat(60), 'cyan');
  
  try {
    // Connect to database
    log('\n📡 Подключение к базе данных...', 'blue');
    await client.connect();
    log('✅ Подключение установлено', 'green');
    
    // Detect schema version
    log('\n🔍 Определение версии схемы...', 'blue');
    const version = await detectSchemaVersion(client);
    log(`✅ Обнаружена версия: ${version}`, 'green');
    
    // Check existing data
    log('\n🔍 Проверка существующих данных...', 'blue');
    const hasData = await checkExistingData(client);
    
    if (hasData) {
      log('⚠️  В базе данных уже есть записи!', 'yellow');
      
      const shouldContinue = process.argv.includes('--force');
      if (!shouldContinue) {
        log('\n💡 Используйте флаг --force для принудительной загрузки:', 'yellow');
        log('   npm run seed -- --force', 'yellow');
        log('\n💡 Или сначала очистите данные:', 'yellow');
        log('   npm run seed:clean', 'yellow');
        return;
      }
      
      log('⚡ Флаг --force обнаружен, продолжаем загрузку...', 'yellow');
    } else {
      log('✅ База данных пуста, начинаем загрузку...', 'green');
    }
    
    // Determine seed file path
    const seedFileMap = {
      v1: path.resolve(__dirname, '../../../db/seed/seed_data.sql'),
      v2: path.resolve(__dirname, '../../../db/seed/seed_data_v2.sql'),
      v3: path.resolve(__dirname, '../../../db/seed/seed_data_v3.sql'),
    };

    const seedFile = seedFileMap[version];
    
    if (!fs.existsSync(seedFile)) {
      throw new Error(`Файл seed данных не найден: ${seedFile}`);
    }
    
    // Load seed data
    log('\n📥 Загрузка seed-данных...', 'blue');
    await runSQLFile(client, seedFile);
    log('✅ Seed-данные успешно загружены!', 'green');
    
    // Show statistics
    log('\n📊 Статистика загруженных данных:', 'cyan');
    const stats = await getStatistics(client, version);
    
    for (const [table, count] of Object.entries(stats)) {
      log(`   ${table.padEnd(20)} ${count} записей`, 'cyan');
    }
    
    // Show test users
    log('\n👤 Тестовые пользователи:', 'cyan');
    const users = await client.query('SELECT email, role FROM users ORDER BY id LIMIT 5;');
    users.rows.forEach(user => {
      log(`   ${user.email.padEnd(35)} [${user.role}]`, 'cyan');
    });
    
    log('\n🔐 Пароль для всех пользователей: password123', 'yellow');
    
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
    log(`\n✨ Готово за ${elapsed}с`, 'green');
    log('\n🚀 Теперь можно запустить сервер:', 'cyan');
    log('   npm run dev\n', 'cyan');
    
  } catch (err) {
    log('\n❌ Ошибка при загрузке seed-данных:', 'red');
    log(`   ${err.message}`, 'red');
    
    if (process.env.DEBUG) {
      log('\n📋 Стек ошибки:', 'red');
      console.error(err.stack);
    }
    
    process.exit(1);
  } finally {
    await client.end();
  }
}

/**
 * Clean all data from database
 */
async function cleanData() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL || 'postgres://autoguru_user:autoguru_pass@localhost:5432/autoguru',
  });
  
  log('\n🧹 АвтоГуру - Очистка данных', 'cyan');
  log('=' .repeat(60), 'cyan');
  
  try {
    log('\n📡 Подключение к базе данных...', 'blue');
    await client.connect();
    log('✅ Подключение установлено', 'green');
    
    // Detect schema version
    const version = await detectSchemaVersion(client);
    log(`\n🔍 Версия схемы: ${version}`, 'blue');
    
    // Confirm deletion
    if (!process.argv.includes('--yes')) {
      log('\n⚠️  Это удалит ВСЕ данные из базы данных!', 'red');
      log('   Используйте флаг --yes для подтверждения:', 'yellow');
      log('   npm run seed:clean -- --yes', 'yellow');
      return;
    }
    
    log('\n🗑️  Удаление данных...', 'blue');
    
    if (version === 'v3') {
      await client.query(`
        TRUNCATE TABLE 
          car_repairs,
          breakdown_stats,
          vehicle_models,
          ai_training_data, 
          post_ratings, 
          comments, 
          stats, 
          guides, 
          issues, 
          posts, 
          cars, 
          users 
        RESTART IDENTITY CASCADE;
      `);
    } else if (version === 'v2') {
      await client.query(`
        TRUNCATE TABLE 
          ai_training_data, 
          post_ratings, 
          comments, 
          stats, 
          guides, 
          issues, 
          posts, 
          cars, 
          users 
        RESTART IDENTITY CASCADE;
      `);
    } else {
      await client.query(`
        TRUNCATE TABLE 
          user_votes,
          issue_tags,
          tags,
          ai_predictions,
          comments,
          solutions,
          issues,
          cars,
          users
        RESTART IDENTITY CASCADE;
      `);
    }
    
    log('✅ Все данные успешно удалены!', 'green');
    log('\n💡 Теперь можно загрузить новые данные:', 'yellow');
    log('   npm run seed\n', 'yellow');
    
  } catch (err) {
    log('\n❌ Ошибка при очистке данных:', 'red');
    log(`   ${err.message}`, 'red');
    process.exit(1);
  } finally {
    await client.end();
  }
}

// Parse command
const command = process.argv[2];

if (command === 'clean') {
  cleanData();
} else {
  runSeed();
}
