import { useState, useEffect, useMemo } from 'react';

import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import Hero from '../components/Hero';
import api from '../services/api';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface Service {
  id: string;
  title: string;
  shortDescription: string;
  icon: string | null;
  isActive: boolean;
}

const ServicesPage = () => {
  const [cms, setCms] = useState<Record<string, string>>({});
  const [services, setServices] = useState<Service[]>([]);

  const FALLBACK_SERVICES = [
    { icon: 'assignment', title: 'Survei', desc: 'Layanan pengumpulan data primer yang akurat dengan metodologi ilmiah untuk kebutuhan riset institusi maupun korporasi.' },
    { icon: 'groups', title: 'Event Organizer', desc: 'Manajemen acara profesional mulai dari seminar, workshop, hingga peluncuran produk dengan standar eksekusi tinggi.' },
    { icon: 'database', title: 'Riset Data', desc: 'Eksplorasi data mendalam untuk menemukan pola tersembunyi yang mendukung pengambilan keputusan berbasis bukti.' },
    { icon: 'query_stats', title: 'Riset Pasar', desc: 'Analisis dinamika pasar dan perilaku konsumen untuk memenangkan persaingan di industri Anda.' },
    { icon: 'analytics', title: 'Analisis Data', desc: 'Pengolahan data statistik kompleks menjadi informasi yang mudah dipahami dan siap ditindaklanjuti.' },
    { icon: 'terminal', title: 'Konsultasi IT', desc: 'Solusi teknologi informasi yang disesuaikan untuk mengoptimalkan efisiensi operasional bisnis Anda.' }
  ];

  useEffect(() => {
    api.get('/pages/public/layanan').then(res => setCms(res.data?.sections || {})).catch(() => {});
    api.get('/services/public').then(res => setServices(res.data.filter((s: Service) => s.isActive))).catch(() => {});
  }, []);

  const get = (key: string, fallback: string) => cms[key] || fallback;

  // Prepare Hero Data
  const heroProps = useMemo(() => {
    const rawTitle = cms['hero_title'] || 'Solusi Adaptif\nUntuk Bisnis Digital';
    const cleanTitle = rawTitle.replace(/<[^>]*>?/gm, '');
    
    return {
      headline: cleanTitle.split('\n').filter(l => l.trim() !== ''),
      description: (cms['hero_subtitle'] || 'Dari riset pasar hingga pengembangan aplikasi, kami menyediakan ekosistem layanan lengkap untuk membantu organisasi Anda mengambil keputusan berbasis data.').replace(/<[^>]*>?/gm, ''),
      carouselImages: cms['hero_image'] ? [cms['hero_image']] : ['https://sis.wahanadata.co.id/img/wdu-building.jpg'],
      ctaText: cms['cta_text'] || 'Mulai Sekarang',
      ctaLink: '/kontak'
    };
  }, [cms]);

  useScrollReveal([services]);

  const displayServices = services.length > 0 ? services : FALLBACK_SERVICES;

  return (
    <div className="bg-white text-on-surface selection:bg-emerald-100 selection:text-emerald-900 antialiased overflow-x-hidden">
      <Hero data={heroProps} />

      {/* Section 2: Intro */}
      <section className="py-32 bg-slate-50 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #059669 1px, transparent 0)', backgroundSize: '32px 32px' }}
        />
        <div className="max-w-7xl mx-auto px-6 md:px-8 relative">
          <div className="flex flex-col md:flex-row gap-12 md:gap-16 items-start">
            <div className="md:w-2/5 reveal-left space-y-6">
              <span className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200/50 px-5 py-2 rounded-full text-emerald-700 font-bold text-xs uppercase tracking-[0.2em]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Layanan Kami
              </span>
              <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight line-clamp-2 [&>p]:m-0">
                <span dangerouslySetInnerHTML={{ __html: get('intro_title', 'Jelajahi beragam solusi terbaik!') }} />
              </h2>
              <div 
                className="text-lg text-slate-600 leading-relaxed font-medium space-y-4"
                dangerouslySetInnerHTML={{ __html: get('intro_body', 'Kami menyediakan ekosistem layanan komprehensif yang dirancang untuk menjawab tantangan data modern.') }}
              />
            </div>
            <div className="md:w-3/5 reveal-right">
              <div className="relative group rounded-2xl overflow-hidden shadow-xl">
                <div className="absolute inset-0 bg-gradient-to-tr from-emerald-900/20 to-transparent z-10 pointer-events-none" />
                <img className="w-full aspect-video object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  alt="Collaboration"
                  src={get('intro_image', 'https://wahanadata.co.id/wp-content/uploads/2025/01/433319d2-e1de-4c4f-9a80-b83df6470507-scaled.jpg')}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {displayServices.map((service, i) => (
              <div
                key={i}
                className="group p-12 bg-white rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 reveal-up relative overflow-hidden"
                style={{ transitionDelay: `${(i % 3) * 100}ms` }}
              >
                <div className="absolute -bottom-10 -right-10 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity pointer-events-none">
                   {(service.icon?.startsWith('http') || service.icon?.startsWith('/')) ? (
                      <img src={service.icon} alt="" className="w-48 h-48 object-contain grayscale" />
                   ) : (
                      <span className="material-symbols-outlined text-[180px] text-emerald-500">
                        {service.icon || 'analytics'}
                      </span>
                   )}
                </div>

                <div className="w-20 h-20 bg-emerald-50 rounded-[1.5rem] flex items-center justify-center mb-10 text-emerald-600 transition-all group-hover:bg-emerald-600 group-hover:text-white shadow-inner">
                  {(service.icon?.startsWith('http') || service.icon?.startsWith('/')) ? (
                     <img src={service.icon} alt={service.title} className="w-10 h-10 object-contain group-hover:brightness-0 group-hover:invert" />
                  ) : (
                     <span className="material-symbols-outlined text-[42px] font-light">
                       {service.icon || 'analytics'}
                     </span>
                  )}
                </div>
                
                <h3 className="text-2xl font-black text-slate-900 mb-4 tracking-tight">{service.title}</h3>
                <p className="text-slate-600 leading-relaxed font-medium text-base">
                  {('description' in service) ? service.description : (service as any).desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ServicesPage;
