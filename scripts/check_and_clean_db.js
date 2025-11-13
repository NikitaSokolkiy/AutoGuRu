#!/usr/bin/env node
/**
 * Скрипт для проверки БД, постов и синхронизации
 * Проверяет:
 * - Все таблицы в БД
 * - Неиспользуемые таблицы (старая схема)
 * - Ошибки в текстах постов
 * - Синхронизацию posts -> issues -> breakdown_stats
 */

import { fileURLToPath } from 'url';
import path from 'path';
import { createRequire } from 'module';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const serverPath = path.resolve(__dirname, '../server');
const serverPackageJson = path.join(serverPath, 'package.json');

if (!existsSync(serverPackageJson)) {
  console.error('❌ Ошибка: server/package.json не найден!');
  console.error('   Запустите скрипт из директории server:');
  console.error('   cd server && npm install && npm run db:check');
  process.exit(1);
}

const requireFromServer = createRequire(serverPackageJson);
const pg = requireFromServer('pg');
const dotenv = requireFromServer('dotenv');

const { Client } = pg;

// Загружаем .env из корня проекта
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Определяем строку подключения
// Если DATABASE_URL содержит 'db:' (Docker), заменяем на localhost для локального запуска
let connectionString = process.env.DATABASE_URL || 'postgres://autoguru_user:autoguru_pass@localhost:5433/autoguru';

// Если запускаем локально и в DATABASE_URL указан хост 'db', заменяем на localhost
if (connectionString.includes('@db:')) {
  connectionString = connectionString.replace('@db:', '@localhost:');
}

// Если нет порта, добавляем 5433 для локального подключения
if (!connectionString.includes(':5432') && !connectionString.includes(':5433')) {
  connectionString = connectionString.replace('@localhost/', '@localhost:5433/');
}

const client = new Client({
  connectionString,
});

const USED_TABLES = [
  'users', 'cars', 'posts', 'issues', 'guides', 'stats',
  'comments', 'post_ratings', 'ai_training_data',
  'vehicle_models', 'breakdown_stats', 'car_repairs'
];

const OLD_UNUSED_TABLES = [
  'solutions', 'ai_predictions', 'tags', 'issue_tags', 'user_votes'
];

async function checkDatabase() {
  try {
    await client.connect();
    console.log('✅ Подключение к БД установлено\n');

    // 1. Проверка всех таблиц
    console.log('📊 СПИСОК ВСЕХ ТАБЛИЦ В БД:');
    const tablesRes = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);
    const allTables = tablesRes.rows.map(r => r.table_name);
    allTables.forEach(t => console.log(`  - ${t}`));
    console.log('');

    // 2. Проверка неиспользуемых таблиц (старая схема)
    console.log('🔍 ПРОВЕРКА НЕИСПОЛЬЗУЕМЫХ ТАБЛИЦ:');
    const unusedTables = [];
    for (const table of OLD_UNUSED_TABLES) {
      if (allTables.includes(table)) {
        const count = await client.query(`SELECT COUNT(*) FROM ${table}`);
        const countNum = parseInt(count.rows[0].count);
        console.log(`  ⚠️  ${table}: существует (${countNum} записей) - НЕ ИСПОЛЬЗУЕТСЯ`);
        if (countNum === 0) {
          unusedTables.push(table);
        }
      }
    }
    if (unusedTables.length > 0) {
      console.log(`\n  💡 Пустые неиспользуемые таблицы для удаления: ${unusedTables.join(', ')}`);
    }
    console.log('');

    // 3. Проверка постов на ошибки
    console.log('📝 ПРОВЕРКА ПОСТОВ НА ОШИБКИ:');
    const postsRes = await client.query(`
      SELECT id, title, body, node, symptoms, created_at
      FROM posts
      ORDER BY created_at DESC
      LIMIT 50;
    `);
    
    const errors = [];
    const warnings = [];
    
    for (const post of postsRes.rows) {
      const issues = [];
      
      // Проверка пустых полей
      if (!post.title || post.title.trim().length < 5) {
        issues.push('Короткий или пустой заголовок');
      }
      
      // Проверка на HTML-теги
      if (post.title && /<[^>]+>/.test(post.title)) {
        issues.push('HTML-теги в заголовке');
      }
      if (post.body && /<[^>]+>/.test(post.body)) {
        issues.push('HTML-теги в тексте');
      }
      
      // Проверка длины
      if (post.title && post.title.length > 500) {
        warnings.push('Очень длинный заголовок');
      }
      if (post.body && post.body.length > 10000) {
        warnings.push('Очень длинный текст');
      }
      
      // Проверка на спецсимволы
      if (post.title && /[<>{}]/.test(post.title)) {
        issues.push('Подозрительные символы в заголовке');
      }
      
      // Проверка на смешанные латинские/кириллические символы (опечатки)
      if (post.title && /[А-Яа-я]*[A-Za-z][А-Яа-я]*/.test(post.title)) {
        const matches = post.title.match(/[А-Яа-я]*[A-Za-z][А-Яа-я]*/g);
        if (matches && matches.some(m => m.toLowerCase().includes('biение'))) {
          issues.push(`Опечатка: "${matches.find(m => m.toLowerCase().includes('biение'))}" вместо "Биение"`);
        }
      }
      if (post.body && /[А-Яа-я]*[A-Za-z][А-Яа-я]*/.test(post.body)) {
        const matches = post.body.match(/[А-Яа-я]*[A-Za-z][А-Яа-я]*/g);
        if (matches && matches.some(m => m.toLowerCase().includes('biение'))) {
          issues.push(`Опечатка: "${matches.find(m => m.toLowerCase().includes('biение'))}" вместо "Биение"`);
        }
      }
      
      // Проверка орфографии (простые проверки)
      const commonTypos = {
        'Toyota': /toyota|TOYOTA/g,
        'Hyundai': /hyundai|HYUNDAI/g,
        'Volkswagen': /volkswagen|VOLKSWAGEN/g,
      };
      
      if (issues.length > 0) {
        errors.push({
          id: post.id,
          title: post.title?.substring(0, 50),
          issues,
        });
      }
    }
    
    if (errors.length === 0 && warnings.length === 0) {
      console.log('  ✅ Ошибок не найдено');
    } else {
      if (errors.length > 0) {
        console.log(`  ⚠️  Найдено ${errors.length} постов с проблемами:`);
        errors.slice(0, 10).forEach(e => {
          console.log(`    - Пост #${e.id}: ${e.title || '(без заголовка)'}`);
          e.issues.forEach(i => console.log(`      • ${i}`));
        });
        if (errors.length > 10) {
          console.log(`    ... и еще ${errors.length - 10} постов`);
        }
      }
      if (warnings.length > 0) {
        console.log(`  ⚠️  Предупреждений: ${warnings.length}`);
      }
    }
    console.log('');

    // 4. Проверка синхронизации
    console.log('🔄 ПРОВЕРКА СИНХРОНИЗАЦИИ:');
    
    // Issues
    const issuesStats = await client.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE confirmed = true) as confirmed,
        COUNT(*) FILTER (WHERE post_id IS NOT NULL) as from_posts
      FROM issues;
    `);
    const stats = issuesStats.rows[0];
    console.log(`  Issues всего: ${stats.total}`);
    console.log(`  Issues подтверждено: ${stats.confirmed}`);
    console.log(`  Issues из постов: ${stats.from_posts}`);
    
    // Breakdown stats
    const breakdownStatsRes = await client.query(`
      SELECT COUNT(*) FROM breakdown_stats;
    `);
    console.log(`  Breakdown stats: ${breakdownStatsRes.rows[0].count}`);
    
    // Проверка связи posts -> issues
    const postsWithoutIssues = await client.query(`
      SELECT COUNT(*) 
      FROM posts p
      WHERE p.car_id IS NOT NULL 
        AND p.node IS NOT NULL
        AND p.is_moderated = true
        AND NOT EXISTS (
          SELECT 1 FROM issues i WHERE i.post_id = p.id
        );
    `);
    const postsWithoutIssuesCount = parseInt(postsWithoutIssues.rows[0].count);
    console.log(`  Одобренных постов без issues: ${postsWithoutIssuesCount}`);
    
    if (postsWithoutIssuesCount > 0) {
      console.log('  ⚠️  Есть посты, которые нужно синхронизировать!');
    }
    
    // Проверка связи issues -> breakdown_stats
    const confirmedIssuesWithoutStats = await client.query(`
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
    const confirmedWithoutStats = parseInt(confirmedIssuesWithoutStats.rows[0].count);
    console.log(`  Подтвержденных issues без breakdown_stats: ${confirmedWithoutStats}`);
    
    if (confirmedWithoutStats > 0) {
      console.log('  ⚠️  Нужна синхронизация breakdown_stats!');
      console.log('  💡 Запустите: POST /api/admin/sync-breakdown-stats');
    }
    
    console.log('');

    // 5. Статистика данных
    console.log('📈 СТАТИСТИКА ДАННЫХ:');
    const statsQuery = await client.query(`
      SELECT 
        (SELECT COUNT(*) FROM users) as users,
        (SELECT COUNT(*) FROM cars) as cars,
        (SELECT COUNT(*) FROM posts) as posts,
        (SELECT COUNT(*) FROM issues) as issues,
        (SELECT COUNT(*) FROM breakdown_stats) as breakdown_stats,
        (SELECT COUNT(*) FROM vehicle_models) as vehicle_models,
        (SELECT COUNT(*) FROM car_repairs) as car_repairs,
        (SELECT COUNT(*) FROM comments) as comments,
        (SELECT COUNT(*) FROM guides) as guides;
    `);
    const data = statsQuery.rows[0];
    console.log(`  Users: ${data.users}`);
    console.log(`  Cars: ${data.cars}`);
    console.log(`  Posts: ${data.posts}`);
    console.log(`  Issues: ${data.issues}`);
    console.log(`  Breakdown Stats: ${data.breakdown_stats}`);
    console.log(`  Vehicle Models: ${data.vehicle_models}`);
    console.log(`  Car Repairs: ${data.car_repairs}`);
    console.log(`  Comments: ${data.comments}`);
    console.log(`  Guides: ${data.guides}`);

    // 6. Рекомендации
    console.log('\n💡 РЕКОМЕНДАЦИИ:');
    if (unusedTables.length > 0) {
      console.log(`  1. Удалить пустые неиспользуемые таблицы: ${unusedTables.join(', ')}`);
    }
    if (postsWithoutIssuesCount > 0) {
      console.log(`  2. Синхронизировать ${postsWithoutIssuesCount} постов с issues`);
    }
    if (confirmedWithoutStats > 0) {
      console.log(`  3. Запустить синхронизацию breakdown_stats (${confirmedWithoutStats} issues)`);
    }
    if (errors.length === 0 && unusedTables.length === 0 && postsWithoutIssuesCount === 0 && confirmedWithoutStats === 0) {
      console.log('  ✅ Все в порядке!');
    }

    await client.end();
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

checkDatabase();

