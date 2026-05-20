import express from 'express';
import prisma from '../lib/prisma';
import { verifyAdmin } from '../middleware/auth';
const router = express.Router();

router.get('/', verifyAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20, search, category } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    if (search) {
      where.OR = [
        { title: { contains: String(search), mode: 'insensitive' } },
        { summary: { contains: String(search), mode: 'insensitive' } },
      ];
    }
    if (category && category !== 'all') {
      where.category = String(category);
    }

    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
      }),
      prisma.article.count({ where }),
    ]);

    res.json({ articles, total, page: Number(page), totalPages: Math.ceil(total / Number(limit)) });
  } catch (err) {
    console.error('Error fetching articles:', err);
    res.status(500).json({ error: 'Failed to fetch articles' });
  }
});

router.get('/:id', verifyAdmin, async (req, res) => {
  try {
    const article = await prisma.article.findUnique({
      where: { id: req.params.id },
    });
    if (!article) return res.status(404).json({ error: 'Article not found' });
    res.json(article);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch article' });
  }
});

router.post('/', verifyAdmin, async (req, res) => {
  try {
    const { slug, title, summary, content, featuredImage, category, author, tags, publishedAt, isFeatured, isPublished } = req.body;

    const existingSlug = await prisma.article.findUnique({ where: { slug } });
    if (existingSlug) {
      return res.status(400).json({ error: 'Slug already exists' });
    }

    const article = await prisma.article.create({
      data: {
        slug,
        title,
        summary,
        content,
        featuredImage,
        category,
        author,
        tags: tags || [],
        publishedAt: publishedAt ? new Date(publishedAt) : null,
        isFeatured: isFeatured || false,
        isPublished: isPublished !== false,
      },
    });

    res.status(201).json(article);
  } catch (err) {
    console.error('Error creating article:', err);
    res.status(500).json({ error: 'Failed to create article' });
  }
});

router.put('/:id', verifyAdmin, async (req, res) => {
  try {
    const { slug, title, summary, content, featuredImage, category, author, tags, publishedAt, isFeatured, isPublished } = req.body;

    if (slug) {
      const existingSlug = await prisma.article.findFirst({
        where: { slug, NOT: { id: req.params.id } },
      });
      if (existingSlug) {
        return res.status(400).json({ error: 'Slug already exists' });
      }
    }

    const article = await prisma.article.update({
      where: { id: req.params.id },
      data: {
        ...(slug && { slug }),
        title,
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
  } catch (err) {
    console.error('Error updating article:', err);
    res.status(500).json({ error: 'Failed to update article' });
  }
});

router.delete('/:id', verifyAdmin, async (req, res) => {
  try {
    await prisma.article.delete({ where: { id: req.params.id } });
    res.json({ message: 'Article deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete article' });
  }
});

router.patch('/:id/featured', verifyAdmin, async (req, res) => {
  try {
    const article = await prisma.article.update({
      where: { id: req.params.id },
      data: { isFeatured: req.body.isFeatured },
    });
    res.json(article);
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle featured' });
  }
});

router.patch('/:id/publish', verifyAdmin, async (req, res) => {
  try {
    const article = await prisma.article.update({
      where: { id: req.params.id },
      data: { isPublished: req.body.isPublished },
    });
    res.json(article);
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle publish' });
  }
});

export default router;