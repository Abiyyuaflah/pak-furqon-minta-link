import { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import axios from 'axios';
import { motion, useScroll, useSpring } from 'framer-motion';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [profilePdf, setProfilePdf] = useState('#');

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    axios.get('/api/v1/config/public').then(res => {
      const pdf = res.data.find((item: any) => item.key === 'company_profile_pdf');
      if (pdf && pdf.value) {
        setProfilePdf(pdf.value);
      }
    }).catch(() => { });
  }, []);

  const navLinks = [
    { name: 'Beranda', path: '/' },
    { name: 'Tentang Kami', path: '/tentang-kami' },
    { name: 'Layanan', path: '/layanan' },
    { name: 'Pengalaman', path: '/pengalaman' },
    { name: 'Berita', path: '/berita' },
    { name: 'SIS-WDU', path: 'https://sis.wahanadata.co.id/login', isExternal: true },
    { name: 'Kontak', path: '/kontak' },
  ];

  return (
    <nav className={`fixed top-0 w-full z-[100] transition-all duration-300 ${isScrolled
        ? 'bg-white/80 backdrop-blur-lg shadow-lg border-b border-slate-200/50 py-2'
        : 'bg-white/90 backdrop-blur-md shadow-sm border-b border-slate-100 py-0'
      }`}>
      {/* Scroll Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-emerald-500 origin-left z-[110]"
        style={{ scaleX }}
      />

      {/* Container */}
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 md:h-[72px] flex items-center justify-between transition-all">

        {/* LEFT SIDE */}
        <div className="flex items-center gap-8 lg:gap-10">

          {/* LOGO (GEDE DI DESKTOP 🔥) */}
          <Link to="/" className="flex items-center">
            <img
              src="/img/wdu-ijo.png"
              alt="Wahana Data Utama Logo"
              className="h-7 md:h-9 lg:h-10 w-auto max-w-[220px] object-contain"
            />
          </Link>

          {/* MENU DESKTOP */}
          <div className="hidden md:flex items-center gap-5 lg:gap-7">
            {navLinks.map((link) => (
              link.isExternal ? (
                <a
                  key={link.name}
                  href={link.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[13px] lg:text-[14px] font-semibold text-slate-600 hover:text-emerald-700 transition-colors whitespace-nowrap leading-none"
                >
                  {link.name}
                </a>
              ) : (
                <NavLink
                  key={link.name}
                  to={link.path}
                  className={({ isActive }) =>
                    `text-[13px] lg:text-[14px] font-semibold transition-all relative py-1 whitespace-nowrap leading-none ${isActive
                      ? 'text-emerald-700 after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-emerald-600'
                      : 'text-slate-600 hover:text-emerald-700'
                    }`
                  }
                >
                  {link.name}
                </NavLink>
              )
            ))}
          </div>

        </div>

        {/* RIGHT SIDE */}
        <div className="flex items-center">

          {/* CTA BUTTON */}
          <div className="hidden lg:block ml-4">
            <a
              href={profilePdf}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-col items-center justify-center bg-gradient-to-br from-[#1a3d1c] via-[#244b2b] to-[#1f3d20] text-white px-5 py-2 rounded-lg leading-tight transition-all hover:bg-emerald-700 hover:scale-105 active:scale-95 shadow-md"
            >
              <span className="text-[10px] uppercase tracking-wider font-bold opacity-90">
                Download
              </span>
              <span className="text-[13px] font-extrabold whitespace-nowrap">
                Company Profile
              </span>
            </a>
          </div>

          {/* MOBILE BUTTON */}
          <button
            className="md:hidden text-slate-700 ml-4"
            onClick={() => setIsOpen(!isOpen)}
          >
            <span className="material-symbols-outlined text-3xl">
              {isOpen ? 'close' : 'menu'}
            </span>
          </button>

        </div>
      </div>

      {/* MOBILE MENU */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 absolute w-full shadow-xl animate-in slide-in-from-top duration-300">
          <div className="flex flex-col p-6 space-y-3">

            {navLinks.map((link) => (
              link.isExternal ? (
                <a
                  key={link.name}
                  href={link.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg font-semibold text-slate-700 px-4 py-2 rounded-lg hover:bg-emerald-50"
                  onClick={() => setIsOpen(false)}
                >
                  {link.name}
                </a>
              ) : (
                <NavLink
                  key={link.name}
                  to={link.path}
                  className={({ isActive }) =>
                    `text-lg font-semibold px-4 py-2 rounded-lg ${isActive
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-700 hover:bg-emerald-50'
                    }`
                  }
                  onClick={() => setIsOpen(false)}
                >
                  {link.name}
                </NavLink>
              )
            ))}

            {/* CTA MOBILE */}
            <div className="pt-4">
              <a
                href={profilePdf}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold flex flex-col items-center hover:bg-emerald-700 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                <span className="text-xs">Download</span>
                <span>Company Profile</span>
              </a>
            </div>

          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
