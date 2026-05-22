import { useState, useEffect, useRef } from 'react';
import { Link, Outlet, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';

// Sidebar Menu Icons (Material Symbols)
const MaterialIcon = ({ name, active = false, className = "" }: { name: string, active?: boolean, className?: string }) => (
  <span
    className={`material-symbols-outlined ${className}`}
    style={{ fontVariationSettings: `'FILL' ${active ? 1 : 0}` }}
  >
    {name}
  </span>
);

export default function AdminLayout() {
  const { isAuthenticated, logout, user } = useAuthStore();
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showNotification, setShowNotification] = useState<string | null>(null);
  const [showFaq, setShowFaq] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(localStorage.getItem('admin-theme') as 'light' | 'dark' || 'light');
  const [unreadCount, setUnreadCount] = useState(0);

  const dummyNotifications = [
    { id: 1, text: 'Pesan baru dari Budi Santoso', time: '5 menit yang lalu', isRead: false },
    { id: 2, text: 'Pembaruan sistem berhasil', time: '1 jam yang lalu', isRead: true },
  ];
  const location = useLocation();
  const navigate = useNavigate();
  const sidebarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    localStorage.setItem('admin-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

  useEffect(() => {
    const fetchUnread = async () => {
      if (!isAuthenticated) return;
      try {
        const res = await api.get('/contact/messages/unread-count');
        setUnreadCount(res.data.count);
      } catch (e) { 
        console.error('Failed to fetch unread count'); 
      }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 60000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  useEffect(() => {
    if (showNotification) {
      const timer = setTimeout(() => setShowNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [showNotification]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    if (isMobileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMobileMenuOpen]);

  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;

  const handleLogout = () => { setShowLogoutModal(true); setIsProfileOpen(false); };
  const performLogout = () => { logout(); navigate('/admin/login'); };

  const faqItems = [
    {
      question: 'Bagaimana cara login ke sistem?',
      answer: 'Kunjungi halaman /admin/login, masukkan email dan password yang sudah didaftarkan oleh administrator.'
    },
    {
      question: 'Cara logout dengan aman?',
      answer: 'Klik tombol "Keluar" di sidebar bawah kiri. Pastikan selalu logout setelah menggunakan perangkat bersama.'
    },
    {
      question: 'Bagaimana cara mengedit halaman website?',
      answer: 'Pilih menu "Halaman" → pilih halaman (Home, About, Layanan, dll) → edit konten menggunakan editor teks → klik "Simpan".'
    },
    {
      question: 'Cara menambah layanan baru?',
      answer: 'Pilih menu "Layanan" → klik "Tambah Layanan" → isi nama, deskripsi, dan ikon layanan → klik "Simpan".'
    },
    {
      question: 'Bagaimana cara mengelola portofolio?',
      answer: 'Pilih menu "Portofolio" → klik "Tambah Portofolio" → isi judul, deskripsi, upload gambar, dan link → klik "Simpan".'
    },
    {
      question: 'Cara upload gambar ke galeri?',
      answer: 'Pilih menu "Media" → klik "Upload" → pilih file dari komputer → tunggu proses upload selesai.'
    },
    {
      question: 'Bagaimana cara membaca pesan masuk?',
      answer: 'Pilih menu "Pesan" → klik pesan yang ingin dibaca → balas via WhatsApp atau Email dengan tombol yang tersedia.'
    },
    {
      question: 'Cara mengelola data klien & partner?',
      answer: 'Pilih menu "Klien" → klik "Tambah Klien" → isi nama perusahaan dan upload logo → klik "Simpan".'
    },
    {
      question: 'Bagaimana cara menambah user baru? (Super Admin)',
      answer: 'Pilih menu "Pengguna" → klik "Tambah" → isi nama, email, password, dan pilih role (Admin/Super Admin) → klik "Simpan".'
    },
    {
      question: 'Tips keamanan apa yang perlu diperhatikan?',
      answer: 'Gunakan password yang kuat, jangan bagikan akun login ke orang lain, selalu logout setelah selesai, dan ubah password secara berkala.'
    },
  ];

  

  const navItems = [
    { name: 'Ringkasan', path: '/admin', icon: 'dashboard' },
    { name: 'Halaman', path: '/admin/pages', icon: 'description' },
    { name: 'Layanan', path: '/admin/services', icon: 'handshake' },
    { name: 'Portofolio', path: '/admin/experience', icon: 'work' },
    { name: 'Klien', path: '/admin/clients', icon: 'business' },
    { name: 'Galeri', path: '/admin/gallery', icon: 'photo_library' },
    { name: 'Media', path: '/admin/media', icon: 'perm_media' },
    { name: 'Berita', path: '/admin/news', icon: 'newspaper' },
    { name: 'Pesan', path: '/admin/messages', icon: 'mail', badge: unreadCount },
    { name: 'Pengguna', path: '/admin/users', icon: 'group', role: 'SUPER_ADMIN' },
    { name: 'Setelan', path: '/admin/config', icon: 'settings', role: 'SUPER_ADMIN' },
  ];

  const filteredNavItems = navItems.filter(item => !item.role || item.role === user?.role);

  const isNavActive = (item: typeof navItems[0]) => {
    if (item.matchPaths?.includes(location.pathname)) return true;
    if (location.pathname === item.path) return true;
    if (item.path !== '/admin' && location.pathname.startsWith(item.path)) return true;
    return false;
  };

  const getActiveNavName = () => {
    for (const item of filteredNavItems) {
      if (isNavActive(item)) return item.name;
    }
    return 'Admin';
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#022c22] text-on-surface flex font-body transition-colors duration-300">
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} hidden lg:flex flex-col bg-white dark:bg-[#064e3b] border-r border-slate-200 dark:border-emerald-900/50 sticky top-0 h-screen z-50 transition-all duration-300`}>
        <div className="px-4 py-10 border-b border-slate-50 dark:border-emerald-900/10 flex flex-col items-center justify-center gap-4">
          <Link to="/" className={`${isSidebarOpen ? 'flex' : 'hidden'} flex-col items-center gap-4 w-full`}>
            <img src="/img/wdu-ijo.png" alt="Logo" className="max-h-10 w-auto object-contain" />
            <span className="text-[8px] font-black text-emerald-600 dark:!text-emerald-300 uppercase tracking-[0.3em] text-center opacity-40">Content Management System</span>
          </Link>
          <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 border border-slate-100 dark:border-emerald-900/30 text-emerald-600 dark:!text-emerald-300 hover:bg-slate-50 dark:hover:bg-emerald-800/30 transition-all">
            <MaterialIcon name={isSidebarOpen ? 'close_fullscreen' : 'menu'} className="text-sm" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 custom-scrollbar">
          <ul className="space-y-1">
            {filteredNavItems.map((item) => (
              <li key={item.path}>
                <Link to={item.path} className={`flex items-center gap-4 py-4 px-6 border-l-4 transition-all group ${isNavActive(item) ? 'bg-emerald-600 text-white border-emerald-400' : 'text-slate-400 dark:text-emerald-100/30 border-transparent hover:bg-slate-50 dark:hover:bg-emerald-900/10 hover:text-emerald-600'}`}>
                  <MaterialIcon name={item.icon} active={location.pathname === item.path} className="text-lg" />
                  {isSidebarOpen && <span className="font-black text-[11px] uppercase tracking-widest">{item.name}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-4 mt-auto border-t border-slate-50 dark:border-emerald-900/10 flex flex-col gap-1">
          <button onClick={() => setShowFaq(true)} className="w-full flex items-center gap-4 text-slate-600 dark:text-emerald-100/70 py-3 px-6 hover:text-emerald-600 dark:hover:!text-emerald-300 transition-all text-[9px] font-black uppercase tracking-widest group">
            <MaterialIcon name="help" className="text-sm" />
            {isSidebarOpen && <span>Bantuan</span>}
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-4 text-rose-500 dark:text-rose-400 py-3 px-6 rounded-xl hover:bg-rose-500/15 dark:hover:bg-red-500/25 transition-all text-[9px] font-black uppercase tracking-widest group"
          >
            <MaterialIcon name="power_settings_new" className="text-sm" />
            {isSidebarOpen && <span>Keluar</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              ref={sidebarRef}
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="absolute left-0 top-0 h-full w-64 bg-white dark:bg-[#064e3b] shadow-2xl flex flex-col"
            >
              <div className="px-4 py-8 border-b border-slate-50 dark:border-emerald-900/10 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2">
                  <img src="/img/wdu-ijo.png" alt="Logo" className="max-h-8 w-auto object-contain" />
                  <span className="text-[6px] font-black text-emerald-600 dark:!text-emerald-300 uppercase tracking-[0.3em] opacity-40">CMS</span>
                </Link>
                <button onClick={() => setMobileMenuOpen(false)} className="p-2 text-emerald-600 dark:!text-emerald-300">
                  <MaterialIcon name="close" className="text-lg" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto py-4 custom-scrollbar">
                <ul className="space-y-1">
                  {filteredNavItems.map((item) => (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center gap-4 py-3 px-6 border-l-4 transition-all group ${
                          isNavActive(item)
                            ? 'bg-emerald-600 text-white border-emerald-400'
                            : 'text-slate-400 dark:text-emerald-100/30 border-transparent hover:bg-slate-50 dark:hover:bg-emerald-900/10 hover:text-emerald-600'
                        }`}
                      >
                        <MaterialIcon name={item.icon} active={location.pathname === item.path} className="text-lg" />
                        <span className="font-black text-[11px] uppercase tracking-widest">{item.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="p-4 mt-auto border-t border-slate-50 dark:border-emerald-900/10">
                <button
                  onClick={() => { setMobileMenuOpen(false); setShowFaq(true); }}
                  className="w-full flex items-center gap-4 text-slate-600 dark:text-emerald-100/70 py-3 px-6 hover:text-emerald-600 dark:hover:!text-emerald-300 transition-all text-[9px] font-black uppercase tracking-widest"
                >
                  <MaterialIcon name="help" className="text-sm" />
                  <span>Bantuan</span>
                </button>
                <button
                  onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                  className="w-full flex items-center gap-4 text-rose-500 dark:text-rose-400 py-3 px-6 rounded-xl hover:bg-rose-500/15 dark:hover:bg-red-500/25 transition-all text-[9px] font-black uppercase tracking-widest"
                >
                  <MaterialIcon name="power_settings_new" className="text-sm" />
                  <span>Keluar</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="bg-white/80 dark:bg-[#064e3b]/80 backdrop-blur-xl sticky top-0 z-40 px-8 py-4 flex justify-between items-center w-full border-b border-slate-200 dark:border-emerald-900/20">
          <div className="flex items-center gap-4">
            <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2 text-emerald-600 dark:!text-emerald-300"><MaterialIcon name="menu" /></button>
            <h2 className="text-md font-black tracking-widest text-slate-900 dark:text-white uppercase">
              {getActiveNavName()}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className="p-3 text-slate-300 hover:text-emerald-600 dark:hover:!text-emerald-300 transition-all"><MaterialIcon name={theme === 'light' ? 'dark_mode' : 'light_mode'} className="text-lg" /></button>
            <div className="h-6 w-px bg-slate-100 dark:bg-emerald-900/30 mx-2" />
            <div className="relative">
              <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-zinc-800/50 p-1 transition-all">
                <div className="text-right hidden sm:block">
                  <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-widest">{user?.name || 'Admin'}</p>
                </div>
                <img className="w-8 h-8 object-cover border border-slate-100 dark:border-emerald-900" src="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100" alt="Avatar" />
              </button>

              <AnimatePresence>
              {isProfileOpen && (
                <>
                  <div className="fixed inset-0 z-0" onClick={() => setIsProfileOpen(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-56 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl shadow-xl overflow-hidden z-10"
                  >
                    <div className="p-4 border-b border-slate-50 dark:border-zinc-800">
                      <p className="text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-1">Signed in as</p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user?.email}</p>
                      <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest mt-1">{user?.role}</p>
                    </div>
                    <div className="p-2">
                      <button
                        onClick={() => { navigate('/admin/profile'); setIsProfileOpen(false); }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-slate-600 dark:text-zinc-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 hover:text-emerald-600 rounded-xl transition-all"
                      >
                        <MaterialIcon name="person" className="text-sm" />
                        Profil Saya
                      </button>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/10 rounded-xl transition-all"
                      >
                        <MaterialIcon name="logout" className="text-sm" />
                        Keluar
                      </button>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
            </div>
          </div>
        </header>

        <div className="p-8 flex-1 overflow-y-auto custom-scrollbar"><Outlet /></div>

        <AnimatePresence>
          {showNotification && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="fixed bottom-4 right-4 sm:bottom-10 sm:right-10 z-[100] bg-slate-900 text-white px-6 py-4 border-l-4 border-emerald-500 font-black text-[10px] uppercase tracking-widest shadow-2xl">
              {showNotification}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showFaq && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowFaq(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
              <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} className="bg-surface-container-lowest dark:bg-emerald-950 w-full max-w-2xl relative z-10 rounded-[2rem] shadow-2xl overflow-hidden border border-emerald-500/10 flex flex-col max-h-[85vh]">
                <div className="p-8 pb-4 border-b border-surface-container-high dark:border-emerald-900/20 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                      <MaterialIcon name="help" className="text-emerald-600 dark:!text-emerald-400 text-xl" />
                    </div>
                    <div>
                      <h3 className="text-xl font-extrabold text-on-surface dark:text-white">Bantuan</h3>
                      <p className="text-xs text-slate-400 dark:text-emerald-200/50 font-medium">Panduan Penggunaan</p>
                    </div>
                  </div>
                  <button onClick={() => setShowFaq(false)} className="p-2 rounded-xl text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-900/30 hover:text-rose-600 dark:hover:text-rose-400 transition-all">
                    <MaterialIcon name="close" className="text-xl" />
                  </button>
                </div>

                <div className="px-8 pt-4">
                  <button className="px-4 py-2 rounded-xl text-xs font-extrabold transition-all bg-emerald-600 text-white shadow-lg">
                    <MaterialIcon name="quiz" className="text-sm mr-1 align-text-bottom" /> FAQ
                  </button>
                </div>

                <div className="p-6 overflow-y-auto flex-1">
                  <div className="space-y-3">
                    {faqItems.map((item, index) => (
                      <div key={index} className="bg-surface-container-low/30 dark:bg-emerald-900/10 rounded-xl border border-surface-container-high dark:border-emerald-900/20 overflow-hidden">
                        <button
                          onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
                          className="w-full flex items-center justify-between p-4 text-left hover:bg-surface-container-low/50 dark:hover:bg-emerald-900/20 transition-all"
                        >
                          <span className="text-sm font-extrabold text-on-surface dark:text-white pr-4">{item.question}</span>
                          <MaterialIcon name={openFaqIndex === index ? 'expand_less' : 'expand_more'} className={`text-slate-400 transition-transform ${openFaqIndex === index ? 'rotate-180' : ''}`} />
                        </button>
                        <AnimatePresence>
                          {openFaqIndex === index && (
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                              <div className="p-4 pt-2 border-t border-surface-container-high dark:border-emerald-900/20">
                                <p className="text-sm text-slate-600 dark:text-emerald-200/70 leading-relaxed">{item.answer}</p>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showLogoutModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowLogoutModal(false)}
                className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="bg-white dark:bg-zinc-900 rounded-[2rem] w-full max-w-sm relative z-10 border border-slate-100 dark:border-zinc-800 shadow-2xl overflow-hidden p-8 text-center"
              >
                <div className="w-20 h-20 bg-rose-50 dark:bg-rose-900/20 rounded-3xl flex items-center justify-center mx-auto mb-6 text-rose-500">
                  <MaterialIcon name="logout" className="text-4xl" />
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight mb-2">Konfirmasi Keluar</h3>
                <p className="text-sm text-slate-500 dark:text-zinc-400 font-medium mb-8 leading-relaxed">Apakah Anda yakin ingin keluar dari sistem? Anda harus login kembali untuk mengakses panel admin.</p>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowLogoutModal(false)}
                    className="flex-1 py-4 text-sm font-bold text-slate-500 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800 rounded-2xl transition-all"
                  >
                    Batal
                  </button>
                  <button
                    onClick={performLogout}
                    className="flex-1 py-4 text-sm font-black text-white bg-rose-500 rounded-2xl shadow-lg shadow-rose-500/20 hover:bg-rose-600 hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    Ya, Keluar
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
