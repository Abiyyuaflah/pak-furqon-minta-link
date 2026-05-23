import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import MediaPicker from '../components/MediaPicker';
import TiptapEditor from '../components/TiptapEditor';

interface Service {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription?: string;
  icon: string | null;
  isActive: boolean;
  description?: string | null;
}

// Sidebar Menu Icons helper
const MaterialIcon = ({ name, active = false, className = "" }: { name: string, active?: boolean, className?: string }) => (
  <span
    className={`material-symbols-outlined ${className}`}
    style={{ fontVariationSettings: `'FILL' ${active ? 1 : 0}` }}
  >
    {name}
  </span>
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
    setFormData({ title: '', shortDescription: '', fullDescription: '', icon: 'analytics', isActive: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (editingService) {
        await api.put(`/services/${editingService.id}`, formData);
        setToast('Disimpan');
        logActivity({
          action: 'Mengubah',
          actor: 'Administrator',
          target: formData.title || 'Layanan',
          section: 'Layanan Kami',
          page: 'Admin Panel',
          type: 'admin'
        });
      } else {
        await api.post('/services', formData);
        setToast('Berhasil');
        logActivity({
          action: 'Membuat',
          actor: 'Administrator',
          target: formData.title || 'Layanan Baru',
          section: 'Layanan Kami',
          page: 'Admin Panel',
          type: 'admin'
        });
      }
      fetchServices();
      closeDrawer();
    } catch (error) {
      setToast('Gagal');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Hapus layanan?')) {
      try {
        const targetName = services.find(s => s.id === id)?.title || 'Layanan';
        await api.delete(`/services/${id}`);
        setToast('Dihapus');
        logActivity({
          action: 'Menghapus',
          actor: 'Administrator',
          target: targetName,
          section: 'Layanan Kami',
          page: 'Admin Panel',
          type: 'admin'
        });
        fetchServices();
      } catch (error) {
        console.error('Failed to delete service:', error);
      }
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-20 font-body">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-emerald-900/10 p-4 lg:p-8 rounded-2xl emerald-glow border border-outline-variant/10 shadow-sm">
        <h1 className="text-2xl font-extrabold text-emerald-900 dark:text-white uppercase tracking-tight">Layanan</h1>
        <button onClick={() => openDrawer()} className="bg-emerald-600 text-white px-5 py-2 rounded-xl font-bold text-[10px] uppercase tracking-widest active:scale-95 transition-all hover:scale-105">Baru</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0 border-t border-l border-slate-100 dark:border-emerald-900/10">
        {isLoading ? (
          <div className="col-span-full py-20 text-center opacity-20"><MaterialIcon name="refresh" className="animate-spin text-4xl" /></div>
        ) : services.length === 0 ? (
          <div className="col-span-full py-32 text-center flex flex-col items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center border border-emerald-100 dark:border-emerald-900/40">
              <MaterialIcon name="handshake" className="text-4xl text-emerald-600" />
            </div>
            <div>
              <p className="text-sm font-black text-slate-400 uppercase tracking-widest mb-2">Belum ada layanan</p>
              <p className="text-[10px] font-medium text-slate-300">Database masih kosong. Jalankan seed atau tambah layanan baru.</p>
            </div>
            <button onClick={() => openDrawer()} className="bg-emerald-600 text-white px-5 py-2 rounded-xl font-bold text-[10px] uppercase tracking-widest active:scale-95 transition-all hover:scale-105">Tambah Layanan</button>
          </div>
        ) : services.map((service, i) => (
          <motion.div 
            key={service.id} 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
            className="bg-white dark:bg-emerald-950/20 p-4 lg:p-8 border-r border-b border-slate-100 dark:border-emerald-900/10 flex flex-col group cursor-pointer hover:bg-slate-50 dark:hover:bg-emerald-900/10 transition-colors"
            onClick={() => openDrawer(service)}
          >
            <div className="flex justify-between items-start mb-10">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center border border-emerald-100 dark:border-emerald-900/40">
                  {(service.icon?.startsWith('http') || service.icon?.startsWith('/')) ? (
                    <img src={service.icon} alt="" className="w-6 h-6 object-contain" />
                  ) : (
                    <MaterialIcon name={service.icon || 'analytics'} className="text-xl text-emerald-600 dark:!text-emerald-300" />
                  )}
              </div>
              <button onClick={(e) => { e.stopPropagation(); handleDelete(service.id); }} className="opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center text-rose-300 hover:text-rose-600 transition-all"><MaterialIcon name="delete" className="text-sm" /></button>
            </div>
              
            <h3 className="font-black text-xs tracking-widest text-slate-900 dark:text-white uppercase mb-2 group-hover:text-emerald-600 transition-colors">{service.title}</h3>
            <p className="text-[10px] text-slate-400 dark:text-emerald-100/30 truncate mb-2 -mt-1">{service.shortDescription}</p>
              
            <div className="mt-auto pt-4 flex items-center justify-between opacity-40 group-hover:opacity-100 transition-opacity">
              <div className="flex items-center gap-2">
                <div className={`w-1.5 h-1.5 rounded-full ${service.isActive ? 'bg-emerald-500 dark:bg-emerald-300' : 'bg-slate-300 dark:bg-slate-600'}`}></div>
                <span className="text-[7px] font-black uppercase tracking-widest dark:text-slate-300">{service.isActive ? 'AKTIF' : 'HIDDEN'}</span>
              </div>
              <MaterialIcon name="arrow_forward" className="text-sm text-emerald-600 dark:!text-emerald-300" />
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {isDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeDrawer} className="absolute inset-0 bg-black/60 backdrop-blur-md" />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }} className="bg-white dark:bg-zinc-900 w-full sm:max-w-2xl relative z-10 shadow-2xl flex flex-col h-full border-l border-white/5">
              <div className="px-4 lg:px-8 py-4 lg:py-6 border-b border-slate-50 dark:border-zinc-800 flex items-center justify-between sticky top-0 z-20 bg-white dark:bg-zinc-900">
                <div>
                  <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-widest uppercase">{editingService ? 'Edit Layanan' : 'Layanan Baru'}</h2>
                  <p className="text-[8px] font-black text-gray-500 dark:text-zinc-500 uppercase tracking-[0.2em] mt-1">Konfigurasi Kapabilitas</p>
                </div>
                <button onClick={closeDrawer} className="w-8 h-8 border border-slate-100 dark:border-zinc-800 flex items-center justify-center text-slate-400 dark:text-zinc-500 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-all"><MaterialIcon name="close" /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-6 custom-scrollbar">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-gray-500 dark:text-zinc-500">Nama Layanan</label>
                  <input required placeholder="Contoh: Strategi Pemasaran Digital" className="w-full px-4 py-3 rounded-xl outline-none transition-all text-sm font-medium bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:border-green-500 dark:focus:border-primary text-gray-900 dark:text-white" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-gray-500 dark:text-zinc-500">Ikon / Visual</label>
                  <div className="relative flex gap-2">
                    <input required className="w-full px-4 py-3 rounded-xl outline-none transition-all text-sm font-medium bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:border-green-500 dark:focus:border-primary text-gray-900 dark:text-white" placeholder="analytics" value={formData.icon || ''} onChange={e => setFormData({...formData, icon: e.target.value})} />
                    <button type="button" onClick={() => setIsPickerOpen(true)} className="p-3 bg-green-50 dark:bg-zinc-700 text-green-700 dark:text-white rounded-xl hover:bg-green-700 dark:hover:bg-primary hover:text-white transition-all shadow-sm">
                      <MaterialIcon name="image_search" className="text-lg" />
                    </button>
                  </div>
                  <p className="text-[7px] font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-wider mt-2">Gunakan nama Material Icon (e.g. 'monitoring') atau pilih file media.</p>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-gray-500 dark:text-zinc-500">Deskripsi Singkat</label>
                  <textarea rows={2} placeholder="Ringkasan layanan yang muncul di kartu publik" className="w-full px-4 py-3 rounded-xl outline-none transition-all text-sm font-medium bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:border-green-500 dark:focus:border-primary text-gray-900 dark:text-white resize-none" value={formData.shortDescription} onChange={e => setFormData({...formData, shortDescription: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-gray-500 dark:text-zinc-500">Detail Deskripsi</label>
                  <div className="border border-gray-100 dark:border-zinc-800 focus-within:border-green-500 dark:focus-within:border-primary rounded-xl overflow-hidden transition-all">
                    <TiptapEditor 
                      content={formData.fullDescription || ''} 
                      onChange={val => setFormData({...formData, fullDescription: val})} 
                    />
                  </div>
                </div>
                <label className="flex items-center gap-3 py-2 cursor-pointer select-none">
                  <div className={`w-5 h-5 rounded-lg flex items-center justify-center transition-all ${formData.isActive ? 'bg-green-600 dark:bg-primary' : 'bg-gray-100 dark:bg-zinc-950'}`}>
                    {formData.isActive && <MaterialIcon name="check" className="text-white text-[12px]" />}
                  </div>
                  <input type="checkbox" className="hidden" checked={formData.isActive} onChange={e => setFormData({...formData, isActive: e.target.checked})} />
                  <span className="text-xs font-black uppercase tracking-widest text-gray-600 dark:text-zinc-500">Status Aktif</span>
                </label>
              </div>
              <div className="p-4 lg:p-8 border-t border-slate-50 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                 <button onClick={handleSubmit} disabled={isSaving} className="w-full py-4 bg-primary text-white rounded-xl font-bold text-[10px] uppercase tracking-widest active:scale-95 transition-all hover:bg-green-400 dark:hover:bg-primary dark:hover:brightness-[1.3] hover:scale-105">Simpan Data</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <MediaPicker isOpen={isPickerOpen} onClose={() => setIsPickerOpen(false)} onSelect={(url) => { setFormData(p => ({ ...p, icon: url })); setIsPickerOpen(false); }} />
    </div>
  );
}
