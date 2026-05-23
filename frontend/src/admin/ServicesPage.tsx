import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import MediaPicker from '../components/MediaPicker';
import TiptapEditor from '../components/TiptapEditor';

interface Service {
  id: string;
  title: string;
  shortDescription: string;
  description: string;
  fullDescription?: string;
  icon: string | null;
  isActive: boolean;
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
        setToast('Disimpan');
      } else {
        await api.post('/services', formData);
        setToast('Berhasil');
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
        await api.delete(`/services/${id}`);
        setToast('Dihapus');
        fetchServices();
      } catch (error) {
        console.error('Failed to delete service:', error);
      }
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-20 font-body">
      {/* Clean mockup-style header */}
      <div className="flex justify-between items-center px-2">
        <h1 className="text-lg font-black text-slate-800 dark:text-white tracking-widest uppercase">Layanan</h1>
        <button 
          onClick={() => openDrawer()} 
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 text-[10px] font-black uppercase tracking-widest active:scale-95 transition-all flex items-center gap-2 shadow-lg shadow-emerald-900/5"
        >
          <MaterialIcon name="add" className="text-sm" />
          Tambah Baru
        </button>
      </div>

      {/* Grid container with custom thin border */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-0 border-t border-l border-slate-100 dark:border-emerald-900/10 bg-white dark:bg-transparent">
        {isLoading ? (
          <div className="col-span-full py-32 text-center opacity-25">
            <MaterialIcon name="refresh" className="animate-spin text-4xl text-emerald-600" />
          </div>
        ) : services.map((service, i) => (
          <motion.div 
            key={service.id} 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            transition={{ delay: i * 0.04 }}
            className="bg-white dark:bg-emerald-950/20 p-8 border-r border-b border-slate-100 dark:border-emerald-900/10 flex flex-col group cursor-pointer hover:bg-slate-50/50 dark:hover:bg-emerald-900/10 transition-all duration-300 relative overflow-hidden"
            onClick={() => openDrawer(service)}
          >
            {/* Top row: Icon box and Delete button */}
            <div className="flex justify-between items-start mb-8">
              <div className="w-11 h-11 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center border border-emerald-100/50 dark:border-emerald-900/40">
                {(service.icon?.startsWith('http') || service.icon?.startsWith('/')) ? (
                  <img src={service.icon} alt="" className="w-6 h-6 object-contain" />
                ) : (
                  <MaterialIcon name={service.icon || 'analytics'} className="text-lg text-emerald-600 dark:text-emerald-400" />
                )}
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); handleDelete(service.id); }} 
                className="opacity-0 group-hover:opacity-100 w-8 h-8 flex items-center justify-center text-slate-300 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all"
                title="Hapus Layanan"
              >
                <MaterialIcon name="delete" className="text-sm" />
              </button>
            </div>
             
            {/* Service Title */}
            <h3 className="font-bold text-sm tracking-wide text-slate-800 dark:text-white uppercase mb-2 group-hover:text-emerald-600 transition-colors">
              {service.title}
            </h3>

            {/* Service Description */}
            <div 
              className="text-xs font-medium leading-relaxed text-slate-400 dark:text-emerald-100/40 line-clamp-3 mb-8"
              dangerouslySetInnerHTML={{ __html: service.description }}
            />
             
            {/* Bottom Row status and arrow */}
            <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-50 dark:border-emerald-900/5">
              <div className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${service.isActive ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                <span className="text-[10px] font-bold text-slate-400 dark:text-emerald-100/30 uppercase tracking-widest">
                  {service.isActive ? 'AKTIF' : 'HIDDEN'}
                </span>
              </div>
              <MaterialIcon name="arrow_forward" className="text-sm text-slate-300 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {isDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeDrawer} className="absolute inset-0 bg-black/60 backdrop-blur-md" />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }} className="bg-white dark:bg-zinc-900 w-full max-w-2xl relative z-10 shadow-2xl flex flex-col h-full border-l border-white/5">
              <div className="px-8 py-6 border-b border-slate-50 dark:border-zinc-800 flex items-center justify-between sticky top-0 z-20 bg-white dark:bg-zinc-900">
                <div>
                  <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-widest uppercase">{editingService ? 'Edit Layanan' : 'Layanan Baru'}</h2>
                  <p className="text-[8px] font-black text-gray-500 dark:text-zinc-500 uppercase tracking-[0.2em] mt-1">Konfigurasi Kapabilitas</p>
                </div>
                <button onClick={closeDrawer} className="w-8 h-8 border border-slate-100 dark:border-zinc-800 flex items-center justify-center text-slate-400 dark:text-zinc-500 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-all"><MaterialIcon name="close" /></button>
              </div>
              <form id="service-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 dark:text-emerald-100/50 uppercase tracking-widest">Nama Layanan</label>
                  <input required placeholder="Contoh: Strategi Pemasaran Digital" className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-5 py-4 text-xs font-bold outline-none focus:border-emerald-600 transition-all dark:text-white" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 dark:text-emerald-100/50 uppercase tracking-widest">Ikon / Visual</label>
                  <div className="relative group">
                    <input required className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-5 py-4 text-xs font-bold outline-none pr-14 focus:border-emerald-600 transition-all dark:text-white" placeholder="analytics" value={formData.icon || ''} onChange={e => setFormData({...formData, icon: e.target.value})} />
                    <button type="button" onClick={() => setIsPickerOpen(true)} className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white transition-all shadow-sm active:scale-90">
                      <MaterialIcon name="image_search" className="text-lg" />
                    </button>
                  </div>
                  <p className="text-[7px] font-bold text-slate-300 dark:text-emerald-100/20 uppercase tracking-wider">Gunakan nama Material Icon (e.g. 'monitoring') atau pilih file media.</p>
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 dark:text-emerald-100/50 uppercase tracking-widest">Detail Deskripsi</label>
                  <div className="border border-slate-100 dark:border-emerald-900/20 focus-within:border-emerald-600 transition-all">
                    <TiptapEditor 
                      content={formData.fullDescription || ''} 
                      onChange={val => setFormData({...formData, fullDescription: val})} 
                    />
                  </div>
                </div>
                <div className="p-6 bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                  <p className="text-[9px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest">Status Aktif</p>
                  <button type="button" onClick={() => setFormData({...formData, isActive: !formData.isActive})} className={`w-12 h-6 rounded-full relative transition-all ${formData.isActive ? 'bg-emerald-600' : 'bg-slate-200 dark:bg-slate-600'}`}><div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${formData.isActive ? 'left-7' : 'left-1'}`} /></button>
                </div>
              </form>
              <div className="p-8 border-t border-slate-50 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                 <button type="submit" form="service-form" disabled={isSaving} className="w-full py-4 bg-primary text-zinc-950 rounded-xl font-bold text-[10px] uppercase tracking-widest active:scale-95 transition-all hover:bg-green-700 dark:hover:bg-emerald-400 hover:scale-105">Simpan Data</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <MediaPicker isOpen={isPickerOpen} onClose={() => setIsPickerOpen(false)} onSelect={(url) => { setFormData(p => ({ ...p, icon: url })); setIsPickerOpen(false); }} />
    </div>
  );
}
