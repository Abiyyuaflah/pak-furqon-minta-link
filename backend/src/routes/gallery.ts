import express from 'express';
import prisma from '../lib/prisma';
import { verifyAdmin } from '../middleware/auth';
const router = express.Router();

// Public: Get all gallery items
router.get('/', async (req, res) => {
  try {
    const { active } = req.query;
    const items = await prisma.documentationGallery.findMany({
      where: active === 'true' ? { isActive: true } : undefined,
      orderBy: { order: 'asc' },
    });
    
    // Map to unified Gallery interface if needed (already similar)
    const formattedItems = items.map(item => ({
      ...item,
      imageUrl: item.url, // ensure compatibility with frontend expecting imageUrl
    }));
    
    res.json(formattedItems);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Create gallery item
router.post('/', verifyAdmin, async (req, res) => {
  try {
    const { title, imageUrl, url, description, category, isActive, order } = req.body;
    const item = await prisma.documentationGallery.create({
      data: { title, url: imageUrl || url, description, category, isActive: isActive ?? true, order: order ?? 0 },
    });
    res.json(item);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Update gallery item
router.put('/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, imageUrl, url, description, category, isActive, order } = req.body;
    const item = await prisma.documentationGallery.update({
      where: { id },
      data: { title, url: imageUrl || url, description, category, isActive, order },
    });
    res.json(item);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Delete gallery item
router.delete('/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.documentationGallery.delete({ where: { id } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Reorder
router.patch('/reorder', verifyAdmin, async (req, res) => {
  try {
    const { orders } = req.body;
    await Promise.all(
      orders.map((o: any) =>
        prisma.documentationGallery.update({
          where: { id: o.id },
          data: { order: o.order },
        })
      )
    );
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
