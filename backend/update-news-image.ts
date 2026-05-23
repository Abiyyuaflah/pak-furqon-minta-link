import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const articleSlug = 'inovasi-wdu-2026-ai-powered-analytics';
  const localImagePath = '/uploads/gallery/1779182365759-632993687.png';

  try {
    const result = await prisma.article.update({
      where: { slug: articleSlug },
      data: { featuredImage: localImagePath },
    });
    console.log('✅ Gambar berita berhasil diperbarui ke file lokal:', result.featuredImage);
  } catch (error) {
    console.error('❌ Gagal memperbarui gambar berita:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
