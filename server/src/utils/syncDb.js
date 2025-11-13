#!/usr/bin/env node
/**
 * Database Sync Utility
 * Утилита для синхронизации схемы базы данных с моделями Sequelize
 * 
 * Использование:
 *   npm run sync-db
 *   npm run sync-db -- --force  (пересоздать таблицы)
 *   npm run sync-db -- --alter  (изменить таблицы)
 */

import { initDB, closeDB, sequelize } from '../models/index.js';
import { logger } from './logger.js';

const args = process.argv.slice(2);
const forceSync = args.includes('--force');
const alterSync = args.includes('--alter');

async function syncDatabase() {
  logger.info('\n' + '='.repeat(60));
  logger.info('🔄 АвтоГуру - Database Synchronization');
  logger.info('='.repeat(60) + '\n');

  if (forceSync) {
    logger.warning('⚠️  FORCE MODE: All data will be DELETED!');
    logger.warning('   Are you sure? Press Ctrl+C to cancel...\n');
    await new Promise(resolve => setTimeout(resolve, 3000));
  }

  if (alterSync) {
    logger.info('🔧 ALTER MODE: Tables will be modified to match models\n');
  }

  try {
    // Инициализация с опциями
    await initDB({
      force: forceSync,
      alter: alterSync,
    });

    // Вывод информации о таблицах
    logger.info('\n📋 Database Tables:');
    const tables = await sequelize.getQueryInterface().showAllTables();
    tables.forEach((table, index) => {
      logger.info(`   ${index + 1}. ${table}`);
    });

    logger.success('\n✅ Database synchronization completed!\n');
    
    if (!forceSync && !alterSync) {
      logger.info('💡 Tip: Use --alter to update existing tables');
      logger.info('   npm run sync-db -- --alter\n');
    }

  } catch (err) {
    logger.error('\n❌ Database synchronization failed!');
    logger.error(`   ${err.message}\n`);
    
    if (err.message.includes('does not exist')) {
      logger.info('💡 Tip: Create database first:');
      logger.info('   createdb autoguru\n');
    }
    
    process.exit(1);
  } finally {
    await closeDB();
  }
}

// Запуск
syncDatabase();

