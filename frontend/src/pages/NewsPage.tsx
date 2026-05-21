import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Footer from '../components/Footer';
import Hero from '../components/Hero';
import api from '../services/api';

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

export const DUMMY_ARTICLES: Article[] = [
  {
    id: '1',
    slug: 'wdu-raih-penghargaan-best-data-solution-2025',
    title: 'Wahana Data Utama Raih Penghargaan Best Data Solution 2025',
    summary: 'Penghargaan prestisius ini diberikan kepada Wahana Data Utama atas kontribusi dalam transformasi data dan solusi analytics untuk berbagai institusi pemerintah dan swasta di Indonesia.',
    content: '<p>Jakarta - Wahana Data Utama berhasil diraih penghargaan Best Data Solution 2025 dari Indonesia Data & Analytics Awards. Penghargaan ini diberikan kepada perusahaan yang telah menunjukkan dedikasi luar biasa dalam menyediakan solusi data yang inovatif dan berdampak bagi kliennya.</p><p>"Ini adalah pengakuan atas kerja keras tim kami selama bertahun-tahun dalam membangun infrastruktur data yang handal dan solusi analytics yang akurat," kata CEO Wahana Data Utama dalam keterangan persnya.</p><p>Perusahaan yang didirikan sejak 2006 ini telah melayani lebih dari 25 enterprise clients dan menyelesaikan lebih dari 150 proyek di berbagai sektor.</p>',
    featuredImage: 'https://wahanadata.co.id/wp-content/uploads/2025/01/34695135-c70d-4d76-92d5-10c39eb5390f.jpg',
    category: 'Perusahaan',
    author: 'Tim WD',
    tags: ['penghargaan', 'data', '2025'],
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

const CATEGORIES = ['Semua', 'Teknologi', 'Perusahaan', 'Tips', 'Event'];

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

const NewsPage: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>(DUMMY_ARTICLES);
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;
  const location = useLocation();

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const res = await api.get('/articles/public');
        if (res.data?.articles?.length > 0) {
          setArticles(res.data.articles);
        }
      } catch {
        console.warn('Failed to fetch articles, using fallback');
      }
    };
    fetchArticles();
  }, []);

  // Handle hash scroll (e.g. from homepage "Lihat Semua" button)
  // Instantly position at the target so user never sees the hero first
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const navbarHeight = 80;

      // Instant jump before paint
      const element = document.getElementById(id);
      if (element) {
        const pos = element.getBoundingClientRect().top + window.scrollY - navbarHeight;
        window.scrollTo(0, pos);
      }
    }
  }, [location.hash]);

  useEffect(() => {
    const reveals = document.querySelectorAll('.reveal, .reveal-up, .reveal-left, .reveal-right, .reveal-down');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        }
      });
    }, { threshold: 0.1 });
    reveals.forEach((reveal) => observer.observe(reveal));
    return () => observer.disconnect();
  }, [activeCategory, searchQuery, currentPage, articles]);

  const filteredArticles = articles.filter((article) => {
    const matchesCategory = activeCategory === 'Semua' || article.category === activeCategory;
    const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.summary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentArticles = filteredArticles.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredArticles.length / itemsPerPage);

  const featuredArticle = currentArticles[0];
  const otherArticles = currentArticles.slice(1);

  const heroProps = {
    headline: ['Berita', 'Terbaru'],
    description: 'Informasi terkini dari Wahana Data Utama tentang teknologi data, perusahaan, dan berbagai aktivitas terbaru kami.',
    carouselImages: ['https://wahanadata.co.id/wp-content/uploads/2025/01/1384bbe7-3362-446d-b989-77114335e7ea-scaled.jpg'],
  };

  return (
    <div className="bg-surface text-on-surface antialiased selection:bg-primary-fixed selection:text-on-primary-fixed">
      <main>
        <Hero data={heroProps} />

        <div id="berita-section" className="max-w-7xl mx-auto px-8 py-10">
          <div className="flex flex-col md:flex-row gap-6 justify-between items-center mb-10">
            <div className="relative w-full md:w-96 reveal-up">
              <input
                type="text"
                placeholder="Cari berita..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-full border border-slate-200 bg-white focus:border-[#1a3d1c] focus:ring-2 focus:ring-[#1a3d1c]/20 outline-none transition-all"
              />
              <span className="material-symbols-outlined absolute left-4 top-3.5 text-gray-400">
                search
              </span>
            </div>

            <div className="flex gap-2 flex-wrap justify-center reveal-up">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => { setActiveCategory(cat); setCurrentPage(1); }}
                  className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${activeCategory === cat
                      ? 'bg-[#1a3d1c] text-white shadow-lg'
                      : 'bg-white text-gray-600 border border-slate-200 hover:bg-emerald-50 hover:text-[#1a3d1c] hover:border-[#1a3d1c]'
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filteredArticles.length === 0 ? (
            <div className="text-center py-20 reveal-up">
              <span className="material-symbols-outlined text-6xl text-gray-300 mb-4">search_off</span>
              <h3 className="text-xl font-bold text-gray-600">Tidak ada berita ditemukan</h3>
              <p className="text-gray-500 mt-2">Coba kata kunci lain atau pilih kategori berbeda</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-16">
              <div className="md:col-span-2 reveal-up">
                {featuredArticle && (
                  <Link to={`/berita/${featuredArticle.slug}`}>
                    <article className="group cursor-pointer">
                      <div className="relative overflow-hidden rounded-3xl aspect-[16/9] mb-6">
                        <img
                          src={featuredArticle.featuredImage}
                          alt={featuredArticle.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute top-4 left-4">
                          <span className="px-4 py-2 bg-[#1a3d1c] text-white text-xs font-bold rounded-full uppercase tracking-wider">
                            {featuredArticle.category}
                          </span>
                        </div>
                      </div>
                      <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-3 group-hover:text-[#1a3d1c] transition-colors leading-tight">
                        {featuredArticle.title}
                      </h2>
                      <p className="text-slate-600 text-base line-clamp-3 mb-4">
                        {featuredArticle.summary}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-base">calendar_today</span>
                          {formatDate(featuredArticle.publishedAt)}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-base">visibility</span>
                          {featuredArticle.views} views
                        </div>
                      </div>
                    </article>
                  </Link>
                )}
              </div>

              <div className="space-y-4">
                {currentArticles.map((article, i) => (
                  <Link
                    key={article.id}
                    to={`/berita/${article.slug}`}
                    className="block reveal-up"
                    style={{ transitionDelay: `${i * 50}ms` }}
                  >
                    <article className="group flex gap-4 p-3 rounded-2xl hover:bg-white hover:shadow-lg transition-all duration-300">
                      <div className="flex-shrink-0 w-24 h-24 rounded-xl overflow-hidden">
                        <img
                          src={article.featuredImage}
                          alt={article.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-[#1a3d1c] uppercase tracking-wider">
                          {article.category}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 mt-1 line-clamp-2 group-hover:text-[#1a3d1c] transition-colors">
                          {article.title}
                        </h3>
                        <p className="text-xs text-gray-500 mt-1.5">
                          {formatDate(article.publishedAt)}
                        </p>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 pb-16">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="w-10 h-10 rounded-full flex items-center justify-center font-medium bg-white border border-slate-200 text-gray-600 hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <span className="material-symbols-outlined">chevron_left</span>
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-medium transition-all ${page === currentPage
                      ? 'bg-[#1a3d1c] text-white shadow-lg'
                      : 'bg-white border border-slate-200 text-gray-600 hover:bg-emerald-50'
                    }`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="w-10 h-10 rounded-full flex items-center justify-center font-medium bg-white border border-slate-200 text-gray-600 hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <span className="material-symbols-outlined">chevron_right</span>
              </button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default NewsPage;