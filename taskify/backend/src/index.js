require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const { PrismaClient } = require('@prisma/client');

const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects');
const taskRoutes = require('./routes/tasks');

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true
}));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Taskify API is running' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Lỗi server, vui lòng thử lại' });
});

cron.schedule('0 0 * * *', async () => {
  console.log('Cron: Đang kiểm tra task quá hạn...');
  try {
    const now = new Date();
    await prisma.task.updateMany({
      where: {
        deadline: { lt: now },
        status: { not: 'DONE' },
        isOverdue: false
      },
      data: { isOverdue: true }
    });
    console.log('Cron: Đã cập nhật task quá hạn');
  } catch (err) {
    console.error('Cron error:', err);
  }
});

app.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
