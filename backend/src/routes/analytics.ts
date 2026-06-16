import { Router, Request, Response } from 'express';
import prisma from '../lib/prisma';
import { body, validationResult } from 'express-validator';
import { verifyAdmin } from '../middleware/auth';

const router = Router();

const parseDevice = (ua: string) => {
  let device = 'desktop';
  let os = 'Unknown';
  let browser = 'Unknown';

  if (ua.includes('Mobile') || ua.includes('Android') || ua.includes('iPhone')) {
    device = 'mobile';
  } else if (ua.includes('Tablet') || ua.includes('iPad')) {
    device = 'tablet';
  }

  if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Mac OS')) os = 'macOS';
  else if (ua.includes('Linux')) os = 'Linux';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iOS')) os = 'iOS';

  if (ua.includes('Chrome')) browser = 'Chrome';
  else if (ua.includes('Firefox')) browser = 'Firefox';
  else if (ua.includes('Safari')) browser = 'Safari';
  else if (ua.includes('Edge')) browser = 'Edge';

  return { os, browser, device };
};

const anonymizeIP = (ip: string): string => {
  if (!ip) return '';
  if (ip.includes(':')) {
    const parts = ip.split(':');
    return parts.slice(0, 4).join(':') + '::';
  }
  const parts = ip.split('.');
  if (parts.length === 4) {
    return parts.slice(0, 3).join('.') + '.0';
  }
  return ip;
};

const getClientIP = (req: Request): string => {
  const xff = req.headers['x-forwarded-for'];
  if (xff) {
    const ip = Array.isArray(xff) ? xff[0] : xff.split(',')[0].trim();
    return ip;
  }
  const realIP = req.headers['x-real-ip'];
  if (realIP) {
    return Array.isArray(realIP) ? realIP[0] : realIP;
  }
  return req.socket.remoteAddress || '';
};

const parseRange = (range: string, from?: string, to?: string) => {
  const now = new Date();
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  switch (range) {
    case 'today':
      return { start, end: now };
    case 'yesterday': {
      const y = new Date();
      y.setDate(y.getDate() - 1);
      y.setHours(0, 0, 0, 0);
      const yEnd = new Date(y);
      yEnd.setHours(23, 59, 59, 999);
      return { start: y, end: yEnd };
    }
    case '7days':
      start.setDate(start.getDate() - 6);
      return { start, end: now };
    case '30days':
      start.setDate(start.getDate() - 29);
      return { start, end: now };
    case '90days':
      start.setDate(start.getDate() - 89);
      return { start, end: now };
    case 'custom': {
      if (from && to) {
        const f = new Date(from);
        f.setHours(0, 0, 0, 0);
        const t = new Date(to);
        t.setHours(23, 59, 59, 999);
        return { start: f, end: t };
      }
      start.setDate(start.getDate() - 29);
      return { start, end: now };
    }
    default:
      start.setDate(start.getDate() - 29);
      return { start, end: now };
  }
};

// ── Track Page View (Public) ──────────────────────────
router.post(
  '/track',
  [
    body('path').isString().notEmpty(),
    body('page').isString().notEmpty(),
    body('referrer').optional().isString(),
    body('sessionId').optional().isString(),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { path, page, referrer, sessionId } = req.body;
      const userAgent = req.headers['user-agent'] || '';
      const { os, browser, device } = parseDevice(userAgent);
      const rawIP = getClientIP(req);
      const ipAddress = anonymizeIP(rawIP);

      const pageView = await prisma.pageView.create({
        data: {
          path,
          page,
          sessionId,
          referrer: referrer || '',
          userAgent,
          ipAddress,
          os,
          browser,
          device,
        },
      });

      res.status(200).json({ success: true, id: pageView.id });
    } catch (error: any) {
      console.error('Analytics track error:', error);
      res.status(500).json({ error: 'Failed to track page view' });
    }
  }
);

// ── Heartbeat (Public) ────────────────────────────────
router.post('/heartbeat', async (req: Request, res: Response) => {
  try {
    const { id } = req.body;
    if (!id) return res.status(400).json({ error: 'ID required' });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to process heartbeat' });
  }
});

// ── Stats Overview (Admin) ────────────────────────────
router.get('/stats', verifyAdmin, async (req: Request, res: Response) => {
  try {
    const range = (req.query.range as string) || '30days';
    const from = req.query.from as string | undefined;
    const to = req.query.to as string | undefined;
    const { start, end } = parseRange(range, from, to);

    const pageViews = await prisma.pageView.count({
      where: { createdAt: { gte: start, lte: end } },
    });

    const uniqueVisitors = await prisma.pageView.groupBy({
      by: ['sessionId'],
      where: {
        createdAt: { gte: start, lte: end },
        sessionId: { not: null },
      },
    });

    const topPages = await prisma.pageView.groupBy({
      by: ['page'],
      _count: { id: true },
      where: { createdAt: { gte: start, lte: end } },
      orderBy: { _count: { id: 'desc' } },
      take: 10,
    });

    const dailyStats = await prisma.dailyStats.findMany({
      where: { date: { gte: start, lte: end } },
      orderBy: { date: 'asc' },
    });

    const deviceStats = await prisma.pageView.groupBy({
      by: ['device'],
      _count: { id: true },
      where: { createdAt: { gte: start, lte: end } },
    });

    const browserStats = await prisma.pageView.groupBy({
      by: ['browser'],
      _count: { id: true },
      where: { createdAt: { gte: start, lte: end } },
      orderBy: { _count: { id: 'desc' } },
      take: 5,
    });

    const countryStats = await prisma.pageView.groupBy({
      by: ['country'],
      _count: { id: true },
      where: {
        createdAt: { gte: start, lte: end },
        country: { not: null },
      },
      orderBy: { _count: { id: 'desc' } },
      take: 10,
    });

    // Hourly breakdown for chart
    const allViews = await prisma.pageView.findMany({
      where: { createdAt: { gte: start, lte: end } },
      select: { createdAt: true, sessionId: true },
    });

    const hourlyMap: Record<string, { views: number; sessionIds: Set<string> }> = {};

    const isSameDay = start.toDateString() === end.toDateString();
    const totalDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    if (isSameDay || totalDays <= 3) {
      // Hourly breakdown
      for (let h = 0; h < 24; h++) {
        const key = `${String(h).padStart(2, '0')}:00`;
        hourlyMap[key] = { views: 0, sessionIds: new Set() };
      }
      allViews.forEach((v) => {
        const h = v.createdAt.getHours();
        const key = `${String(h).padStart(2, '0')}:00`;
        hourlyMap[key].views++;
        if (v.sessionId) hourlyMap[key].sessionIds.add(v.sessionId);
      });
    } else {
      // Daily breakdown
      allViews.forEach((v) => {
        const key = v.createdAt.toISOString().split('T')[0];
        if (!hourlyMap[key]) hourlyMap[key] = { views: 0, sessionIds: new Set() };
        hourlyMap[key].views++;
        if (v.sessionId) hourlyMap[key].sessionIds.add(v.sessionId);
      });
    }

    const hourly = Object.entries(hourlyMap)
      .map(([label, data]) => ({
        label,
        views: data.views,
        visitors: data.sessionIds.size,
      }))
      .sort((a, b) => a.label.localeCompare(b.label));

    res.json({
      overview: {
        pageViews,
        uniqueVisitors: uniqueVisitors.length,
      },
      hourly,
      topPages: topPages.map((p) => ({
        page: p.page,
        views: p._count.id,
      })),
      dailyStats: dailyStats.map((d) => ({
        date: d.date.toISOString().split('T')[0],
        pageViews: d.pageViews,
        visitors: d.visitors,
      })),
      deviceStats: deviceStats.map((d) => ({
        device: d.device,
        count: d._count.id,
      })),
      browserStats: browserStats.map((b) => ({
        browser: b.browser,
        count: b._count.id,
      })),
      countryStats: countryStats.map((c) => ({
        country: c.country,
        count: c._count.id,
      })),
    });
  } catch (err) {
    console.error('Analytics stats error:', err);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// ── Visitor Detail Table (Admin) ──────────────────────
router.get('/visitors', verifyAdmin, async (req: Request, res: Response) => {
  try {
    const range = (req.query.range as string) || '30days';
    const from = req.query.from as string | undefined;
    const to = req.query.to as string | undefined;
    const { start, end } = parseRange(range, from, to);
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const pageSize = Math.min(50, Math.max(1, parseInt(req.query.pageSize as string) || 20));

    const where = { createdAt: { gte: start, lte: end } };

    const [data, total] = await Promise.all([
      prisma.pageView.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true,
          page: true,
          path: true,
          ipAddress: true,
          country: true,
          city: true,
          device: true,
          browser: true,
          os: true,
          referrer: true,
          createdAt: true,
        },
      }),
      prisma.pageView.count({ where }),
    ]);

    res.json({
      data: data.map((d) => ({
        ...d,
        createdAt: d.createdAt.toISOString(),
      })),
      pagination: {
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (err) {
    console.error('Analytics visitors error:', err);
    res.status(500).json({ error: 'Failed to fetch visitors' });
  }
});

// ── Realtime (Admin) ──────────────────────────────────
router.get('/realtime', verifyAdmin, async (req: Request, res: Response) => {
  try {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const activeUsers = await prisma.pageView.groupBy({
      by: ['sessionId'],
      where: {
        createdAt: { gte: fiveMinutesAgo },
        sessionId: { not: null },
      },
    });

    const recentPageViews = await prisma.pageView.findMany({
      take: 20,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        page: true,
        device: true,
        browser: true,
        createdAt: true,
      },
    });

    res.json({
      activeUsers: activeUsers.length,
      recentPageViews,
    });
  } catch (err) {
    console.error('Realtime stats error:', err);
    res.status(500).json({ error: 'Failed to fetch realtime stats' });
  }
});

export default router;
