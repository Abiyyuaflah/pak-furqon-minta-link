import { useState, useEffect, useRef, useMemo, Fragment } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';
import {
  getActivityLogs,
  getActivityIcon,
  getActivityColor,
  timeAgo,
  type ActivityLog as IActivityLog,
} from '../utils/activityLogger';
import QuickAction from '../components/QuickAction';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface DashboardStats {
  totalPartners: number;
  activeServices: number;
  unreadMessages: number;
  mediaAssets: number;
  growth: { partners: 12, services: 5, messages: 18 },
}

interface RecentMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string | null;
  message?: string;
  createdAt: string;
  isRead: boolean;
}

const STORAGE_KEY = 'wdu_admin_media';

const AnimatedCounter = ({ value, suffix = '' }: { value: number; suffix?: string }) => {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  
  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const duration = 1500;
    const startTime = performance.now();
    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(start + (value - start) * easeOut);
      setCount(current);
      if (progress < 1) requestAnimationFrame(animate);
      else setCount(value);
    };
    requestAnimationFrame(animate);
  }, [value, isInView]);

  return <span ref={ref}>{count}{suffix}</span>;
};

const MaterialIcon = ({ name, className = "" }: { name: string, className?: string }) => (
  <span className={`material-symbols-outlined ${className}`}>{name}</span>
);

export default function Dashboard() {
  const { isAuthenticated } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats>({
    totalPartners: 0,
    activeServices: 0,
    unreadMessages: 0,
    mediaAssets: 0,
    growth: { partners: 12, services: 5, messages: 18 },
  });
  const [recentMessages, setRecentMessages] = useState<RecentMessage[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<RecentMessage | null>(null);
  const [loading, setLoading] = useState(true);
  const [activityLogs, setActivityLogs] = useState<IActivityLog[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [visitorStats, setVisitorStats] = useState({ pageViews: 0, uniqueVisitors: 0 });
  const [visitorChart, setVisitorChart] = useState<{ label: string; views: number; visitors: number }[]>([]);
  const navigate = useNavigate();

  useEffect(() => { 
    if (isAuthenticated) {
      fetchDashboardData(); 
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [projectsRes, servicesRes, messagesRes, partnersRes, analyticsRes] = await Promise.allSettled([
        api.get('/projects'),
        api.get('/services'),
        api.get('/contact/messages'),
        api.get('/partners'),
        api.get('/analytics/stats', { params: { range: '7days' } }),
      ]);

      const services = servicesRes.status === 'fulfilled' ? servicesRes.value.data : [];
      const messages = messagesRes.status === 'fulfilled' ? messagesRes.value.data : [];
      const partners = partnersRes.status === 'fulfilled' ? partnersRes.value.data : [];
      const storedMedia = localStorage.getItem(STORAGE_KEY);
      const mediaCount = storedMedia ? JSON.parse(storedMedia).length : 6;

      setStats({
        totalPartners: partners.length || 0,
        activeServices: Array.isArray(services) ? services.filter((s: any) => s.isActive).length : 0,
        unreadMessages: Array.isArray(messages) ? messages.filter((m: any) => !m.isRead).length : 0,
        mediaAssets: mediaCount,
        growth: { partners: 12, services: 5, messages: 18 },
      });

      setRecentMessages(messages.slice(0, 5));
      setActivityLogs(getActivityLogs());

      if (analyticsRes.status === 'fulfilled') {
        setVisitorStats(analyticsRes.value.data.overview);
        setVisitorChart(analyticsRes.value.data.hourly || []);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'wdu_activity_logs') setActivityLogs(getActivityLogs());
    };
    window.addEventListener('storage', handleStorageChange);
    const interval = setInterval(() => setActivityLogs(getActivityLogs()), 5000);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  const handleReplyWA = (phone: string | null | undefined, name: string) => {
    if (!phone) { setToast('Nomor telepon tidak tersedia.'); return; }
    const cleanPhone = phone.replace(/\D/g, '');
    let finalPhone = cleanPhone.startsWith('0') ? '62' + cleanPhone.substring(1) : (cleanPhone.startsWith('62') ? cleanPhone : '62' + cleanPhone);
    const text = encodeURIComponent(`Halo ${name}, terima kasih telah menghubungi Wahana Data Utama...`);
    window.open(`https://wa.me/${finalPhone}?text=${text}`, '_blank');
  };

  const handleReplyEmail = (email: string, subject: string | null, name: string) => {
    const mailSubject = encodeURIComponent(`Re: ${subject || 'Pertanyaan'} - Wahana Data Utama`);
    const body = encodeURIComponent(`Halo ${name},\n\nTerima kasih telah menghubungi kami.\n\n`);
    window.location.href = `mailto:${email}?subject=${mailSubject}&body=${body}`;
  };

  const statCards = [
    { label: 'Partner & Klien', value: stats.totalPartners, icon: 'groups', color: 'brand' },
    { label: 'Layanan Aktif', value: stats.activeServices, icon: 'handshake', color: 'blue' },
    { label: 'Pesan Masuk', value: stats.unreadMessages, icon: 'mail', color: 'orange' },
    { label: 'Aset Media', value: stats.mediaAssets, icon: 'perm_media', color: 'brand' },
  ];

  const colorMap: Record<string, { bg: string; text: string; iconBg: string }> = {
    brand: { bg: 'bg-brand-50 dark:bg-brand-900/20', text: 'text-brand-600 dark:text-brand-400', iconBg: 'bg-brand-500/10 dark:bg-brand-400/10' },
    blue: { bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-600 dark:text-blue-300', iconBg: 'bg-blue-500/10 dark:bg-blue-400/10' },
    orange: { bg: 'bg-orange-50 dark:bg-orange-900/20', text: 'text-orange-600 dark:text-orange-300', iconBg: 'bg-orange-500/10 dark:bg-orange-400/10' },
  };

  const messagesSorted = useMemo(() => {
    return [...recentMessages].sort((a, b) => (a.isRead === b.isRead ? 0 : a.isRead ? 1 : -1));
  }, [recentMessages]);

  const firstReadIdx = useMemo(() => messagesSorted.findIndex(m => m.isRead), [messagesSorted]);

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-20 font-body">
      {/* Welcome Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white dark:bg-brand-900/40 p-8 lg:p-10 rounded-3xl border border-slate-200 dark:border-brand-800/40 shadow-sm relative overflow-hidden transition-all duration-300">
        <div className="relative z-10">
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Ringkasan Sistem</h1>
          <p className="text-sm text-slate-500 dark:text-brand-400 font-medium mt-2">Selamat datang kembali di Panel Admin Wahana Data Utama</p>
        </div>
        <div className="absolute right-0 top-0 w-64 h-64 bg-brand-500/5 rounded-full -mr-20 -mt-20 blur-3xl" />
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => {
          const c = colorMap[card.color] || colorMap.brand;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="admin-card p-6 lg:p-8 hover:border-brand-500/50 transition-all duration-300 group"
            >
              <div className="flex justify-between items-start mb-6">
                <div className={`w-12 h-12 rounded-xl ${c.iconBg} flex items-center justify-center ${c.text}`}>
                  <MaterialIcon name={card.icon} className="text-2xl" />
                </div>
              </div>
              <p className="text-slate-500 dark:text-brand-400 text-xs font-semibold tracking-wide mb-1 uppercase">{card.label}</p>
              <h3 className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white group-hover:translate-x-1 transition-transform duration-300">
                {loading ? '...' : <AnimatedCounter value={card.value} />}
              </h3>
            </motion.div>
          );
        })}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 admin-card p-8 lg:p-10 relative overflow-hidden">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-900/40 flex items-center justify-center text-brand-600 dark:text-brand-400">
                  <MaterialIcon name="show_chart" />
               </div>
               <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Pengunjung 7 Hari</h2>
            </div>
            <Link to="/admin/analytics" className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 transition-colors flex items-center gap-1">
              Detail <MaterialIcon name="arrow_forward" className="text-sm" />
            </Link>
          </div>
          <div className="h-56 w-full">
            {visitorChart.length === 0 ? (
              <div className="flex items-center justify-center h-full text-slate-400 dark:text-brand-500 text-sm font-medium">
                {loading ? 'Memuat data...' : 'Belum ada data pengunjung'}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={visitorChart} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="miniGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '10px',
                      fontSize: '11px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    }}
                  />
                  <Area type="monotone" dataKey="views" stroke="#10b981" strokeWidth={2.5} fill="url(#miniGrad)" name="Views" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="admin-card p-6 lg:p-8 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-900/40 flex items-center justify-center text-brand-600 dark:text-brand-400">
               <MaterialIcon name="group" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Ringkasan Kunjungan</h2>
          </div>
          <div className="space-y-4 flex-1">
            <div className="p-4 bg-slate-50 dark:bg-brand-900/30 rounded-xl">
              <p className="text-[10px] font-bold text-slate-400 dark:text-brand-500 uppercase tracking-widest mb-1">Page Views (7 Hari)</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {loading ? '...' : visitorStats.pageViews.toLocaleString('id-ID')}
              </p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-brand-900/30 rounded-xl">
              <p className="text-[10px] font-bold text-slate-400 dark:text-brand-500 uppercase tracking-widest mb-1">Unique Visitors (7 Hari)</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {loading ? '...' : visitorStats.uniqueVisitors.toLocaleString('id-ID')}
              </p>
            </div>
            <Link
              to="/admin/analytics"
              className="mt-auto flex items-center justify-center gap-2 py-3 bg-brand-50 dark:bg-brand-900/40 text-brand-600 dark:text-brand-400 rounded-xl text-sm font-semibold hover:bg-brand-100 dark:hover:bg-brand-900/60 transition-all"
            >
              <MaterialIcon name="analytics" className="text-lg" />
              Lihat Analytics Lengkap
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 admin-table-container flex flex-col overflow-hidden">
          <div className="p-6 lg:p-8 flex justify-between items-center border-b border-slate-100 dark:border-brand-800/40 bg-slate-50/30 dark:bg-brand-950/20">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-900/40 flex items-center justify-center text-brand-600 dark:text-brand-400">
                   <MaterialIcon name="chat" />
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Pesan Terkini</h2>
             </div>
             <Link to="/admin/messages" className="admin-btn-primary py-2 px-5">Lihat Semua</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="admin-table">
            <tbody>
              {messagesSorted.map((msg, i) => (
                <Fragment key={msg.id}>
                  {i === firstReadIdx && firstReadIdx > 0 && (
                    <tr className="bg-slate-50/50 dark:bg-brand-900/10">
                      <td colSpan={3} className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-brand-500 px-8 py-3 text-center border-y border-slate-100 dark:border-brand-800/30">Sudah Dibaca</td>
                    </tr>
                  )}
                <tr className="transition-all duration-200 cursor-pointer group hover:bg-slate-50 dark:hover:bg-brand-900/20" onClick={() => setSelectedMessage(msg)}>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shadow-sm transition-colors ${!msg.isRead ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-400 dark:bg-brand-800 dark:text-brand-500'}`}>
                        {msg.name?.charAt(0) || '?'}
                      </div>
                      <div className="min-w-0">
                        <p className={`text-sm font-bold truncate ${!msg.isRead ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-brand-500'}`}>{msg.name}</p>
                        <p className="text-xs text-slate-400 dark:text-brand-500 font-medium truncate">{msg.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5 hidden sm:table-cell">
                     <p className="text-sm font-medium text-slate-500 dark:text-brand-400 truncate max-w-[250px]">{msg.subject || 'Tanpa Subjek'}</p>
                  </td>
                  <td className="px-8 py-5 text-right">
                     <MaterialIcon name="chevron_right" className="text-slate-300 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors" />
                  </td>
                </tr>
                </Fragment>
              ))}
            </tbody>
          </table></div>
        </div>


      </div>

      <AnimatePresence>
        {selectedMessage && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedMessage(null)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }} className="bg-white dark:bg-brand-900 w-full max-w-2xl relative z-10 rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-brand-800 flex flex-col max-h-[90vh]">
              <div className="p-8 lg:p-10 pb-6 border-b border-slate-100 dark:border-brand-800/40 flex justify-between items-start">
                <div className="min-w-0 pr-4">
                  <h3 className="text-xl lg:text-2xl font-bold text-slate-900 dark:text-white tracking-tight mb-2 leading-tight truncate">{selectedMessage.subject || 'Pesan Tanpa Subjek'}</h3>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-[10px] font-bold text-brand-700 dark:text-brand-300 bg-brand-50 dark:bg-brand-500/10 px-3 py-1.5 rounded-lg uppercase tracking-wider">{selectedMessage.name}</span>
                    <span className="text-[10px] font-semibold text-slate-400 dark:text-brand-500 uppercase tracking-wider">{timeAgo(selectedMessage.createdAt)}</span>
                  </div>
                </div>
                <button onClick={() => setSelectedMessage(null)} className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-brand-800 flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"><MaterialIcon name="close" /></button>
              </div>
              <div className="p-8 lg:p-10 overflow-y-auto flex-1 custom-scrollbar">
                <div className="bg-slate-50 dark:bg-brand-950/40 p-6 lg:p-8 rounded-2xl border border-slate-100 dark:border-brand-800/30 mb-8">
                  <p className="text-sm lg:text-base text-slate-700 dark:text-brand-100 leading-relaxed whitespace-pre-wrap font-medium">
                    {selectedMessage.message}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-5 bg-white dark:bg-brand-900 border border-slate-100 dark:border-brand-800/40 rounded-xl">
                    <p className="text-[10px] font-bold text-slate-400 dark:text-brand-500 uppercase tracking-widest mb-1">Email Pengirim</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{selectedMessage.email}</p>
                  </div>
                  <div className="p-5 bg-white dark:bg-brand-900 border border-slate-100 dark:border-brand-800/40 rounded-xl">
                    <p className="text-[10px] font-bold text-slate-400 dark:text-brand-500 uppercase tracking-widest mb-1">Nomor Telepon</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{selectedMessage.phone || 'Tidak tersedia'}</p>
                  </div>
                </div>
              </div>
              <div className="p-8 lg:p-10 pt-4 bg-slate-50/50 dark:bg-brand-950/20 border-t border-slate-100 dark:border-brand-800/40 flex flex-col sm:flex-row gap-4">
                <button onClick={() => handleReplyWA(selectedMessage.phone, selectedMessage.name)} className="flex-1 flex items-center justify-center gap-3 bg-[#25D366] hover:bg-[#128C7E] text-white py-4 rounded-2xl font-bold text-sm transition-all shadow-lg shadow-brand-500/10 active:scale-95">
                  <MaterialIcon name="chat" className="text-xl" />
                  Balas WhatsApp
                </button>
                <button onClick={() => handleReplyEmail(selectedMessage.email, selectedMessage.subject, selectedMessage.name)} className="flex-1 flex items-center justify-center gap-3 bg-slate-900 dark:bg-brand-700 text-white py-4 rounded-2xl font-bold text-sm transition-all shadow-lg shadow-slate-900/10 active:scale-95">
                  <MaterialIcon name="mail" className="text-xl" />
                  Balas Email
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <QuickAction 
        onNewProject={() => navigate('/admin/experience')} 
        onNewService={() => navigate('/admin/services')} 
        onUploadMedia={() => navigate('/admin/media')} 
      />

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 50, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 50, scale: 0.9 }} className="fixed bottom-8 right-8 z-[110] bg-slate-900 dark:bg-brand-800 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-800 dark:border-brand-700">
            <MaterialIcon name="check_circle" className="text-brand-400 text-xl" />
            <span className="font-semibold text-sm">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
