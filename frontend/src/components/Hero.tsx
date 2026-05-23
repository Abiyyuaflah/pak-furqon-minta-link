import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useMotionValue } from 'framer-motion';

interface HeroData {
  badgeText: string;
  headline: string[];
  description: string;
  stats: Array<{ value: string; label: string }>;
  carouselImages: string[];
  ctaText: string;
  ctaLink: string;
}

const defaultHero: HeroData = {
  badgeText: 'Wahana Data Utama - Since 2006',
  headline: ['Data Terpadu,', 'Solusi Cerdas', 'Hasil Maksimal'],
  description: 'Percayakan kebutuhan riset, analisis data, dan teknologi kepada Wahana Data Utama. Kami mengubah data menjadi wawasan berharga dan solusi praktis yang membantu Anda meraih keunggulan kompetitif di bisnis anda.',
  stats: [
    { value: '25+', label: 'Enterprise Clients' },
    { value: '150+', label: 'Projects Done' },
    { value: '99%', label: 'Uptime Security' },
  ],
  carouselImages: [
    "https://wahanadata.co.id/wp-content/uploads/elementor/thumbs/wdu-header-2-scaled-qzz41v3uq1iw5ezxx3694wk5veazbnw3q62nnmrcww.jpg",
    "https://wahanadata.co.id/wp-content/uploads/elementor/thumbs/bkpm-scaled-r0gn5zclhzniq0rcdzfe7k85fdqhwh6ngb7cl7exi8.jpg",
    "https://wahanadata.co.id/wp-content/uploads/2025/01/34695135-c70d-4d76-92d5-10c39eb5390f.jpg"
  ],
  ctaText: 'Mulai Kolaborasi',
  ctaLink: 'https://wa.me/62881012394686?text=Halo%20Wahana%20Data%20Utama,%20saya%20tertarik%20untuk%20berkolaborasi%20mengenai%20layanan%20riset%20dan%20data.',
};

interface HeroProps {
  data?: Partial<HeroData>;
  isHome?: boolean;
}

export default function Hero({ data, isHome = false }: HeroProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [heroData, setHeroData] = useState<HeroData>(defaultHero);
  const heroRef = useRef<HTMLElement>(null);

  // Mouse tracking - only active on Home for that "extra" feel
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 30, stiffness: 100 };
  const mouseXSpring = useSpring(mouseX, springConfig);
  const mouseYSpring = useSpring(mouseY, springConfig);

  const rotateX = useTransform(mouseYSpring, [-300, 300], [isHome ? 2 : 0, isHome ? -2 : 0]);
  const rotateY = useTransform(mouseXSpring, [-300, 300], [isHome ? -2 : 0, isHome ? 2 : 0]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isHome) return; // Disable tilt on other pages to keep focus
    const rect = heroRef.current?.getBoundingClientRect();
    if (rect) {
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      mouseX.set(x);
      mouseY.set(y);
    }
  };

  useEffect(() => {
    const loadSettings = () => {
      if (data) {
        setHeroData((prev) => {
          const newData = { ...prev };
          if (data.badgeText) newData.badgeText = data.badgeText;
          if (data.description) newData.description = data.description;
          if (data.carouselImages && Array.isArray(data.carouselImages) && data.carouselImages.length > 0) {
            newData.carouselImages = data.carouselImages;
          }
          if (data.ctaText) newData.ctaText = data.ctaText;
          if (data.ctaLink) newData.ctaLink = data.ctaLink;

          if (data.headline) {
            newData.headline = Array.isArray(data.headline)
              ? data.headline
              : (data as any).headline?.split('\n').filter((l: string) => l.trim() !== '') || prev.headline;
          }

          return newData;
        });
        return;
      }

      const storedSections = localStorage.getItem('wdu_admin_sections');
      if (storedSections) {
        try {
          const sectionsData = JSON.parse(storedSections);
          const homeSections = sectionsData['Beranda'] || [];
          const heroSection = homeSections.find((s: any) => s.type === 'Hero');

          if (heroSection?.content && heroSection.status === 'Published') {
            const { badge, headline, description, bgImage } = heroSection.content;
            setHeroData((prev) => ({
              ...prev,
              badgeText: badge || prev.badgeText,
              headline: headline ? headline.split('\n').filter((l: string) => l.trim() !== '') : prev.headline,
              description: description || prev.description,
              carouselImages: bgImage ? [bgImage, ...prev.carouselImages.slice(1)] : prev.carouselImages
            }));
            return;
          }
        } catch (e) {
          console.error("Failed to parse sections data", e);
        }
      }
    };

    loadSettings();
    window.addEventListener('storage', loadSettings);
    return () => window.removeEventListener('storage', loadSettings);
  }, [data]);

  const { scrollY } = useScroll();
  const scrollYProgress = useTransform(scrollY, (latest) => {
    const el = heroRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const progress = -rect.top / el.offsetHeight;
    return Math.max(0, Math.min(1, progress));
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  useEffect(() => {
    if (!isHome) return; // No carousel on other pages
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % heroData.carouselImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroData.carouselImages.length, isHome]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  };

  // Home: slide in from left; Sub-pages: fade in (centered, no x-shift)
  const titleRowVariants = {
    hidden: { opacity: 0, x: isHome ? -15 : 0, y: isHome ? 0 : 12 },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: { duration: 0.65, ease: "easeOut" },
    },
  };

  return (
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      className={`relative flex items-center overflow-hidden bg-slate-950 ${isHome ? 'h-screen min-h-[650px]' : 'h-[500px] md:h-[600px]'
        }`}
    >
      {/* Background - Carousel for Home, Single for Others */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={isHome ? currentIndex : 'static'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
            className="absolute inset-0"
          >
            <motion.img
              src={heroData.carouselImages[isHome ? currentIndex : 0]}
              style={{ y: bgY }}
              className="w-full h-full object-cover brightness-[0.35]"
              alt="WDU Hero"
            />
          </motion.div>
        </AnimatePresence>

        {/* Cinematic Overlays */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/95 via-emerald-950/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/80 via-transparent to-transparent" />
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        style={isHome ? {
          y: textY,
          opacity,
          rotateX,
          rotateY,
          perspective: 1000
        } : {
          y: textY,
          opacity
        }}
        className={`max-w-7xl mx-auto px-6 md:px-12 w-full relative z-10 ${isHome ? 'pt-12' : ''}`}
      >
        <div className={`${!isHome ? 'text-center mx-auto max-w-4xl w-full' : 'max-w-4xl'}`}>
          {/* Headline */}
          <div className={`space-y-1 ${isHome ? 'mb-8' : 'mb-6'}`}>
            {heroData.headline.map((line, idx) => (
              <motion.h1
                key={idx}
                variants={titleRowVariants}
                className={`font-black tracking-tighter leading-tight text-white ${
                  isHome
                    ? 'text-5xl md:text-7xl lg:text-8xl'
                    : 'text-4xl md:text-6xl lg:text-7xl'
                }`}
              >
                {line}
              </motion.h1>
            ))}
          </div>

          {/* Description */}
          <motion.p
            variants={itemVariants}
            className={`text-slate-300 leading-relaxed font-medium opacity-90 text-lg md:text-xl ${
              isHome ? 'max-w-2xl' : 'max-w-2xl mx-auto'
            }`}
          >
            {heroData.description}
          </motion.p>
        </div>
      </motion.div>



      {/* Slide Indicators - Only on Home */}
      {isHome && heroData.carouselImages.length > 1 && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-4 z-20">
          {heroData.carouselImages.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`h-1 rounded-full transition-all duration-300 ${currentIndex === i ? 'w-8 bg-emerald-500' : 'w-2 bg-white/20'
                }`}
            />
          ))}
        </div>
      )}

      {/* Scroll Hint - Only on Home */}
      {isHome && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-10 right-12 hidden md:flex flex-col items-center gap-3 z-20"
        >
          <span className="text-[9px] font-bold text-white/30 uppercase tracking-[0.3em] [writing-mode:vertical-lr]">
            Scroll
          </span>
          <div className="w-px h-12 bg-gradient-to-b from-[#1a3d1c]/50 to-transparent" />
        </motion.div>
      )}
    </section>
  );
}

