import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';

const MaterialIcon = ({ name, className = "" }: { name: string; className?: string }) => (
  <span className={`material-symbols-outlined ${className}`}>{name}</span>
);

interface Message {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  createdAt: string;
  isRead: boolean;
}

const timeAgo = (date: string) => {
  const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return 'Baru saja';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}j lalu`;
  return new Date(date).toLocaleDateString('id-ID');
};

export default function MessagesPage() {
  const { isAuthenticated } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'UNREAD'>('ALL');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      fetchMessages();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const fetchMessages = async () => {
    try {
      const res = await api.get('/contact/messages');
      setMessages(res.data);
    } catch (err: any) {
      setToast('❌ Gagal memuat pesan');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleRead = async (id: string, currentStatus: boolean) => {
    try {
      await api.patch(`/contact/messages/${id}/read`, { isRead: !currentStatus });
      fetchMessages();
    } catch (err) {
      setToast('❌ Gagal update status');
    }
  };

  const handleMarkAllAsRead = async () => {
    if (messages.filter(m => !m.isRead).length === 0) return;
    try {
      await api.patch('/contact/messages/read-all');
      fetchMessages();
      setToast('✅ Semua pesan ditandai dibaca');
    } catch (err) {
      setToast('❌ Gagal');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus pesan ini?')) return;
    try {
      await api.delete(`/contact/messages/${id}`);
      fetchMessages();
      setToast('🗑️ Pesan berhasil dihapus');
    } catch (err) {
      setToast('❌ Gagal');
    }
  };

  const handleReplyWA = (phone: string | null, name: string) => {
    if (!phone) { setToast('Nomor tidak tersedia'); return; }
    const cleanPhone = phone.replace(/\D/g, '');
    let finalPhone = cleanPhone.startsWith('0') ? '62' + cleanPhone.substring(1) : (cleanPhone.startsWith('62') ? cleanPhone : '62' + cleanPhone);
    const text = encodeURIComponent(`Halo ${name}, terima kasih telah menghubungi Wahana Data Utama...`);
    window.open(`https://wa.me/${finalPhone}?text=${text}`, '_blank');
  };

  const handleReplyEmail = (email: string, subject: string, name: string) => {
    const mailSubject = encodeURIComponent(`Re: ${subject} - Wahana Data Utama`);
    const body = encodeURIComponent(`Halo ${name},\n\nTerima kasih telah menghubungi kami.\n\n`);
    window.location.href = `mailto:${email}?subject=${mailSubject}&body=${body}`;
  };

  const filteredMessages = messages.filter(m => filter === 'ALL' ? true : !m.isRead);

  return (
    <div className="p-8 md:p-12 space-y-8 max-w-[1600px] mx-auto pb-20 font-body">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white dark:bg-[#064e3b]/20 p-8 rounded-[2rem] border border-slate-200 dark:border-emerald-900/20 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Kotak Masuk</h1>
          <p className="text-xs text-slate-500 dark:text-emerald-100/50 font-bold mt-1 uppercase tracking-widest">Kelola Hubungan dengan Calon Klien</p>
        </div>
        
        <div className="flex items-center gap-3 bg-slate-100 dark:bg-emerald-900/20 p-1.5 rounded-2xl">
          <button 
            onClick={() => setFilter('ALL')}
            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filter === 'ALL' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 dark:text-emerald-100/30'}`}
          >
            Semua
          </button>
          <button 
            onClick={() => setFilter('UNREAD')}
            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filter === 'UNREAD' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 dark:text-emerald-100/30'}`}
          >
            Belum Dibaca
          </button>
        </div>
      </div>

      <div className="flex justify-end">
         <button onClick={handleMarkAllAsRead} className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 flex items-center gap-2 hover:translate-x-1 transition-transform">
            Tandai Semua Dibaca <MaterialIcon name="done_all" className="text-sm" />
         </button>
      </div>

      {isLoading ? (
        <div className="py-20 text-center opacity-20">
          <MaterialIcon name="refresh" className="animate-spin text-4xl" />
        </div>
      ) : (
        <div className="bg-white dark:bg-[#064e3b]/10 rounded-[2.5rem] border border-slate-200 dark:border-emerald-900/20 shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-emerald-900/10 border-b border-slate-100 dark:border-emerald-900/20 text-slate-400 dark:text-emerald-100/30">
                <th className="px-8 py-5 text-[9px] font-black uppercase tracking-[0.2em]">Pengirim</th>
                <th className="px-8 py-5 text-[9px] font-black uppercase tracking-[0.2em] hidden md:table-cell">Pesan & Subjek</th>
                <th className="px-8 py-5 text-[9px] font-black uppercase tracking-[0.2em] text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-emerald-900/10">
              {filteredMessages.map((msg) => (
                <tr key={msg.id} onClick={() => { setSelectedMessage(msg); if (!msg.isRead) handleToggleRead(msg.id, false); }} className={`group transition-all cursor-pointer ${!msg.isRead ? 'bg-emerald-50/50 dark:bg-emerald-900/5' : 'hover:bg-slate-50/50 dark:hover:bg-emerald-900/10'}`}>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-[1.25rem] flex items-center justify-center text-sm font-black shadow-sm ${!msg.isRead ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-400 dark:bg-emerald-900/30'}`}>
                        {msg.name?.charAt(0) || '?'}
                      </div>
                      <div>
                        <p className={`text-sm font-black ${!msg.isRead ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>{msg.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{timeAgo(msg.createdAt)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 hidden md:table-cell">
                    <p className={`text-xs font-black truncate max-w-sm ${!msg.isRead ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>{msg.subject || 'Tanpa Subjek'}</p>
                    <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">{msg.message}</p>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex justify-end items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                       <button onClick={(e) => { e.stopPropagation(); handleDelete(msg.id); }} className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all"><MaterialIcon name="delete" className="text-lg" /></button>
                       <MaterialIcon name="chevron_right" className="text-slate-300" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredMessages.length === 0 && (
            <div className="py-20 text-center text-slate-300 dark:text-emerald-100/10 uppercase tracking-widest text-[10px] font-black">Kotak masuk kosong</div>
          )}
        </div>
      )}

      {/* Message Modal */}
      <AnimatePresence>
        {selectedMessage && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedMessage(null)} className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} className="bg-white dark:bg-[#022c22] w-full max-w-2xl relative z-10 rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/5 flex flex-col max-h-[90vh]">
              <div className="p-10 pb-6 border-b border-slate-50 dark:border-emerald-900/10 flex justify-between items-start bg-white/80 dark:bg-[#022c22]/80 backdrop-blur-xl">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-2">{selectedMessage.subject || 'Tanpa Subjek'}</h3>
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
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{selectedMessage.phone || '-'}</p>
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

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 50, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 50, scale: 0.9 }} className="fixed bottom-8 right-8 z-[120] bg-emerald-900 text-white px-6 py-4 rounded-xl shadow-xl flex items-center gap-3 border border-emerald-700">
            <MaterialIcon name="check_circle" className="text-emerald-400 text-base" />
            <span className="font-bold text-sm">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
