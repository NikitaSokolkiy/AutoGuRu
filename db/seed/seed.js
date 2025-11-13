#!/usr/bin/env node
/**
 * АвтоГуру - Seed Script
 * Автоматическая загрузка тестовых данных в базу данных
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
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// Database connection pool
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://autoguru_user:autoguru_pass@localhost:5432/autoguru',
});

// ANSI colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

/**
 * Log colored message to console
 */
function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

/**
 * Check which schema version is currently in use
 */
async function detectSchemaVersion() {
  try {
    const result = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'posts'
      ) as has_posts_table;
    `);
    
    return result.rows[0].has_posts_table ? 'v2' : 'v1';
  } catch (err) {
    log('⚠️  Не удалось определить версию схемы, используем v2 по умолчанию', 'yellow');
    return 'v2';
  }
}

/**
 * Check if seed data already exists
 */
async function checkExistingData() {
  try {
    const result = await pool.query('SELECT COUNT(*) as count FROM users;');
    return parseInt(result.rows[0].count) > 0;
  } catch (err) {
    return false;
  }
}

/**
 * Run SQL file
 */
async function runSQLFile(filePath) {
  try {
    const sql = fs.readFileSync(filePath, 'utf8');
    await pool.query(sql);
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
  
  log('\n🌱 АвтоГуру - Загрузка seed-данных', 'cyan');
  log('=' .repeat(50), 'cyan');
  
  try {
    // Check connection
    log('\n📡 Проверка подключения к базе данных...', 'blue');
    await pool.query('SELECT NOW()');
    log('✅ Подключение установлено', 'green');
    
    // Detect schema version
    log('\n🔍 Определение версии схемы...', 'blue');
    const version = await detectSchemaVersion();
    log(`✅ Обнаружена версия: ${version}`, 'green');
    
    // Check existing data
    log('\n🔍 Проверка существующих данных...', 'blue');
    const hasData = await checkExistingData();
    
    if (hasData) {
      log('⚠️  В базе данных уже есть записи!', 'yellow');
      log('   Для повторной загрузки сначала очистите данные:', 'yellow');
      log('   npm run seed:clean', 'yellow');
      
      const shouldContinue = process.argv.includes('--force');
      if (!shouldContinue) {
        log('\n💡 Используйте флаг --force для принудительной загрузки', 'yellow');
        await pool.end();
        return;
      }
      log('\n⚡ Флаг --force обнаружен, продолжаем загрузку...', 'yellow');
    }
    
    // Load appropriate seed file
    log('\n📥 Загрузка seed-данных...', 'blue');
    
    const seedFile = version === 'v2' 
      ? path.resolve(__dirname, 'seed_data_v2.sql')
      : path.resolve(__dirname, 'seed_data.sql');
    
    if (!fs.existsSync(seedFile)) {
      throw new Error(`Файл seed данных не найден: ${seedFile}`);
    }
    
    log(`   Файл: ${path.basename(seedFile)}`, 'blue');
    
    await runSQLFile(seedFile);
    
    log('✅ Seed-данные успешно загружены!', 'green');
    
    // Show statistics
    log('\n📊 Статистика загруженных данных:', 'cyan');
    
    const tables = ['users', 'cars', 'posts', 'issues', 'guides', 'stats'];
    
    for (const table of tables) {
      try {
        const result = await pool.query(`SELECT COUNT(*) as count FROM ${table};`);
        const count = result.rows[0].count;
        log(`   ${table.padEnd(15)} ${count} записей`, 'cyan');
      } catch (err) {
        // Table might not exist in v1 schema
      }
    }
    
    // Show test users
    log('\n👤 Тестовые пользователи:', 'cyan');
    const users = await pool.query('SELECT email, role FROM users ORDER BY id LIMIT 5;');
    users.rows.forEach(user => {
      log(`   ${user.email.padEnd(30)} [${user.role}]`, 'cyan');
    });
    
    log('\n🔐 Пароль для всех пользователей: password123', 'yellow');
    
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
    log(`\n✨ Готово за ${elapsed}с\n`, 'green');
    
  } catch (err) {
    log('\n❌ Ошибка при загрузке seed-данных:', 'red');
    log(`   ${err.message}`, 'red');
    
    if (err.stack) {
      log('\n📋 Стек ошибки:', 'red');
      console.error(err.stack);
    }
    
    process.exit(1);
  } finally {
    await pool.end();
  }
}

/**
 * Clean all data from database
 */
async function cleanData() {
  log('\n🧹 АвтоГуру - Очистка данных', 'cyan');
  log('=' .repeat(50), 'cyan');
  
  try {
    log('\n📡 Подключение к базе данных...', 'blue');
    await pool.query('SELECT NOW()');
    log('✅ Подключение установлено', 'green');
    
    // Detect schema version
    const version = await detectSchemaVersion();
    log(`\n🔍 Версия схемы: ${version}`, 'blue');
    
    // Confirm deletion
    if (!process.argv.includes('--yes')) {
      log('\n⚠️  Это удалит ВСЕ данные из базы данных!', 'red');
      log('   Используйте флаг --yes для подтверждения', 'yellow');
      await pool.end();
      return;
    }
    
    log('\n🗑️  Удаление данных...', 'blue');
    
    if (version === 'v2') {
      await pool.query(`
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
      await pool.query(`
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
    log('\n💡 Теперь можно загрузить новые данные: npm run seed\n', 'yellow');
    
  } catch (err) {
    log('\n❌ Ошибка при очистке данных:', 'red');
    log(`   ${err.message}`, 'red');
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Parse command line arguments
const command = process.argv[2];

if (command === 'clean') {
  cleanData();
} else {
  runSeed();
}

