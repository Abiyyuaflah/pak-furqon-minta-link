import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Footer from '../components/Footer';

interface Article {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  featuredImage: string;
  category: string;
  author: string;
  tags: string[];
  publishedAt: string;
  views: number;
  isFeatured: boolean;
}

const DUMMY_ARTICLES: Article[] = [
  {
    id: '1',
    slug: 'wdu-raih-penghargaan-best-data-solution-2025',
    title: 'Wahana Data Utama Raih Penghargaan Best Data Solution 2025',
    summary: 'Penghargaan prestisius ini diberikan kepada Wahana Data Utama atas kontribusi dalam transformasi data dan solusi analytics untuk berbagai institusi pemerintah dan swasta di Indonesia.',
    content: `<p class="mb-6">Jakarta - Wahana Data Utama berhasil diraih penghargaan Best Data Solution 2025 dari Indonesia Data & Analytics Awards. Penghargaan ini diberikan kepada perusahaan yang telah menunjukkan dedikasi luar biasa dalam menyediakan solusi data yang inovatif dan berdampak bagi kliennya.</p>

<p class="mb-6">"Ini adalah pengakuan atas kerja keras tim kami selama bertahun-tahun dalam membangun infrastruktur data yang handal dan solusi analytics yang akurat," kata CEO Wahana Data Utama dalam keterangan persnya. Ia juga menambahkan bahwa penghargaan ini akan menjadi motivasi tambahan untuk terus berkembang dan memberikan yang terbaik bagi seluruh klien.</p>

<p class="mb-6">Perusahaan yang didirikan sejak 2006 ini telah melayani lebih dari 25 enterprise clients dan menyelesaikan lebih dari 150 proyek di berbagai sektor termasuk pemerintah, keuangan, kesehatan, dan retail.</p>

<h2 class="text-2xl font-black mt-10 mb-4">Tentang Penghargaan</h2>
<p class="mb-6">Indonesia Data & Analytics Awards merupakan acara tahunan yang menghargai institusi dan perusahaan yang telah berkontribusi signifikan dalam pengembangan ekosistem data di Indonesia. Penghargaan ini mencakup berbagai kategori mulai dari Best Data Solution, Best Analytics Implementation, hingga Data Driven Company of the Year.</p>

<h2 class="text-2xl font-black mt-10 mb-4">Komitmen Masa Depan</h2>
<p class="mb-6">Dengan diraihnya penghargaan ini, Wahana Data Utama menegaskan komitmennya untuk terus inovasi dalam bidang data dan analytics. Perusahaan berencana untuk memperluas jangkauan layanan ke lebih banyak industri dan memperkenalkan solusi AI terbaru untuk membantu klien mengambil keputusan berbasis data.</p>

<blockquote class="border-l-4 border-[#1a3d1c] pl-6 my-8 italic text-gray-600">
  "Data adalah aset paling berharga di era digital. Kami berkomitmen untuk membantu setiap klien memaksimalkan nilai dari data mereka."
</blockquote>

<p class="mb-6">Wahana Data Utama juga berencana untuk mengembangkan program pelatihan dan sertifikasi data analytics untuk meningkatkan kapasitas sumber daya manusia Indonesia dalam menghadapi era big data.</p>`,
    featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/34695135-c70d-4d76-92d5-10c39eb5390f.jpg',
    category: 'Perusahaan',
    author: 'Tim WD',
    tags: ['penghargaan', 'data', '2025', 'analytics'],
    publishedAt: '2025-01-15',
    views: 1250,
    isFeatured: true,
  },
  {
    id: '2',
    slug: 'strategi-data-analytics-2025',
    title: 'Strategi Data Analytics yang Harus Diketahui Perusahaan di 2025',
    summary: 'Transformasi digital semakin pesat, perusahaan perlu memahami strategi data analytics terkini untuk tetap kompetitif di era informasi.',
    content: '<p>Dalam era digital yang semakin kompleks, strategi data analytics menjadi kunci keberhasilan bisnis...</p>',
    featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bpom-square-150x150.png',
    category: 'Teknologi',
    author: 'Tim WD',
    tags: ['analytics', 'strategi', '2025'],
    publishedAt: '2025-01-12',
    views: 890,
    isFeatured: false,
  },
  {
    id: '3',
    slug: 'implementasi-big-data-indonesia',
    title: 'Implementasi Big Data di Indonesia: Tantangan dan Peluang',
    summary: 'Potensi big data di Indonesia sangat besar, namun masih ada tantangan yang perlu diatasi untuk memaksimalkan penggunaannya.',
    content: '<p>Indonesia merupakan salah satu negara dengan jumlah pengguna internet terbesar...</p>',
    featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kominfo-old-square-150x150.png',
    category: 'Teknologi',
    author: 'Tim WD',
    tags: ['big data', 'indonesia'],
    publishedAt: '2025-01-10',
    views: 756,
    isFeatured: false,
  },
  {
    id: '4',
    slug: 'kolaborasi-bpk-wahanadata',
    title: 'Wahana Data Utama Perluas Kolaborasi dengan BPK',
    summary: 'Kerja sama strategis dengan Badan Pemeriksa Keuangan untuk meningkatkan transparansi dan akuntabilitas data pengelolaan keuangan negara.',
    content: '<p>Kerja sama ini merupakan kelanjutan dari proyek successful sebelumnya...</p>',
    featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bpk-square-150x150.png',
    category: 'Perusahaan',
    author: 'Tim WD',
    tags: ['kolaborasi', 'bpk'],
    publishedAt: '2025-01-08',
    views: 620,
    isFeatured: false,
  },
  {
    id: '5',
    slug: 'tips-memanfaatkan-data-bisnis',
    title: '5 Tips Memanfaat Data untuk Mengembangkan Bisnis',
    summary: 'Data adalah aset berharga yang jika dimanatkan dengan benar dapat mendorong pertumbuhan bisnis secara signifikan.',
    content: '<p>Berikut adalah tips-tips penting dalam memanfaatkan data untuk bisnis...</p>',
    featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/bkpm-square-150x150.png',
    category: 'Tips',
    author: 'Tim WD',
    tags: ['tips', 'bisnis'],
    publishedAt: '2025-01-05',
    views: 1100,
    isFeatured: false,
  },
  {
    id: '6',
    slug: 'seminar-data-science-2025',
    title: 'Wahana Data Utama Selenggarakan Seminar Data Science 2025',
    summary: 'Seminar nasional yang akan membahas tren terbaru dalam data science dan artificial intelligence untuk perkembangan industri.',
    content: '<p>Seminar ini akan menjadi wadah bagi praktisi dan akademisi...</p>',
    featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/jakarta-square-150x150.png',
    category: 'Event',
    author: 'Tim WD',
    tags: ['seminar', 'data science'],
    publishedAt: '2025-01-03',
    views: 450,
    isFeatured: false,
  },
  {
    id: '7',
    slug: 'tren-ai-bisnis-2025',
    title: 'Tren Kecerdasan Buatan yang Akan Mengubah Bisnis di 2025',
    summary: 'AI terus berkembang dan membawa perubahan signifikan dalam cara perusahaan beroperasi dan mengambil keputusan.',
    content: '<p>Kecerdasan buatan telah menjadi bagian integral dari dunia bisnis...</p>',
    featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/kpk-square-150x150.png',
    category: 'Teknologi',
    author: 'Tim WD',
    tags: ['ai', 'tren'],
    publishedAt: '2024-12-28',
    views: 980,
    isFeatured: false,
  },
  {
    id: '8',
    slug: 'pelatihan-data-analytics-untuk-karyawan',
    title: 'Wahana Data Utama Selenggarakan Pelatihan Data Analytics untuk Karyawan',
    summary: 'Program pelatihan untuk meningkatkan kemampuan karyawan dalam menganalisis dan memanfaatkan data perusahaan.',
    content: '<p>Pelatihan ini diikuti oleh karyawan dari berbagai departemen...</p>',
    featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/perpusnas-square-150x150.png',
    category: 'Event',
    author: 'Tim WD',
    tags: ['pelatihan', 'karyawan'],
    publishedAt: '2024-12-25',
    views: 320,
    isFeatured: false,
  },
];

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

const ArticlePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const currentIndex = DUMMY_ARTICLES.findIndex((a) => a.slug === slug);
  const article = currentIndex !== -1 ? DUMMY_ARTICLES[currentIndex] : undefined;
  const prevArticle = currentIndex > 0 ? DUMMY_ARTICLES[currentIndex - 1] : null;
  const nextArticle = currentIndex < DUMMY_ARTICLES.length - 1 ? DUMMY_ARTICLES[currentIndex + 1] : null;

  const relatedArticles = DUMMY_ARTICLES
    .filter((a) => a.category === article?.category && a.id !== article?.id)
    .slice(0, 3);

  useEffect(() => {
    const reveals = document.querySelectorAll('.reveal-up');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        }
      });
    }, { threshold: 0.1 });
    reveals.forEach((reveal) => observer.observe(reveal));
    return () => observer.disconnect();
  }, [article]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!article) {
    return (
      <div className="bg-surface min-h-screen flex items-center justify-center">
        <div className="text-center">
          <span className="material-symbols-outlined text-6xl text-gray-300 mb-4">article</span>
          <h1 className="text-2xl font-bold text-gray-600">Artikel tidak ditemukan</h1>
          <Link to="/berita" className="mt-4 inline-block text-[#1a3d1c] hover:underline">
            Kembali ke halaman berita
          </Link>
        </div>
      </div>
    );
  }

  const handleShare = (platform: string) => {
    const url = window.location.href;
    const title = article.title;
    
    if (platform === 'whatsapp') {
      window.open(`https://wa.me/?text=${encodeURIComponent(title + '\n' + url)}`, '_blank');
    } else if (platform === 'linkedin') {
      window.open(`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`, '_blank');
    } else if (platform === 'copy') {
      navigator.clipboard.writeText(url);
      alert('Link berhasil disalin!');
    }
  };

  return (
    <div className="bg-surface text-on-surface antialiased selection:bg-primary-fixed selection:text-on-primary-fixed">
      <main className="min-h-screen">
        <div className="max-w-4xl mx-auto px-8 pt-8">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-6 reveal-up">
            <Link to="/" className="hover:text-[#1a3d1c] transition-colors">Beranda</Link>
            <span className="text-gray-400">›</span>
            <Link to="/berita" className="hover:text-[#1a3d1c] transition-colors">Berita</Link>
            <span className="text-gray-400">›</span>
            <span className="text-[#1a3d1c] font-medium">{article.category}</span>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-8 py-4">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 mb-6 reveal-up leading-tight">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-8 reveal-up">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-base">person</span>
              <span>{article.author}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-base">calendar_today</span>
              <span>{formatDate(article.publishedAt)}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-base">visibility</span>
              <span>{article.views} views</span>
            </div>
            <span className="px-3 py-1.5 bg-[#1a3d1c]/10 text-[#1a3d1c] font-bold text-xs rounded-full uppercase tracking-wider">
              {article.category}
            </span>
          </div>

          <div className="reveal-up mb-10">
            <img
              src={article.featuredImage}
              alt={article.title}
              className="w-full h-[300px] md:h-[450px] object-cover rounded-3xl shadow-lg"
            />
          </div>

          <div 
            className="prose prose-lg max-w-none reveal-up prose-headings:font-black prose-headings:text-slate-900 prose-headings:mt-10 prose-headings:mb-4
            prose-p:text-slate-600 prose-p:leading-relaxed prose-p:mb-6
            prose-a:text-[#1a3d1c] prose-a:no-underline hover:prose-a:underline
            prose-img:rounded-2xl prose-img:shadow-md
            prose-blockquote:border-l-4 prose-blockquote:border-[#1a3d1c] prose-blockquote:pl-6 prose-blockquote:italic prose-blockquote:text-gray-600 prose-blockquote:my-8"
            dangerouslySetInnerHTML={{ __html: article.content }}
          />

          <div className="flex flex-wrap gap-2 mt-12 pt-8 border-t border-slate-200 reveal-up">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="px-4 py-2 bg-slate-100 text-slate-600 text-sm font-medium rounded-full hover:bg-emerald-50 hover:text-[#1a3d1c] transition-colors cursor-pointer"
              >
                #{tag}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-4 mt-8 pt-8 border-t border-slate-200 reveal-up">
            <span className="text-sm font-medium text-gray-500">Bagikan:</span>
            <button
              onClick={() => handleShare('whatsapp')}
              className="w-10 h-10 bg-green-500 text-white rounded-full flex items-center justify-center hover:bg-green-600 transition-all hover:scale-110"
              title="Bagikan ke WhatsApp"
            >
              <span className="material-symbols-outlined">chat</span>
            </button>
            <button
              onClick={() => handleShare('linkedin')}
              className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700 transition-all hover:scale-110"
              title="Bagikan ke LinkedIn"
            >
              <span className="material-symbols-outlined">public</span>
            </button>
            <button
              onClick={() => handleShare('copy')}
              className="w-10 h-10 bg-slate-600 text-white rounded-full flex items-center justify-center hover:bg-slate-700 transition-all hover:scale-110"
              title="Salin link"
            >
              <span className="material-symbols-outlined">link</span>
            </button>
          </div>

          {/* Prev / Next Article Navigation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-12 pt-8 border-t border-slate-200 reveal-up">
            {prevArticle ? (
              <Link
                to={`/berita/${prevArticle.slug}`}
                className="group flex items-center gap-4 p-5 rounded-2xl border border-slate-200 hover:border-[#1a3d1c]/30 hover:bg-emerald-50/50 transition-all duration-300"
              >
                <span className="material-symbols-outlined text-2xl text-slate-400 group-hover:text-[#1a3d1c] transition-colors">arrow_back</span>
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sebelumnya</span>
                  <h4 className="text-sm font-bold text-slate-700 group-hover:text-[#1a3d1c] transition-colors line-clamp-1 mt-0.5">{prevArticle.title}</h4>
                </div>
              </Link>
            ) : (
              <div />
            )}
            {nextArticle ? (
              <Link
                to={`/berita/${nextArticle.slug}`}
                className="group flex items-center gap-4 p-5 rounded-2xl border border-slate-200 hover:border-[#1a3d1c]/30 hover:bg-emerald-50/50 transition-all duration-300 text-right"
              >
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Selanjutnya</span>
                  <h4 className="text-sm font-bold text-slate-700 group-hover:text-[#1a3d1c] transition-colors line-clamp-1 mt-0.5">{nextArticle.title}</h4>
                </div>
                <span className="material-symbols-outlined text-2xl text-slate-400 group-hover:text-[#1a3d1c] transition-colors">arrow_forward</span>
              </Link>
            ) : (
              <div />
            )}
          </div>
        </div>

        {relatedArticles.length > 0 && (
          <section className="bg-slate-50 py-16 mt-12">
            <div className="max-w-7xl mx-auto px-8">
              <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-8 reveal-up">
                Berita Terkait
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {relatedArticles.map((related, i) => (
                  <Link
                    key={related.id}
                    to={`/berita/${related.slug}`}
                    className="group reveal-up"
                    style={{ transitionDelay: `${i * 100}ms` }}
                  >
                    <article className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500">
                      <div className="relative aspect-[16/10] overflow-hidden">
                        <img
                          src={related.featuredImage}
                          alt={related.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute top-3 left-3">
                          <span className="px-3 py-1.5 bg-[#1a3d1c] text-white text-xs font-bold rounded-full uppercase">
                            {related.category}
                          </span>
                        </div>
                      </div>
                      <div className="p-6">
                        <h3 className="text-lg font-bold text-slate-900 line-clamp-2 group-hover:text-[#1a3d1c] transition-colors">
                          {related.title}
                        </h3>
                        <p className="text-sm text-gray-500 mt-2 flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-base">calendar_today</span>
                          {formatDate(related.publishedAt)}
                        </p>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default ArticlePage;