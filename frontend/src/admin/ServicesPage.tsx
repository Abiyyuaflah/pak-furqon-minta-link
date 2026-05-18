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
    title: '', shortDescription: '', icon: 'analytics', isActive: true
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
      setFormData({ title: '', shortDescription: '', icon: 'analytics', isActive: true });
    }
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setEditingService(null);
    setFormData({ title: '', shortDescription: '', icon: 'analytics', isActive: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (editingService) {
        await api.put(`/services/${editingService.id}`, formData);
        setToast('✅ Perubahan Disimpan');
        logActivity({
          action: 'Mengubah',
          actor: 'Administrator',
          target: formData.title || 'Layanan',
          section: 'Layanan',
          page: 'Admin Panel',
          type: 'admin'
        });
      } else {
        await api.post('/services', formData);
        setToast('✅ Layanan Berhasil Ditambahkan');
        logActivity({
          action: 'Membuat',
          actor: 'Administrator',
          target: formData.title || 'Layanan Baru',
          section: 'Layanan',
          page: 'Admin Panel',
          type: 'admin'
        });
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
    if (window.confirm('Hapus layanan?')) {
      try {
        const targetTitle = services.find(s => s.id === id)?.title || 'Layanan';
        await api.delete(`/services/${id}`);
        setToast('🗑️ Layanan Dihapus');
        logActivity({
          action: 'Menghapus',
          actor: 'Administrator',
          target: targetTitle,
          section: 'Layanan',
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
      <div className="flex justify-between items-center bg-white dark:bg-emerald-950/20 p-6 rounded-xl border border-slate-100 dark:border-emerald-900/10 shadow-sm">
        <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-widest uppercase">Layanan</h1>
        <button 
          onClick={() => openDrawer()} 
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-none font-black text-[10px] uppercase tracking-widest active:scale-95 transition-all flex items-center gap-2 group shadow-lg shadow-emerald-900/10"
        >
          <MaterialIcon name="add" className="text-sm group-hover:rotate-90 transition-transform" />
          Tambah Baru
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0 border-t border-l border-slate-100 dark:border-emerald-900/10">
        {isLoading ? (
          <div className="col-span-full py-20 text-center opacity-20"><MaterialIcon name="refresh" className="animate-spin text-4xl" /></div>
        ) : services.map((service, i) => (
          <motion.div 
            key={service.id} 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
            className="bg-white dark:bg-emerald-950/20 p-8 border-r border-b border-slate-100 dark:border-emerald-900/10 flex flex-col group cursor-pointer hover:bg-slate-50 dark:hover:bg-emerald-900/10 transition-colors relative overflow-hidden"
            onClick={() => openDrawer(service)}
          >
            <div className="absolute top-0 left-0 w-1 h-0 bg-emerald-600 group-hover:h-full transition-all duration-300" />
            
            <div className="flex justify-between items-start mb-10">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center border border-emerald-100 dark:border-emerald-900/40">
                  {(service.icon?.startsWith('http') || service.icon?.startsWith('/')) ? (
                    <img src={service.icon} alt="" className="w-6 h-6 object-contain" />
                  ) : (
                    <MaterialIcon name={service.icon || 'analytics'} className="text-xl text-emerald-600" />
                  )}
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); handleDelete(service.id); }} 
                className="opacity-0 group-hover:opacity-100 w-8 h-8 flex items-center justify-center text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition-all rounded-none"
              >
                <MaterialIcon name="delete" className="text-sm" />
              </button>
            </div>
             
            <h3 className="font-black text-xs tracking-widest text-slate-900 dark:text-white uppercase mb-2 group-hover:text-emerald-600 transition-colors">{service.title}</h3>
            <p className="text-[10px] font-medium leading-relaxed text-slate-400 dark:text-emerald-100/30 line-clamp-2 mb-6">{service.shortDescription}</p>
             
            <div className="mt-auto pt-4 flex items-center justify-between opacity-40 group-hover:opacity-100 transition-opacity">
              <div className="flex items-center gap-2">
                <div className={`w-1.5 h-1.5 rounded-full ${service.isActive ? 'bg-emerald-500' : 'bg-slate-300'}`}></div>
                <span className="text-[7px] font-black uppercase tracking-widest">{service.isActive ? 'AKTIF' : 'HIDDEN'}</span>
              </div>
              <MaterialIcon name="arrow_forward" className="text-sm text-emerald-600" />
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {isDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeDrawer} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm cursor-pointer" />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }} className="bg-white dark:bg-emerald-950 w-full max-w-2xl relative z-10 shadow-2xl flex flex-col h-full border-l border-white/5">
              <div className="px-8 py-6 border-b border-slate-50 dark:border-emerald-900/10 flex items-center justify-between sticky top-0 z-20 bg-white dark:bg-emerald-950">
                <div>
                  <h2 className="text-sm font-black text-slate-900 dark:text-white tracking-widest uppercase">{editingService ? 'Edit Layanan' : 'Layanan Baru'}</h2>
                  <p className="text-[8px] font-black text-emerald-600 uppercase tracking-[0.2em] mt-1">Konfigurasi Kapabilitas</p>
                </div>
                <button onClick={closeDrawer} className="w-10 h-10 border border-slate-100 dark:border-emerald-900/30 flex items-center justify-center text-slate-400 hover:bg-slate-50 transition-all">
                  <MaterialIcon name="close" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Nama Layanan</label>
                  <input required placeholder="Contoh: Strategi Pemasaran Digital" className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-5 py-4 text-xs font-bold outline-none focus:border-emerald-600 transition-all" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                </div>
                
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Ikon / Visual</label>
                  <div className="relative group">
                    <input required className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-5 py-4 text-xs font-bold outline-none pr-14 focus:border-emerald-600 transition-all" placeholder="analytics" value={formData.icon || ''} onChange={e => setFormData({...formData, icon: e.target.value})} />
                    <button type="button" onClick={() => setIsPickerOpen(true)} className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white transition-all shadow-sm active:scale-90">
                      <MaterialIcon name="image_search" className="text-lg" />
                    </button>
                  </div>
                  <p className="text-[7px] font-bold text-slate-300 uppercase tracking-wider">Gunakan nama Material Icon (e.g. 'monitoring') atau pilih file media.</p>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Detail Deskripsi</label>
                  <div className="border border-slate-100 dark:border-emerald-900/20 focus-within:border-emerald-600 transition-all">
                    <TiptapEditor 
                      content={formData.description || ''} 
                      onChange={val => setFormData({...formData, description: val})} 
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Deskripsi</label>
                  <textarea required rows={5} placeholder="..." className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-4 py-3 text-xs font-medium outline-none resize-none" value={formData.shortDescription} onChange={e => setFormData({...formData, shortDescription: e.target.value})} />
                </div>
                <div className="p-6 bg-slate-50 dark:bg-emerald-900/5 border border-slate-100 dark:border-emerald-900/10 flex items-center justify-between">
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Status Aktif</p>
                    <p className="text-[7px] font-bold text-emerald-600 uppercase mt-1">Munculkan di halaman depan</p>
                  </div>
                  <button 
                    type="button" 
                    onClick={() => setFormData({...formData, isActive: !formData.isActive})} 
                    className={`w-14 h-7 rounded-none relative transition-all ${formData.isActive ? 'bg-emerald-600' : 'bg-slate-300'}`}
                  >
                    <div className={`absolute top-1 w-5 h-5 bg-white transition-all ${formData.isActive ? 'left-8' : 'left-1'}`} />
                  </button>
                </div>
              </div>

              <div className="p-8 border-t border-slate-50 dark:border-emerald-900/10 bg-white dark:bg-emerald-950">
                 <button 
                  onClick={handleSubmit}
                  disabled={isSaving} 
                  className="w-full py-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-none font-black text-[10px] uppercase tracking-widest active:scale-[0.98] transition-all flex items-center justify-center gap-3 shadow-xl shadow-emerald-900/10 disabled:opacity-70"
                >
                  {isSaving ? <MaterialIcon name="refresh" className="animate-spin text-sm" /> : <MaterialIcon name="save" className="text-sm" />}
                  {isSaving ? 'Memproses...' : 'Simpan Layanan'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <MediaPicker isOpen={isPickerOpen} onClose={() => setIsPickerOpen(false)} onSelect={(url) => { setFormData(p => ({ ...p, icon: url })); setIsPickerOpen(false); }} />

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="fixed bottom-8 right-8 z-[110] bg-emerald-900 text-white px-6 py-4 rounded-none shadow-2xl flex items-center gap-3 border border-emerald-400/20">
            <span className="material-symbols-outlined text-emerald-400">check_circle</span>
            <span className="font-bold text-sm tracking-widest uppercase text-[10px]">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
