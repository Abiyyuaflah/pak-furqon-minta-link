import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const categoryNames = ['Teknologi', 'Perusahaan', 'Tips', 'Event'];
  for (const name of categoryNames) {
    const slug = name.toLowerCase();
    await prisma.category.upsert({
      where: { slug },
      update: { name },
      create: { name, slug },
    });
  }
  console.log('Categories seeded');

  const articles = [
    { slug: 'wdu-raih-penghargaan-best-data-solution-2025', title: 'Wahana Data Utama Raih Penghargaan Best Data Solution 2025', summary: 'Penghargaan prestisius ini diberikan kepada Wahana Data Utama atas kontribusi dalam transformasi data dan solusi analytics untuk berbagai institusi pemerintah dan swasta di Indonesia.', content: '<p>Jakarta - Wahana Data Utama berhasil diraih penghargaan Best Data Solution 2025 dari Indonesia Data & Analytics Awards. Penghargaan ini diberikan kepada perusahaan yang telah menunjukkan dedikasi luar biasa dalam menyediakan solusi data yang inovatif dan berdampak bagi kliennya.</p><p>"Ini adalah pengakuan atas kerja keras tim kami selama bertahun-tahun dalam membangun infrastruktur data yang handal dan solusi analytics yang akurat," kata CEO Wahana Data Utama dalam keterangan persnya.</p><p>Perusahaan yang didirikan sejak 2006 ini telah melayani lebih dari 25 enterprise clients dan menyelesaikan lebih dari 150 proyek di berbagai sektor.</p>', featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/34695135-c70d-4d76-92d5-10c39eb5390f.jpg', category: 'Perusahaan', author: 'Tim WD', tags: ['penghargaan', 'data', '2025'], publishedAt: new Date('2025-01-15'), views: 1250, isFeatured: true },
    { slug: 'strategi-data-analytics-2025', title: 'Strategi Data Analytics yang Harus Diketahui Perusahaan di 2025', summary: 'Transformasi digital semakin pesat, perusahaan perlu memahami strategi data analytics terkini untuk tetap kompetitif di era informasi.', content: '<p>Dalam era digital yang semakin kompleks, strategi data analytics menjadi kunci keberhasilan bisnis...</p>', featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bpom-square-150x150.png', category: 'Teknologi', author: 'Tim WD', tags: ['analytics', 'strategi', '2025'], publishedAt: new Date('2025-01-12'), views: 890, isFeatured: false },
    { slug: 'implementasi-big-data-indonesia', title: 'Implementasi Big Data di Indonesia: Tantangan dan Peluang', summary: 'Potensi big data di Indonesia sangat besar, namun masih ada tantangan yang perlu diatasi untuk memaksimalkan penggunaannya.', content: '<p>Indonesia merupakan salah satu negara dengan jumlah pengguna internet terbesar...</p>', featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kominfo-old-square-150x150.png', category: 'Teknologi', author: 'Tim WD', tags: ['big data', 'indonesia'], publishedAt: new Date('2025-01-10'), views: 756, isFeatured: false },
    { slug: 'kolaborasi-bpk-wahanadata', title: 'Wahana Data Utama Perluas Kolaborasi dengan BPK', summary: 'Kerja sama strategis dengan Badan Pemeriksa Keuangan untuk meningkatkan transparansi dan akuntabilitas data pengelolaan keuangan negara.', content: '<p>Kerja sama ini merupakan kelanjutan dari proyek successful sebelumnya...</p>', featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bpk-square-150x150.png', category: 'Perusahaan', author: 'Tim WD', tags: ['kolaborasi', 'bpk'], publishedAt: new Date('2025-01-08'), views: 620, isFeatured: false },
    { slug: 'tips-memanfaatkan-data-bisnis', title: '5 Tips Memanfaat Data untuk Mengembangkan Bisnis', summary: 'Data adalah aset berharga yang jika dimanatkan dengan benar dapat mendorong pertumbuhan bisnis secara signifikan.', content: '<p>Berikut adalah tips-tips penting dalam memanfaatkan data untuk bisnis...</p>', featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bkpm-square-150x150.png', category: 'Tips', author: 'Tim WD', tags: ['tips', 'bisnis'], publishedAt: new Date('2025-01-05'), views: 1100, isFeatured: false },
    { slug: 'seminar-data-science-2025', title: 'Wahana Data Utama Selenggarakan Seminar Data Science 2025', summary: 'Seminar nasional yang akan membahas tren terbaru dalam data science dan artificial intelligence untuk perkembangan industri.', content: '<p>Seminar ini akan menjadi wadah bagi praktisi dan akademisi...</p>', featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/jakarta-square-150x150.png', category: 'Event', author: 'Tim WD', tags: ['seminar', 'data science'], publishedAt: new Date('2025-01-03'), views: 450, isFeatured: false },
    { slug: 'tren-ai-bisnis-2025', title: 'Tren Kecerdasan Buatan yang Akan Mengubah Bisnis di 2025', summary: 'AI terus berkembang dan membawa perubahan signifikan dalam cara perusahaan beroperasi dan mengambil keputusan.', content: '<p>Kecerdasan buatan telah menjadi bagian integral dari dunia bisnis...</p>', featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kpk-square-150x150.png', category: 'Teknologi', author: 'Tim WD', tags: ['ai', 'tren'], publishedAt: new Date('2024-12-28'), views: 980, isFeatured: false },
    { slug: 'pelatihan-data-analytics-untuk-karyawan', title: 'Wahana Data Utama Selenggarakan Pelatihan Data Analytics untuk Karyawan', summary: 'Program pelatihan untuk meningkatkan kemampuan karyawan dalam menganalisis dan memanfaatkan data perusahaan.', content: '<p>Pelatihan ini diikuti oleh karyawan dari berbagai departemen...</p>', featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/perpusnas-square-150x150.png', category: 'Event', author: 'Tim WD', tags: ['pelatihan', 'karyawan'], publishedAt: new Date('2024-12-25'), views: 320, isFeatured: false },
  ];

  for (const article of articles) {
    await prisma.article.upsert({
      where: { slug: article.slug },
      update: article,
      create: article,
    });
  }
  console.log(`Articles seeded: ${articles.length}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
