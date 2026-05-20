import { Router } from 'express';
import prisma from '../lib/prisma';
import { verifyAdmin } from '../middleware/auth';

const router = Router();

const mapProject = (p: any) => ({ ...p, isActive: p.isHighlight });

router.get('/', async (req, res) => {
  const projects = await prisma.project.findMany({
    where: req.query.active === 'true' ? { isHighlight: true } : undefined,
    orderBy: { order: 'asc' },
  });
  res.json(projects.map(mapProject));
});

router.get('/:id', verifyAdmin, async (req, res) => {
  const project = await prisma.project.findUnique({ where: { id: req.params.id } });
  if (!project) return res.status(404).json({ error: 'Project not found' });
  res.json(mapProject(project));
});

router.post('/', verifyAdmin, async (req, res) => {
  const { title, client, category, year, description, imageUrl, isActive } = req.body;
  const maxOrder = await prisma.project.aggregate({ _max: { order: true } });
  const project = await prisma.project.create({
    data: {
      title, client, category, year, description, imageUrl,
      isHighlight: isActive ?? false,
      order: (maxOrder._max.order || 0) + 1,
    },
  });
  res.json(mapProject(project));
});

router.put('/:id', verifyAdmin, async (req, res) => {
  const { title, client, category, year, description, imageUrl, isActive } = req.body;
  const project = await prisma.project.update({
    where: { id: req.params.id },
    data: { title, client, category, year, description, imageUrl, isHighlight: isActive },
  });
  res.json(mapProject(project));
});

router.delete('/:id', verifyAdmin, async (req, res) => {
  await prisma.project.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

export default router;