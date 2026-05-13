import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('admin123', 12);

  await prisma.user.upsert({
    where: { email: 'admin@wdu.co.id' },
    update: {},
    create: {
      email: 'admin@wdu.co.id',
      name: 'Super Admin',
      passwordHash,
      role: 'SUPER_ADMIN',
    },
  });

  console.log('Admin user created: admin@wdu.co.id / admin123');

  // Create default CMS pages so public endpoints don't 404
  const defaultPages = [
    {
      slug: 'home',
      title: 'Beranda',
      metaTitle: 'Wahana Data Utama - Solusi Data Terpadu',
      metaDesc: 'Wahana Data Utama menyediakan layanan riset, analisis data, dan solusi teknologi terpadu.',
      isPublished: true,
    },
    {
      slug: 'tentang-kami',
      title: 'Tentang Kami',
      metaTitle: 'Tentang Wahana Data Utama',
      metaDesc: 'Pelajari lebih lanjut tentang Wahana Data Utama, perusahaan riset dan data terpercaya sejak 2006.',
      isPublished: true,
    },
    {
      slug: 'layanan',
      title: 'Layanan',
      metaTitle: 'Layanan Wahana Data Utama',
      metaDesc: 'Jelajahi layanan riset, analisis data, dan teknologi dari Wahana Data Utama.',
      isPublished: true,
    },
    {
      slug: 'pengalaman',
      title: 'Pengalaman',
      metaTitle: 'Pengalaman Kolaborasi Wahana Data Utama',
      metaDesc: 'Lihat jejak kolaborasi Wahana Data Utama bersama berbagai institusi terpercaya.',
      isPublished: true,
    },
    {
      slug: 'kontak',
      title: 'Kontak',
      metaTitle: 'Hubungi Wahana Data Utama',
      metaDesc: 'Hubungi tim Wahana Data Utama untuk konsultasi dan informasi lebih lanjut.',
      isPublished: true,
    },
  ];

  for (const page of defaultPages) {
    await prisma.page.upsert({
      where: { slug: page.slug },
      update: {},
      create: page,
    });
  }

  console.log(`Default pages created: ${defaultPages.map(p => p.slug).join(', ')}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());