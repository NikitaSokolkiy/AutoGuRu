/**
 * Конфигурация подключения к PostgreSQL
 * Используется пул соединений для оптимальной работы с БД
 */

import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

/**
 * Пул соединений с PostgreSQL
 */
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20, // Максимальное количество клиентов в пуле
  idleTimeoutMillis: 30000, // Время ожидания перед закрытием неиспользуемого соединения
  connectionTimeoutMillis: 2000, // Время ожидания подключения
});

/**
 * Обработчики событий пула
 */
pool.on('connect', () => {
  console.log('✅ Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('❌ Unexpected database error:', err);
  process.exit(-1);
});

/**
 * Функция для проверки подключения к БД
 */
export async function testConnection() {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    client.release();
    console.log('✅ Database connection test successful');
    return { success: true, timestamp: result.rows[0].now };
  } catch (err) {
    console.error('❌ Database connection test failed:', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Graceful shutdown - закрытие всех соединений
 */
export async function closePool() {
  try {
    await pool.end();
    console.log('🔌 Database pool closed');
  } catch (err) {
    console.error('❌ Error closing database pool:', err);
  }
}

export default pool;

