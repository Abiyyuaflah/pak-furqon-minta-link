import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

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

  const defaultPages = [
    {
      slug: 'home',
      title: 'Beranda',
      metaTitle: 'Wahana Data Utama - Solusi Data Terpadu',
      metaDesc: 'Wahana Data Utama menyediakan layanan riset, analisis data, dan solusi teknologi terpadu.',
      isPublished: true,
      sections: {
        hero_title: 'Data Terpadu,\nSolusi Cerdas\nHasil Maksimal',
        hero_subtitle: 'Kami mengubah kompleksitas data menjadi wawasan strategis yang mendorong pertumbuhan bisnis Anda melalui teknologi analisis mutakhir.',
        hero_image: 'https://wahanadata.co.id/wp-content/uploads/elementor/thumbs/wdu-header-2-scaled-qzz41v3uq1iw5ezxx3694wk5veazbnw3q62nnmrcww.jpg',
        services_title: 'Solusi terbaik untuk Anda!',
        services_subtitle: 'Kami merancang layanan yang adaptif untuk tantangan industri digital saat ini.',
        about_title: 'Memiliki pengalaman yang luas serta didukung oleh tim profesional yang kompeten.',
        about_body: 'Wahana Data Utama didirikan pada 2006 merupakan perusahaan riset dan survei yang berfokus pada bidang sosial-politik, ekonomi, pemasaran, pertanian, dan lainnya. Dengan visi menjadi penyedia data riset global, WDU didukung oleh tim profesional berpengalaman lebih dari 10 tahun. Berkantor di Bogor, kami telah memperoleh kepercayaan dari berbagai instansi pemerintah dan swasta untuk menangani berbagai proyek konsultasi, mulai dari riset hingga event organizing.',
        director_name: 'Ir. Yudi A. Idrus, M.M',
        director_title: 'Direktur Utama',
        clients_title: 'Kepercayaan klien terhadap kami',
        clients_subtitle: 'Kami bangga menjadi bagian dari kesuksesan berbagai institusi pemerintah dan swasta.',
        gallery_title: 'Potret Kegiatan dan Kolaborasi Kami',
      },
    },
    {
      slug: 'tentang-kami',
      title: 'Tentang Kami',
      metaTitle: 'Tentang Wahana Data Utama',
      metaDesc: 'Pelajari lebih lanjut tentang Wahana Data Utama, perusahaan riset dan data terpercaya sejak 2006.',
      isPublished: true,
      sections: {
        hero_title: 'Dedikasi Kami\nUntuk Akurasi Data',
        hero_subtitle: 'Sejak 2006, Wahana Data Utama telah menjadi pionir dalam riset dan analisis data, menggabungkan pengalaman puluhan tahun dengan inovasi teknologi masa depan.',
        hero_image: 'https://wahanadata.co.id/wp-content/uploads/2025/01/feac7c05-7818-4564-951d-893e14f37bfe-scaled.jpg',
        about_image: 'https://sis.wahanadata.co.id/img/wdu-building.jpg',
        about_title: 'Tentang Kami',
        about_body: 'Wahana Data Utama didirikan pada tahun 2006, telah tumbuh menjadi perusahaan terkemuka dalam penyediaan layanan riset dan data di Indonesia dengan visi "Data Is Our Business" kami berkomitmen untuk menjadi pelopor dalam solusi data berbasis penelitian dengan memanfaatkan teknologi terkini, seperti analitik big data, pelaksanaan survei, dan Internet of Things (IoT), guna memberikan layanan yang relevan dan berdaya saing global di era revolusi Industri 5.0.',
        tagline: 'Data Is Our Business',
        tagline_body: 'Komitmen kami adalah memberikan nilai tambah melalui setiap bit informasi yang kami kelola, memastikan akurasi dan kerahasiaan tetap menjadi prioritas utama.',
        innovation_title: 'Garda Terdepan Inovasi',
        innovation_body: 'Didirikan oleh para profesional berpengalaman dengan spesialisasi lebih dari satu dekade, kami membangun fondasi perusahaan yang kokoh dalam setiap aspek operasional. Di tahun 2025, kami terus berkomitmen untuk menjadi mitra terpercaya yang menghadirkan inovasi dan perubahan signifikan dalam ekosistem data-driven yang berorientasi pada masa depan.',
        visi: 'Menjadi perusahaan penyedia data riset dan survei global yang terpercaya',
        misi: '• Melakukan riset dan survei berbasis kaidah ilmiah\n• Menghasilkan data yang akurat, presisi, dan reliable\n• Mengelola kegiatan secara profesional dan sistematis\n• Mengembangkan inovasi dan solusi berbasis data',
        team_title: 'Jajaran Direksi',
        team_subtitle: 'Dipimpin oleh para ahli yang berkomitmen pada integritas dan keunggulan dalam pengelolaan data strategis.',
        dir1_name: 'Dr. Ir. Erfiani, M.Si',
        dir1_image: 'https://wahanadata.co.id/wp-content/uploads/2025/02/direksi_bu-erfi_scaled-768x631.png',
        dir2_name: 'Ir. Yudi A. Idrus',
        dir2_image: 'https://wahanadata.co.id/wp-content/uploads/2025/02/direksi_pak-yudi-only-768x631.png',
        dir3_name: 'M. Adlan Fadillah, S.E',
        dir3_image: 'https://wahanadata.co.id/wp-content/uploads/2025/02/direksi_pak-adlan_fixed-1024x735.png',
        dir4_name: 'M. Hafiz Abdillah, S.T',
        dir4_image: 'https://wahanadata.co.id/wp-content/uploads/2025/02/direksi_bu-hafiz_fixed-1024x735.png',
        dir5_name: 'Nurul Athia R, S.Bns',
        dir5_image: 'https://wahanadata.co.id/wp-content/uploads/2025/02/direksi_mba-nia_fixed-1024x735.png',
      },
    },
    {
      slug: 'layanan',
      title: 'Layanan',
      metaTitle: 'Layanan Wahana Data Utama',
      metaDesc: 'Jelajahi layanan riset, analisis data, dan teknologi dari Wahana Data Utama.',
      isPublished: true,
      sections: {
        hero_title: 'Solusi Adaptif\nUntuk Bisnis Digital',
        hero_subtitle: 'Dari riset pasar hingga pengembangan aplikasi, kami menyediakan ekosistem layanan lengkap untuk membantu organisasi Anda mengambil keputusan berbasis data.',
        hero_image: 'https://sis.wahanadata.co.id/img/wdu-building.jpg',
        intro_title: 'Jelajahi beragam solusi terbaik!',
        intro_body: 'Kami menyediakan ekosistem layanan komprehensif yang dirancang untuk menjawab tantangan data modern. Dengan pengalaman lebih dari 15 tahun, tim ahli kami siap membantu Anda dalam setiap tahap perjalanan data, dari pengumpulan hingga analisis dan implementasi.',
        intro_image: 'https://wahanadata.co.id/wp-content/uploads/2025/01/433319d2-e1de-4c4f-9a80-b83df6470507-scaled.jpg',
        cta_text: 'Mulai Sekarang',
      },
    },
    {
      slug: 'pengalaman',
      title: 'Pengalaman',
      metaTitle: 'Pengalaman Kolaborasi Wahana Data Utama',
      metaDesc: 'Lihat jejak kolaborasi Wahana Data Utama bersama berbagai institusi terpercaya.',
      isPublished: true,
      sections: {
        hero_title: 'Jejak Kolaborasi\nDan Kepercayaan',
        hero_body: 'Kami bangga telah bermitra dengan berbagai institusi pemerintah dan swasta dalam mewujudkan transformasi data yang berdampak nyata bagi masyarakat.',
        hero_image: 'https://wahanadata.co.id/wp-content/uploads/2025/01/1384bbe7-3362-446d-b989-77114335e7ea-scaled.jpg',
        experience_title: 'Collaboration Experience',
        experience_subtitle: 'Perjalanan kolaborasi kami bersama berbagai institusi terpercaya.',
        commitment_body: 'Dengan komitmen yang kuat terhadap inovasi dan keakuratan data, Wahana Data Utama siap menjadi mitra terpercaya bagi bisnis dan organisasi dalam mengambil keputusan berbasis informasi. Di era digital yang semakin kompleks, kami terus berinovasi dengan teknologi terkini untuk menghadirkan solusi yang relevan, akurat, dan berdampak nyata.',
      },
    },
    {
      slug: 'kontak',
      title: 'Kontak',
      metaTitle: 'Hubungi Wahana Data Utama',
      metaDesc: 'Hubungi tim Wahana Data Utama untuk konsultasi dan informasi lebih lanjut.',
      isPublished: true,
      sections: {
        hero_title: 'Ayo Mulai\nDiskusi Strategis',
        hero_subtitle: 'Hubungi tim ahli kami untuk konsultasi mengenai kebutuhan riset, pengolahan data, atau solusi IT yang tepat bagi tantangan bisnis Anda saat ini.',
        hero_image: 'https://wahanadata.co.id/wp-content/uploads/2025/01/91ff19eb-9bae-41be-bd79-86c09efa26ae.jpg',
      },
    },
    {
      slug: 'article',
      title: 'Halaman Artikel',
      metaTitle: 'Berita & Artikel - Wahana Data Utama',
      metaDesc: 'Jelajahi berita dan artikel terbaru dari Wahana Data Utama.',
      isPublished: true,
      sections: {
        hero_title: 'Berita & Artikel',
        hero_subtitle: '',
        hero_image: '',
        related_title: 'Berita Terkait',
        share_title: 'Bagikan',
      },
    },
  ];

  for (const page of defaultPages) {
    await prisma.page.upsert({
      where: { slug: page.slug },
      update: {
        title: page.title,
        metaTitle: page.metaTitle,
        metaDesc: page.metaDesc,
        isPublished: page.isPublished,
        sections: page.sections,
      },
      create: page,
    });
  }

  console.log(`Default pages created/updated: ${defaultPages.map(p => p.slug).join(', ')}`);

  const generateSlug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const defaultServices = [
    { title: 'Survei', slug: 'survei', shortDescription: 'Layanan pengumpulan data primer yang akurat dengan metodologi ilmiah untuk kebutuhan riset institusi maupun korporasi.', icon: 'assignment', order: 1 },
    { title: 'Event Organizer', slug: 'event-organizer', shortDescription: 'Manajemen acara profesional mulai dari seminar, workshop, hingga peluncuran produk dengan standar eksekusi tinggi.', icon: 'groups', order: 2 },
    { title: 'Riset Data', slug: 'riset-data', shortDescription: 'Eksplorasi data mendalam untuk menemukan pola tersembunyi yang mendukung pengambilan keputusan berbasis bukti.', icon: 'database', order: 3 },
    { title: 'Riset Pasar', slug: 'riset-pasar', shortDescription: 'Analisis dinamika pasar dan perilaku konsumen untuk memenangkan persaingan di industri Anda.', icon: 'query_stats', order: 4 },
    { title: 'Analisis Data', slug: 'analisis-data', shortDescription: 'Pengolahan data statistik kompleks menjadi informasi yang mudah dipahami dan siap ditindaklanjuti.', icon: 'analytics', order: 5 },
    { title: 'Konsultasi IT', slug: 'konsultasi-it', shortDescription: 'Solusi teknologi informasi yang disesuaikan untuk mengoptimalkan efisiensi operasional bisnis Anda.', icon: 'terminal', order: 6 },
  ];

  for (const svc of defaultServices) {
    await prisma.service.upsert({
      where: { slug: svc.slug },
      update: { title: svc.title, shortDescription: svc.shortDescription, icon: svc.icon, order: svc.order, isActive: true },
      create: { ...svc, isActive: true, features: [], benefits: [], gallery: [] },
    });
  }

  console.log(`Default services created/updated: ${defaultServices.map(s => s.title).join(', ')}`);

  const projectData = [
    { title: 'BPK', client: 'BPK', year: 2024, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bpk-square-150x150.png', isHighlight: true, order: 0 },
    { title: 'BPOM', client: 'BPOM', year: 2024, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bpom-square-150x150.png', isHighlight: true, order: 1 },
    { title: 'BKPM', client: 'BKPM', year: 2024, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bkpm-square-150x150.png', isHighlight: true, order: 2 },
    { title: 'Kominfo', client: 'Kominfo', year: 2024, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kominfo-old-square-150x150.png', isHighlight: true, order: 3 },
    { title: 'Paljaya', client: 'Paljaya', year: 2023, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/paljaya-300x300.png', isHighlight: true, order: 0 },
    { title: 'Kominfo', client: 'Kominfo', year: 2023, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kominfo-old-square-150x150.png', isHighlight: true, order: 1 },
    { title: 'BPK', client: 'BPK', year: 2023, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bpk-square-150x150.png', isHighlight: true, order: 2 },
    { title: 'STM Yogya', client: 'STM Yogya', year: 2023, category: 'Pendidikan', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/stm-yogya-square-150x150.png', isHighlight: true, order: 3 },
    { title: 'Transpakuan', client: 'Transpakuan', year: 2023, category: 'Transportasi', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/transpakuan-square-resized-150x150.png', isHighlight: true, order: 4 },
    { title: 'BUMN', client: 'BUMN', year: 2022, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bumn-square-150x150.png', isHighlight: true, order: 0 },
    { title: 'Kominfo', client: 'Kominfo', year: 2022, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kominfo-old-square-150x150.png', isHighlight: true, order: 1 },
    { title: 'DKI Jakarta', client: 'DKI Jakarta', year: 2022, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/jakarta-square-150x150.png', isHighlight: true, order: 2 },
    { title: 'KPK', client: 'KPK', year: 2022, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kpk-square-150x150.png', isHighlight: true, order: 3 },
    { title: 'BPK', client: 'BPK', year: 2022, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bpk-square-150x150.png', isHighlight: true, order: 4 },
    { title: 'BKPM', client: 'BKPM', year: 2022, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bkpm-square-150x150.png', isHighlight: true, order: 5 },
    { title: 'Perpusnas', client: 'Perpusnas', year: 2022, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/perpusnas-square-150x150.png', isHighlight: true, order: 6 },
    { title: 'Blora', client: 'Blora', year: 2022, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/blora-square-150x150.png', isHighlight: true, order: 7 },
    { title: 'Injiniring', client: 'Injiniring', year: 2022, category: 'Swasta', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/injiniring-square-150x150.png', isHighlight: true, order: 8 },
    { title: 'Pakuan Jaya', client: 'Pakuan Jaya', year: 2022, category: 'Swasta', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/pakuan-jaya-square-150x150.png', isHighlight: true, order: 9 },
    { title: 'BPOM', client: 'BPOM', year: 2021, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bpom-square-150x150.png', isHighlight: true, order: 0 },
    { title: 'BPK', client: 'BPK', year: 2021, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bpk-square-150x150.png', isHighlight: true, order: 1 },
    { title: 'KPK', client: 'KPK', year: 2021, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kpk-square-150x150.png', isHighlight: true, order: 2 },
    { title: 'Kemendes', client: 'Kemendes', year: 2021, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kemendes-square-150x150.png', isHighlight: true, order: 3 },
    { title: 'Pakuan Jaya', client: 'Pakuan Jaya', year: 2021, category: 'Swasta', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/pakuan-jaya-square-150x150.png', isHighlight: true, order: 4 },
    { title: 'BKPM', client: 'BKPM', year: 2021, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bkpm-square-150x150.png', isHighlight: true, order: 5 },
    { title: 'Kominfo', client: 'Kominfo', year: 2021, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kominfo-old-square-150x150.png', isHighlight: true, order: 6 },
    { title: 'BPK', client: 'BPK', year: 2020, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bpk-square-150x150.png', isHighlight: true, order: 0 },
    { title: 'Kemendes', client: 'Kemendes', year: 2020, category: 'Pemerintah', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kemendes-square-150x150.png', isHighlight: true, order: 1 },
  ];

  await prisma.project.deleteMany();
  for (const proj of projectData) {
    await prisma.project.create({ data: proj });
  }

  console.log(`Portfolio projects seeded: ${projectData.length} projects`);

  const partnerData = [
    { name: 'BPK', category: 'Pemerintah', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bpk-square-150x150.png', isActive: true, order: 0 },
    { name: 'BPOM', category: 'Pemerintah', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bpom-square-150x150.png', isActive: true, order: 1 },
    { name: 'BKPM', category: 'Pemerintah', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bkpm-square-150x150.png', isActive: true, order: 2 },
    { name: 'Kominfo', category: 'Pemerintah', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kominfo-old-square-150x150.png', isActive: true, order: 3 },
    { name: 'Paljaya', category: 'Pemerintah', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/paljaya-300x300.png', isActive: true, order: 4 },
    { name: 'STM Yogya', category: 'Pendidikan', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/stm-yogya-square-150x150.png', isActive: true, order: 5 },
    { name: 'Transpakuan', category: 'Transportasi', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/transpakuan-square-resized-150x150.png', isActive: true, order: 6 },
    { name: 'BUMN', category: 'Pemerintah', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bumn-square-150x150.png', isActive: true, order: 7 },
    { name: 'DKI Jakarta', category: 'Pemerintah', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/jakarta-square-150x150.png', isActive: true, order: 8 },
    { name: 'KPK', category: 'Pemerintah', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kpk-square-150x150.png', isActive: true, order: 9 },
    { name: 'Perpusnas', category: 'Pemerintah', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/perpusnas-square-150x150.png', isActive: true, order: 10 },
    { name: 'Blora', category: 'Pemerintah', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/blora-square-150x150.png', isActive: true, order: 11 },
    { name: 'Injiniring', category: 'Swasta', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/injiniring-square-150x150.png', isActive: true, order: 12 },
    { name: 'Pakuan Jaya', category: 'Swasta', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/pakuan-jaya-square-150x150.png', isActive: true, order: 13 },
    { name: 'Kemendes', category: 'Pemerintah', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kemendes-square-150x150.png', isActive: true, order: 14 },
  ];

  await prisma.partner.deleteMany();
  for (const partner of partnerData) {
    await prisma.partner.create({ data: partner });
  }

  console.log(`Partners seeded: ${partnerData.length} partners`);

  const galleryData = [
    { title: 'Rapat Koordinasi Tim', url: 'https://wahanadata.co.id/wp-content/uploads/2025/01/1384bbe7-3362-446d-b989-77114335e7ea-scaled.jpg', description: 'Koordinasi strategis bersama tim profesional WDU.', category: 'Kegiatan', isActive: true, order: 0 },
    { title: 'Diskusi dan Kolaborasi', url: 'https://wahanadata.co.id/wp-content/uploads/2025/01/433319d2-e1de-4c4f-9a80-b83df6470507-scaled.jpg', description: 'Diskusi terfokus untuk menghasilkan solusi data terbaik.', category: 'Kegiatan', isActive: true, order: 1 },
    { title: 'Kantor Wahana Data Utama', url: 'https://sis.wahanadata.co.id/img/wdu-building.jpg', description: 'Markas besar WDU yang menjadi pusat inovasi dan riset.', category: 'Profil', isActive: true, order: 2 },
    { title: 'Seminar dan Edukasi', url: 'https://wahanadata.co.id/wp-content/uploads/2025/01/feac7c05-7818-4564-951d-893e14f37bfe-scaled.jpg', description: 'Seminar edukatif untuk berbagi wawasan dan pengalaman.', category: 'Kegiatan', isActive: true, order: 3 },
    { title: 'Pelayanan Konsultasi', url: 'https://wahanadata.co.id/wp-content/uploads/2025/01/91ff19eb-9bae-41be-bd79-86c09efa26ae.jpg', description: 'Pelayanan konsultasi profesional untuk kebutuhan data Anda.', category: 'Layanan', isActive: true, order: 4 },
  ];

  await prisma.documentationGallery.deleteMany();
  for (const item of galleryData) {
    await prisma.documentationGallery.create({ data: item });
  }

  console.log(`Gallery items seeded: ${galleryData.length} items`);

  // Seed Categories
  const categories = [
    { name: 'Teknologi', slug: 'teknologi' },
    { name: 'Perusahaan', slug: 'perusahaan' },
    { name: 'Tips', slug: 'tips' },
    { name: 'Event', slug: 'event' },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name },
      create: cat,
    });
  }

  console.log(`Categories created/updated: ${categories.map(c => c.name).join(', ')}`);

  // Seed Articles
  const articles = [
    {
      slug: 'wdu-raih-penghargaan-best-data-solution-2025',
      title: 'Wahana Data Utama Raih Penghargaan Best Data Solution 2025',
      summary: 'Penghargaan prestisius ini diberikan kepada Wahana Data Utama atas kontribusi dalam transformasi data dan solusi analytics untuk berbagai institusi pemerintah dan swasta di Indonesia.',
      content: '<p>Jakarta - Wahana Data Utama berhasil diraih penghargaan Best Data Solution 2025 dari Indonesia Data & Analytics Awards. Penghargaan ini diberikan kepada perusahaan yang telah menunjukkan dedikasi luar biasa dalam menyediakan solusi data yang inovatif dan berdampak bagi kliennya.</p><p>"Ini adalah pengakuan atas kerja keras tim kami selama bertahun-tahun dalam membangun infrastruktur data yang handal dan solusi analytics yang akurat," kata CEO Wahana Data Utama dalam keterangan persnya.</p><p>Perusahaan yang didirikan sejak 2006 ini telah melayani lebih dari 25 enterprise clients dan menyelesaikan lebih dari 150 proyek di berbagai sektor.</p>',
      featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/34695135-c70d-4d76-92d5-10c39eb5390f.jpg',
      category: 'Perusahaan',
      author: 'Tim WD',
      tags: ['penghargaan', 'data', '2025'],
      publishedAt: new Date('2025-01-15'),
      views: 1250,
      isFeatured: true,
      isPublished: true,
    },
    {
      slug: 'strategi-data-analytics-2025',
      title: 'Strategi Data Analytics yang Harus Diketahui Perusahaan di 2025',
      summary: 'Transformasi digital semakin pesat, perusahaan perlu memahami strategi data analytics terkini untuk tetap kompetitif di era informasi.',
      content: '<p>Dalam era digital yang semakin kompleks, strategi data analytics menjadi kunci keberhasilan bisnis...</p>',
      featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bpom-square-150x150.png',
      category: 'Teknologi',
      author: 'Tim WD',
      tags: ['analytics', 'strategi', '2025'],
      publishedAt: new Date('2025-01-12'),
      views: 890,
      isFeatured: false,
      isPublished: true,
    },
    {
      slug: 'implementasi-big-data-indonesia',
      title: 'Implementasi Big Data di Indonesia: Tantangan dan Peluang',
      summary: 'Potensi big data di Indonesia sangat besar, namun masih ada tantangan yang perlu diatasi untuk memaksimalkan penggunaannya.',
      content: '<p>Indonesia merupakan salah satu negara dengan jumlah pengguna internet terbesar...</p>',
      featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kominfo-old-square-150x150.png',
      category: 'Teknologi',
      author: 'Tim WD',
      tags: ['big data', 'indonesia'],
      publishedAt: new Date('2025-01-10'),
      views: 756,
      isFeatured: false,
      isPublished: true,
    },
    {
      slug: 'kolaborasi-bpk-wahanadata',
      title: 'Wahana Data Utama Perluas Kolaborasi dengan BPK',
      summary: 'Kerja sama strategis dengan Badan Pemeriksa Keuangan untuk meningkatkan transparansi dan akuntabilitas data pengelolaan keuangan negara.',
      content: '<p>Kerja sama ini merupakan kelanjutan dari proyek successful sebelumnya...</p>',
      featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bpk-square-150x150.png',
      category: 'Perusahaan',
      author: 'Tim WD',
      tags: ['kolaborasi', 'bpk'],
      publishedAt: new Date('2025-01-08'),
      views: 620,
      isFeatured: false,
      isPublished: true,
    },
    {
      slug: 'tips-memanfaatkan-data-bisnis',
      title: '5 Tips Memanfaat Data untuk Mengembangkan Bisnis',
      summary: 'Data adalah aset berharga yang jika dimanatkan dengan benar dapat mendorong pertumbuhan bisnis secara signifikan.',
      content: '<p>Berikut adalah tips-tips penting dalam memanfaatkan data untuk bisnis...</p>',
      featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bkpm-square-150x150.png',
      category: 'Tips',
      author: 'Tim WD',
      tags: ['tips', 'bisnis'],
      publishedAt: new Date('2025-01-05'),
      views: 1100,
      isFeatured: false,
      isPublished: true,
    },
    {
      slug: 'seminar-data-science-2025',
      title: 'Wahana Data Utama Selenggarakan Seminar Data Science 2025',
      summary: 'Seminar nasional yang akan membahas tren terbaru dalam data science dan artificial intelligence untuk perkembangan industri.',
      content: '<p>Seminar ini akan menjadi wadah bagi praktisi dan akademisi...</p>',
      featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/jakarta-square-150x150.png',
      category: 'Event',
      author: 'Tim WD',
      tags: ['seminar', 'data science'],
      publishedAt: new Date('2025-01-03'),
      views: 450,
      isFeatured: false,
      isPublished: true,
    },
    {
      slug: 'tren-ai-bisnis-2025',
      title: 'Tren Kecerdasan Buatan yang Akan Mengubah Bisnis di 2025',
      summary: 'AI terus berkembang dan membawa perubahan signifikan dalam cara perusahaan beroperasi dan mengambil keputusan.',
      content: '<p>Kecerdasan buatan telah menjadi bagian integral dari dunia bisnis...</p>',
      featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kpk-square-150x150.png',
      category: 'Teknologi',
      author: 'Tim WD',
      tags: ['ai', 'tren'],
      publishedAt: new Date('2024-12-28'),
      views: 980,
      isFeatured: false,
      isPublished: true,
    },
    {
      slug: 'pelatihan-data-analytics-untuk-karyawan',
      title: 'Wahana Data Utama Selenggarakan Pelatihan Data Analytics untuk Karyawan',
      summary: 'Program pelatihan untuk meningkatkan kemampuan karyawan dalam menganalisis dan memanfaatkan data perusahaan.',
      content: '<p>Pelatihan ini diikuti oleh karyawan dari berbagai departemen...</p>',
      featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/perpusnas-square-150x150.png',
      category: 'Event',
      author: 'Tim WD',
      tags: ['pelatihan', 'karyawan'],
      publishedAt: new Date('2024-12-25'),
      views: 320,
      isFeatured: false,
      isPublished: true,
    },
  ];

  for (const article of articles) {
    await prisma.article.upsert({
      where: { slug: article.slug },
      update: {
        title: article.title,
        summary: article.summary,
        content: article.content,
        featuredImage: article.featuredImage,
        category: article.category,
        author: article.author,
        tags: article.tags,
        publishedAt: article.publishedAt,
        views: article.views,
        isFeatured: article.isFeatured,
        isPublished: article.isPublished,
      },
      create: article,
    });
  }

  console.log(`Articles created/updated: ${articles.length}`);

  const configs: { key: string; value: string }[] = [
    { key: 'site_name', value: 'Wahana Data Utama' },
    { key: 'site_tagline', value: 'Data Terpadu, Solusi Cerdas, Hasil Maksimal' },
    { key: 'company_email', value: 'wahanadata@yahoo.com' },
    { key: 'company_phone', value: '(0251) 755 2099' },
    { key: 'company_address', value: 'Blok AE No. 01, Jl. Terapi Raya, RT 03/19, Menteng\nKec. Bogor Barat, Kota Bogor, Jawa Barat 16111' },
    { key: 'site_footer_copyright', value: '© 2026 PT. Wahana Data Utama. All rights reserved.' },
    { key: 'youtube_url', value: 'https://www.youtube.com/@wahanadatautama9110' },
    { key: 'instagram_url', value: '#' },
    { key: 'company_profile_pdf', value: '' },
  ];

  for (const config of configs) {
    await prisma.siteConfig.upsert({
      where: { key: config.key },
      update: { value: config.value },
      create: config,
    });
  }
  console.log(`Site configs created/updated: ${configs.length}`);
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
