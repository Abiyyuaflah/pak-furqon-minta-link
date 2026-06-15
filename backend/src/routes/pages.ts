import { Router } from 'express';
import prisma from '../lib/prisma';
import { verifyAdmin } from '../middleware/auth';

const router = Router();

router.get('/', verifyAdmin, async (req, res) => {
  try {
    const pages = await prisma.page.findMany({ orderBy: { slug: 'asc' } });
    res.json(pages);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Public endpoint - get all published pages (for navigation)
router.get('/public', async (req, res) => {
  try {
    const pages = await prisma.page.findMany({ 
      where: { isPublished: true },
      orderBy: { slug: 'asc' },
      select: {
        id: true,
        slug: true,
        title: true,
        isPublished: true
      }
    });
    res.json(pages);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Public endpoint - no auth required, only returns published pages
router.get('/public/:slug', async (req, res) => {
  try {
    const slug = req.params.slug;
    let page = await prisma.page.findUnique({ 
      where: { slug: slug } 
    });

    // Fallback: try with leading slash if not found
    if (!page) {
      page = await prisma.page.findUnique({
        where: { slug: `/${slug}` }
      });
    }
    
    if (!page) {
      return res.status(404).json({ error: 'Page not found' });
    }
    if (!page.isPublished) {
      return res.status(404).json({ error: 'Page not found', slug });
    }
    
    res.json(page);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Public endpoint - update page sections (used by AdminHero sync)
router.put('/public/:slug', verifyAdmin, async (req, res) => {
  try {
    const { sections } = req.body;
    const page = await prisma.page.findUnique({ where: { slug: req.params.slug } });
    if (!page) return res.status(404).json({ error: 'Page not found' });
    const updated = await prisma.page.update({
      where: { slug: req.params.slug },
      data: { sections: { ...(page.sections as any || {}), ...sections } },
    });
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin endpoint - requires auth
router.get('/:slug', verifyAdmin, async (req, res) => {
  try {
    const page = await prisma.page.findUnique({ where: { slug: req.params.slug } });
    if (!page) return res.status(404).json({ error: 'Page not found' });
    res.json(page);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', verifyAdmin, async (req, res) => {
  const { title, slug, metaTitle, metaDesc, sections, isPublished } = req.body;

  if (!title) return res.status(400).json({ error: 'Title is required' });

  let pageSlug = slug || title.toLowerCase().replace(/\s+/g, '-');
  // Clean slug - remove leading slash if present
  if (pageSlug.startsWith('/')) {
    pageSlug = pageSlug.slice(1);
  }

  try {
    const page = await prisma.page.create({
      data: {
        title,
        slug: pageSlug,
        metaTitle,
        metaDesc,
        sections: sections || null,
        isPublished: isPublished || false,
      },
    });
    res.status(201).json(page);
  } catch (error: any) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Slug already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

router.put('/:slug', verifyAdmin, async (req, res) => {
  try {
    const { title, metaTitle, metaDesc, sections, isPublished } = req.body;
    const existing = await prisma.page.findUnique({ where: { slug: req.params.slug } });
    if (!existing) {
      return res.status(404).json({ error: 'Page not found' });
    }
    const page = await prisma.page.update({
      where: { slug: req.params.slug },
      data: {
        title,
        metaTitle,
        metaDesc,
        sections: sections ? { ...(existing.sections as any || {}), ...sections } : existing.sections,
        isPublished,
      },
    });
    res.json(page);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:slug', verifyAdmin, async (req, res) => {
  try {
    await prisma.page.delete({
      where: { slug: req.params.slug },
    });
    res.status(204).send();
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.patch('/:slug/publish', verifyAdmin, async (req, res) => {
  try {
    const { isPublished } = req.body;
    const page = await prisma.page.update({
      where: { slug: req.params.slug },
      data: { isPublished },
    });
    res.json(page);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;