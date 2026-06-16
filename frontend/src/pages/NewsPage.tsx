import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Footer from '../components/Footer';
import Hero from '../components/Hero';
import api from '../services/api';

interface Article {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  content: string | null;
  featuredImage: string | null;
  category: string | null;
  author: string | null;
  tags: string[];
  publishedAt: string | null;
  views: number;
  isFeatured: boolean;
}

const DEFAULT_CATEGORIES = ['Semua'];

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

const NewsPage: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [pageData, setPageData] = useState<any>(null);
  const itemsPerPage = 12;
  const location = useLocation();

  useEffect(() => {
    const fetchArticles = async () => {
      setIsLoading(true);
      try {
        const res = await api.get('/articles/public');
        setArticles(res.data?.articles || []);
      } catch {
        console.warn('Failed to fetch articles');
        setArticles([]);
      } finally {
        setIsLoading(false);
      }
    };

    const fetchCategories = async () => {
      try {
        const res = await api.get('/articles/public/categories');
        const cats = res.data || [];
        if (cats.length > 0) {
          setCategories(['Semua', ...cats]);
        }
      } catch {
        console.warn('Failed to fetch categories');
      }
    };

    const fetchPageData = async () => {
      try {
        const res = await api.get('/pages/public/article');
        setPageData(res.data);
      } catch {
        console.warn('Failed to fetch page data');
      }
    };

    fetchArticles();
    fetchCategories();
    fetchPageData();
  }, []);

  // Handle hash scroll (e.g. from homepage "Lihat Semua" button)
  // Instantly position at the target so user never sees the hero first
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const navbarHeight = 80;

      // Instant jump to target section
      const element = document.getElementById(id);
      if (element) {
        const pos = element.getBoundingClientRect().top + window.scrollY - navbarHeight;
        window.scrollTo(0, pos);
      }
    }
  }, [location.hash, isLoading]);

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
      (article.summary?.toLowerCase() || '').includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentArticles = filteredArticles.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredArticles.length / itemsPerPage);

  const featuredArticle = currentArticles[0];
  const otherArticles = currentArticles.slice(1);

  const heroProps = {
    headline: pageData?.sections?.hero_title ? pageData.sections.hero_title.split(' ') : ['Berita', 'Terbaru'],
    description: pageData?.sections?.hero_subtitle || 'Informasi terkini dari Wahana Data Utama tentang teknologi data, perusahaan, dan berbagai aktivitas terbaru kami.',
    carouselImages: pageData?.sections?.hero_image ? [pageData.sections.hero_image] : ['https://wahanadata.co.id/wp-content/uploads/2025/01/1384bbe7-3362-446d-b989-77114335e7ea-scaled.jpg'],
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
              {categories.map((cat) => (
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

          {isLoading ? (
            <div className="text-center py-20 reveal-up">
              <span className="material-symbols-outlined text-6xl text-gray-300 mb-4">hourglass_empty</span>
              <h3 className="text-xl font-bold text-gray-600">Memuat berita...</h3>
            </div>
          ) : articles.length === 0 ? (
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
                          src={featuredArticle.featuredImage || ''}
                          alt={featuredArticle.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute top-4 left-4">
                          <span className="px-4 py-2 bg-[#1a3d1c] text-white text-xs font-bold rounded-full uppercase tracking-wider">
                            {featuredArticle.category || '-'}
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
                          {featuredArticle.publishedAt ? formatDate(featuredArticle.publishedAt) : '-'}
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
                {otherArticles.map((article, i) => (
                  <Link
                    key={article.id}
                    to={`/berita/${article.slug}`}
                    className="block reveal-up"
                    style={{ transitionDelay: `${i * 50}ms` }}
                  >
                    <article className="group flex gap-4 p-3 rounded-2xl hover:bg-white hover:shadow-lg transition-all duration-300">
                      <div className="flex-shrink-0 w-24 h-24 rounded-xl overflow-hidden">
                        <img
                          src={article.featuredImage || ''}
                          alt={article.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-[#1a3d1c] uppercase tracking-wider">
                          {article.category || '-'}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 mt-1 line-clamp-2 group-hover:text-[#1a3d1c] transition-colors">
                          {article.title}
                        </h3>
                        <p className="text-xs text-gray-500 mt-1.5">
                          {article.publishedAt ? formatDate(article.publishedAt) : '-'}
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