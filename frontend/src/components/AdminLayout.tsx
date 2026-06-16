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

  interface NavItem {
    name: string;
    path: string;
    icon: string;
    badge?: number;
    role?: string;
    matchPaths?: string[];
  }

  const navItems: NavItem[] = [
    { name: 'Ringkasan', path: '/admin', icon: 'dashboard' },
    { name: 'Halaman', path: '/admin/pages', icon: 'description' },
    { name: 'Layanan', path: '/admin/services', icon: 'handshake' },
    { name: 'Portofolio & Klien', path: '/admin/experience', icon: 'work' },
    { name: 'Media & Galeri', path: '/admin/media', icon: 'perm_media' },
    { name: 'Berita', path: '/admin/news', icon: 'newspaper' },
    { name: 'Pesan', path: '/admin/messages', icon: 'mail', badge: unreadCount },
    { name: 'Analytics', path: '/admin/analytics', icon: 'analytics', role: 'SUPER_ADMIN' },
    { name: 'Pengguna', path: '/admin/users', icon: 'group', role: 'SUPER_ADMIN' },
    { name: 'Setelan', path: '/admin/config', icon: 'settings', role: 'SUPER_ADMIN' },
  ];

  const filteredNavItems = navItems.filter(item => !item.role || item.role === user?.role);

  const isNavActive = (item: NavItem) => {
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
    <div className="min-h-screen bg-slate-50 dark:bg-brand-950 text-slate-700 dark:text-brand-100 flex font-body transition-colors duration-300">
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} hidden lg:flex flex-col bg-white dark:bg-brand-900 border-r border-slate-200 dark:border-brand-800/50 sticky top-0 h-screen z-50 transition-all duration-300`}>
        <div className="px-6 py-8 border-b border-slate-100 dark:border-brand-800/30 flex items-center justify-between">
          <Link to="/" className={`${isSidebarOpen ? 'flex' : 'hidden'} items-center gap-3`}>
            <img src="/img/wdu-ijo.png" alt="Logo" className="h-8 w-auto object-contain" />
          </Link>
          <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-1.5 text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
            <MaterialIcon name={isSidebarOpen ? 'menu_open' : 'menu'} className="text-xl" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-3 custom-scrollbar">
          <ul className="space-y-1.5">
            {filteredNavItems.map((item) => {
              const active = isNavActive(item);
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center gap-3.5 py-2.5 px-4 rounded-xl transition-all group ${
                      active
                        ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/20'
                        : 'text-slate-500 dark:text-brand-300/60 hover:bg-slate-50 dark:hover:bg-brand-800/40 hover:text-brand-600 dark:hover:text-brand-300'
                    }`}
                  >
                    <MaterialIcon name={item.icon} active={active} className="text-[22px]" />
                    {isSidebarOpen && <span className="text-sm font-medium tracking-tight">{item.name}</span>}
                    {item.badge ? (
                      <span className="ml-auto w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4 mt-auto border-t border-slate-100 dark:border-brand-800/30 space-y-1">
          <button onClick={() => setShowFaq(true)} className="w-full flex items-center gap-3.5 py-2.5 px-4 rounded-xl text-slate-500 dark:text-brand-300/60 hover:bg-slate-50 dark:hover:bg-brand-800/40 transition-all group">
            <MaterialIcon name="help" className="text-[20px]" />
            {isSidebarOpen && <span className="text-sm font-medium">Bantuan</span>}
          </button>
          <button onClick={handleLogout} className="w-full flex items-center gap-3.5 py-2.5 px-4 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-all group">
            <MaterialIcon name="logout" className="text-[20px]" />
            {isSidebarOpen && <span className="text-sm font-medium">Keluar</span>}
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
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              ref={sidebarRef}
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute left-0 top-0 h-full w-72 bg-white dark:bg-brand-900 shadow-2xl flex flex-col"
            >
              <div className="px-6 py-8 border-b border-slate-100 dark:border-brand-800/30 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-3">
                  <img src="/img/wdu-ijo.png" alt="Logo" className="h-8 w-auto" />
                </Link>
                <button onClick={() => setMobileMenuOpen(false)} className="p-2 text-slate-400">
                  <MaterialIcon name="close" className="text-2xl" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto py-6 px-4 custom-scrollbar">
                <ul className="space-y-1.5">
                  {filteredNavItems.map((item) => (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center gap-3.5 py-3 px-4 rounded-xl transition-all group ${
                          isNavActive(item)
                            ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/20'
                            : 'text-slate-500 dark:text-brand-300/60 hover:bg-slate-50 dark:hover:bg-brand-800/40 hover:text-brand-600'
                        }`}
                      >
                        <MaterialIcon name={item.icon} active={isNavActive(item)} className="text-[22px]" />
                        <span className="text-sm font-medium">{item.name}</span>
                        {item.badge ? (
                          <span className="ml-auto w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                            {item.badge}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="p-6 border-t border-slate-100 dark:border-brand-800/30 space-y-2">
                <button onClick={() => { setMobileMenuOpen(false); setShowFaq(true); }} className="w-full flex items-center gap-3.5 py-3 px-4 rounded-xl text-slate-500 hover:bg-slate-50 transition-all">
                  <MaterialIcon name="help" className="text-[20px]" />
                  <span className="text-sm font-medium">Bantuan</span>
                </button>
                <button onClick={() => { setMobileMenuOpen(false); handleLogout(); }} className="w-full flex items-center gap-3.5 py-3 px-4 rounded-xl text-rose-500 hover:bg-rose-50 transition-all">
                  <MaterialIcon name="logout" className="text-[20px]" />
                  <span className="text-sm font-medium">Keluar</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="bg-white/80 dark:bg-brand-900/80 backdrop-blur-md sticky top-0 z-40 px-6 lg:px-10 py-4 flex justify-between items-center w-full border-b border-slate-200 dark:border-brand-800/50">
          <div className="flex items-center gap-4">
            <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2 text-slate-500 hover:text-brand-600 transition-colors">
              <MaterialIcon name="menu" className="text-2xl" />
            </button>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              {getActiveNavName()}
            </h1>
          </div>

          <div className="flex items-center gap-1.5">
            <button onClick={toggleTheme} className="p-2.5 text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-50 dark:hover:bg-brand-800/40 rounded-xl transition-all">
              <MaterialIcon name={theme === 'light' ? 'dark_mode' : 'light_mode'} className="text-[20px]" />
            </button>
            
            <div className="w-px h-6 bg-slate-200 dark:bg-brand-800/50 mx-2" />
            
            <div className="relative">
              <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-3 pl-2 pr-1 py-1 rounded-2xl hover:bg-slate-50 dark:hover:bg-brand-800/40 transition-all group">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{user?.name || 'Admin'}</p>
                  <p className="text-[10px] text-brand-600 dark:text-brand-400 font-medium uppercase tracking-wider">{user?.role?.replace('_', ' ')}</p>
                </div>
                <div className="w-9 h-9 rounded-xl bg-brand-100 dark:bg-brand-800 flex items-center justify-center text-brand-600 dark:text-brand-400 text-sm font-bold border border-brand-200 dark:border-brand-700 shadow-sm overflow-hidden group-hover:border-brand-300 transition-colors">
                   {user?.avatarUrl ? (
                     <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                   ) : (
                     user?.name?.charAt(0).toUpperCase() || 'A'
                   )}
                </div>
              </button>

              <AnimatePresence>
                {isProfileOpen && (
                  <>
                    <div className="fixed inset-0 z-0" onClick={() => setIsProfileOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-3 w-64 bg-white dark:bg-brand-900 border border-slate-200 dark:border-brand-800/60 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-brand-950/50 overflow-hidden z-10"
                    >
                      <div className="p-5 border-b border-slate-100 dark:border-brand-800/40 bg-slate-50/50 dark:bg-brand-950/20">
                        <p className="text-[10px] font-bold text-slate-400 dark:text-brand-400 uppercase tracking-widest mb-2">Akun Saya</p>
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user?.email}</p>
                        <p className="text-[11px] text-slate-500 dark:text-brand-300/60 mt-1">{user?.name}</p>
                      </div>
                      <div className="p-2">
                        <button
                          onClick={() => { navigate('/admin/profile'); setIsProfileOpen(false); }}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-brand-100 hover:bg-slate-50 dark:hover:bg-brand-800/60 hover:text-brand-600 dark:hover:text-brand-300 rounded-xl transition-all"
                        >
                          <MaterialIcon name="person" className="text-lg opacity-70" />
                          Profil Saya
                        </button>
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-all"
                        >
                          <MaterialIcon name="logout" className="text-lg opacity-70" />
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

        <div className="p-6 lg:p-10 flex-1 overflow-y-auto custom-scrollbar"><Outlet /></div>

        <AnimatePresence>
          {showNotification && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="fixed bottom-8 right-8 z-[100] bg-slate-900 dark:bg-brand-800 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-800 dark:border-brand-700">
              <MaterialIcon name="check_circle" className="text-brand-400 text-xl" />
              <span className="font-semibold text-sm">{showNotification}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Logout Confirmation Modal */}
        <AnimatePresence>
          {showLogoutModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowLogoutModal(false)}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="bg-white dark:bg-brand-900 rounded-3xl w-full max-w-sm relative z-10 border border-slate-200 dark:border-brand-800 shadow-2xl overflow-hidden p-8 text-center"
              >
                <div className="w-16 h-16 bg-rose-50 dark:bg-rose-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-rose-500">
                  <MaterialIcon name="logout" className="text-3xl" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight mb-2">Konfirmasi Keluar</h3>
                <p className="text-sm text-slate-500 dark:text-brand-300/60 font-medium mb-8 leading-relaxed">Apakah Anda yakin ingin keluar dari sistem? Anda harus login kembali untuk mengakses panel admin.</p>
                
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowLogoutModal(false)}
                    className="flex-1 py-3 text-sm font-semibold text-slate-500 dark:text-brand-300 hover:bg-slate-50 dark:hover:bg-brand-800 rounded-xl transition-all"
                  >
                    Batal
                  </button>
                  <button
                    onClick={performLogout}
                    className="flex-1 py-3 text-sm font-bold text-white bg-rose-500 rounded-xl shadow-lg shadow-rose-500/20 hover:bg-rose-600 active:scale-95 transition-all"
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
