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
      const [projectsRes, servicesRes, messagesRes, partnersRes] = await Promise.allSettled([
        api.get('/projects'),
        api.get('/services'),
        api.get('/contact/messages'),
        api.get('/partners'),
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
    { label: 'Partner & Klien', value: stats.totalPartners, icon: 'groups', color: 'emerald' },
    { label: 'Layanan Aktif', value: stats.activeServices, icon: 'handshake', color: 'blue' },
    { label: 'Pesan Masuk', value: stats.unreadMessages, icon: 'mail', color: 'orange' },
    { label: 'Aset Media', value: stats.mediaAssets, icon: 'perm_media', color: 'emerald' },
  ];

  const colorMap: Record<string, { bg: string; text: string; iconBg: string }> = {
    emerald: { bg: 'bg-emerald-50 dark:bg-[#064e3b]/20', text: 'text-emerald-600 dark:text-emerald-400', iconBg: 'bg-emerald-500/10 dark:bg-emerald-400/10' },
    blue: { bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-600 dark:text-blue-300', iconBg: 'bg-blue-500/10 dark:bg-blue-400/10' },
    orange: { bg: 'bg-orange-50 dark:bg-orange-900/20', text: 'text-orange-600 dark:text-orange-300', iconBg: 'bg-orange-500/10 dark:bg-orange-400/10' },
  };

  const messagesSorted = useMemo(() => {
    return [...recentMessages].sort((a, b) => (a.isRead === b.isRead ? 0 : a.isRead ? 1 : -1));
  }, [recentMessages]);

  const firstReadIdx = useMemo(() => messagesSorted.findIndex(m => m.isRead), [messagesSorted]);

  return (
    <div className="p-8 md:p-12 space-y-12 max-w-[1600px] mx-auto pb-20 font-body">
      {/* Welcome Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white dark:bg-[#064e3b]/20 p-10 rounded-[2.5rem] border border-slate-200 dark:border-emerald-900/20 shadow-sm overflow-hidden relative">
        <div className="relative z-10">
          <h1 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Ringkasan Sistem</h1>
          <p className="text-sm text-slate-500 dark:text-emerald-100/50 font-bold mt-2 uppercase tracking-[0.2em]">Selamat datang kembali di Panel Admin Wahana Data Utama</p>
        </div>
        <div className="absolute right-0 top-0 w-64 h-64 bg-emerald-600/5 rounded-full -mr-20 -mt-20 blur-3xl" />
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => {
          const c = colorMap[card.color] || colorMap.emerald;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white dark:bg-[#064e3b]/10 p-8 rounded-[2rem] border border-slate-200 dark:border-emerald-900/20 shadow-sm group hover:border-emerald-500/50 transition-all"
            >
              <div className="flex justify-between items-start mb-6">
                <div className={`w-12 h-12 rounded-2xl ${c.iconBg} flex items-center justify-center ${c.text}`}>
                  <MaterialIcon name={card.icon} className="text-2xl font-bold" />
                </div>
              </div>
              <p className="text-slate-400 dark:text-emerald-100/30 text-[10px] font-black uppercase tracking-widest mb-2">{card.label}</p>
              <h3 className="text-4xl font-black tracking-tighter text-slate-900 dark:text-white group-hover:scale-105 transition-transform origin-left">
                {loading ? '...' : <AnimatedCounter value={card.value} />}
              </h3>
            </motion.div>
          );
        })}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-[#064e3b]/10 p-10 rounded-[2.5rem] border border-slate-200 dark:border-emerald-900/20 shadow-sm relative overflow-hidden">
          <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight mb-10 flex items-center gap-3">
             <MaterialIcon name="show_chart" className="text-emerald-600" />
             Aktivitas Sistem
          </h2>
          <div className="h-64 w-full relative">
            <div className="absolute inset-0 flex flex-col justify-between py-2 text-[10px] font-black text-slate-300 dark:text-emerald-100/20 tracking-[0.2em] z-0">
              {[20, 10, 0].map(val => (
                <div key={val} className="flex items-center gap-4">
                  <span className="w-8 text-right">{val}</span>
                  <div className="h-px w-full border-t border-slate-100 dark:border-emerald-900/20"></div>
                </div>
              ))}
            </div>
            <div className="absolute inset-0 ml-12 mb-8 flex items-end z-10">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 1000 250" preserveAspectRatio="none">
                <path d="M0,225 C150,200 300,180 450,140 C600,100 750,80 900,120 L1000,50" fill="none" stroke="#10b981" strokeWidth="4" strokeLinecap="round" className="drop-shadow-lg" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#064e3b]/10 p-8 rounded-[2.5rem] border border-slate-200 dark:border-emerald-900/20 shadow-sm flex flex-col">
          <h2 className="text-xs font-black text-slate-900 dark:text-white tracking-widest uppercase mb-8 flex items-center gap-3">
            <MaterialIcon name="history" className="text-emerald-600" />
            Log Terbaru
          </h2>
          <div className="space-y-4 flex-1 overflow-y-auto custom-scrollbar pr-2">
            {activityLogs.slice(0, 6).map((log) => (
              <div key={log.id} className="flex gap-4 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-emerald-900/20 transition-all">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${getActivityColor(log.type)}`}>
                  <MaterialIcon name={getActivityIcon(log.type)} className="text-lg font-bold" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-black text-slate-900 dark:text-white truncate">{log.actor}</p>
                  <p className="text-[10px] text-slate-400 dark:text-emerald-100/30 font-bold uppercase tracking-widest mt-0.5">{log.action} {log.target}</p>
                  <p className="text-[8px] text-slate-300 mt-1 font-bold">{timeAgo(log.timestamp)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-[#064e3b]/10 rounded-[2.5rem] border border-slate-200 dark:border-emerald-900/20 shadow-sm flex flex-col overflow-hidden">
          <div className="p-8 flex justify-between items-center border-b border-slate-50 dark:border-emerald-900/10 bg-slate-50/50 dark:bg-[#064e3b]/20">
             <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                <MaterialIcon name="chat" className="text-emerald-600" />
                Pesan Terkini
             </h2>
             <Link to="/admin/messages" className="px-6 py-3 bg-emerald-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20">Semua</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
            <tbody className="divide-y divide-slate-50 dark:divide-emerald-900/10">
              {messagesSorted.map((msg, i) => (
                <Fragment key={msg.id}>
                  {i === firstReadIdx && firstReadIdx > 0 && (
                    <tr className="bg-slate-50/50 dark:bg-emerald-900/5">
                      <td colSpan={3} className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-300 dark:text-emerald-100/20 px-8 py-3 text-center">— Sudah Dibaca —</td>
                    </tr>
                  )}
                <tr className="transition-all duration-200 cursor-pointer group hover:bg-slate-50 dark:hover:bg-emerald-900/20" onClick={() => setSelectedMessage(msg)}>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-black shadow-sm ${!msg.isRead ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-400 dark:bg-emerald-900/30'}`}>
                        {msg.name?.charAt(0) || '?'}
                      </div>
                      <div>
                        <p className={`text-sm font-black ${!msg.isRead ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-emerald-100/30'}`}>{msg.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold">{msg.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 hidden sm:table-cell">
                     <p className="text-xs font-bold text-slate-500 dark:text-emerald-100/40 truncate max-w-[250px]">{msg.subject || '-'}</p>
                  </td>
                  <td className="px-8 py-6 text-right">
                     <MaterialIcon name="chevron_right" className="text-slate-200 group-hover:text-emerald-600 transition-colors" />
                  </td>
                </tr>
                </Fragment>
              ))}
            </tbody>
          </table></div>
        </div>

        <div className="bg-emerald-600 p-10 rounded-[2.5rem] text-white flex flex-col shadow-2xl relative overflow-hidden group">
          <div className="relative z-10 flex flex-col h-full">
            <h2 className="text-xl font-black tracking-tight mb-10 flex items-center gap-3">
               <MaterialIcon name="bolt" />
               Aksi Cepat
            </h2>
            <div className="space-y-3">
              {[
                { title: 'Manajemen Halaman', path: '/admin/pages', icon: 'description' },
                { title: 'Layanan Kami', path: '/admin/services', icon: 'handshake' },
                { title: 'Portofolio & Klien', path: '/admin/experience', icon: 'work' },
                { title: 'Media & Galeri', path: '/admin/media', icon: 'perm_media' },
              ].map(action => (
                <button key={action.title} onClick={() => navigate(action.path)} className="w-full flex items-center justify-between border border-white/10 p-5 rounded-[1.5rem] transition-all hover:bg-white/10 hover:translate-x-2">
                  <span className="font-black text-[10px] tracking-[0.1em] uppercase">{action.title}</span>
                  <MaterialIcon name={action.icon} className="text-xl" />
                </button>
              ))}
            </div>
          </div>
          <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />
        </div>
      </div>

      <AnimatePresence>
        {selectedMessage && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedMessage(null)} className="absolute inset-0 bg-slate-950/60 backdrop-blur-md" />
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} className="bg-white dark:bg-[#022c22] w-full max-w-2xl relative z-10 rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/5 flex flex-col max-h-[90vh]">
              <div className="p-10 pb-6 border-b border-slate-50 dark:border-emerald-900/10 flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-2 leading-tight">{selectedMessage.subject || 'Pesan Tanpa Subjek'}</h3>
                  <div className="flex items-center gap-3">
                    <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1.5 rounded-xl uppercase tracking-widest">{selectedMessage.name}</span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{timeAgo(selectedMessage.createdAt)}</span>
                  </div>
                </div>
                <button onClick={() => setSelectedMessage(null)} className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-emerald-900/30 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors"><MaterialIcon name="close" /></button>
              </div>
              <div className="p-10 overflow-y-auto flex-1 custom-scrollbar">
                <div className="bg-slate-50 dark:bg-emerald-900/10 p-8 rounded-[2rem] border border-slate-100 dark:border-emerald-900/20 mb-8">
                  <p className="text-sm text-slate-700 dark:text-emerald-100/70 leading-relaxed whitespace-pre-wrap font-medium">
                    {selectedMessage.message}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-6 bg-white dark:bg-[#022c22] border border-slate-100 dark:border-emerald-900/20 rounded-2xl">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Email Pengirim</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{selectedMessage.email}</p>
                  </div>
                  <div className="p-6 bg-white dark:bg-[#022c22] border border-slate-100 dark:border-emerald-900/20 rounded-2xl">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Nomor Telepon</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{selectedMessage.phone || 'Tidak tersedia'}</p>
                  </div>
                </div>
              </div>
              <div className="p-10 pt-4 bg-slate-50/50 dark:bg-[#064e3b]/20 border-t border-slate-50 dark:border-emerald-900/10 flex flex-col sm:flex-row gap-4">
                <button onClick={() => handleReplyWA(selectedMessage.phone, selectedMessage.name)} className="flex-1 flex items-center justify-center gap-3 bg-[#25D366] hover:bg-[#128C7E] text-white py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.02] active:scale-95">
                  <MaterialIcon name="chat" />
                  Balas WhatsApp
                </button>
                <button onClick={() => handleReplyEmail(selectedMessage.email, selectedMessage.subject, selectedMessage.name)} className="flex-1 flex items-center justify-center gap-3 bg-slate-900 dark:bg-emerald-700 text-white py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-900/20 transition-all hover:scale-[1.02] active:scale-95">
                  <MaterialIcon name="mail" />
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
          <motion.div initial={{ opacity: 0, y: 50, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 50, scale: 0.9 }} className="fixed bottom-8 right-8 z-[110] bg-emerald-900 text-white px-6 py-4 rounded-xl shadow-xl flex items-center gap-3 border border-emerald-700">
            <MaterialIcon name="check_circle" className="text-emerald-400 text-base" />
            <span className="font-bold text-sm">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
