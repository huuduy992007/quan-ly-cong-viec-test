const { validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getAll = async (req, res) => {
  try {
    const projects = await prisma.project.findMany({
      where: { userId: req.userId },
      include: { _count: { select: { tasks: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi server' });
  }
};

const create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { name, description } = req.body;
  try {
    const project = await prisma.project.create({
      data: { name, description, userId: req.userId }
    });
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi server' });
  }
};

const update = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { name, description } = req.body;
  try {
    const project = await prisma.project.findFirst({
      where: { id: Number(req.params.id), userId: req.userId }
    });
    if (!project) return res.status(404).json({ error: 'Không tìm thấy project' });
    const updated = await prisma.project.update({
      where: { id: Number(req.params.id) },
      data: { name, description }
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi server' });
  }
};

const remove = async (req, res) => {
  try {
    const project = await prisma.project.findFirst({
      where: { id: Number(req.params.id), userId: req.userId }
    });
    if (!project) return res.status(404).json({ error: 'Không tìm thấy project' });
    await prisma.project.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: 'Đã xóa project' });
  } catch (err) {
    res.status(500).json({ error: 'Lỗi server' });
  }
};

module.exports = { getAll, create, update, remove };
