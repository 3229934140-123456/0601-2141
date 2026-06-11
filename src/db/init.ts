import fs from 'fs';
import path from 'path';
import { db } from './json-db';

const dataDir = path.join(__dirname, '../../data');
const uploadsDir = path.join(__dirname, '../../uploads');

async function initDatabase() {
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
      console.log(`Created data directory: ${dataDir}`);
    }

    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
      console.log(`Created uploads directory: ${uploadsDir}`);
    }

    db.persist();
    console.log('数据库初始化完成！');
    console.log(`数据库文件: ${path.join(dataDir, 'database.json')}`);
  } catch (error) {
    console.error('初始化数据库失败:', error);
    process.exit(1);
  }
}

initDatabase();
