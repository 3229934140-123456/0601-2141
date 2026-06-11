import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { db } from './db/json-db';
import incidentRoutes from './routes/incidentRoutes';
import { errorResponse } from './utils/helpers';

const app = express();
const PORT = process.env.PORT || 3000;

const dataDir = path.join(__dirname, '../data');
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(uploadsDir));

app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

app.get('/', (req: Request, res: Response) => {
  res.json({
    name: '水路运输突发事件处置服务',
    version: '1.0.0',
    description: '供船公司调度系统、港口值班系统和船端应用上报并协同处置险情的后端服务',
    capabilities: [
      '事件登记',
      '位置更新',
      '等级调整',
      '处置任务',
      '资源请求',
      '通知回执',
      '复盘归档'
    ],
    supported_features: [
      '上报碰撞/搁浅/火灾/污染等事件',
      '记录人员伤情与医疗转运',
      '关联多艘船舶与航次信息',
      '维护处置全流程时间线',
      '分派责任人与处置任务',
      '请求拖轮/医疗/消防等应急资源',
      '同步港口航行限制与管制措施',
      '推送等级升级提醒通知',
      '接收现场处置回执与状态',
      '上传现场处置照片',
      '关闭事件与生成复盘摘要',
      '查询历史事件与高级筛选',
      '统计响应时长与关闭率',
      '按水域筛选风险等级分布'
    ],
    docs: {
      health: '/health',
      api_base: '/api/incidents',
      statistics: '/api/incidents/statistics'
    }
  });
});

app.use('/api/incidents', incidentRoutes);

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err);

  if ((err as any).code === 'LIMIT_FILE_SIZE') {
    return errorResponse(res, '文件大小超过限制（最大10MB）', 400);
  }

  if (err.message && err.message.includes('仅支持图片')) {
    return errorResponse(res, err.message, 400);
  }

  if (err.message && err.message.includes('不存在')) {
    return errorResponse(res, err.message, 404);
  }

  return errorResponse(res, err.message || '服务器内部错误', 500);
});

app.use((req: Request, res: Response) => {
  errorResponse(res, `接口不存在: ${req.method} ${req.path}`, 404);
});

async function startServer() {
  try {
    await db.authenticate();
    console.log('JSON数据库加载成功');

    await db.sync();
    console.log('数据存储初始化完成');

    app.listen(PORT, () => {
      console.log('');
      console.log('========================================');
      console.log('  水路运输突发事件处置服务已启动');
      console.log('========================================');
      console.log(`  服务地址: http://localhost:${PORT}`);
      console.log(`  健康检查: http://localhost:${PORT}/health`);
      console.log(`  事件API : http://localhost:${PORT}/api/incidents`);
      console.log(`  统计API : http://localhost:${PORT}/api/incidents/statistics`);
      console.log('========================================');
      console.log('');
    });
  } catch (error) {
    console.error('服务启动失败:', error);
    process.exit(1);
  }
}

startServer();

export default app;
