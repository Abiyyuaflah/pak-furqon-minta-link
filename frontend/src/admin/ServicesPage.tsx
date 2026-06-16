import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import MediaPicker from '../components/MediaPicker';
import TiptapEditor from '../components/TiptapEditor';
import { logActivity } from '../utils/activityLogger';

interface Service {
  id: string;
  title: string; shortDescription: string; fullDescription?: string;
  icon: string | null; isActive: boolean;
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
    title: '', shortDescription: '', fullDescription: '', icon: 'analytics', isActive: true
  });
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => { fetchServices(); }, []);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(null), 3000); return () => clearTimeout(t); } }, [toast]);

  const fetchServices = async () => {
    try { setIsLoading(true); const res = await api.get('/services'); setServices(res.data); }
    catch { console.error('Failed to fetch services'); }
    finally { setIsLoading(false); }
  };

  const openDrawer = (service?: Service) => {
    if (service) { setEditingService(service); setFormData(service); }
    else { setEditingService(null); setFormData({ title: '', shortDescription: '', fullDescription: '', icon: 'analytics', isActive: true }); }
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => { setIsDrawerOpen(false); setEditingService(null); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (editingService) {
        await api.put(`/services/${editingService.id}`, formData);
        setToast('Layanan Diperbarui');
        logActivity({ action: 'Mengubah', actor: 'Administrator', target: formData.title || 'Layanan', section: 'Layanan Kami', page: 'Admin Panel', type: 'admin' });
      } else {
        await api.post('/services', formData);
        setToast('Layanan Baru Berhasil Dibuat');
        logActivity({ action: 'Membuat', actor: 'Administrator', target: formData.title || 'Layanan Baru', section: 'Layanan Kami', page: 'Admin Panel', type: 'admin' });
      }
      fetchServices(); closeDrawer();
    } catch { setToast('Gagal Menyimpan'); }
    finally { setIsSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Hapus layanan ini?')) {
      try {
        const targetName = services.find(s => s.id === id)?.title || 'Layanan';
        await api.delete(`/services/${id}`);
        setToast('Layanan Dihapus');
        logActivity({ action: 'Menghapus', actor: 'Administrator', target: targetName, section: 'Layanan Kami', page: 'Admin Panel', type: 'admin' });
        fetchServices();
      } catch { console.error('Failed to delete service'); }
    }
  };

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-20 font-body">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white dark:bg-brand-900/40 p-8 rounded-3xl border border-slate-200 dark:border-brand-800/40 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Manajemen Layanan</h1>
          <p className="text-sm text-slate-500 dark:text-brand-400 font-medium mt-1">Kelola Kapabilitas dan Solusi Bisnis Wahana Data Utama</p>
        </div>
        <button onClick={() => openDrawer()} className="admin-btn-primary flex items-center gap-2">
          <MaterialIcon name="add_circle" className="text-lg" />
          Tambah Layanan Baru
        </button>
      </div>

      {isLoading ? (
        <div className="py-20 text-center opacity-20"><MaterialIcon name="refresh" className="animate-spin text-4xl" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {services.map((service, i) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="admin-card p-6 lg:p-8 flex flex-col group cursor-pointer hover:border-brand-500/50 transition-all relative"
              onClick={() => openDrawer(service)}
            >
              <div className="flex justify-between items-start mb-8">
                <div className="w-14 h-14 rounded-2xl bg-brand-50 dark:bg-brand-800 flex items-center justify-center border border-brand-100 dark:border-brand-700 shadow-sm group-hover:bg-brand-100 transition-colors">
                   {(service.icon?.startsWith('http') || service.icon?.startsWith('/')) ? (
                      <img src={service.icon} alt="" className="w-8 h-8 object-contain" />
                    ) : (
                      <MaterialIcon name={service.icon || 'analytics'} className="text-2xl text-brand-600 dark:text-brand-400" />
                    )}
                </div>
                <button onClick={(e) => { e.stopPropagation(); handleDelete(service.id); }} className="opacity-0 group-hover:opacity-100 w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-500 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all shadow-sm"><MaterialIcon name="delete" className="text-lg" /></button>
              </div>

              <h3 className="font-bold text-sm tracking-tight text-slate-900 dark:text-white leading-snug group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-2 uppercase">{service.title}</h3>
              <p className="text-xs text-slate-500 dark:text-brand-400 mt-2 line-clamp-2 font-medium flex-1">{service.shortDescription}</p>

              <div className="mt-8 pt-6 border-t border-slate-50 dark:border-brand-800/40 flex justify-between items-center opacity-60 group-hover:opacity-100 transition-opacity">
                <div className="flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${service.isActive ? 'bg-brand-500' : 'bg-slate-300'}`} />
                  <span className="text-[10px] font-bold text-slate-400 dark:text-brand-500 uppercase tracking-wider">{service.isActive ? 'Aktif' : 'Draft'}</span>
                </div>
                <MaterialIcon name="arrow_forward" className="text-sm text-brand-600 dark:text-brand-400" />
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Editor Drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeDrawer} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm cursor-pointer" />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }} className="bg-white dark:bg-brand-900 w-full sm:max-w-2xl relative z-10 shadow-2xl flex flex-col h-full border-l border-slate-200 dark:border-brand-800">
              <div className="px-8 py-6 border-b border-slate-100 dark:border-brand-800/40 flex items-center justify-between bg-white/80 dark:bg-brand-900/80 backdrop-blur-md sticky top-0 z-20">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight uppercase">{editingService ? 'Edit Layanan' : 'Layanan Baru'}</h2>
                  <p className="text-[10px] font-bold text-brand-600 dark:text-brand-400 uppercase tracking-widest mt-0.5">Konfigurasi Kapabilitas Bisnis</p>
                </div>
                <button onClick={closeDrawer} className="p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-brand-800 transition-all"><MaterialIcon name="close" className="text-2xl" /></button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Nama Layanan</label>
                  <input required placeholder="Nama layanan..." className="admin-input" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Ikon / Visual</label>
                  <div className="flex gap-2">
                    <input required placeholder="analytics" className="admin-input flex-1 font-mono text-sm" value={formData.icon || ''} onChange={e => setFormData({...formData, icon: e.target.value})} />
                    <button onClick={() => setIsPickerOpen(true)} className="p-3 bg-brand-50 dark:bg-brand-800 text-brand-600 dark:text-brand-400 rounded-xl border border-brand-100 dark:border-brand-700 hover:bg-brand-100 transition-all shadow-sm"><MaterialIcon name="image" /></button>
                  </div>
                  <p className="text-[10px] font-medium text-slate-400 mt-2 ml-1">Gunakan nama Material Icon atau pilih file media.</p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Deskripsi Singkat</label>
                  <textarea placeholder="Tampil di kartu halaman depan..." className="admin-input resize-none" rows={3} value={formData.shortDescription || ''} onChange={e => setFormData({...formData, shortDescription: e.target.value})} />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Detail Lengkap</label>
                  <div className="rounded-2xl border border-slate-200 dark:border-brand-800 shadow-sm overflow-hidden bg-white dark:bg-brand-950/50">
                    <TiptapEditor content={formData.fullDescription || ''} onChange={val => setFormData({...formData, fullDescription: val})} />
                  </div>
                </div>

                <label className="flex items-center gap-3 cursor-pointer p-1 group">
                  <input type="checkbox" checked={formData.isActive} onChange={e => setFormData({...formData, isActive: e.target.checked})} className="w-5 h-5 rounded-lg accent-brand-600 cursor-pointer" />
                  <span className="text-xs font-bold text-slate-600 dark:text-brand-300 uppercase tracking-wider group-hover:text-brand-600 transition-colors">Aktifkan layanan ini</span>
                </label>
              </div>

              <div className="p-8 border-t border-slate-100 dark:border-brand-800/40 bg-slate-50/50 dark:bg-brand-950/30">
                <button onClick={handleSubmit} disabled={isSaving} className="w-full admin-btn-primary flex items-center justify-center gap-3 py-4 text-base">
                  {isSaving ? <MaterialIcon name="refresh" className="animate-spin text-xl" /> : <MaterialIcon name="save" className="text-xl" />}
                  <span>{isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <MediaPicker isOpen={isPickerOpen} onClose={() => setIsPickerOpen(false)} onSelect={(url) => { setFormData(p => ({ ...p, icon: url })); setIsPickerOpen(false); }} />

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
