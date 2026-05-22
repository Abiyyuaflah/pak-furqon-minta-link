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
  phone: string | null;
  subject: string | null;
  message?: string;
  createdAt: string;
  isRead: boolean;
}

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
      const [projectsRes, servicesRes, messagesRes, partnersRes, mediaRes] = await Promise.allSettled([
        api.get('/projects'),
        api.get('/services'),
        api.get('/contact/messages'),
        api.get('/partners'),
        api.get('/media?limit=100'),
      ]);

      const services = servicesRes.status === 'fulfilled' ? servicesRes.value.data : [];
      const messages = messagesRes.status === 'fulfilled' ? messagesRes.value.data : [];
      const partners = partnersRes.status === 'fulfilled' ? partnersRes.value.data : [];
      const allMedia = mediaRes.status === 'fulfilled' ? mediaRes.value.data : [];
      const mediaCount = allMedia.length;

      setStats({
        totalPartners: partners.length || 17,
        activeServices: Array.isArray(services) ? services.filter((s: any) => s.isActive).length : 0,
        unreadMessages: Array.isArray(messages) ? messages.filter((m: any) => !m.isRead).length : 0,
        mediaAssets: mediaCount,
        growth: { partners: partners.length || 0, services: services.length || 0, messages: messages.length || 0 },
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
    emerald: { bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-600 dark:text-emerald-300', iconBg: 'bg-emerald-500/10 dark:bg-emerald-400/10' },
    blue: { bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-600 dark:text-blue-300', iconBg: 'bg-blue-500/10 dark:bg-blue-400/10' },
    orange: { bg: 'bg-orange-50 dark:bg-orange-900/20', text: 'text-orange-600 dark:text-orange-300', iconBg: 'bg-orange-500/10 dark:bg-orange-400/10' },
  };

  const messagesSorted = useMemo(() => {
    return [...recentMessages].sort((a, b) => (a.isRead === b.isRead ? 0 : a.isRead ? 1 : -1));
  }, [recentMessages]);

  const firstReadIdx = useMemo(() => messagesSorted.findIndex(m => m.isRead), [messagesSorted]);

  return (
    <div className="pb-12 space-y-8 font-body">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, idx) => {
          const c = colorMap[card.color] || colorMap.emerald;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white dark:bg-emerald-950/40 p-6 rounded-2xl border border-slate-100 dark:border-emerald-900/20 shadow-sm"
            >
              <div className="flex justify-between items-start mb-4">
                <div                 className={`w-10 h-10 rounded-xl ${c.iconBg} flex items-center justify-center ${c.text}`}>
                  <span className="material-symbols-outlined text-lg font-bold">{card.icon}</span>
                </div>
              </div>
              <p className="text-slate-400 dark:text-emerald-100/30 text-[10px] font-black uppercase tracking-widest mb-1">{card.label}</p>
              <h3 className="text-3xl font-black tracking-tighter text-slate-900 dark:text-white">
                {loading ? '...' : <AnimatedCounter value={card.value} />}
              </h3>
            </motion.div>
          );
        })}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-emerald-950/40 p-4 lg:p-8 rounded-2xl border border-slate-100 dark:border-emerald-900/20 shadow-sm">
          <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight mb-8">Aktivitas Sistem</h2>
          <div className="h-64 w-full relative">
            <div className="absolute inset-0 flex flex-col justify-between py-2 text-sm font-black text-slate-900 dark:text-slate-50 tracking-tight z-0">
              {[20, 10, 0].map(val => (
                <div key={val} className="flex items-center gap-4">
                  <span className="w-6 text-right">{val}</span>
                  <div className="h-0.5 w-full border-t-2 border-slate-300 dark:border-zinc-600/50"></div>
                </div>
              ))}
            </div>
            <div className="absolute inset-0 ml-12 mb-8 flex items-end z-10">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 1000 250" preserveAspectRatio="none">
                <path d="M0,225 C150,200 300,180 450,140 C600,100 750,80 900,120 L1000,50" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-emerald-950/20 p-6 rounded-2xl border border-slate-100 dark:border-emerald-900/20 shadow-sm flex flex-col">
          <h2 className="text-sm font-black text-slate-900 dark:text-white tracking-tight mb-6">Log Terbaru</h2>
          <div className="space-y-3 flex-1 overflow-y-auto">
            {activityLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="flex gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-emerald-900/10 transition-all border border-transparent">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${getActivityColor(log.type)}`}>
                  <span className="material-symbols-outlined text-sm font-bold">{getActivityIcon(log.type)}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold text-slate-900 dark:text-white truncate">{log.actor}</p>
                  <p className="text-[9px] text-slate-500 dark:text-emerald-100/30 font-medium mt-0.5">{log.action}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-emerald-950/20 rounded-2xl border border-slate-100 dark:border-emerald-900/20 shadow-sm flex flex-col">
          <div className="p-4 lg:p-6 flex justify-between items-center bg-slate-50/20 dark:bg-emerald-900/5">
             <h2 className="text-md font-black text-slate-900 dark:text-white tracking-tight">Pesan</h2>
             <Link to="/admin/messages" className="px-4 py-2 bg-emerald-600 text-white dark:bg-emerald-700 text-xs font-extrabold uppercase tracking-wider rounded-lg hover:bg-emerald-700 dark:hover:bg-emerald-600 transition-all shadow-sm">Semua</Link>
          </div>
          <div className="overflow-x-auto"><table className="w-full">
            <tbody className="divide-y divide-slate-50 dark:divide-emerald-900/10">
              {messagesSorted.map((msg, i) => (
                <Fragment key={msg.id}>
                  {i === firstReadIdx && firstReadIdx > 0 && (
                    <tr className="border-t-2 border-emerald-100 dark:border-zinc-700">
                      <td colSpan={3} className="text-[8px] font-black uppercase tracking-widest text-emerald-400 dark:text-zinc-500 px-6 py-2">— Sudah Dibaca —</td>
                    </tr>
                  )}
                <tr className="transition-all duration-200 cursor-pointer border-l-4 border-transparent hover:border-emerald-500 dark:hover:border-emerald-400 hover:bg-slate-100 dark:hover:bg-zinc-800/60 hover:shadow-sm" onClick={() => setSelectedMessage(msg)}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[9px] font-black shadow-sm ${!msg.isRead ? 'bg-emerald-600 text-white dark:bg-emerald-600' : 'bg-slate-50 text-slate-300 dark:bg-zinc-600 dark:text-white'}`}>
                        {msg.name?.charAt(0) || '?'}
                      </div>
                      <div>
                        <p className="text-xs font-black text-slate-900 dark:text-white">{msg.name}</p>
                        <p className="text-[9px] text-slate-300 dark:text-zinc-400 font-bold">{msg.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 hidden sm:table-cell">
                     <p className="text-xs font-bold text-slate-600 dark:text-zinc-400 truncate max-w-[200px]">{msg.subject || '-'}</p>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="material-symbols-outlined text-sm text-slate-400 dark:text-emerald-100/30">chevron_right</span>
                  </td>
                </tr>
                </Fragment>
              ))}
            </tbody>
          </table></div>
        </div>

        <div className="bg-emerald-600 p-6 rounded-2xl text-white flex flex-col shadow-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col h-full">
            <h2 className="text-lg font-black tracking-tight mb-6">Aksi</h2>
            <div className="space-y-2">
              {[
                { title: 'Halaman', path: '/admin/pages', icon: 'description' },
                { title: 'Layanan', path: '/admin/services', icon: 'handshake' },
                { title: 'Portofolio', path: '/admin/experience', icon: 'work' },
              ].map(action => (
                <button key={action.title} onClick={() => navigate(action.path)} className="w-full flex items-center justify-between border border-white/10 p-3 rounded-xl transition-all hover:bg-white/5">
                  <span className="font-extrabold text-xs tracking-tight uppercase">{action.title}</span>
                  <span className="material-symbols-outlined text-md">{action.icon}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {selectedMessage && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedMessage(null)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} className="bg-surface-container-lowest dark:bg-emerald-950 w-full max-w-2xl relative z-10 rounded-[2rem] shadow-2xl overflow-hidden border border-emerald-500/10 flex flex-col max-h-[90vh]">
              <div className="p-4 lg:p-8 pb-4 border-b border-surface-container-high flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-1">{selectedMessage.subject || 'No Subject'}</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-100 bg-emerald-50 dark:bg-emerald-400/35 px-2 py-0.5 rounded-full">
                      {selectedMessage.name || 'Anonim'}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400">
                      {new Date(selectedMessage.createdAt).toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
                <button onClick={() => setSelectedMessage(null)} className="p-2 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/30 dark:hover:text-rose-400 transition-colors"><span className="material-symbols-outlined">close</span></button>
              </div>
              <div className="p-4 lg:p-8 overflow-y-auto flex-1">
                <div className="bg-surface-container-low/50 dark:bg-emerald-900/10 p-6 rounded-2xl border border-surface-container-high dark:border-emerald-900/20 mb-6">
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap font-medium">
                    {selectedMessage.message}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-surface-container-lowest dark:bg-emerald-900 border border-secondary-container rounded-xl">
                    <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1">Email Pengirim</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{selectedMessage.email}</p>
                  </div>
                  <div className="p-4 bg-white dark:bg-emerald-900 border border-secondary-container rounded-xl">
                    <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1">Nomor Telepon</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{selectedMessage.phone || 'Tidak tersedia'}</p>
                  </div>
                </div>
              </div>
              <div className="p-4 lg:p-8 pt-4 bg-surface-container-low/30 dark:bg-emerald-900/10 border-t border-surface-container-high dark:border-emerald-900/20 flex flex-col sm:flex-row gap-4">
                <button onClick={() => handleReplyWA(selectedMessage.phone, selectedMessage.name)} className="flex-1 flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white py-4 rounded-2xl font-extrabold shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02] active:scale-95">
                  <span className="material-symbols-outlined">chat</span>
                  Balas via WhatsApp
                </button>
                <button onClick={() => handleReplyEmail(selectedMessage.email, selectedMessage.subject, selectedMessage.name)} className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 text-white py-4 rounded-2xl font-extrabold shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95">
                  <span className="material-symbols-outlined">mail</span>
                  Balas via Email
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <QuickAction onNewProject={() => navigate('/admin/experience')} onNewService={() => navigate('/admin/services')} onUploadMedia={() => navigate('/admin/media')} />

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed bottom-10 right-10 z-[110] bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 border border-white/10 font-extrabold text-xs">
            <span className="material-symbols-outlined text-emerald-400 font-bold text-sm">check_circle</span>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
