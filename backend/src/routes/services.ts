import { Router } from 'express';
import prisma from '../lib/prisma';
import { verifyAdmin } from '../middleware/auth';

const router = Router();

const mapService = (s: any) => ({ ...s, description: s.shortDescription });

router.get('/', async (req, res) => {
  try {
    const services = await prisma.service.findMany({
      where: req.query.active === 'true' ? { isActive: true } : undefined,
      orderBy: { order: 'asc' },
    });
    res.json(services);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/public', async (req, res) => {
  try {
    const services = await prisma.service.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    });
    res.json(services.map(mapService));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch public services' });
  }
});

router.get('/public', async (req, res) => {
  const services = await prisma.service.findMany({
    where: { isActive: true },
    orderBy: { order: 'asc' },
  });
  res.json(services.map(mapService));
});

router.get('/:id', verifyAdmin, async (req, res) => {
  try {
    const service = await prisma.service.findUnique({ where: { id: req.params.id } });
    if (!service) return res.status(404).json({ error: 'Service not found' });
    res.json(service);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', verifyAdmin, async (req, res) => {
  try {
    const { title, slug, shortDescription, fullDescription, icon, features, benefits, process, technologies, pricing, gallery, faqs } = req.body;
    const maxOrder = await prisma.service.aggregate({ _max: { order: true } });
    
    const generateSlug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const serviceSlug = slug || generateSlug(title);
    
    const service = await prisma.service.create({
      data: {
        title,
        slug: serviceSlug,
        shortDescription: shortDescription || title,
        fullDescription: fullDescription || '',
        icon: icon || 'analytics',
        features: features || [],
        benefits: benefits || [],
        process: process || [],
        technologies: technologies || [],
        pricing: pricing || [],
        gallery: gallery || [],
        faqs: faqs || [],
        order: (maxOrder._max.order || 0) + 1,
      },
    });
    res.json(service);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', verifyAdmin, async (req, res) => {
  try {
    const { title, slug, shortDescription, fullDescription, icon, isActive, order, features, benefits, process, technologies, pricing, gallery, faqs } = req.body;
    const service = await prisma.service.update({
      where: { id: req.params.id },
      data: {
        title,
        slug,
        shortDescription,
        fullDescription,
        icon,
        isActive,
        order,
        features: features || undefined,
        benefits: benefits || undefined,
        process: process || undefined,
        technologies: technologies || undefined,
        pricing: pricing || undefined,
        gallery: gallery || undefined,
        faqs: faqs || undefined,
      },
    });
    res.json(service);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }

});

router.delete('/:id', verifyAdmin, async (req, res) => {
  try {
    await prisma.service.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.patch('/reorder', verifyAdmin, async (req, res) => {
  try {
    const { orders } = req.body;
    await Promise.all(
      orders.map((item: { id: string; order: number }) =>
        prisma.service.update({ where: { id: item.id }, data: { order: item.order } })
      )
    );
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;