import { Router } from 'express';
import prisma from '../lib/prisma';
import { verifyAdmin } from '../middleware/auth';

const router = Router();

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

router.get('/', async (req, res) => {
  try {
    const { search, category } = req.query;
    const where: any = {};
    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { summary: { contains: search as string, mode: 'insensitive' } },
      ];
    }
    if (category && category !== 'all') {
      where.category = category as string;
    }
    const articles = await prisma.article.findMany({
      where,
      orderBy: { publishedAt: 'desc' },
    });
    res.json({ articles });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/public', async (req, res) => {
  try {
    const articles = await prisma.article.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: 'desc' },
    });
    res.json({ articles });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:slug', async (req, res) => {
  try {
    const article = await prisma.article.findUnique({
      where: { slug: req.params.slug },
    });
    if (!article) return res.status(404).json({ error: 'Article not found' });
    await prisma.article.update({
      where: { id: article.id },
      data: { views: article.views + 1 },
    });
    res.json(article);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', verifyAdmin, async (req, res) => {
  try {
    const { title, slug, summary, content, featuredImage, category, author, tags, publishedAt, isFeatured, isPublished } = req.body;
    const article = await prisma.article.create({
      data: {
        title,
        slug: slug || generateSlug(title),
        summary,
        content,
        featuredImage,
        category,
        author,
        tags: tags || [],
        publishedAt: publishedAt ? new Date(publishedAt) : new Date(),
        isFeatured: isFeatured || false,
        isPublished: isPublished !== false,
      },
    });
    res.json(article);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', verifyAdmin, async (req, res) => {
  try {
    const { title, slug, summary, content, featuredImage, category, author, tags, publishedAt, isFeatured, isPublished } = req.body;
    const article = await prisma.article.update({
      where: { id: req.params.id },
      data: {
        title,
        slug: slug || generateSlug(title),
        summary,
        content,
        featuredImage,
        category,
        author,
        tags: tags || [],
        publishedAt: publishedAt ? new Date(publishedAt) : undefined,
        isFeatured,
        isPublished,
      },
    });
    res.json(article);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', verifyAdmin, async (req, res) => {
  try {
    await prisma.article.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.patch('/:id/featured', verifyAdmin, async (req, res) => {
  try {
    const { isFeatured } = req.body;
    const article = await prisma.article.update({
      where: { id: req.params.id },
      data: { isFeatured },
    });
    res.json(article);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.patch('/:id/publish', verifyAdmin, async (req, res) => {
  try {
    const { isPublished } = req.body;
    const article = await prisma.article.update({
      where: { id: req.params.id },
      data: { isPublished },
    });
    res.json(article);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
