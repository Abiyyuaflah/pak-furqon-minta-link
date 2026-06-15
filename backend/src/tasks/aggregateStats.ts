import prisma from '../lib/prisma';

export async function aggregateStats(date: Date) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);

  console.log(`📊 Aggregating stats for ${start.toISOString().split('T')[0]}...`);

  // 1. Total Page Views
  const pageViews = await prisma.pageView.count({
    where: {
      createdAt: { gte: start, lte: end }
    }
  });

  // 2. Total Visitors (Unique sessions)
  const visitorsResult = await prisma.pageView.groupBy({
    by: ['sessionId'],
    where: {
      createdAt: { gte: start, lte: end }
    }
  });
  const visitors = visitorsResult.length;

  // 3. Top Pages
  const topPagesResult = await prisma.pageView.groupBy({
    by: ['page'],
    _count: { id: true },
    where: {
      createdAt: { gte: start, lte: end }
    },
    orderBy: {
      _count: { id: 'desc' }
    },
    take: 10
  });

  const topPages = topPagesResult.map(p => ({
    page: p.page,
    views: p._count.id
  }));

  // 4. Upsert into DailyStats
  await prisma.dailyStats.upsert({
    where: { date: start },
    update: {
      pageViews,
      visitors,
      topPages: JSON.stringify(topPages),
    },
    create: {
      date: start,
      pageViews,
      visitors,
      topPages: JSON.stringify(topPages),
    }
  });

  console.log(`✅ Stats aggregated for ${start.toISOString().split('T')[0]}`);
}

// If running as standalone script
if (require.main === module) {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  aggregateStats(yesterday)
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
