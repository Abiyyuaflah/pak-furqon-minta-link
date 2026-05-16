import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';

const footerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
};

const Footer: React.FC = () => {
  const [config, setConfig] = useState<Record<string, string>>({
    company_email: 'wahanadata@yahoo.com',
    company_phone: '(0251) 755 2099',
    site_footer_copyright: '© 2026 PT. Wahana Data Utama. All rights reserved.',
    youtube_url: 'https://www.youtube.com/@wahanadatautama9110',
    instagram_url: '#',
    company_profile_pdf: '',
    company_address: 'Blok AE No. 01, Jl. Terapi Raya, RT 03/19, Menteng\nKec. Bogor Barat, Kota Bogor, Jawa Barat 16111'
  });

  useEffect(() => {
    axios.get('/api/v1/config/public').then(res => {
      const map = res.data.reduce((acc: any, item: any) => {
        acc[item.key] = item.value;
        return acc;
      }, {});
      setConfig(prev => ({ ...prev, ...map }));
    }).catch(() => { });
  }, []);

  return (
    <footer className="bg-gradient-to-br from-[#1a3d1c] via-[#244b2b] to-[#1f3d20] relative overflow-hidden">
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-emerald-400/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2"></div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-10 py-16 relative z-10">
        <motion.div
          variants={footerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8"
        >
          <div className="lg:col-span-5 space-y-8">
            <motion.div variants={itemVariants} className="flex items-center gap-4">
              <div>
                <img src="https://wahanadata.co.id/img/wdu-putih.png" alt="Wahana Data Utama" className="h-16 w-auto" />
              </div>
            </motion.div>
            <motion.div variants={itemVariants} className="text-emerald-50/80 text-base leading-relaxed whitespace-pre-line pl-1">
              {config.company_address}
            </motion.div>
            <motion.div variants={itemVariants} className="pt-2 text-emerald-50/50 text-sm">
              {config.site_footer_copyright}
            </motion.div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-10">
            <motion.div variants={itemVariants} className="space-y-5">
              <div className="flex items-center gap-2">
                <div className="w-1 h-5 rounded-full"></div>
                <h4 className="text-lg font-bold text-white">Hubungi Kami</h4>
              </div>
              <div className="space-y-3 pl-3">
                <motion.div
                  whileHover={{ x: 6 }}
                  className="flex items-center gap-3 text-emerald-50/80 hover:text-white transition-colors group cursor-pointer"
                >
                  <div className="w-8 h-8 bg-white/5 group-hover:bg-white/10 rounded-lg flex items-center justify-center transition-colors">
                    <span className="material-symbols-outlined text-sm">mail</span>
                  </div>
                  <span className="text-sm">{config.company_email}</span>
                </motion.div>
                <motion.div
                  whileHover={{ x: 6 }}
                  className="flex items-center gap-3 text-emerald-50/80 hover:text-white transition-colors group cursor-pointer"
                >
                  <div className="w-8 h-8 bg-white/5 group-hover:bg-white/10 rounded-lg flex items-center justify-center transition-colors">
                    <span className="material-symbols-outlined text-sm">call</span>
                  </div>
                  <span className="text-sm">{config.company_phone}</span>
                </motion.div>
              </div>
              {config.company_profile_pdf && (
                <motion.a
                  href={config.company_profile_pdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="inline-flex items-center gap-2 mt-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-white rounded-full text-xs font-bold uppercase tracking-wider transition-all hover:shadow-lg hover:shadow-emerald-500/25"
                >
                  <span className="material-symbols-outlined text-sm">download</span>
                  Unduh Company Profile
                </motion.a>
              )}
            </motion.div>

            <motion.div variants={itemVariants} className="space-y-5">
              <div className="flex items-center gap-2">
                <div className="w-1 h-5 rounded-full"></div>
                <h4 className="text-lg font-bold text-white">Ikuti Kami</h4>
              </div>
              <div className="flex gap-4 pl-3">
                <motion.a
                  whileHover={{ scale: 1.1, y: -3 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-11 h-11 bg-white/5 hover:bg-emerald-500 border border-white/10 hover:border-emerald-400 rounded-xl flex items-center justify-center text-white/70 hover:text-white transition-all hover:shadow-lg hover:shadow-emerald-500/20"
                  href={config.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"></path>
                  </svg>
                </motion.a>
                <motion.a
                  whileHover={{ scale: 1.1, y: -3 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-11 h-11 bg-white/5 hover:bg-emerald-500 border border-white/10 hover:border-emerald-400 rounded-xl flex items-center justify-center text-white/70 hover:text-white transition-all hover:shadow-lg hover:shadow-emerald-500/20"
                  href={config.youtube_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M23.498 6.186c-.272-1.015-1.07-1.812-2.085-2.085-1.84-.495-9.413-.495-9.413-.495s-7.572 0-9.412.495c-1.017.273-1.814 1.07-2.086 2.085-.496 1.842-.496 5.684-.496 5.684s0 3.842.496 5.684c.272 1.015 1.069 1.812 2.086 2.085 1.84.495 9.412.495 9.412.495s7.573 0 9.413-.495c1.015-.273 1.813-1.07 2.085-2.085.495-1.842.495-5.684.495-5.684s0-3.842-.495-5.684zm-14.498 8.684v-5.74l6.002 2.87-6.002 2.87z"></path>
                  </svg>
                </motion.a>
              </div>
              <motion.div variants={itemVariants} className="pt-2 text-emerald-50/50 text-xs">
                Pantau aktivitas terbaru kami di sosial media
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;
