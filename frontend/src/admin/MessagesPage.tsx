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
      console.error('Error fetching messages:', err);
      const errorMsg = err.response?.data?.error || err.message || 'Unknown error';
      setToast(`Gagal memuat: ${errorMsg}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleRead = async (id: string, currentStatus: boolean) => {
    try {
      await api.patch(`/contact/messages/${id}/read`, { isRead: !currentStatus });
      fetchMessages();
    } catch (err) {
      setToast('Gagal update status pesan');
    }
  };

  const handleMarkAllAsRead = async () => {
    if (messages.filter(m => !m.isRead).length === 0) return;
    try {
      await api.patch('/contact/messages/read-all');
      fetchMessages();
    } catch (err) {
      setToast('Gagal menandai semua pesan sebagai dibaca');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus pesan ini?')) return;
    try {
      await api.delete(`/contact/messages/${id}`);
      fetchMessages();
      setToast('Pesan berhasil dihapus');
    } catch (err) {
      setToast('Gagal menghapus pesan');
    }
  };

  const handleReplyWA = (phone: string | null, name: string) => {
    if (!phone) {
      setToast('Nomor telepon tidak tersedia.');
      return;
    }
    // Clean phone number: remove non-digits
    const cleanPhone = phone.replace(/\D/g, '');
    // Ensure it starts with country code (e.g., 62 for Indonesia)
    let finalPhone = cleanPhone;
    if (finalPhone.startsWith('0')) {
      finalPhone = '62' + finalPhone.substring(1);
    } else if (!finalPhone.startsWith('62') && finalPhone.length > 0) {
      finalPhone = '62' + finalPhone;
    }

    const text = encodeURIComponent(`Halo ${name}, terima kasih telah menghubungi Wahana Data Utama. Menanggapi pesan Anda mengenai...`);
    window.open(`https://wa.me/${finalPhone}?text=${text}`, '_blank');
  };

  const handleReplyEmail = (email: string, subject: string, name: string) => {
    const mailSubject = encodeURIComponent(`Re: ${subject} - Wahana Data Utama`);
    const body = encodeURIComponent(`Halo ${name},\n\nTerima kasih telah menghubungi kami.\n\n`);
    const mailtoUrl = `mailto:${email}?subject=${mailSubject}&body=${body}`;

    // Create hidden link and click it (most robust method for mailto)
    const link = document.createElement('a');
    link.href = mailtoUrl;
    link.click();
  };

  const filteredMessages = messages.filter(m => filter === 'ALL' ? true : !m.isRead);
  const unreadMessages = filteredMessages.filter(m => !m.isRead);
  const readMessages = filteredMessages.filter(m => m.isRead);

  return (
    <div className="p-4 lg:p-8 space-y-8 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-emerald-900/10 p-4 lg:p-8 rounded-2xl emerald-glow border border-outline-variant/10">
        <div>
          <h1 className="text-2xl font-extrabold text-emerald-900 dark:text-white">Pesan Masuk</h1>
          <p className="text-sm text-outline font-medium mt-1">Kelola semua komunikasi masuk dari sistem manajemen konten Anda.</p>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={handleMarkAllAsRead}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-none font-black text-[10px] flex items-center gap-2 shadow-lg shadow-emerald-900/20 active:scale-95 transition-all uppercase tracking-widest"
          >
            <MaterialIcon name="mark_email_read" className="text-base" />
            Tandai Dibaca
          </button>
        </div>
      </div>

      {/* Bento Style Table Wrapper */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-surface-container-lowest dark:bg-zinc-950/20 rounded-[2rem] border border-gray-100 dark:border-zinc-800 overflow-hidden font-body"
      >
        {/* Filter Bar */}
        <div className="p-4 lg:p-6 flex flex-wrap items-center justify-between gap-4 bg-gray-50 dark:bg-zinc-900/10">
          <div className="flex items-center gap-4">
            <div className="flex bg-white dark:bg-zinc-950 rounded-lg p-1 border border-gray-100 dark:border-zinc-800">
              <button
                onClick={() => setFilter('ALL')}
                className={`px-4 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all ${filter === 'ALL' ? 'bg-emerald-600 text-white' : 'text-gray-500 dark:text-zinc-500 hover:text-emerald-600'}`}
              >
                Semua
              </button>
              <button
                onClick={() => setFilter('UNREAD')}
                className={`px-4 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all ${filter === 'UNREAD' ? 'bg-emerald-600 text-white' : 'text-gray-500 dark:text-zinc-500 hover:text-emerald-600'}`}
              >
                Baru
              </button>
            </div>
          </div>
          <div className="text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest">
            Total {messages.length} Pesan Masuk
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="p-20 text-center text-outline font-extrabold animate-pulse">MEMUAT PESAN...</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-zinc-800/20 border-b border-gray-100 dark:border-zinc-800 text-gray-500 dark:text-zinc-400 font-extrabold">
                  <th className="px-4 lg:px-8 py-4 lg:py-5 text-[10px] uppercase tracking-widest">Pengirim</th>
                  <th className="px-3 lg:px-6 py-4 lg:py-5 text-[10px] uppercase tracking-widest hidden sm:table-cell">Subjek</th>
                  <th className="px-3 lg:px-6 py-4 lg:py-5 text-[10px] uppercase tracking-widest text-center hidden md:table-cell">Waktu</th>
                  <th className="px-3 lg:px-6 py-4 lg:py-5 text-[10px] uppercase tracking-widest text-center">Status</th>
                  <th className="px-4 lg:px-8 py-4 lg:py-5 text-[10px] uppercase tracking-widest text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
                {unreadMessages.map((msg) => (
                    <tr
                      key={msg.id}
                      onClick={() => {
                        setSelectedMessage(msg);
                        if (!msg.isRead) handleToggleRead(msg.id, false);
                      }}
                      className="bg-emerald-100 dark:bg-emerald-900/20 hover:bg-emerald-200 dark:hover:bg-emerald-900/30 transition-colors group cursor-pointer relative overflow-hidden"
                    >
                      <td className="px-4 lg:px-8 py-4 lg:py-5">
                        <div className="absolute left-0 top-0 w-1 h-full bg-emerald-500" />
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center font-extrabold text-sm bg-primary text-white dark:text-zinc-300 ring-2 ring-white dark:ring-zinc-700 shadow-sm">
                            {msg.name?.charAt(0) || '?'}
                          </div>
                          <div>
                            <p className="text-sm font-extrabold text-gray-900 dark:text-white">{msg.name || 'Tanpa Nama'}</p>
                            <p className="text-[10px] text-slate-400 font-bold tracking-tight hidden sm:block">{msg.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 lg:px-6 py-4 lg:py-5 hidden sm:table-cell">
                        <p className="text-sm font-extrabold truncate max-w-[120px] lg:max-w-xs text-gray-900 dark:text-white">{msg.subject}</p>
                        <p className="text-xs text-slate-400 truncate max-w-[120px] lg:max-w-xs font-medium">{msg.message}</p>
                      </td>
                      <td className="px-3 lg:px-6 py-4 lg:py-5 text-center hidden md:table-cell">
                        <span className="text-xs font-extrabold text-gray-500 dark:text-zinc-400">
                          {new Date(msg.createdAt).toLocaleDateString('id-ID')}
                        </span>
                      </td>
                      <td className="px-3 lg:px-6 py-4 lg:py-5 text-center">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-[8px] lg:text-[10px] font-extrabold uppercase tracking-wider ${!msg.isRead ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-zinc-800 text-gray-500 dark:text-zinc-400'}`}>
                          {!msg.isRead ? 'Baru' : 'Dibaca'}
                        </span>
                      </td>
                      <td className="px-4 lg:px-8 py-4 lg:py-5 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDelete(msg.id); }}
                            className="p-2 hover:bg-error-container/50 rounded-lg text-error transition-all opacity-0 group-hover:opacity-100"
                            title="Hapus"
                          >
                            <MaterialIcon name="delete" className="text-xl font-bold" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {readMessages.length > 0 && unreadMessages.length > 0 && (
                    <tr className="border-none">
                      <td colSpan={5} className="px-4 lg:px-8 py-4">
                        <div className="flex items-center gap-4">
                          <div className="h-px flex-1 bg-gray-200 dark:bg-zinc-700"></div>
                          <span className="text-[8px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">Pesan Lama</span>
                          <div className="h-px flex-1 bg-gray-200 dark:bg-zinc-700"></div>
                        </div>
                      </td>
                    </tr>
                  )}

                  {readMessages.map((msg) => (
                    <tr
                      key={msg.id}
                      onClick={() => setSelectedMessage(msg)}
                      className="hover:bg-gray-50 dark:hover:bg-zinc-800/10 transition-colors group cursor-pointer"
                    >
                      <td className="px-4 lg:px-8 py-4 lg:py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center font-extrabold text-sm bg-gray-200 dark:bg-zinc-800 text-gray-500 dark:text-zinc-400 ring-2 ring-white dark:ring-zinc-700 shadow-sm">
                            {msg.name?.charAt(0) || '?'}
                          </div>
                          <div>
                            <p className="text-sm font-extrabold text-gray-900 dark:text-white">{msg.name || 'Tanpa Nama'}</p>
                            <p className="text-[10px] text-slate-400 font-bold tracking-tight hidden sm:block">{msg.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 lg:px-6 py-4 lg:py-5 hidden sm:table-cell">
                        <p className="text-sm font-extrabold truncate max-w-[120px] lg:max-w-xs text-gray-900 dark:text-white">{msg.subject}</p>
                        <p className="text-xs text-slate-400 truncate max-w-[120px] lg:max-w-xs font-medium">{msg.message}</p>
                      </td>
                      <td className="px-3 lg:px-6 py-4 lg:py-5 text-center hidden md:table-cell">
                        <span className="text-xs font-extrabold text-gray-500 dark:text-zinc-400">
                          {new Date(msg.createdAt).toLocaleDateString('id-ID')}
                        </span>
                      </td>
                      <td className="px-3 lg:px-6 py-4 lg:py-5 text-center">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-[8px] lg:text-[10px] font-extrabold uppercase tracking-wider bg-gray-100 dark:bg-zinc-800 text-gray-500 dark:text-zinc-400">
                          Dibaca
                        </span>
                      </td>
                      <td className="px-4 lg:px-8 py-4 lg:py-5 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDelete(msg.id); }}
                            className="p-2 hover:bg-error-container/50 rounded-lg text-error transition-all opacity-0 group-hover:opacity-100"
                            title="Hapus"
                          >
                            <MaterialIcon name="delete" className="text-xl font-bold" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Control */}
        <div className="px-4 lg:px-8 py-4 lg:py-6 flex flex-wrap items-center justify-between gap-4 bg-gray-50 dark:bg-zinc-900/10 border-t border-gray-100 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-500 dark:text-zinc-400">Tampilkan</span>
            <select className="bg-white dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 rounded-lg px-2 py-1 text-xs font-extrabold outline-none dark:text-white">
              <option>10</option>
              <option>25</option>
              <option>50</option>
            </select>
            <span className="text-xs font-bold text-gray-500 dark:text-zinc-400">baris</span>
          </div>
          <div className="flex items-center gap-2">
            <button className="w-10 h-10 flex items-center justify-center rounded-xl border border-secondary-container text-slate-400 hover:text-primary hover:border-primary transition-all disabled:opacity-30" disabled>
              <MaterialIcon name="chevron_left" />
            </button>
            <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-primary text-white font-extrabold text-sm shadow-md">1</button>
            <button className="w-10 h-10 flex items-center justify-center rounded-xl border border-secondary-container text-slate-400 hover:text-primary hover:border-primary transition-all disabled:opacity-30" disabled>
              <MaterialIcon name="chevron_right" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Contextual Note (Bento Sub-element) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="col-span-2 bg-gray-50 dark:bg-zinc-900/10 p-6 rounded-[1.5rem] flex items-center gap-6 border border-gray-100 dark:border-zinc-800">
          <div className="w-16 h-16 bg-white dark:bg-zinc-950 rounded-full flex-shrink-0 flex items-center justify-center shadow-md">
            <MaterialIcon name="auto_awesome" className="text-primary dark:text-emerald-300 text-3xl" />
          </div>
          <div>
            <h4 className="text-lg font-extrabold text-gray-900 dark:text-white mb-1">Penyaringan Cerdas Aktif</h4>
            <p className="text-sm text-gray-500 dark:text-zinc-400 font-bold">
              Sistem secara otomatis mengkategorikan pesan berdasarkan urgensi dan departemen terkait untuk mempercepat alur kerja Anda.
            </p>
          </div>
        </div>
        <div className="bg-gray-50 dark:bg-zinc-900/10 p-6 rounded-[1.5rem] flex flex-col justify-center border border-gray-100 dark:border-zinc-800">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-gray-500 dark:text-zinc-400 mb-2">Kapasitas Kotak Masuk</p>
          <div className="w-full bg-white dark:bg-zinc-950 rounded-full h-2 mb-3 overflow-hidden shadow-inner">
            <div className="bg-primary dark:bg-emerald-400 h-full rounded-full" style={{ width: '65%' }}></div>
          </div>
          <p className="text-xs font-bold text-gray-900 dark:text-white">3.2 GB <span className="text-gray-400 dark:text-zinc-500">dari 5 GB digunakan</span></p>
        </div>
      </div>

      {/* Message Detail Modal */}
      <AnimatePresence>
        {selectedMessage && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedMessage(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white dark:bg-zinc-900 w-full max-w-2xl relative z-10 rounded-2xl shadow-2xl overflow-hidden border border-white/5 flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="px-4 lg:px-8 py-4 lg:py-6 border-b border-slate-50 dark:border-zinc-800 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white tracking-widest uppercase">{selectedMessage.subject}</h3>
                  <p className="text-[8px] font-black text-emerald-600 uppercase tracking-[0.2em] mt-1">{selectedMessage.name || 'Anonim'} · {new Date(selectedMessage.createdAt).toLocaleString('id-ID')}</p>
                </div>
                <button
                  onClick={() => setSelectedMessage(null)}
                  className="w-10 h-10 border border-slate-100 dark:border-zinc-800 flex items-center justify-center text-slate-400 dark:text-zinc-500 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-all"
                >
                  <MaterialIcon name="close" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-8 custom-scrollbar">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-gray-500 dark:text-zinc-500">Pesan</label>
                  <div className="px-4 py-3 rounded-xl text-sm font-medium bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 text-gray-900 dark:text-white">
                    <p className="whitespace-pre-wrap">{selectedMessage.message}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-gray-500 dark:text-zinc-500">Email Pengirim</label>
                    <div className="px-4 py-3 rounded-xl text-sm font-medium bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 text-gray-900 dark:text-white">
                      {selectedMessage.email}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-gray-500 dark:text-zinc-500">Nomor Telepon</label>
                    <div className="px-4 py-3 rounded-xl text-sm font-medium bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 text-gray-900 dark:text-white">
                      {selectedMessage.phone || 'Tidak tersedia'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer (Action Bar) */}
              <div className="p-4 lg:p-8 border-t border-slate-50 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => handleReplyWA(selectedMessage.phone, selectedMessage.name)}
                  className="flex-1 flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white py-4 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg transition-all active:scale-[0.98]"
                >
                  <MaterialIcon name="chat" className="text-sm" />
                  Balas WA
                </button>
                <button
                  onClick={() => handleReplyEmail(selectedMessage.email, selectedMessage.subject, selectedMessage.name)}
                  className="flex-1 flex items-center justify-center gap-2 bg-primary text-zinc-950 hover:bg-green-500 dark:hover:bg-emerald-400 py-4 rounded-xl font-black text-xs uppercase tracking-widest shadow-xl transition-all active:scale-[0.98]"
                >
                  <MaterialIcon name="mail" className="text-sm" />
                  Balas Email
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="fixed bottom-8 right-8 z-[110] bg-emerald-900 text-white px-6 py-4 rounded-none shadow-2xl flex items-center gap-3 border border-emerald-400/20">
            <MaterialIcon name="check_circle" className="text-emerald-400" />
            <span className="font-bold text-xs uppercase tracking-widest">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
