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
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
