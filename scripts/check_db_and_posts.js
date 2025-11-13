import { fileURLToPath } from 'url';
import path from 'path';
import { createRequire } from 'module';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const serverPath = path.resolve(__dirname, '../server');
const requireFromServer = createRequire(path.join(serverPath, 'package.json'));
const { Client } = requireFromServer('pg');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const client = new Client({
  connectionString: process.env.DATABASE_URL || 'postgres://autoguru_user:autoguru_pass@localhost:5433/autoguru',
});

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
    console.log(tablesRes.rows.map(r => `  - ${r.table_name}`).join('\n'));
    console.log('');

    // 2. Проверка неиспользуемых таблиц (старая схема)
    const oldTables = ['solutions', 'ai_predictions', 'tags', 'issue_tags', 'user_votes'];
    console.log('🔍 ПРОВЕРКА НЕИСПОЛЬЗУЕМЫХ ТАБЛИЦ:');
    for (const table of oldTables) {
      const exists = tablesRes.rows.some(r => r.table_name === table);
      if (exists) {
        const count = await client.query(`SELECT COUNT(*) FROM ${table}`);
        console.log(`  ⚠️  ${table}: существует (${count.rows[0].count} записей) - НЕ ИСПОЛЬЗУЕТСЯ`);
      }
    }
    console.log('');

    // 3. Проверка постов на ошибки
    console.log('📝 ПРОВЕРКА ПОСТОВ НА ОШИБКИ:');
    const postsRes = await client.query(`
      SELECT id, title, body, node, symptoms, created_at
      FROM posts
      ORDER BY created_at DESC
      LIMIT 20;
    `);
    
    const errors = [];
    for (const post of postsRes.rows) {
      const issues = [];
      
      // Проверка пустых полей
      if (!post.title || post.title.trim().length < 5) {
        issues.push('Короткий или пустой заголовок');
      }
      
      // Проверка на специальные символы
      if (post.title && /[<>{}]/.test(post.title)) {
        issues.push('HTML-теги в заголовке');
      }
      
      // Проверка body
      if (post.body && post.body.length > 10000) {
        issues.push('Слишком длинный текст');
      }
      
      if (issues.length > 0) {
        errors.push({
          id: post.id,
          title: post.title?.substring(0, 50),
          issues,
        });
      }
    }
    
    if (errors.length === 0) {
      console.log('  ✅ Ошибок не найдено');
    } else {
      console.log(`  ⚠️  Найдено ${errors.length} постов с проблемами:`);
      errors.forEach(e => {
        console.log(`    - Пост #${e.id}: ${e.title}`);
        e.issues.forEach(i => console.log(`      • ${i}`));
      });
    }
    console.log('');

    // 4. Проверка синхронизации
    console.log('🔄 ПРОВЕРКА СИНХРОНИЗАЦИИ:');
    const issuesRes = await client.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE confirmed = true) as confirmed,
        COUNT(*) FILTER (WHERE post_id IS NOT NULL) as from_posts
      FROM issues;
    `);
    const stats = issuesRes.rows[0];
    console.log(`  Issues всего: ${stats.total}`);
    console.log(`  Issues подтверждено: ${stats.confirmed}`);
    console.log(`  Issues из постов: ${stats.from_posts}`);
    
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
        AND NOT EXISTS (
          SELECT 1 FROM issues i WHERE i.post_id = p.id
        );
    `);
    console.log(`  Постов без issues: ${postsWithoutIssues.rows[0].count}`);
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
        (SELECT COUNT(*) FROM car_repairs) as car_repairs;
    `);
    const data = statsQuery.rows[0];
    console.log(`  Users: ${data.users}`);
    console.log(`  Cars: ${data.cars}`);
    console.log(`  Posts: ${data.posts}`);
    console.log(`  Issues: ${data.issues}`);
    console.log(`  Breakdown Stats: ${data.breakdown_stats}`);
    console.log(`  Vehicle Models: ${data.vehicle_models}`);
    console.log(`  Car Repairs: ${data.car_repairs}`);

    await client.end();
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    process.exit(1);
  }
}

checkDatabase();
