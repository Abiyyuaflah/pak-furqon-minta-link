import { useRef, useEffect, useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Footer from '../components/Footer';
import Hero from '../components/Hero';
import Counter from '../components/Counter';
import api from '../services/api';
import { Client } from '../services/client';
import { galleryService, Gallery } from '../services/gallery';

const BACKEND_URL = (import.meta as any).env?.VITE_API_URL
  ? (import.meta as any).env.VITE_API_URL.replace('/api/v1', '')
  : 'http://localhost:3001';
const getMediaUrl = (url: string) =>
  url?.startsWith('http') ? url : `${BACKEND_URL}${url}`;

interface Service {
  id: string;
  title: string;
  shortDescription: string;
  icon: string | null;
  isActive: boolean;
}

const HomePage = () => {
  const sliderRef = useRef<HTMLDivElement>(null);
  const servicesSliderRef = useRef<HTMLDivElement>(null);
  const gallerySliderRef = useRef<HTMLDivElement>(null);
  const newsSliderRef = useRef<HTMLDivElement>(null);
  const galleryInitialized = useRef(false);
  const newsInitialized = useRef(false);
  const [pageContent, setPageContent] = useState<Record<string, string>>({});
  const [services, setServices] = useState<Service[] | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [currentGalleryIndex, setCurrentGalleryIndex] = useState(0);
  const [currentNewsIndex, setCurrentNewsIndex] = useState(0);
  const [newsArticles, setNewsArticles] = useState<any[]>([]);
  const [galleries, setGalleries] = useState<Gallery[]>([]);
  const [zoomedImage, setZoomedImage] = useState<number | null>(null);
  const [zoomDirection, setZoomDirection] = useState(0);
  const [zoomedLogo, setZoomedLogo] = useState<number | null>(null);

  const handleCloseZoom = useCallback(() => setZoomedImage(null), []);
  const handleCloseLogo = useCallback(() => setZoomedLogo(null), []);

  // Fetch CMS content for home page
  useEffect(() => {
    api.get('/pages/public/home')
      .then((res: any) => {
        const sections = res.data?.sections || {};
        setPageContent(sections);
      })
      .catch(() => {
        // silently fall back to hardcoded defaults
      });

    api.get('/services/public')
      .then((res: any) => {
        setServices(res.data.filter((s: Service) => s.isActive));
      })
      .catch(() => { });

    // Fetch active partners (formerly clients)
    api.get('/partners', { params: { active: 'true' } })
      .then((res: any) => {
        setClients(res.data);
      })
      .catch(() => { });

    // Fetch active gallery items
    galleryService.getAll(true)
      .then((res: any) => {
        setGalleries(prev => {
          if (JSON.stringify(prev) === JSON.stringify(res.data)) return prev;
          return res.data;
        });
      })
      .catch(() => { });

    // Fetch latest articles
    api.get('/public/articles?limit=6')
      .then((res: any) => {
        setNewsArticles(res.data.articles || []);
      })
      .catch(() => { });
  }, []);

  // Helper: get CMS value or fallback
  const cms = (key: string, fallback: string) => pageContent[key] || fallback;

  // Prepare Hero Data from CMS
  const heroProps = useMemo(() => {
    const rawTitle = pageContent['hero_title'] || 'Data Terpadu,\nSolusi Cerdas\nHasil Maksimal';
    // Strip HTML if any (simple regex)
    const cleanTitle = rawTitle.replace(/<[^>]*>?/gm, '');

    return {
      headline: cleanTitle.split('\n').filter(l => l.trim() !== ''),
      description: (pageContent['hero_subtitle'] || 'Kami mengubah kompleksitas data menjadi wawasan strategis yang mendorong pertumbuhan bisnis Anda melalui teknologi analisis mutakhir.').replace(/<[^>]*>?/gm, ''),
      carouselImages: pageContent['hero_image'] ? [pageContent['hero_image']] : undefined
    };
  }, [pageContent]);

  useEffect(() => {
    const slider = sliderRef.current;
    if (slider) {
      // Start in the middle set for seamless initial loop
      slider.scrollLeft = slider.scrollWidth / 3;

      const interval = setInterval(() => {
        handleNext();
      }, 4000); // Auto-scroll every 4 seconds

      return () => clearInterval(interval);
    }
  }, []);

  // ESC key to close zoom
  useEffect(() => {
    if (zoomedImage === null && zoomedLogo === null) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomedImage(null);
        setZoomedLogo(null);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [zoomedImage, zoomedLogo]);

  useEffect(() => {
    if (gallerySliderRef.current && galleries.length > 0 && !galleryInitialized.current) {
      gallerySliderRef.current.scrollLeft = gallerySliderRef.current.scrollWidth / 3;
      galleryInitialized.current = true;
      setCurrentGalleryIndex(0);
    }
  }, [galleries]);

  const scrollGallery = (direction: 'left' | 'right') => {
    if (gallerySliderRef.current) {
      const slider = gallerySliderRef.current;
      const containerWidth = slider.clientWidth;
      const originalWidth = slider.scrollWidth / 3;
      const scrollAmount = window.innerWidth < 768 ? containerWidth : containerWidth / 3 + 8; // items per view

      const itemsPerView = window.innerWidth < 768 ? 1 : 3;
      const totalOriginalItems = galleries.length;
      const maxIndex = Math.ceil(totalOriginalItems / itemsPerView) - 1;

      if (direction === 'right') {
        slider.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        setCurrentGalleryIndex(prev => (prev >= maxIndex ? 0 : prev + 1));

        setTimeout(() => {
          if (slider.scrollLeft >= originalWidth * 2 - scrollAmount) {
            slider.scrollTo({ left: slider.scrollLeft - originalWidth, behavior: 'auto' });
          }
        }, 350);
      } else {
        slider.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
        setCurrentGalleryIndex(prev => (prev <= 0 ? maxIndex : prev - 1));

        setTimeout(() => {
          if (slider.scrollLeft <= originalWidth / 3) {
            slider.scrollTo({ left: slider.scrollLeft + originalWidth, behavior: 'auto' });
          }
        }, 350);
      }
    }
  };

  useEffect(() => {
    const reveals = document.querySelectorAll(".reveal, .reveal-up, .reveal-left, .reveal-right, .reveal-down");
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
        }
      });
    }, { threshold: 0.1 });
    reveals.forEach(reveal => observer.observe(reveal));
    return () => observer.disconnect();
  }, [services, galleries, clients, pageContent]);

  const handleNext = () => {
    const slider = sliderRef.current;
    if (slider) {
      const itemWidth = slider.querySelector('div')?.clientWidth || 300;
      const gap = 24; // gap-6 is 24px
      const totalScroll = itemWidth + gap;

      slider.scrollBy({ left: totalScroll, behavior: 'smooth' });

      // Check if we nearing the end of the second set, jump back to first
      setTimeout(() => {
        if (!slider) return;
        if (slider.scrollLeft >= (slider.scrollWidth * 2) / 3) {
          slider.scrollTo({ left: slider.scrollWidth / 3, behavior: 'auto' });
        }
      }, 500);
    }
  };

  const handlePrev = () => {
    const slider = sliderRef.current;
    if (slider) {
      const itemWidth = slider.querySelector('div')?.clientWidth || 300;
      const gap = 24;
      const totalScroll = itemWidth + gap;

      slider.scrollBy({ left: -totalScroll, behavior: 'smooth' });

      setTimeout(() => {
        if (!slider) return;
        if (slider.scrollLeft <= slider.scrollWidth / 3 - totalScroll) {
          slider.scrollTo({ left: (slider.scrollWidth * 2) / 3 - totalScroll, behavior: 'auto' });
        }
      }, 500);
    }
  };

  const scrollServices = (direction: 'left' | 'right') => {
    const slider = servicesSliderRef.current;
    if (slider) {
      const itemWidth = slider.querySelector('div')?.clientWidth || 320;
      const gap = 32;
      const totalScroll = itemWidth + gap;
      slider.scrollBy({ left: direction === 'left' ? -totalScroll : totalScroll, behavior: 'smooth' });
    }
  };

  const FALLBACK_SERVICES = [
    { icon: 'lightbulb', title: 'IT Consultation', description: 'Strategi teknologi yang selaras dengan visi bisnis Anda untuk efisiensi maksimal.' },
    { icon: 'analytics', title: 'Data Analysis', description: 'Mengolah data mentah menjadi wawasan berharga untuk pengambilan keputusan yang presisi.' },
    { icon: 'developer_mode', title: 'Application Development', description: 'Pengembangan solusi perangkat lunak kustom yang dirancang khusus untuk bisnis Anda.' },
    { icon: 'calendar_today', title: 'Event Organizer', description: 'Kami dengan senang hati siap membantu mewujudkan acara impian Anda. Percayakan setiap detail kepada kami.' },
    { icon: 'fact_check', title: 'Survei', description: 'Dapatkan wawasan berharga melalui survei yang dirancang khusus untuk memberi bisnis Anda keunggulan.' },
    { icon: 'insights', title: 'Riset Pasar', description: 'Jelajahi peluang baru dan pahami tren pasar dengan riset pasar yang membantu bisnis Anda tetap di depan.' }
  ];

  const displayServices = services || FALLBACK_SERVICES;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Initialize news slider position
  useEffect(() => {
    if (newsSliderRef.current && newsArticles.length > 0 && !newsInitialized.current) {
      newsSliderRef.current.scrollLeft = newsSliderRef.current.scrollWidth / 3;
      newsInitialized.current = true;
      setCurrentNewsIndex(0);
    }
  }, [newsArticles]);

  const scrollNews = (direction: 'left' | 'right') => {
    if (newsSliderRef.current) {
      const slider = newsSliderRef.current;
      const containerWidth = slider.clientWidth;
      const originalWidth = slider.scrollWidth / 3;
      const scrollAmount = window.innerWidth < 768 ? containerWidth : containerWidth / 3 + 8;

      const itemsPerView = window.innerWidth < 768 ? 1 : 3;
      const totalOriginalItems = newsArticles.length;
      const maxIndex = Math.ceil(totalOriginalItems / itemsPerView) - 1;

      if (direction === 'right') {
        slider.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        setCurrentNewsIndex(prev => (prev >= maxIndex ? 0 : prev + 1));

        setTimeout(() => {
          if (slider.scrollLeft >= originalWidth * 2 - scrollAmount) {
            slider.scrollTo({ left: slider.scrollLeft - originalWidth, behavior: 'auto' });
          }
        }, 350);
      } else {
        slider.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
        setCurrentNewsIndex(prev => (prev <= 0 ? maxIndex : prev - 1));

        setTimeout(() => {
          if (slider.scrollLeft <= originalWidth / 3) {
            slider.scrollTo({ left: slider.scrollLeft + originalWidth, behavior: 'auto' });
          }
        }, 350);
      }
    }
  };


  return (
    <div className="bg-white text-on-surface selection:bg-emerald-100 selection:text-emerald-900 antialiased relative">
      {/* 1. Hero Section */}
      <Hero data={heroProps} isHome={true} />

      {/* 2. Services Section */}
      <section className="py-32 bg-slate-50" id="services">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-6">
            <div className="max-w-2xl reveal-left">
              <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6 tracking-tight leading-tight">
                {cms('services_title', 'Solusi terbaik untuk Anda!')}
              </h2>
              <p className="text-lg text-slate-600 font-medium">{cms('services_subtitle', 'Kami merancang layanan yang adaptif untuk tantangan industri digital saat ini.')}</p>
            </div>
          </div>
          <div className="relative group px-4">
            <button
              className="absolute top-1/2 -left-6 md:-left-10 -translate-y-1/2 w-12 h-12 rounded-full bg-white border border-emerald-500/20 text-emerald-600 flex items-center justify-center transition-all shadow-md hover:bg-emerald-600 hover:text-white z-20 hover:scale-110 active:scale-95"
              onClick={() => scrollServices('left')}
              title="Previous"
            >
              <span className="material-symbols-outlined pointer-events-none">chevron_left</span>
            </button>

            <div
              ref={servicesSliderRef}
              className="flex gap-8 overflow-x-auto hide-scrollbar pb-12 px-2"
              id="services-slider"
            >
              {[...displayServices, ...displayServices, ...displayServices].map((service, i) => (
                <div
                  key={i}
                  className="min-w-[32%] md:min-w-[31%] snap-start bg-white border border-slate-100 p-12 rounded-[3rem] transition-all duration-500 hover:shadow-2xl hover:shadow-emerald-900/10 flex flex-col items-center text-center relative overflow-hidden group/card reveal-up"
                  style={{ transitionDelay: `${(i % 3) * 100}ms` }}
                >
                  <div className="absolute -bottom-10 -right-10 opacity-5 group-hover/card:opacity-10 transition-opacity pointer-events-none">
                    {(service.icon?.startsWith('http') || service.icon?.startsWith('/')) ? (
                      <img src={service.icon} alt="" className="w-48 h-48 object-contain grayscale" />
                    ) : (
                      <span className="material-symbols-outlined text-[180px] text-emerald-500">
                        {service.icon || 'analytics'}
                      </span>
                    )}
                  </div>

                  <div className="w-20 h-20 bg-emerald-50 dark:bg-emerald-950/30 rounded-[1.5rem] flex items-center justify-center mb-8 text-emerald-600 transition-transform group-hover/card:scale-110 group-hover/card:rotate-3 shadow-inner">
                    {(service.icon?.startsWith('http') || service.icon?.startsWith('/')) ? (
                      <img src={service.icon} alt={service.title} className="w-10 h-10 object-contain" />
                    ) : (
                      <span className="material-symbols-outlined text-[42px] font-light">
                        {service.icon || 'analytics'}
                      </span>
                    )}
                  </div>

                  <h3 className="text-2xl font-black text-slate-900 mb-4 tracking-tight">
                    {service.title}
                  </h3>
                  <div className="w-12 h-[3px] bg-emerald-500 rounded-full mb-8 opacity-40"></div>
                  {(('description' in service) ? service.description : (service as any).desc) ? (
                    <p className="text-slate-600 leading-[1.8] text-[17px] font-medium px-4 line-clamp-4">
                      {('description' in service) ? service.description : (service as any).desc}
                    </p>
                  ) : (
                    <p className="text-slate-300 italic leading-[1.8] text-[17px] font-medium px-4 line-clamp-4">
                      Belum ada deskripsi
                    </p>
                  )}
                </div>
              ))}
            </div>

            <button
              className="absolute top-1/2 -right-6 md:-right-10 -translate-y-1/2 w-12 h-12 rounded-full bg-white border border-emerald-500/20 text-emerald-600 flex items-center justify-center transition-all shadow-md hover:bg-emerald-600 hover:text-white z-20 hover:scale-110 active:scale-95"
              onClick={() => scrollServices('right')}
              title="Next"
            >
              <span className="material-symbols-outlined pointer-events-none">chevron_right</span>
            </button>
          </div>
        </div>
      </section>
      {/* 3. About Us/Leadership Section */}
      <section className="max-w-7xl mx-auto px-8 py-32 relative overflow-hidden" id="about">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div className="rounded-xl reveal-left">
            <img alt="Direktur Utama" className="w-full rounded-xl" src="https://wahanadata.co.id/wp-content/uploads/2025/02/direksi_pak-yudi-only-768x631.png" />
          </div>
          <div className="flex flex-col space-y-6 reveal-right">
            <h2 className="text-4xl md:text-5xl font-headline font-extrabold text-on-surface leading-tight tracking-tight [&>p]:m-0">
              {pageContent['about_title'] ? (
                <span dangerouslySetInnerHTML={{ __html: pageContent['about_title'] }} />
              ) : (
                'Memiliki pengalaman yang luas serta didukung oleh tim profesional yang kompeten.'
              )}
            </h2>
            <div
              className="text-on-surface-variant leading-relaxed text-lg space-y-4"
              dangerouslySetInnerHTML={{ __html: cms('about_body', 'Wahana Data Utama didirikan pada 2006 merupakan perusahaan riset dan survei yang berfokus pada bidang sosial-politik, ekonomi, pemasaran, pertanian, dan lainnya. Dengan visi menjadi penyedia data riset global, WDU didukung oleh tim profesional berpengalaman lebih dari 10 tahun. Berkantor di Bogor, kami telah memperoleh kepercayaan dari berbagai instansi pemerintah dan swasta untuk menangani berbagai proyek konsultasi, mulai dari riset hingga event organizing.') }}
            />
            <div className="flex flex-col">
              <span className="font-headline font-bold text-xl text-emerald-600">{cms('director_name', 'Ir. Yudi A. Idrus, M.M')}</span>
              <span className="text-sm font-label uppercase tracking-widest text-on-surface-variant/70">{cms('director_title', 'Direktur Utama')}</span>
            </div>
          </div>
        </div>
      </section>
      {/* 4. Clients Section */}
      <section className="relative py-32 overflow-hidden" id="experience">
        <div className="absolute inset-0 z-0">
          <img alt="Professional corporate meeting background" className="w-full h-full object-cover" src="https://wahanadata.co.id/wp-content/uploads/2025/01/1384bbe7-3362-446d-b989-77114335e7ea-scaled.jpg" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/70 backdrop-blur-md"></div>
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-8">
          <div className="text-center max-w-3xl mx-auto mb-20 reveal-up">
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6 tracking-tight">
              {cms('clients_title', 'Kepercayaan klien terhadap kami')}
            </h2>
            <p className="text-lg text-emerald-50/80">{cms('clients_subtitle', 'Kami bangga menjadi bagian dari kesuksesan berbagai institusi pemerintah dan swasta.')}</p>
          </div>
          <div className="relative group reveal-up delay-200">
            <div
              ref={sliderRef}
              className="flex overflow-x-auto hide-scrollbar gap-6 pb-4 px-20"
              id="client-slider"
            >
              {clients.length > 0 ? (
                [...clients, ...clients, ...clients].map((client, index) => (
                  <div key={index} className="flex-none w-1/2 md:w-1/4 lg:w-1/4 flex items-center justify-center h-32 p-4">
                    <img
                      alt={client.name}
                      className="max-h-20 w-full object-contain"
                      src={client.logo}
                    />
                  </div>
                ))
              ) : (
                <div className="w-full text-center py-12 text-white/40 font-medium italic border-2 border-dashed border-white/10 rounded-3xl">
                  Belum ada klien yang ditampilkan. Silakan atur di CMS.
                  </div>
                  )}
                  </div>
            <button className="absolute top-1/2 left-4 -translate-y-1/2 w-12 h-12 bg-white/20 backdrop-blur-md border border-white/30 rounded-full flex items-center justify-center text-white transition-all shadow-xl custom-arrow z-20 hover:bg-white/40" onClick={handlePrev}>
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <button className="absolute top-1/2 right-4 -translate-y-1/2 w-12 h-12 bg-white/20 backdrop-blur-md border border-white/30 rounded-full flex items-center justify-center text-white transition-all shadow-xl custom-arrow z-20 hover:bg-white/40" onClick={handleNext}>
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </div>
        </div>

        {/* Logo Full Screen Zoom */}
        <AnimatePresence>
          {zoomedLogo !== null && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
              onClick={handleCloseLogo}
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="relative max-w-3xl w-full max-h-[90vh] flex flex-col items-center"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={handleCloseLogo}
                  className="absolute -top-14 right-0 p-2 text-white/70 hover:text-white transition-colors z-10"
                >
                  <span className="material-symbols-outlined text-3xl">close</span>
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomedLogo((zoomedLogo! - 1 + clients.length) % clients.length);
                  }}
                  className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 md:-translate-x-16 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all z-10"
                >
                  <span className="material-symbols-outlined text-3xl">chevron_left</span>
                </button>

                <motion.img
                  key={zoomedLogo}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  src={clients[zoomedLogo]?.logo || ''}
                  alt={clients[zoomedLogo]?.name || ''}
                  className="max-h-[70vh] w-auto max-w-full object-contain bg-white rounded-2xl p-8"
                />

                <p className="mt-4 text-white/80 text-lg font-medium text-center">
                  {clients[zoomedLogo]?.name || ''}
                </p>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomedLogo((zoomedLogo! + 1) % clients.length);
                  }}
                  className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 md:translate-x-16 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all z-10"
                >
                  <span className="material-symbols-outlined text-3xl">chevron_right</span>
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* 4b. Latest News Section */}
      <section className="py-20 bg-slate-50" id="latest-news">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-12">
            <div className="reveal-up">
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-2">
                Berita Terbaru
              </h2>
              <p className="text-slate-600 text-lg">
                Informasi terkini dari Wahana Data Utama
              </p>
            </div>
            <Link
              to="/berita#berita-section"
              className="hidden md:flex items-center gap-2 px-6 py-3 bg-[#1a3d1c] text-white rounded-full font-semibold hover:bg-[#244b2b] transition-all reveal-up"
            >
              Lihat Semua
              <span className="material-symbols-outlined">arrow_forward</span>
            </Link>
          </div>

          <div className="relative group reveal-up">
            <button
              onClick={() => scrollNews('left')}
              className="absolute top-1/2 -left-6 md:-left-10 -translate-y-1/2 w-12 h-12 bg-white border border-slate-100 rounded-full flex items-center justify-center text-slate-800 transition-all shadow-xl z-20 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 hover:scale-110 active:scale-95"
            >
              <span className="material-symbols-outlined text-2xl">chevron_left</span>
            </button>

            <div
              ref={newsSliderRef}
              className="flex overflow-x-auto hide-scrollbar gap-6 pb-6 snap-x snap-mandatory"
            >
              {[...newsArticles, ...newsArticles, ...newsArticles].map((article, index) => (
                <Link
                  to={`/berita/${article.slug}`}
                  key={index}
                  className="flex-none w-full md:w-[calc(33.333%-16px)] snap-start group/card"
                >
                  <article className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 h-full border border-slate-100">
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <img
                        src={article.featuredImage}
                        alt={article.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-110"
                      />
                      <div className="absolute top-4 left-4">
                        <span className="px-3 py-1.5 bg-[#1a3d1c] text-white text-xs font-bold rounded-full uppercase tracking-wider">
                          {article.category}
                        </span>
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className="text-lg font-bold text-slate-900 line-clamp-2 group-hover/card:text-[#1a3d1c] transition-colors mb-3">
                        {article.title}
                      </h3>
                      <p className="text-sm text-slate-600 line-clamp-2 mb-4">
                        {article.summary}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="material-symbols-outlined text-base">calendar_today</span>
                        {formatDate(article.publishedAt)}
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>

            <button
              onClick={() => scrollNews('right')}
              className="absolute top-1/2 -right-6 md:-right-10 -translate-y-1/2 w-12 h-12 bg-white border border-slate-100 rounded-full flex items-center justify-center text-slate-800 transition-all shadow-xl z-20 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 hover:scale-110 active:scale-95"
            >
              <span className="material-symbols-outlined text-2xl">chevron_right</span>
            </button>
          </div>

          {/* Pagination Dots */}
          <div className="flex justify-center gap-3 mt-6 reveal-up delay-200">
            {newsArticles.length > 0 && Array.from({ length: Math.ceil(newsArticles.length / (window.innerWidth < 768 ? 1 : 3)) }).map((_, i) => (
              <button
                key={i}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${i === currentNewsIndex ? 'bg-emerald-600 w-8' : 'bg-slate-200 hover:bg-slate-300'}`}
                aria-label={`Go to news slide ${i + 1}`}
                onClick={() => {
                  if (newsSliderRef.current) {
                    const slider = newsSliderRef.current;
                    const containerWidth = slider.clientWidth;
                    const targetScroll = (slider.scrollWidth / 3) + (i * containerWidth);
                    slider.scrollTo({ left: targetScroll, behavior: 'smooth' });
                    setCurrentNewsIndex(i);
                  }
                }}
              />
            ))}
          </div>

          <div className="md:hidden text-center mt-8 reveal-up">
            <Link
              to="/berita#berita-section"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#1a3d1c] text-white rounded-full font-semibold"
            >
              Lihat Semua Berita
              <span className="material-symbols-outlined">arrow_forward</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Gallery Section */}
      <section className="py-32 bg-white" id="gallery">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-20 reveal-up">
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-6">
              {cms('gallery_title', 'Potret Kegiatan dan Kolaborasi Kami')}
            </h2>
          </div>

          <div className="relative group">
            <button
              onClick={() => scrollGallery('left')}
              className="absolute top-1/2 -left-6 md:-left-10 -translate-y-1/2 w-12 h-12 bg-white border border-slate-100 rounded-full flex items-center justify-center text-slate-800 transition-all shadow-xl z-20 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 hover:scale-110 active:scale-95"
            >
              <span className="material-symbols-outlined text-2xl">chevron_left</span>
            </button>

            <div
              ref={gallerySliderRef}
              id="gallery-slider"
              className="flex overflow-x-auto hide-scrollbar gap-6 pb-12 snap-x snap-mandatory relative"
            >
              {galleries.length > 0 ? (
                [...galleries, ...galleries, ...galleries].map((item, index) => (
                  <div
                    key={index}
                    className="flex-none w-full md:w-[calc(33.333%-16px)] snap-start"
                  >
                    <div
                      onClick={() => setZoomedImage(index % galleries.length)}
                      className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-lg border border-slate-100 group/item cursor-pointer"
                    >
                      <img
                        src={getMediaUrl(item.imageUrl)}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover/item:scale-110"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                      <div className="absolute top-3 right-3 opacity-0 group-hover/item:opacity-100 transition-all duration-300 translate-x-2 group-hover/item:translate-x-0">
                        <div className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white hover:scale-110 transition-all">
                          <span className="material-symbols-outlined text-2xl text-slate-800">
                            zoom_in
                          </span>
                        </div>
                      </div>
                      <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover/item:opacity-100 translate-y-4 group-hover/item:translate-y-0 transition-all duration-500">
                        {item.description && (
                          <p className="text-white text-sm font-medium leading-relaxed line-clamp-2">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-400 py-20 w-full bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                  <span className="material-symbols-outlined text-5xl mb-4 block">image_not_supported</span>
                  Belum ada gambar di galeri. Silakan atur di CMS.
                </div>
              )}
            </div>

            <button
              onClick={() => scrollGallery('right')}
              className="absolute top-1/2 -right-6 md:-right-10 -translate-y-1/2 w-12 h-12 bg-white border border-slate-100 rounded-full flex items-center justify-center text-slate-800 transition-all shadow-xl z-20 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 hover:scale-110 active:scale-95"
            >
              <span className="material-symbols-outlined text-2xl">chevron_right</span>
            </button>
          </div>

          {/* Pagination Dots */}
          <div className="flex justify-center gap-3 mt-4 reveal-up delay-200">
            {galleries.length > 0 && Array.from({ length: Math.ceil(galleries.length / (window.innerWidth < 768 ? 1 : 3)) }).map((_, i) => (
              <button
                key={i}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${i === currentGalleryIndex ? 'bg-emerald-600 w-8' : 'bg-slate-200 hover:bg-slate-300'
                  }`}
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => {
                  if (gallerySliderRef.current) {
                    const slider = gallerySliderRef.current;
                    const containerWidth = slider.clientWidth;
                    const itemsPerView = window.innerWidth < 768 ? 1 : 3;
                    const originalWidth = slider.scrollWidth / 3;
                    const targetScroll = (slider.scrollWidth / 3) + (i * containerWidth);

                    slider.scrollTo({ left: targetScroll, behavior: 'smooth' });
                    setCurrentGalleryIndex(i);
                  }
                }}
              />
            ))}
          </div>
        </div>

        {/* Zoom Lightbox */}
        <AnimatePresence>
          {zoomedImage !== null && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
              onClick={handleCloseZoom}
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="relative max-w-5xl w-full max-h-[90vh]"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={handleCloseZoom}
                  className="absolute -top-14 right-0 p-2 text-white/70 hover:text-white transition-colors z-10"
                >
                  <span className="material-symbols-outlined text-3xl">close</span>
                </button>

                <div className="relative w-full h-[80vh] overflow-hidden rounded-2xl shadow-2xl bg-slate-900">
                  <AnimatePresence initial={false} custom={zoomDirection} mode="popLayout">
                    <motion.div
                      key={zoomedImage}
                      custom={zoomDirection}
                      variants={{
                        enter: (direction: number) => ({
                          x: direction > 0 ? '100%' : direction < 0 ? '-100%' : 0,
                          opacity: 0,
                          scale: 0.95
                        }),
                        center: {
                          x: 0,
                          opacity: 1,
                          scale: 1,
                          zIndex: 1
                        },
                        exit: (direction: number) => ({
                          x: direction < 0 ? '100%' : direction > 0 ? '-100%' : 0,
                          opacity: 0,
                          scale: 0.95,
                          zIndex: 0
                        })
                      }}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{
                        x: { type: "spring", stiffness: 300, damping: 30 },
                        opacity: { duration: 0.2 },
                        scale: { duration: 0.3 }
                      }}
                      className="absolute inset-0 w-full h-full"
                    >
                      <img
                        src={getMediaUrl(galleries[zoomedImage!]?.imageUrl || '')}
                        alt={galleries[zoomedImage!]?.title || ''}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-0 inset-x-0 px-8 py-8 text-center bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent backdrop-blur-md">
                        <div className="flex items-center justify-center gap-3 mb-1">
                          <h3 className="text-white text-2xl font-bold drop-shadow-2xl">
                            {galleries[zoomedImage!]?.title}
                          </h3>
                          {galleries[zoomedImage!]?.category && (
                            <span className="px-3 py-1 bg-emerald-600/90 text-white text-xs font-bold rounded-full shadow-lg">
                              {galleries[zoomedImage!]?.category}
                            </span>
                          )}
                        </div>
                        {galleries[zoomedImage!]?.description && (
                          <p className="text-white/90 text-base leading-relaxed max-w-2xl mx-auto text-center drop-shadow-xl font-medium">
                            {galleries[zoomedImage!]?.description}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomDirection(-1);
                    setZoomedImage((zoomedImage! - 1 + galleries.length) % galleries.length);
                  }}
                  className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 md:-translate-x-20 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all z-20 hover:scale-110 active:scale-90"
                >
                  <span className="material-symbols-outlined text-3xl">chevron_left</span>
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomDirection(1);
                    setZoomedImage((zoomedImage! + 1) % galleries.length);
                  }}
                  className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 md:translate-x-20 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all z-20 hover:scale-110 active:scale-90"
                >
                  <span className="material-symbols-outlined text-3xl">chevron_right</span>
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
      <Footer />
    </div>
  );
};

export default HomePage;
