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
      setToast('Gagal memuat pesan');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleRead = async (id: string, currentStatus: boolean) => {
    try {
      await api.patch(`/contact/messages/${id}/read`, { isRead: !currentStatus });
      fetchMessages();
    } catch (err) {
      setToast('Gagal update status');
    }
  };

  const handleMarkAllAsRead = async () => {
    if (messages.filter(m => !m.isRead).length === 0) return;
    try {
      await api.patch('/contact/messages/read-all');
      fetchMessages();
      setToast('Semua pesan ditandai dibaca');
    } catch (err) {
      setToast('Gagal');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus pesan ini?')) return;
    try {
      await api.delete(`/contact/messages/${id}`);
      fetchMessages();
      setToast('Pesan berhasil dihapus');
    } catch (err) {
      setToast('Gagal');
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
    <div className="space-y-8 max-w-[1600px] mx-auto pb-20 font-body">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white dark:bg-brand-900/40 p-8 rounded-3xl border border-slate-200 dark:border-brand-800/40 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Kotak Masuk</h1>
          <p className="text-sm text-slate-500 dark:text-brand-400 font-medium mt-1">Kelola Pesan dan Pertanyaan dari Klien</p>
        </div>
        
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-brand-800 p-1.5 rounded-2xl">
          <button 
            onClick={() => setFilter('ALL')}
            className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${filter === 'ALL' ? 'bg-brand-600 text-white shadow-md' : 'text-slate-500 dark:text-brand-400 hover:text-brand-600'}`}
          >
            Semua Pesan
          </button>
          <button 
            onClick={() => setFilter('UNREAD')}
            className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${filter === 'UNREAD' ? 'bg-brand-600 text-white shadow-md' : 'text-slate-500 dark:text-brand-400 hover:text-brand-600'}`}
          >
            Belum Dibaca
          </button>
        </div>
      </div>

      <div className="flex justify-end">
         <button onClick={handleMarkAllAsRead} className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 flex items-center gap-2 hover:translate-x-1 transition-transform group">
            Tandai Semua Dibaca <MaterialIcon name="done_all" className="text-sm group-hover:scale-110 transition-transform" />
         </button>
      </div>

      {isLoading ? (
        <div className="py-20 text-center opacity-20">
          <MaterialIcon name="refresh" className="animate-spin text-4xl" />
        </div>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th className="px-8 py-5">Pengirim</th>
                <th className="px-8 py-5 hidden md:table-cell">Subjek & Pesan</th>
                <th className="px-8 py-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredMessages.map((msg) => (
                <tr key={msg.id} onClick={() => { setSelectedMessage(msg); if (!msg.isRead) handleToggleRead(msg.id, false); }} className={`group transition-all cursor-pointer ${!msg.isRead ? 'bg-brand-50/50 dark:bg-brand-900/10 hover:bg-brand-50' : 'hover:bg-slate-50/50 dark:hover:bg-brand-900/10'}`}>
                  <td className="px-8 py-6 border-b border-slate-50 dark:border-brand-800/40">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shadow-sm ${!msg.isRead ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-400 dark:bg-brand-800 dark:text-brand-500'}`}>
                        {msg.name?.charAt(0) || '?'}
                      </div>
                      <div>
                        <p className={`text-sm font-bold ${!msg.isRead ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-brand-400'}`}>{msg.name}</p>
                        <p className="text-[10px] text-slate-400 dark:text-brand-500 font-medium tracking-wider">{timeAgo(msg.createdAt)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 hidden md:table-cell border-b border-slate-50 dark:border-brand-800/40">
                    <p className={`text-sm font-bold truncate max-w-sm ${!msg.isRead ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-brand-400'}`}>{msg.subject || 'Tanpa Subjek'}</p>
                    <p className="text-xs text-slate-400 dark:text-brand-500 mt-1 line-clamp-1">{msg.message}</p>
                  </td>
                  <td className="px-8 py-6 text-right border-b border-slate-50 dark:border-brand-800/40">
                    <div className="flex justify-end items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                       <button onClick={(e) => { e.stopPropagation(); handleDelete(msg.id); }} className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-500 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all"><MaterialIcon name="delete" className="text-lg" /></button>
                       <MaterialIcon name="chevron_right" className="text-slate-300 dark:text-brand-600" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredMessages.length === 0 && (
            <div className="py-20 text-center text-slate-400 dark:text-brand-500 uppercase tracking-widest text-[10px] font-bold">Kotak masuk kosong</div>
          )}
        </div>
      )}

      {/* Message Modal */}
      <AnimatePresence>
        {selectedMessage && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedMessage(null)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }} className="bg-white dark:bg-brand-900 w-full max-w-2xl relative z-10 rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-brand-800 flex flex-col max-h-[90vh]">
              <div className="p-8 lg:p-10 pb-6 border-b border-slate-100 dark:border-brand-800/40 flex justify-between items-start">
                <div className="pr-4 min-w-0">
                  <h3 className="text-xl lg:text-2xl font-bold text-slate-900 dark:text-white tracking-tight mb-2 truncate">{selectedMessage.subject || 'Tanpa Subjek'}</h3>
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

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 50, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 50, scale: 0.9 }} className="fixed bottom-8 right-8 z-[120] bg-slate-900 dark:bg-brand-800 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-800 dark:border-brand-700">
            <MaterialIcon name="check_circle" className="text-brand-400 text-xl" />
            <span className="font-semibold text-sm">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
