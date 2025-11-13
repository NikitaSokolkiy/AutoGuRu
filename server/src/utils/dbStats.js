#!/usr/bin/env node
/**
 * Утилита для просмотра статистики базы данных
 * 
 * Использование:
 *   node src/utils/dbStats.js
 *   npm run db:stats
 */

import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const { Client } = pg;

// ANSI colors
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  yellow: '\x1b[33m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function getTableStats(client, tableName) {
  try {
    const result = await client.query(`SELECT COUNT(*) as count FROM ${tableName};`);
    return parseInt(result.rows[0].count);
  } catch (err) {
    return null;
  }
}

async function showStats() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL || 'postgres://autoguru_user:autoguru_pass@localhost:5432/autoguru',
  });

  try {
    log('\n📊 Статистика базы данных "АвтоГуру"\n', 'cyan');
    await client.connect();

    const tables = [
      { name: 'users', icon: '👥', label: 'Пользователи' },
      { name: 'cars', icon: '🚗', label: 'Автомобили' },
      { name: 'posts', icon: '📝', label: 'Посты' },
      { name: 'issues', icon: '⚙️', label: 'Поломки' },
      { name: 'guides', icon: '📘', label: 'Руководства' },
      { name: 'stats', icon: '📊', label: 'Статистика' },
      { name: 'comments', icon: '💬', label: 'Комментарии' },
      { name: 'post_ratings', icon: '⭐', label: 'Оценки постов' },
      { name: 'ai_training_data', icon: '🤖', label: 'AI Training Data' },
    ];

    let totalRecords = 0;

    for (const table of tables) {
      const count = await getTableStats(client, table.name);
      if (count !== null) {
        const countStr = count.toString().padStart(6);
        log(`${table.icon} ${table.label.padEnd(20)} ${countStr} записей`, 'cyan');
        totalRecords += count;
      }
    }

    log('\n' + '='.repeat(50), 'cyan');
    log(`📈 Всего записей: ${totalRecords}`, 'green');

    // Получить информацию о последних постах
    log('\n📝 Последние посты:\n', 'blue');
    const postsResult = await client.query(`
      SELECT p.id, p.title, u.name as author, p.created_at
      FROM posts p
      JOIN users u ON p.author_id = u.id
      ORDER BY p.created_at DESC
      LIMIT 5;
    `);

    if (postsResult.rows.length > 0) {
      postsResult.rows.forEach((post, index) => {
        const date = new Date(post.created_at).toLocaleDateString('ru-RU');
        log(`  ${index + 1}. ${post.title}`, 'cyan');
        log(`     Автор: ${post.author} | Дата: ${date}`, 'yellow');
      });
    } else {
      log('  Нет постов в базе данных', 'yellow');
    }

    // Получить информацию о пользователях
    log('\n👥 Пользователи по ролям:\n', 'blue');
    const usersResult = await client.query(`
      SELECT role, COUNT(*) as count
      FROM users
      GROUP BY role
      ORDER BY count DESC;
    `);

    if (usersResult.rows.length > 0) {
      usersResult.rows.forEach(row => {
        log(`  ${row.role.padEnd(10)} ${row.count} чел.`, 'cyan');
      });
    }

    // Топ брендов
    log('\n🚗 Топ-5 брендов автомобилей:\n', 'blue');
    const brandsResult = await client.query(`
      SELECT brand, COUNT(*) as count
      FROM cars
      GROUP BY brand
      ORDER BY count DESC
      LIMIT 5;
    `);

    if (brandsResult.rows.length > 0) {
      brandsResult.rows.forEach((row, index) => {
        log(`  ${index + 1}. ${row.brand.padEnd(15)} ${row.count} авто`, 'cyan');
      });
    }

    // Популярные узлы
    log('\n⚙️ Популярные узлы с проблемами:\n', 'blue');
    const nodesResult = await client.query(`
      SELECT node, COUNT(*) as count
      FROM posts
      WHERE node IS NOT NULL
      GROUP BY node
      ORDER BY count DESC
      LIMIT 5;
    `);

    if (nodesResult.rows.length > 0) {
      nodesResult.rows.forEach((row, index) => {
        log(`  ${index + 1}. ${row.node.padEnd(15)} ${row.count} постов`, 'cyan');
      });
    }

    log('\n✅ Готово!\n', 'green');

  } catch (err) {
    log('\n❌ Ошибка при получении статистики:', 'yellow');
    log(`   ${err.message}\n`, 'yellow');
    
    if (err.message.includes('does not exist')) {
      log('💡 Подсказка: Возможно, база данных пуста или миграции не применены.', 'yellow');
      log('   Выполните: psql -U autoguru_user -d autoguru -f db/migrations/002_refactor_schema.sql\n', 'yellow');
    }
    
    process.exit(1);
  } finally {
    await client.end();
  }
}

showStats();

