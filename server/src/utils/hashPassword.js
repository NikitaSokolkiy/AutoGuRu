#!/usr/bin/env node
/**
 * Утилита для генерации bcrypt хэшей паролей
 * Используется для создания seed-данных
 * 
 * Использование:
 *   node src/utils/hashPassword.js <password>
 *   node src/utils/hashPassword.js password123
 */

import bcrypt from 'bcrypt';

const SALT_ROUNDS = 10;

async function hashPassword(password) {
  if (!password) {
    console.error('❌ Ошибка: Не указан пароль');
    console.log('\nИспользование:');
    console.log('  node src/utils/hashPassword.js <password>');
    console.log('\nПример:');
    console.log('  node src/utils/hashPassword.js password123');
    process.exit(1);
  }

  try {
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    
    console.log('\n🔐 Хэширование пароля');
    console.log('='.repeat(60));
    console.log(`\n📝 Исходный пароль: ${password}`);
    console.log(`🔑 Bcrypt хэш:      ${hash}`);
    console.log(`\n💡 Количество раундов: ${SALT_ROUNDS}`);
    
    console.log('\n📋 Готовый SQL для INSERT:');
    console.log(`'${hash}'`);
    
    console.log('\n✅ Готово!\n');
  } catch (err) {
    console.error('❌ Ошибка при хэшировании:', err.message);
    process.exit(1);
  }
}

// Получить пароль из аргументов командной строки
const password = process.argv[2];
hashPassword(password);

