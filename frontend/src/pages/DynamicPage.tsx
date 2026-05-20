import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import Footer from '../components/Footer';
import Hero from '../components/Hero';
import api from '../services/api';

const DynamicPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [cms, setCms] = useState<Record<string, string>>({});
  const [pageTitle, setPageTitle] = useState('');

  useEffect(() => {
    if (!slug) return;
    api.get(`/pages/public/${slug}`)
      .then(res => {
        setCms(res.data?.sections || {});
        setPageTitle(res.data?.title || slug);
      })
      .catch(() => {});
  }, [slug]);

  const get = (key: string, fallback = '') => cms[key] || fallback;

  const heroProps = useMemo(() => ({
    headline: [get('hero_title', pageTitle)],
    description: get('hero_subtitle', ''),
    carouselImages: get('hero_image') ? [get('hero_image')] : undefined,
  }), [cms, pageTitle]);

  if (!slug) return null;

  return (
    <div className="bg-background text-on-surface font-body antialiased">
      <Hero data={heroProps} />

      <section className="py-24 bg-surface">
        <div className="max-w-4xl mx-auto px-8">
          <div
            className="text-on-surface-variant text-base leading-relaxed font-body space-y-4"
            dangerouslySetInnerHTML={{ __html: get('content', 'Konten belum tersedia.') }}
          />
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default DynamicPage;
