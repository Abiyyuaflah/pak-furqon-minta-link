import express from 'express';
import prisma from '../lib/prisma';
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 12, search, category } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = { isPublished: true };

    if (search) {
      where.OR = [
        { title: { contains: String(search), mode: 'insensitive' } },
        { summary: { contains: String(search), mode: 'insensitive' } },
      ];
    }
    if (category && category !== 'Semua' && category !== 'all') {
      where.category = String(category);
    }

    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: [
          { isFeatured: 'desc' },
          { publishedAt: 'desc' },
        ],
      }),
      prisma.article.count({ where }),
    ]);

    res.json({
      articles,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    console.error('Error fetching public articles:', err);
    res.status(500).json({ error: 'Failed to fetch articles' });
  }
});

router.get('/slug/:slug', async (req, res) => {
  try {
    const article = await prisma.article.findUnique({
      where: { slug: req.params.slug },
    });

    if (!article || !article.isPublished) {
      return res.status(404).json({ error: 'Article not found' });
    }

    await prisma.article.update({
      where: { id: article.id },
      data: { views: { increment: 1 } },
    });

    res.json(article);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch article' });
  }
});

router.get('/categories', async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
    });
    res.json(categories.map(c => c.name));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

router.get('/featured', async (req, res) => {
  try {
    const articles = await prisma.article.findMany({
      where: { isPublished: true, isFeatured: true },
      take: 3,
      orderBy: { publishedAt: 'desc' },
    });
    res.json(articles);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch featured articles' });
  }
});

export default router;