import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Footer from '../components/Footer';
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
  const [article, setArticle] = useState<Article | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageSections, setPageSections] = useState<Record<string, string>>({
    hero_title: 'Berita & Artikel',
    hero_subtitle: '',
    hero_image: '',
    related_title: 'Berita Terkait',
    share_title: 'Bagikan',
  });

  useEffect(() => {
    if (!slug) return;
    setLoading(true);

    api.get(`/public/articles/slug/${slug}`)
      .then(res => setArticle(res.data))
      .catch(() => setArticle(null))
      .finally(() => setLoading(false));

    api.get('/public/articles?limit=100')
      .then(res => setArticles(res.data.articles || []))
      .catch(() => { });

    api.get('/pages/public/article')
      .then(res => {
        if (res.data?.sections) {
          setPageSections(prev => ({ ...prev, ...res.data.sections }));
        }
      })
      .catch(() => { });
  }, [slug]);

  const currentIndex = articles.findIndex((a) => a.slug === slug);
  const prevArticle = currentIndex > 0 ? articles[currentIndex - 1] : null;
  const nextArticle = currentIndex < articles.length - 1 ? articles[currentIndex + 1] : null;

  const relatedArticles = article
    ? articles.filter((a) => a.category === article.category && a.id !== article.id).slice(0, 3)
    : [];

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
  }, [article, articles]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (loading) {
    return (
      <div className="bg-surface min-h-screen flex items-center justify-center">
        <div className="text-center">
          <span className="material-symbols-outlined text-6xl text-gray-300 mb-4">hourglass_empty</span>
          <h1 className="text-2xl font-bold text-gray-600">Memuat artikel...</h1>
        </div>
      </div>
    );
  }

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
        {pageSections.hero_image || pageSections.hero_title ? (
          <div
            className="relative py-20 md:py-32 bg-slate-900 overflow-hidden"
            style={pageSections.hero_image ? {
              backgroundImage: `url(${pageSections.hero_image})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            } : {}}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-slate-900/80" />
            <div className="relative z-10 max-w-4xl mx-auto px-8 text-center">
              <h1 className="text-3xl md:text-5xl font-black text-white mb-4 leading-tight">
                {pageSections.hero_title}
              </h1>
              {pageSections.hero_subtitle && (
                <p className="text-base md:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
                  {pageSections.hero_subtitle}
                </p>
              )}
            </div>
          </div>
        ) : null}

        <div className="max-w-4xl mx-auto px-8 pt-8">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-6 reveal-up">
            <Link to="/" className="hover:text-[#1a3d1c] transition-colors">Beranda</Link>
            <span className="text-gray-400">›</span>
            <Link to="/berita" className="hover:text-[#1a3d1c] transition-colors">Berita</Link>
            <span className="text-gray-400">›</span>
            <span className="text-[#1a3d1c] font-medium">{article.category || '-'}</span>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-8 py-4">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 mb-6 reveal-up leading-tight">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-8 reveal-up">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-base">person</span>
              <span>{article.author || '-'}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-base">calendar_today</span>
              <span>{article.publishedAt ? formatDate(article.publishedAt) : '-'}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-base">visibility</span>
              <span>{article.views} views</span>
            </div>
            <span className="px-3 py-1.5 bg-[#1a3d1c]/10 text-[#1a3d1c] font-bold text-xs rounded-full uppercase tracking-wider">
              {article.category || 'Uncategorized'}
            </span>
          </div>

          <div className="reveal-up mb-10">
            <img
              src={article.featuredImage || ''}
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
            dangerouslySetInnerHTML={{ __html: article.content || '' }}
          />

          <div className="flex flex-wrap gap-2 mt-12 pt-8 border-t border-slate-200 reveal-up">
            {(article.tags || []).map((tag) => (
              <span
                key={tag}
                className="px-4 py-2 bg-slate-100 text-slate-600 text-sm font-medium rounded-full hover:bg-emerald-50 hover:text-[#1a3d1c] transition-colors cursor-pointer"
              >
                #{tag}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-4 mt-8 pt-8 border-t border-slate-200 reveal-up">
            <span className="text-sm font-medium text-gray-500">{pageSections.share_title || 'Bagikan'}:</span>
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
                  <span className="text-sm font-bold text-slate-400 uppercase tracking-wider">Sebelumnya</span>
                  <h4 className="text-sm font-bold text-slate-700 line-clamp-1 mt-0.5">{prevArticle?.title}</h4>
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
                {pageSections.related_title || 'Berita Terkait'}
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
                          src={related.featuredImage || ''}
                          alt={related.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute top-3 left-3">
                          <span className="px-3 py-1.5 bg-[#1a3d1c] text-white text-xs font-bold rounded-full uppercase">
                            {related.category || '-'}
                          </span>
                        </div>
                      </div>
                      <div className="p-6">
                        <h3 className="text-lg font-bold text-slate-900 line-clamp-2 group-hover:text-[#1a3d1c] transition-colors">
                          {related.title}
                        </h3>
                        <p className="text-sm text-gray-500 mt-2 flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-base">calendar_today</span>
                          {related.publishedAt ? formatDate(related.publishedAt) : '-'}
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