import { useEffect, useState, useMemo } from 'react';
import Footer from '../components/Footer';
import Hero from '../components/Hero';
import api from '../services/api';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface Project {
    id: string;
    title: string;
    client: string;
    year: string;
    imageUrl: string;
    isActive: boolean;
}

const ExperiencePage: React.FC = () => {
    const [cms, setCms] = useState<Record<string, string>>({});
    const [projects, setProjects] = useState<Project[]>([]);
    const [activeYear, setActiveYear] = useState("2024");
    const get = (key: string, fallback: string) => cms[key] || fallback;

    const FALLBACK_DATA: Record<string, { src: string, alt: string }[]> = {
        "2024": [
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/bpk-square-150x150.png", alt: "BPK" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/bpom-square-150x150.png", alt: "BPOM" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/bkpm-square-150x150.png", alt: "BKPM" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/kominfo-old-square-150x150.png", alt: "Kominfo" }
        ],
        "2023": [
            { src: "https://wahanadata.co.id/wp-content/uploads/2025/01/paljaya-300x300.png", alt: "Paljaya" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/kominfo-old-square-150x150.png", alt: "Kominfo" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/bpk-square-150x150.png", alt: "BPK" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/stm-yogya-square-150x150.png", alt: "STM Yogya" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/transpakuan-square-resized-150x150.png", alt: "Transpakuan" }
        ],
        "2022": [
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/bumn-square-150x150.png", alt: "BUMN" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/kominfo-old-square-150x150.png", alt: "Kominfo" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/jakarta-square-150x150.png", alt: "DKI Jakarta" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/kpk-square-150x150.png", alt: "KPK" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/bpk-square-150x150.png", alt: "BPK" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/bkpm-square-150x150.png", alt: "BKPM" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/perpusnas-square-150x150.png", alt: "Perpusnas" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/blora-square-150x150.png", alt: "Blora" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/injiniring-square-150x150.png", alt: "Injiniring" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/pakuan-jaya-square-150x150.png", alt: "Pakuan Jaya" }
        ],
        "2021": [   
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/bpom-square-150x150.png", alt: "BPOM" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/bpk-square-150x150.png", alt: "BPK" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/kpk-square-150x150.png", alt: "KPK" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/kemendes-square-150x150.png", alt: "Kemendes" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/pakuan-jaya-square-150x150.png", alt: "Pakuan Jaya" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/bkpm-square-150x150.png", alt: "BKPM" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/kominfo-old-square-150x150.png", alt: "Kominfo" }
        ],
        "2020": [
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/bpk-square-150x150.png", alt: "BPK" },
            { src: "https://old.wahanadata.co.id/wp-content/uploads/2025/01/kemendes-square-150x150.png", alt: "Kemendes" }
        ]
    };

    useEffect(() => {
        api.get('/pages/public/pengalaman').then(res => setCms(res.data?.sections || {})).catch(() => { });
        api.get('/projects').then(res => setProjects(res.data)).catch(() => { });
    }, []);

    // Prepare Hero Data
    const heroProps = useMemo(() => {
        const rawTitle = get('hero_title', 'Jejak Kolaborasi\nDan Kepercayaan');
        const cleanTitle = rawTitle.replace(/<[^>]*>?/gm, '');

        return {
            headline: cleanTitle.split('\n').filter(l => l.trim() !== ''),
            description: (get('hero_body', 'Kami bangga telah bermitra dengan berbagai institusi pemerintah dan swasta dalam mewujudkan transformasi data yang berdampak nyata bagi masyarakat.')).replace(/<[^>]*>?/gm, ''),
            carouselImages: get('hero_image', 'img/hero/hero2.jpg') ? [get('hero_image', 'img/hero/hero2.jpg')] : undefined
        };
    }, [cms]);

    const activeProjects = projects.filter(p => p.isActive);

    const apiGroupedData = activeProjects.reduce((acc, p) => {
        const year = p.year.toString();
        if (!acc[year]) acc[year] = [];
        acc[year].push({ src: p.imageUrl, alt: p.client || p.title });
        return acc;
    }, {} as Record<string, { src: string, alt: string }[]>);

    // Merge API data with FALLBACK_DATA, preferring API data if year exists
    const groupedData = { ...FALLBACK_DATA };
    Object.keys(apiGroupedData).forEach(year => {
        if (!groupedData[year]) {
            groupedData[year] = [];
        }
        // Prepend API data to fallback data for the same year
        groupedData[year] = [...apiGroupedData[year], ...(FALLBACK_DATA[year] || [])];
        
        // Remove duplicates based on image source
        const uniqueLogos = Array.from(new Set(groupedData[year].map(a => a.src)))
            .map(src => {
                return groupedData[year].find(a => a.src === src)!;
            });
        groupedData[year] = uniqueLogos;
    });

    const years = Object.keys(groupedData).sort((a, b) => parseInt(b) - parseInt(a));

    useEffect(() => {
        if (years.length > 0 && (!activeYear || !years.includes(activeYear))) {
            setActiveYear(years[0]);
        }
    }, [years]);

    useScrollReveal([groupedData, activeYear]);

    return (

        <div className="bg-white text-on-surface selection:bg-emerald-100 selection:text-emerald-900 antialiased">
            <main>
                {/* Hero Section */}
                <Hero data={heroProps} />

                <section className="py-32 bg-slate-50" id="experience">
                    <div className="max-w-7xl mx-auto px-6 md:px-8">

                        {/* Title */}
                        <div className="text-center max-w-3xl mx-auto mb-16">
                            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6 tracking-tight leading-tight">
                                {get('experience_title', 'Collaboration Experience')}
                            </h2>
                            <p className="text-lg text-slate-600">
                                {get('experience_subtitle', 'Perjalanan kolaborasi kami bersama berbagai institusi terpercaya.')}
                            </p>
                        </div>

                        {/* YEAR TABS */}
                        <div className="flex justify-center gap-4 mb-14 flex-wrap">
                            {years.map((year) => (
                                <button
                                    key={year}
                                    onClick={() => setActiveYear(year)}
                                    className={`px-8 py-3 rounded-xl font-bold transition-all duration-300 ${activeYear === year
                                        ? "bg-emerald-600 text-white shadow-xl scale-105"
                                        : "bg-white text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 border border-slate-100 shadow-sm"
                                        }`}
                                >
                                    {year}
                                </button>
                            ))}
                        </div>

                        {/* LOGO GRID */}
                        <div className="flex justify-center min-h-[200px]">
                            <div className="flex flex-wrap justify-center items-center gap-16 reveal-up">
                                {(groupedData[activeYear] || []).map((logo, i) => (
                                    <div key={i} className="group relative">
                                        <img
                                            src={logo.src}
                                            alt={logo.alt}
                                            className="h-24 md:h-32 object-contain transition-all duration-500"
                                        />
                                        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] px-3 py-1 rounded-full whitespace-nowrap font-bold uppercase tracking-widest">
                                            {logo.alt}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                </section>
                
                {/* <section className="w-full overflow-hidden">

                    <div className="relative w-full grid md:grid-cols-2 items-center">

                        <div className="max-w-7xl mx-auto px-6 md:px-8 z-10 pr-0 md:pr-16">
                            <div
                                className="text-lg text-slate-600 leading-relaxed font-medium space-y-4"
                                dangerouslySetInnerHTML={{ __html: get('commitment_body', 'Dengan komitmen yang kuat terhadap inovasi dan keakuratan data, Wahana Data Utama siap menjadi mitra terpercaya bagi bisnis dan organisasi dalam mengambil keputusan berbasis informasi. Di era digital yang semakin kompleks, kami terus berinovasi dengan teknologi terkini untuk menghadirkan solusi yang relevan, akurat, dan berdampak nyata.') }}
                            />
                        </div>

                        <div className="relative w-full h-[400px] md:h-[500px] lg:h-[600px] flex justify-end">

                            <div className="relative w-[120%] md:w-[140%] h-full">

                                <img
                                    src="https://wahanadata.co.id/wp-content/uploads/2025/01/34695135-c70d-4d76-92d5-10c39eb5390f.jpg"
                                    alt="Team"
                                    className="h-full w-auto object-contain grayscale"
                                />

                                <div className="absolute inset-0 bg-gradient-to-l from-transparent via-white/60 to-white"></div>

                            </div>

                        </div>

                    </div>
                </section> */}
            </main>


            <Footer />
        </div>
    );
};

export default ExperiencePage;
