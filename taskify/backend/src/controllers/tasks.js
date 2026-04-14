const { validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const taskInclude = {
  subTasks: { include: { assignee: { select: { id: true, name: true } } } },
  assignee: { select: { id: true, name: true } },
  project: { select: { id: true, name: true } }
};

const calcProgress = (subTasks) => {
  if (!subTasks || subTasks.length === 0) return 0;
  const done = subTasks.filter(t => t.status === 'DONE').length;
  return Math.round((done / subTasks.length) * 100);
};

const checkOverdue = (deadline, status) => {
  if (!deadline || status === 'DONE') return false;
  return new Date(deadline) < new Date();
};

const getAll = async (req, res) => {
  try {
    const { status, priority, projectId, startDate, endDate, parentId } = req.query;
    const where = {
      assigneeId: req.userId,
      parentId: parentId ? Number(parentId) : null
    };
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (projectId) where.projectId = Number(projectId);
    if (startDate || endDate) {
      where.deadline = {};
      if (startDate) where.deadline.gte = new Date(startDate);
      if (endDate) where.deadline.lte = new Date(endDate);
    }

    const tasks = await prisma.task.findMany({
      where,
      include: taskInclude,
      orderBy: [{ isOverdue: 'desc' }, { priority: 'desc' }, { createdAt: 'desc' }]
    });

    const tasksWithProgress = tasks.map(t => ({
      ...t,
      progress: calcProgress(t.subTasks),
      isOverdue: checkOverdue(t.deadline, t.status)
    }));

    res.json(tasksWithProgress);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Lỗi server' });
  }
};

const getOne = async (req, res) => {
  try {
    const task = await prisma.task.findFirst({
      where: { id: Number(req.params.id), assigneeId: req.userId },
      include: taskInclude
    });
    if (!task) return res.status(404).json({ error: 'Không tìm thấy task' });
    res.json({ ...task, progress: calcProgress(task.subTasks) });
  } catch (err) {
    res.status(500).json({ error: 'Lỗi server' });
  }
};

const create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { title, description, priority, deadline, projectId, parentId } = req.body;

  if (parentId) {
    const parent = await prisma.task.findFirst({ where: { id: Number(parentId) } });
    if (!parent) return res.status(400).json({ error: 'Task cha không tồn tại' });
    if (parent.parentId) return res.status(400).json({ error: 'Chỉ cho phép tối đa 2 tầng sub-task' });
  }

  try {
    const task = await prisma.task.create({
      data: {
        title,
        description,
        priority: priority || 'MEDIUM',
        deadline: deadline ? new Date(deadline) : null,
        projectId: projectId ? Number(projectId) : null,
        parentId: parentId ? Number(parentId) : null,
        assigneeId: req.userId
      },
      include: taskInclude
    });
    res.status(201).json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Lỗi server' });
  }
};

const update = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { title, description, priority, deadline, status, projectId } = req.body;
  try {
    const task = await prisma.task.findFirst({
      where: { id: Number(req.params.id), assigneeId: req.userId }
    });
    if (!task) return res.status(404).json({ error: 'Không tìm thấy task' });

    const updated = await prisma.task.update({
      where: { id: Number(req.params.id) },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(priority !== undefined && { priority }),
        ...(status !== undefined && { status }),
        ...(deadline !== undefined && { deadline: deadline ? new Date(deadline) : null }),
        ...(projectId !== undefined && { projectId: projectId ? Number(projectId) : null }),
        isOverdue: checkOverdue(deadline ?? task.deadline, status ?? task.status)
      },
      include: taskInclude
    });
    res.json({ ...updated, progress: calcProgress(updated.subTasks) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Lỗi server' });
  }
};

const remove = async (req, res) => {
  try {
    const task = await prisma.task.findFirst({
      where: { id: Number(req.params.id), assigneeId: req.userId }
    });
    if (!task) return res.status(404).json({ error: 'Không tìm thấy task' });
    await prisma.task.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: 'Đã xóa task' });
  } catch (err) {
    res.status(500).json({ error: 'Lỗi server' });
  }
};

const updateStatus = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const task = await prisma.task.findFirst({
      where: { id: Number(req.params.id), assigneeId: req.userId }
    });
    if (!task) return res.status(404).json({ error: 'Không tìm thấy task' });

    const { status } = req.body;
    const updated = await prisma.task.update({
      where: { id: Number(req.params.id) },
      data: {
        status,
        isOverdue: checkOverdue(task.deadline, status)
      },
      include: taskInclude
    });

    if (task.parentId) {
      const siblings = await prisma.task.findMany({ where: { parentId: task.parentId } });
      const progress = calcProgress(siblings.map(s => s.id === updated.id ? updated : s));
      await prisma.task.update({ where: { id: task.parentId }, data: { progress } });
    }

    res.json({ ...updated, progress: calcProgress(updated.subTasks) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Lỗi server' });
  }
};

module.exports = { getAll, getOne, create, update, remove, updateStatus };
