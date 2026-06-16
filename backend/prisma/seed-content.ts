import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Admin user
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
  console.log('✓ Admin user: admin@wdu.co.id / admin123');

  // 2. Pages
  const pages = [
    {
      slug: 'home',
      title: 'Home',
      sections: {
        hero_title: 'Data Terpadu, Solusi Cerdas, Hasil Maksimal',
        hero_subtitle: 'Kami menghadirkan ekosistem data yang terintegrasi untuk mendukung transformasi digital bisnis dan pemerintahan Indonesia.',
        hero_image: 'https://wahanadata.co.id/wp-content/uploads/2025/01/1384bbe7-3362-446d-b989-77114335e7ea-scaled.jpg',
        services_title: 'Layanan Kami',
        services_subtitle: 'Solusi terbaik untuk kebutuhan data dan riset Anda.',
        clients_title: 'Klien & Mitra Kami',
        clients_subtitle: 'Dipercaya oleh berbagai instansi pemerintah dan perusahaan swasta.',
        gallery_title: 'Galeri Kegiatan',
        gallery_subtitle: 'Dokumentasi kegiatan dan kolaborasi kami.',
        commitment_body: 'Dengan komitmen yang kuat terhadap inovasi dan keakuratan data, Wahana Data Utama siap menjadi mitra terpercaya bagi bisnis dan organisasi.',
      },
      isPublished: true,
    },
    {
      slug: 'tentang-kami',
      title: 'Tentang Kami',
      sections: {
        hero_title: 'Mengubah Data Menjadi Kekuatan Untuk Keputusan Cerdas',
        hero_subtitle: 'Wahana Data Utama adalah mitra terpercaya dalam bidang riset dan analisis data.',
        hero_image: 'https://wahanadata.co.id/wp-content/uploads/2025/01/1384bbe7-3362-446d-b989-77114335e7ea-1-scaled.jpg',
        content: 'Wahana Data Utama berdiri sejak 2006, berkomitmen membantu organisasi pemerintah dan swasta dalam pengambilan keputusan berbasis data.',
        vision: 'Menjadi mitra terdepan dalam transformasi data di Indonesia.',
        mission: 'Menyediakan solusi riset dan analisis data yang akurat, tepat waktu, dan inovatif.',
      },
      isPublished: true,
    },
    {
      slug: 'layanan',
      title: 'Layanan',
      sections: {
        hero_title: 'Solusi Terbaik Untuk Kebutuhan Anda',
        hero_subtitle: 'Kami menyediakan berbagai layanan riset, analisis data, dan konsultasi teknologi.',
        hero_image: 'https://wahanadata.co.id/wp-content/uploads/elementor/thumbs/layanan-header-scaled-qzz41v3uq1iw5ezxx3694wk5veazbnw3q62nnmrcww.jpg',
        content_title: 'Layanan Profesional',
        content_subtitle: 'Didukung oleh tim ahli berpengalaman di bidangnya.',
      },
      isPublished: true,
    },
    {
      slug: 'portfolio',
      title: 'Portofolio',
      sections: {
        hero_title: 'Jejak Kolaborasi Dan Kepercayaan',
        hero_subtitle: 'Kami bangga telah bermitra dengan berbagai institusi pemerintah dan swasta.',
        hero_image: 'https://wahanadata.co.id/wp-content/uploads/2025/01/1384bbe7-3362-446d-b989-77114335e7ea-scaled.jpg',
        experience_title: 'Collaboration Experience',
        experience_subtitle: 'Perjalanan kolaborasi kami bersama berbagai institusi terpercaya.',
        commitment_body: 'Dengan komitmen yang kuat terhadap inovasi dan keakuratan data, Wahana Data Utama siap menjadi mitra terpercaya.',
      },
      isPublished: true,
    },
    {
      slug: 'kontak',
      title: 'Kontak',
      sections: {
        hero_title: 'Siap Membantu Anda',
        hero_subtitle: 'Tim profesional kami siap memberikan konsultasi dan menjawab pertanyaan Anda.',
        hero_image: 'https://wahanadata.co.id/wp-content/uploads/elementor/thumbs/kontak-header-r02xh9skmo5ipym1j4rohxyhov5sjnraxkbp516srk.jpg',
        address: 'Jl. Abdul Majid Raya No.43, Cipedak, Jagakarsa, Jakarta Selatan 12630',
        phone: '021-78883028',
        email: 'info@wahanadata.co.id',
        map_embed: 'https://www.google.com/maps/embed?pb=!1m18...',
      },
      isPublished: true,
    },
  ];

  for (const page of pages) {
    await prisma.page.upsert({
      where: { slug: page.slug },
      update: { sections: page.sections, isPublished: page.isPublished },
      create: page,
    });
  }
  console.log('✓ 5 pages created');

  // 3. Services
  // Delete existing services first, then re-create
  await prisma.service.deleteMany();
  const services = [
    {
      title: 'Riset Pasar',
      slug: 'riset-pasar',
      shortDescription: 'Jelajahi peluang baru dan pahami tren pasar dengan riset pasar yang membantu bisnis Anda tetap di depan.',
      fullDescription: 'Layanan riset pasar komprehensif untuk memahami tren industri, perilaku konsumen, dan peluang pertumbuhan bisnis.',
      icon: 'insights',
      order: 1,
      isActive: true,
    },
    {
      title: 'Analisis Data',
      slug: 'analisis-data',
      shortDescription: 'Mengolah data mentah menjadi wawasan berharga untuk pengambilan keputusan yang presisi.',
      fullDescription: 'Analisis data statistik, data mining, dan visualisasi data untuk mendukung keputusan berbasis bukti.',
      icon: 'analytics',
      order: 2,
      isActive: true,
    },
    {
      title: 'Konsultasi IT',
      slug: 'konsultasi-it',
      shortDescription: 'Strategi teknologi yang selaras dengan visi bisnis Anda untuk efisiensi maksimal.',
      fullDescription: 'Konsultasi teknologi informasi mencakup perencanaan, implementasi, dan optimasi sistem IT untuk organisasi Anda.',
      icon: 'computer',
      order: 3,
      isActive: true,
    },
    {
      title: 'Survei',
      slug: 'survei',
      shortDescription: 'Dapatkan wawasan berharga melalui survei yang dirancang khusus untuk kebutuhan Anda.',
      fullDescription: 'Layanan survei kuantitatif dan kualitatif untuk mengumpulkan data akurat dari responden target.',
      icon: 'fact_check',
      order: 4,
      isActive: true,
    },
    {
      title: 'Event Organizer',
      slug: 'event-organizer',
      shortDescription: 'Kami dengan senang hati siap membantu mewujudkan acara impian Anda.',
      fullDescription: 'Layanan event organizer profesional untuk seminar, workshop, konferensi, dan acara korporat lainnya.',
      icon: 'calendar_today',
      order: 5,
      isActive: true,
    },
    {
      title: 'Riset Data',
      slug: 'riset-data',
      shortDescription: 'Layanan riset data mendalam untuk mendukung pengambilan keputusan berbasis bukti.',
      fullDescription: 'Riset data mencakup pengumpulan, pengolahan, dan analisis data untuk menghasilkan rekomendasi strategis.',
      icon: 'lightbulb',
      order: 6,
      isActive: true,
    },
  ];

  for (const service of services) {
    await prisma.service.create({ data: service });
  }
  console.log('✓ 6 services created');

  // 4. Partners / Clients
  await prisma.partner.deleteMany();
  const partners = [
    { name: 'BPK', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bpk-square-150x150.png', category: 'Pemerintah', year: '2024', order: 1, isActive: true },
    { name: 'BPOM', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bpom-square-150x150.png', category: 'Pemerintah', year: '2024', order: 2, isActive: true },
    { name: 'BKPM', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bkpm-square-150x150.png', category: 'Pemerintah', year: '2024', order: 3, isActive: true },
    { name: 'Kominfo', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kominfo-old-square-150x150.png', category: 'Pemerintah', year: '2024', order: 4, isActive: true },
    { name: 'Paljaya', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/paljaya-300x300.png', category: 'BUMD', year: '2023', order: 5, isActive: true },
    { name: 'Komdigi', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kominfo-old-square-150x150.png', category: 'Pemerintah', year: '2023', order: 6, isActive: true },
    { name: 'STM Yogya', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/stm-yogya-square-150x150.png', category: 'Pendidikan', year: '2023', order: 7, isActive: true },
    { name: 'Transpakuan', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/transpakuan-square-resized-150x150.png', category: 'BUMD', year: '2023', order: 8, isActive: true },
    { name: 'BUMN', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bumn-square-150x150.png', category: 'BUMN', year: '2022', order: 9, isActive: true },
    { name: 'Jaya Raya', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/jakarta-square-150x150.png', category: 'BUMD', year: '2022', order: 10, isActive: true },
    { name: 'KPK', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kpk-square-150x150.png', category: 'Pemerintah', year: '2022', order: 11, isActive: true },
    { name: 'Perpusnas', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/perpusnas-square-150x150.png', category: 'Pemerintah', year: '2022', order: 12, isActive: true },
    { name: 'Blora', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/blora-square-150x150.png', category: 'Pemerintah', year: '2022', order: 13, isActive: true },
    { name: 'PEPI Serpong', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/stm-yogya-square-150x150.png', category: 'Pendidikan', year: '2022', order: 14, isActive: true },
    { name: 'Pasar Pakuan Jaya', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/transpakuan-square-resized-150x150.png', category: 'BUMD', year: '2022', order: 15, isActive: true },
    { name: 'Kemendes PDTT', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kemendes-square-150x150.png', category: 'Pemerintah', year: '2021', order: 16, isActive: true },
    { name: 'DKI Jakarta', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/jakarta-square-150x150.png', category: 'Pemerintah', year: '2021', order: 17, isActive: true },
    { name: 'OJK', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bpk-square-150x150.png', category: 'Pemerintah', year: '2020', order: 18, isActive: true },
    { name: 'BPS', logo: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bpk-square-150x150.png', category: 'Pemerintah', year: '2020', order: 19, isActive: true },
  ];

  for (const p of partners) {
    await prisma.partner.create({ data: p });
  }
  console.log('✓ 19 partners created');

  // 5. Gallery items (DocumentationGallery)
  const galleries = [
    { title: 'Kantor WDU', url: 'https://wahanadata.co.id/wp-content/uploads/2025/01/91ff19eb-9bae-41be-bd79-86c09efa26ae.jpg', category: 'Kantor', isActive: true, order: 1 },
    { title: 'Tim WDU', url: 'https://wahanadata.co.id/wp-content/uploads/2025/01/1384bbe7-3362-446d-b989-77114335e7ea-scaled.jpg', category: 'Kegiatan', isActive: true, order: 2 },
    { title: 'Kegiatan 1', url: 'https://wahanadata.co.id/wp-content/uploads/2025/01/433319d2-e1de-4c4f-9a80-b83df6470507-scaled.jpg', category: 'Kegiatan', isActive: true, order: 3 },
    { title: 'Kegiatan 2', url: 'https://wahanadata.co.id/wp-content/uploads/2025/01/feac7c05-7818-4564-951d-893e14f37bfe.jpg', category: 'Kegiatan', isActive: true, order: 4 },
    { title: 'Kolaborasi', url: 'https://wahanadata.co.id/wp-content/uploads/2025/01/34695135-c70d-4d76-92d5-10c39eb5390f.jpg', category: 'Kegiatan', isActive: true, order: 5 },
    { title: 'Kegiatan 3', url: 'https://wahanadata.co.id/wp-content/uploads/2025/01/a3f30e87-3b43-418b-b4ba-4529ed4e895a.jpg', category: 'Kegiatan', isActive: true, order: 6 },
  ];

  for (const g of galleries) {
    await prisma.documentationGallery.create({ data: g });
  }
  console.log('✓ 6 gallery items created');

  // 6. Site Config
  const configs: { key: string; value: string }[] = [
    { key: 'site_name', value: 'Wahana Data Utama' },
    { key: 'site_tagline', value: 'Data Terpadu, Solusi Cerdas, Hasil Maksimal' },
    { key: 'site_description', value: 'Pusat riset dan analisis data terpercaya di Indonesia.' },
    { key: 'site_email', value: 'info@wahanadata.co.id' },
    { key: 'site_phone', value: '021-78883028' },
    { key: 'site_address', value: 'Jl. Abdul Majid Raya No.43, Cipedak, Jagakarsa, Jakarta Selatan 12630' },
    { key: 'site_whatsapp', value: '62881012394686' },
    { key: 'company_profile_pdf', value: '' },
  ];

  for (const config of configs) {
    await prisma.siteConfig.upsert({
      where: { key: config.key },
      update: { value: config.value },
      create: config,
    });
  }
  console.log('✓ 8 site configs created');

  // 7. Projects (for portfolio/experience page)
  const projects = [
    { title: 'Sistem Informasi BPK', client: 'BPK RI', category: 'Web Development', year: 2024, description: 'Pengembangan sistem informasi untuk audit keuangan negara.', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bpk-square-150x150.png', isHighlight: true, order: 1 },
    { title: 'Sistem Pengawasan BPOM', client: 'BPOM RI', category: 'Web Development', year: 2024, description: 'Sistem pengawasan obat dan makanan terintegrasi.', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bpom-square-150x150.png', isHighlight: true, order: 2 },
    { title: 'Portal BKPM', client: 'BKPM', category: 'Web Development', year: 2024, description: 'Portal investasi dan perizinan online.', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bkpm-square-150x150.png', isHighlight: true, order: 3 },
    { title: 'Sistem Informasi Kominfo', client: 'Kominfo', category: 'Web Development', year: 2024, description: 'Sistem informasi komunikasi dan informatika.', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kominfo-old-square-150x150.png', isHighlight: true, order: 4 },
    { title: 'Aplikasi Paljaya', client: 'Paljaya', category: 'Mobile App', year: 2023, description: 'Aplikasi mobile untuk layanan publik.', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/paljaya-300x300.png', isHighlight: true, order: 5 },
    { title: 'Sistem STM Yogya', client: 'STM Yogya', category: 'Web Development', year: 2023, description: 'Sistem informasi manajemen sekolah.', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/stm-yogya-square-150x150.png', isHighlight: true, order: 6 },
    { title: 'Aplikasi Transpakuan', client: 'Transpakuan', category: 'Mobile App', year: 2023, description: 'Aplikasi transportasi publik.', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/transpakuan-square-resized-150x150.png', isHighlight: true, order: 7 },
    { title: 'Portal BUMN', client: 'BUMN', category: 'Web Development', year: 2022, description: 'Portal informasi BUMN Indonesia.', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bumn-square-150x150.png', isHighlight: true, order: 8 },
    { title: 'Sistem DKI Jakarta', client: 'Pemprov DKI Jakarta', category: 'Web Development', year: 2022, description: 'Sistem informasi pemerintahan DKI Jakarta.', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/jakarta-square-150x150.png', isHighlight: true, order: 9 },
    { title: 'Sistem KPK', client: 'KPK RI', category: 'Web Development', year: 2022, description: 'Sistem pelaporan dan monitoring KPK.', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kpk-square-150x150.png', isHighlight: true, order: 10 },
    { title: 'Sistem Perpusnas', client: 'Perpusnas RI', category: 'Web Development', year: 2022, description: 'Sistem perpustakaan nasional digital.', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/perpusnas-square-150x150.png', isHighlight: true, order: 11 },
    { title: 'Sistem Blora', client: 'Pemkab Blora', category: 'Web Development', year: 2022, description: 'Sistem informasi pemerintah kabupaten Blora.', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/blora-square-150x150.png', isHighlight: true, order: 12 },
    { title: 'Sistem Kemendes', client: 'Kemendes RI', category: 'Web Development', year: 2021, description: 'Sistem informasi pembangunan desa.', imageUrl: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kemendes-square-150x150.png', isHighlight: true, order: 13 },
  ];

  for (const project of projects) {
    await prisma.project.create({ data: project });
  }
  console.log('✓ 13 projects created');

  console.log('');
  console.log('Database seeded successfully!');
  console.log('Login: admin@wdu.co.id / admin123');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
