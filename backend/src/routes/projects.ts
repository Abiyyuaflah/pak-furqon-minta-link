import { Router } from 'express';
import prisma from '../lib/prisma';
import { verifyAdmin } from '../middleware/auth';

const router = Router();

const mapProject = (p: any) => ({ ...p, isActive: p.isHighlight });

router.get('/', async (req, res) => {
  try {
    const projects = await prisma.project.findMany({
      where: req.query.highlight === 'true' ? { isHighlight: true } : undefined,
      orderBy: { order: 'asc' },
    });
    res.json(projects);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', verifyAdmin, async (req, res) => {
  try {
    const project = await prisma.project.findUnique({ where: { id: req.params.id } });
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json(project);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', verifyAdmin, async (req, res) => {
  try {
    const { title, client, category, year, description, imageUrl, isHighlight } = req.body;
    const maxOrder = await prisma.project.aggregate({ _max: { order: true } });
    const project = await prisma.project.create({
      data: {
        title, client, category, year, description, imageUrl, isHighlight,
        order: (maxOrder._max.order || 0) + 1,
      },
    });
    res.json(project);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', verifyAdmin, async (req, res) => {
  try {
    const { title, client, category, year, description, imageUrl, isHighlight } = req.body;
    const project = await prisma.project.update({
      where: { id: req.params.id },
      data: { title, client, category, year, description, imageUrl, isHighlight },
    });
    res.json(project);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }

});

router.delete('/:id', verifyAdmin, async (req, res) => {
  try {
    await prisma.project.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;