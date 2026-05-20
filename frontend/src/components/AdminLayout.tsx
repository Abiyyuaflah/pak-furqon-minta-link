import { useState, useEffect } from 'react';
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

  useEffect(() => {
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    localStorage.setItem('admin-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await api.get('/contact/messages');
        setUnreadCount(res.data.filter((m: any) => !m.isRead).length);
      } catch (e) { console.error('Failed to fetch unread count'); }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (showNotification) {
      const timer = setTimeout(() => setShowNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [showNotification]);

  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;

  const handleLogout = () => { logout(); navigate('/admin/login'); };

  const navItems = [
    { name: 'Ringkasan', path: '/admin', icon: 'dashboard' },
    { name: 'Halaman', path: '/admin/pages', icon: 'description' },
    { name: 'Layanan', path: '/admin/services', icon: 'handshake' },
    { name: 'Portofolio', path: '/admin/experience', icon: 'work' },
    { name: 'Klien', path: '/admin/clients', icon: 'business' },
    { name: 'Galeri', path: '/admin/gallery', icon: 'photo_library' },
    { name: 'Media', path: '/admin/media', icon: 'perm_media' },
    { name: 'Pesan', path: '/admin/messages', icon: 'mail', badge: unreadCount },
    { name: 'Pengguna', path: '/admin/users', icon: 'group', role: 'SUPER_ADMIN', matchPaths: ['/admin/users', '/admin/profile'] },
    { name: 'Setelan', path: '/admin/config', icon: 'settings', role: 'SUPER_ADMIN' },
  ];

  const filteredNavItems = navItems.filter(item => !item.role || item.role === user?.role);

  const penggunaSubItems = [
    { name: 'Semua Pengguna', path: '/admin/users', icon: 'group' },
    { name: 'Profil Admin', path: '/admin/profile', icon: 'admin_panel_settings' },
  ];

  const showPenggunaSub = location.pathname === '/admin/users' || location.pathname === '/admin/profile';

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
            <span className="text-[8px] font-black text-emerald-600 uppercase tracking-[0.3em] text-center opacity-40">Content Management System</span>
          </Link>
          <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 border border-slate-100 dark:border-emerald-900/30 text-emerald-600 hover:bg-slate-50 transition-all">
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
          <button onClick={() => setShowFaq(true)} className="w-full flex items-center gap-4 text-slate-300 py-3 px-6 hover:text-emerald-600 transition-all text-[9px] font-black uppercase tracking-widest group">
            <MaterialIcon name="help" className="text-sm" />
            {isSidebarOpen && <span>Bantuan</span>}
          </button>
          <button onClick={handleLogout} className="w-full flex items-center gap-4 text-rose-300 py-3 px-6 hover:bg-rose-50 transition-all text-[9px] font-black uppercase tracking-widest group">
            <MaterialIcon name="power_settings_new" className="text-sm" />
            {isSidebarOpen && <span>Keluar</span>}
          </button>
        </div>
      </aside>

      {showPenggunaSub && (
        <aside className="w-56 flex flex-col bg-white dark:bg-[#064e3b] border-r border-slate-200 dark:border-emerald-900/50 sticky top-0 h-screen z-40">
          <div className="px-6 py-[34px] border-b border-slate-50 dark:border-emerald-900/10">
            <div className="flex items-center gap-3">
              <MaterialIcon name="group" className="text-emerald-600 text-lg" />
              <span className="font-black text-[11px] uppercase tracking-widest text-slate-900 dark:text-white">Pengguna</span>
            </div>
          </div>
          <nav className="flex-1 overflow-y-auto py-4 custom-scrollbar">
            <ul className="space-y-1 px-3">
              {penggunaSubItems.map((item) => (
                <li key={item.path}>
                  <Link to={item.path} className={`flex items-center gap-3 py-3 px-4 border-l-4 transition-all group ${
                    location.pathname === item.path
                      ? 'bg-emerald-600 text-white border-emerald-400'
                      : 'text-slate-400 dark:text-emerald-100/30 border-transparent hover:bg-slate-50 dark:hover:bg-emerald-900/10 hover:text-emerald-600'
                  }`}>
                    <MaterialIcon name={item.icon} active={location.pathname === item.path} className="text-base" />
                    <span className="font-black text-[10px] uppercase tracking-widest">{item.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      )}

      <main className="flex-1 flex flex-col min-w-0">
        <header className="bg-white/80 dark:bg-[#064e3b]/80 backdrop-blur-xl sticky top-0 z-40 px-8 py-4 flex justify-between items-center w-full border-b border-slate-200 dark:border-emerald-900/20">
          <div className="flex items-center gap-4">
            <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2 text-emerald-600"><MaterialIcon name="menu" /></button>
            <h2 className="text-md font-black tracking-widest text-slate-900 dark:text-white uppercase">
              {getActiveNavName()}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className="p-3 text-slate-300 hover:text-emerald-600 transition-all"><MaterialIcon name={theme === 'light' ? 'dark_mode' : 'light_mode'} className="text-lg" /></button>
            <div className="h-6 w-px bg-slate-100 dark:bg-emerald-900/30 mx-2" />
            <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-zinc-800/50 p-1 transition-all">
              <div className="text-right hidden sm:block">
                <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-widest">{user?.name || 'Admin'}</p>
              </div>
              <img className="w-8 h-8 object-cover border border-slate-100 dark:border-emerald-900" src="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100" alt="Avatar" />
            </button>
          </div>
        </header>

        <div className="p-8 flex-1 overflow-y-auto custom-scrollbar"><Outlet /></div>

        <AnimatePresence>
          {showNotification && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="fixed bottom-10 right-10 z-[100] bg-slate-900 text-white px-6 py-4 border-l-4 border-emerald-500 font-black text-[10px] uppercase tracking-widest shadow-2xl">
              {showNotification}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
