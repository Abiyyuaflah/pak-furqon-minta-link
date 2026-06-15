import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import MediaPicker from '../components/MediaPicker';
import TiptapEditor from '../components/TiptapEditor';
import { logActivity } from '../utils/activityLogger';

interface Service {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription?: string;
  icon: string | null;
  isActive: boolean;
  description?: string | null;
}

const MaterialIcon = ({ name, className = "" }: { name: string, className?: string }) => (
  <span className={`material-symbols-outlined ${className}`}>{name}</span>
);

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [formData, setFormData] = useState<Partial<Service>>({
    title: '', shortDescription: '', description: '', icon: 'analytics', isActive: true
  });
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => { fetchServices(); }, []);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const fetchServices = async () => {
    try {
      setIsLoading(true);
      const res = await api.get('/services');
      setServices(res.data);
    } catch (error) {
      console.error('Failed to fetch services:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const openDrawer = (service?: Service) => {
    if (service) {
      setEditingService(service);
      setFormData(service);
    } else {
      setEditingService(null);
      setFormData({ title: '', shortDescription: '', fullDescription: '', icon: 'analytics', isActive: true });
    }
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setEditingService(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (editingService) {
        await api.put(`/services/${editingService.id}`, formData);
        setToast('✅ Layanan Diperbarui');
        logActivity({ action: 'Mengubah', actor: 'Administrator', target: formData.title || 'Layanan', section: 'Layanan Kami', page: 'Admin Panel', type: 'admin' });
      } else {
        await api.post('/services', formData);
        setToast('✅ Layanan Baru Berhasil Dibuat');
        logActivity({ action: 'Membuat', actor: 'Administrator', target: formData.title || 'Layanan Baru', section: 'Layanan Kami', page: 'Admin Panel', type: 'admin' });
      }
      fetchServices();
      closeDrawer();
    } catch (error) {
      setToast('❌ Gagal Menyimpan');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Hapus layanan ini?')) {
      try {
        const targetName = services.find(s => s.id === id)?.title || 'Layanan';
        await api.delete(`/services/${id}`);
        setToast('🗑️ Layanan Dihapus');
        logActivity({ action: 'Menghapus', actor: 'Administrator', target: targetName, section: 'Layanan Kami', page: 'Admin Panel', type: 'admin' });
        fetchServices();
      } catch (error) {
        console.error('Failed to delete service:', error);
      }
    }
  };

  return (
    <div className="p-8 md:p-12 space-y-8 max-w-[1600px] mx-auto pb-20 font-body">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white dark:bg-[#064e3b]/20 p-8 rounded-[2rem] border border-slate-200 dark:border-emerald-900/20 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Manajemen Layanan</h1>
          <p className="text-xs text-slate-500 dark:text-emerald-100/50 font-bold mt-1 uppercase tracking-widest">Kelola Kapabilitas dan Solusi Bisnis</p>
        </div>
        
        <button
          onClick={() => openDrawer()}
          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-2xl font-black text-[10px] flex items-center justify-center gap-3 shadow-xl shadow-emerald-600/10 active:scale-95 transition-all uppercase tracking-widest"
        >
          <MaterialIcon name="add_circle" className="text-lg" />
          Tambah Layanan
        </button>
      </div>

      {isLoading ? (
        <div className="py-20 text-center opacity-20">
          <MaterialIcon name="refresh" className="animate-spin text-4xl" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {services.map((service, i) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white dark:bg-[#064e3b]/10 p-8 rounded-[2.5rem] border border-slate-200 dark:border-emerald-900/20 flex flex-col group cursor-pointer hover:border-emerald-500/50 transition-all relative overflow-hidden shadow-sm"
              onClick={() => openDrawer(service)}
            >
              <div className="flex justify-between items-start mb-10">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-900/40 flex items-center justify-center border border-emerald-100 dark:border-emerald-800/50">
                   {(service.icon?.startsWith('http') || service.icon?.startsWith('/')) ? (
                      <img src={service.icon} alt="" className="w-8 h-8 object-contain" />
                    ) : (
                      <MaterialIcon name={service.icon || 'analytics'} className="text-2xl text-emerald-600 dark:text-emerald-400" />
                    )}
                </div>
                <button onClick={(e) => { e.stopPropagation(); handleDelete(service.id); }} className="opacity-0 group-hover:opacity-100 w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all"><MaterialIcon name="delete" className="text-lg" /></button>
              </div>

              <h3 className="font-black text-sm tracking-tight text-slate-900 dark:text-white uppercase leading-tight group-hover:text-emerald-600 transition-colors line-clamp-2">{service.title}</h3>
              <p className="text-[10px] text-slate-400 dark:text-emerald-100/30 mt-2 line-clamp-2 font-medium">{service.shortDescription}</p>

              <div className="mt-8 pt-6 border-t border-slate-50 dark:border-emerald-900/10 flex justify-between items-center opacity-40 group-hover:opacity-100 transition-opacity">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${service.isActive ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">{service.isActive ? 'Aktif' : 'Draft'}</span>
                </div>
                <MaterialIcon name="arrow_forward" className="text-sm text-emerald-600" />
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Side Panel Drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeDrawer} className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm cursor-pointer" />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} className="bg-white dark:bg-[#022c22] w-full sm:max-w-2xl relative z-10 shadow-2xl flex flex-col h-full border-l border-white/5">
              <div className="px-8 py-6 border-b border-slate-100 dark:border-emerald-900/20 flex items-center justify-between bg-white/80 dark:bg-[#022c22]/80 backdrop-blur-xl sticky top-0 z-20">
                <div>
                  <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight uppercase">{editingService ? 'Edit Layanan' : 'Layanan Baru'}</h2>
                  <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest mt-1">Konfigurasi Kapabilitas</p>
                </div>
                <button onClick={closeDrawer} className="w-10 h-10 rounded-2xl border border-slate-100 dark:border-emerald-900/20 flex items-center justify-center text-slate-400 hover:bg-slate-50 transition-all">
                  <MaterialIcon name="close" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-emerald-100/30">Nama Layanan</label>
                  <input required placeholder="Nama Layanan..." className="w-full px-6 py-4 rounded-2xl outline-none bg-slate-50 dark:bg-emerald-900/10 border border-slate-200 dark:border-emerald-900/20 focus:border-emerald-500 text-sm font-bold text-slate-900 dark:text-white transition-all" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-emerald-100/30">Ikon / Visual</label>
                  <div className="flex gap-2">
                    <input required placeholder="analytics" className="flex-1 px-6 py-4 rounded-2xl outline-none bg-slate-50 dark:bg-emerald-900/10 border border-slate-200 dark:border-emerald-900/20 text-sm font-bold text-slate-900 dark:text-white transition-all" value={formData.icon || ''} onChange={e => setFormData({...formData, icon: e.target.value})} />
                    <button onClick={() => setIsPickerOpen(true)} className="px-6 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-2xl border border-emerald-100 dark:border-emerald-900/30"><MaterialIcon name="image" /></button>
                  </div>
                  <p className="text-[8px] font-bold text-slate-400 dark:text-emerald-100/20 uppercase tracking-widest mt-2">Gunakan Material Icon name atau pilih file media.</p>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-emerald-100/30">Deskripsi Singkat</label>
                  <textarea placeholder="Tampil di kartu depan..." className="w-full px-6 py-4 rounded-2xl outline-none bg-slate-50 dark:bg-emerald-900/10 border border-slate-200 dark:border-emerald-900/20 focus:border-emerald-500 text-sm font-bold text-slate-900 dark:text-white transition-all resize-none" rows={3} value={formData.shortDescription || ''} onChange={e => setFormData({...formData, shortDescription: e.target.value})} />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-emerald-100/30">Detail Lengkap (Tiptap)</label>
                  <div className="rounded-2xl border border-slate-200 dark:border-emerald-900/20 overflow-hidden bg-white dark:bg-emerald-900/10">
                    <TiptapEditor content={formData.fullDescription || ''} onChange={val => setFormData({...formData, fullDescription: val})} />
                  </div>
                </div>

                <label className="flex items-center gap-4 cursor-pointer pt-4">
                  <input type="checkbox" checked={formData.isActive} onChange={e => setFormData({...formData, isActive: e.target.checked})} className="w-6 h-6 rounded-xl accent-emerald-600" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Aktifkan layanan ini</span>
                </label>
              </div>

              <div className="p-8 border-t border-slate-100 dark:border-emerald-900/20 bg-white dark:bg-[#022c22]">
                <button onClick={handleSubmit} disabled={isSaving} className="w-full py-5 bg-emerald-600 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-widest hover:bg-emerald-700 shadow-xl shadow-emerald-600/20 transition-all flex items-center justify-center gap-3">
                  {isSaving ? <MaterialIcon name="refresh" className="animate-spin" /> : <MaterialIcon name="save" />}
                  {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <MediaPicker isOpen={isPickerOpen} onClose={() => setIsPickerOpen(false)} onSelect={(url) => { setFormData(p => ({ ...p, icon: url })); setIsPickerOpen(false); }} />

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
