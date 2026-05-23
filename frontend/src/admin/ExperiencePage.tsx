import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import MediaPicker from '../components/MediaPicker';
import TiptapEditor from '../components/TiptapEditor';
import { logActivity } from '../utils/activityLogger';

interface Project {
  id: string;
  title: string;
  client: string;
  year: number;
  description: string | null;
  imageUrl: string | null;
  isHighlight: boolean;
  isActive: boolean;
  category: string;
  isActive?: boolean;
}

// Material Icon Helper
const MaterialIcon = ({ name, className = "" }: { name: string, className?: string }) => (
  <span className={`material-symbols-outlined ${className}`}>{name}</span>
);

export default function ExperiencePage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [formData, setFormData] = useState<Partial<Project>>({
    title: '', client: '', category: '', year: new Date().getFullYear(), imageUrl: '', description: '', isHighlight: true, isActive: true
  });
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<number | 'All'>('All');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => { fetchProjects(); }, []);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const fetchProjects = async () => {
    try {
      setIsLoading(true);
      const res = await api.get('/projects');
      setProjects(res.data);
    } catch (error) {
      console.error('Failed to fetch projects:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const years = Array.from(new Set(projects.map(p => p.year))).sort((a, b) => b - a);
  const filteredProjects = selectedYear === 'All'
    ? projects
    : projects.filter(p => p.year === selectedYear);

  const openDrawer = (project: Project | null = null) => {
    if (project) {
      setEditingProject(project);
      setFormData(project);
    } else {
      setEditingProject(null);
      setFormData({
        title: '', client: '', category: '', year: new Date().getFullYear(), imageUrl: '', description: '', isHighlight: true, isActive: true
      });
    }
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setEditingProject(null);
    setFormData({
      title: '', client: '', category: '', year: new Date().getFullYear(), imageUrl: '', description: '', isHighlight: true, isActive: true
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (editingProject) {
        await api.put(`/projects/${editingProject.id}`, formData);
        setToast('✅ Project Berhasil Diperbarui');
        logActivity({
          action: 'Mengubah',
          actor: 'Administrator',
          target: formData.title || 'Project',
          section: 'Portofolio',
          page: 'Admin Panel',
          type: 'admin'
        });
      } else {
        await api.post('/projects', formData);
        setToast('✅ Project Baru Berhasil Dibuat');
        logActivity({
          action: 'Membuat',
          actor: 'Administrator',
          target: formData.title || 'Project Baru',
          section: 'Portofolio',
          page: 'Admin Panel',
          type: 'admin'
        });
      }
      fetchProjects();
      closeDrawer();
    } catch (error) {
      setToast('❌ Gagal Menyimpan');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Hapus project ini?')) {
      try {
        const targetTitle = projects.find(p => p.id === id)?.title || 'Project';
        await api.delete(`/projects/${id}`);
        setToast('🗑️ Project Dihapus');
        logActivity({
          action: 'Menghapus',
          actor: 'Administrator',
          target: targetTitle,
          section: 'Portofolio',
          page: 'Admin Panel',
          type: 'admin'
        });
        fetchProjects();
      } catch (error) {
        console.error('Failed to delete project:', error);
      }
    }
  };

  return (
    <div className="p-8 md:p-12 space-y-12 max-w-[1600px] mx-auto pb-20 font-body">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 bg-white dark:bg-emerald-900/10 p-4 lg:p-8 rounded-2xl emerald-glow border border-outline-variant/10">
        <div>
          <h1 className="text-2xl font-extrabold text-emerald-900 dark:text-white">Portfolio</h1>
          <p className="text-sm text-outline font-medium mt-1">Manajemen Dokumentasi Project & Pengalaman</p>
        </div>
        <div className="flex items-center gap-4 w-full sm:w-auto flex-wrap">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value === 'All' ? 'All' : parseInt(e.target.value))}
            className="bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 px-6 py-3 rounded-none font-black text-[10px] text-slate-700 dark:text-emerald-100 uppercase tracking-widest outline-none transition-all cursor-pointer dark:[&>option]:bg-emerald-900 dark:[&>option]:text-emerald-100"
          >
            <option value="All">Semua Tahun</option>
            {years.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>

          <button
            onClick={() => openDrawer()}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-none font-black text-[10px] flex items-center gap-2 shadow-lg shadow-emerald-900/20 active:scale-95 transition-all uppercase tracking-widest group"
          >
            <MaterialIcon name="add_circle" className="text-base group-hover:rotate-90 transition-transform" />
            Tambah Project
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 text-center opacity-20">
          <MaterialIcon name="refresh" className="animate-spin text-4xl" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-0 border-t border-l border-slate-100 dark:border-emerald-900/10">
          {filteredProjects.map((project, i) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white dark:bg-emerald-950/20 p-4 lg:p-8 border-r border-b border-slate-100 dark:border-emerald-900/10 flex flex-col group cursor-pointer hover:bg-slate-50 dark:hover:bg-emerald-900/10 transition-colors relative overflow-hidden"
              onClick={() => openDrawer(project)}
            >
              <div className="absolute top-0 left-0 w-1 h-0 bg-emerald-600 group-hover:h-full transition-all duration-300" />

              <div className="w-full h-40 bg-slate-50 dark:bg-emerald-900/5 rounded-none flex items-center justify-center p-6 mb-8 overflow-hidden">
                {project.imageUrl ? (
                  <img src={project.imageUrl} alt={project.title} className="max-h-full max-w-full object-contain grayscale group-hover:grayscale-0 transition-all duration-500" />
                ) : (
                  <MaterialIcon name="image" className="text-4xl text-slate-200" />
                )}
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-start gap-2">
                  <h3 className="font-black text-xs tracking-widest text-slate-900 dark:text-white uppercase group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors">{project.title}</h3>
                  <span className="text-[8px] font-black text-slate-400 bg-slate-100 dark:bg-emerald-900/20 px-1.5 py-0.5 rounded-none">{project.year}</span>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-[9px] font-black text-emerald-600 dark:!text-emerald-100 uppercase tracking-widest opacity-80">{project.client}</p>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-50 dark:border-emerald-900/5 flex justify-between items-center opacity-40 group-hover:opacity-100 transition-opacity">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${project.isActive ? 'bg-green-600 dark:bg-primary' : 'bg-gray-300 dark:bg-zinc-700'}`}></span>
                  <span className={`text-[10px] font-black uppercase tracking-widest ${project.isActive ? 'text-green-600 dark:text-primary' : 'text-gray-400 dark:text-zinc-600'}`}>{project.isActive ? 'Aktif' : 'Hidden'}</span>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(project.id); }}
                  className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-rose-600 transition-all relative z-20 cursor-pointer"
                >
                  <MaterialIcon name="delete" className="text-lg" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Side Panel Drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeDrawer} className="absolute inset-0 bg-black/60 backdrop-blur-md cursor-pointer" />
            
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="bg-white dark:bg-zinc-900 w-full sm:max-w-2xl relative z-10 shadow-2xl flex flex-col h-full border-l border-white/5"
            >
              {/* Drawer Header */}
              <div className="px-4 lg:px-8 py-4 lg:py-6 border-b border-slate-50 dark:border-zinc-800 flex items-center justify-between sticky top-0 z-20 bg-white dark:bg-zinc-900">
                <div>
                  <h2 className="text-sm font-black text-slate-900 dark:text-white tracking-widest uppercase">{editingProject ? 'Edit Project' : 'Project Baru'}</h2>
                  <p className="text-[8px] font-black text-emerald-600 uppercase tracking-[0.2em] mt-1">Konfigurasi Dokumentasi</p>
                </div>
                <button onClick={closeDrawer} className="w-10 h-10 border border-slate-100 dark:border-zinc-800 flex items-center justify-center text-slate-400 dark:text-zinc-500 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-all">
                  <MaterialIcon name="close" />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-8 custom-scrollbar">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-gray-500 dark:text-zinc-500">Judul Project</label>
                  <input required placeholder="Nama Project..." className="w-full px-4 py-3 rounded-xl outline-none transition-all text-sm font-medium bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:border-green-500 dark:focus:border-primary text-gray-900 dark:text-white" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-gray-500 dark:text-zinc-500">Client / Instansi</label>
                    <input required placeholder="Nama Client..." className="w-full px-4 py-3 rounded-xl outline-none transition-all text-sm font-medium bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:border-green-500 dark:focus:border-primary text-gray-900 dark:text-white" value={formData.client} onChange={e => setFormData({...formData, client: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-gray-500 dark:text-zinc-500">Tahun</label>
                    <input type="number" required className="w-full px-4 py-3 rounded-xl outline-none transition-all text-sm font-medium bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:border-green-500 dark:focus:border-primary text-gray-900 dark:text-white" value={formData.year} onChange={e => setFormData({...formData, year: parseInt(e.target.value)})} />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-gray-500 dark:text-zinc-500">Kategori</label>
                  <input required placeholder="Contoh: Web Development" className="w-full px-4 py-3 rounded-xl outline-none transition-all text-sm font-medium bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:border-green-500 dark:focus:border-primary text-gray-900 dark:text-white" value={formData.category || ''} onChange={e => setFormData({...formData, category: e.target.value})} />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-gray-500 dark:text-zinc-500">Visual Utama (Gambar/Logo)</label>
                  <div className="relative flex gap-2">
                    <input required className="w-full px-4 py-3 rounded-xl outline-none transition-all text-sm font-medium bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:border-green-500 dark:focus:border-primary text-gray-900 dark:text-white" value={formData.imageUrl || ''} onChange={e => setFormData({...formData, imageUrl: e.target.value})} />
                    <button type="button" onClick={() => setIsPickerOpen(true)} className="p-3 bg-green-50 dark:bg-zinc-700 text-green-700 dark:text-white rounded-xl hover:bg-green-700 dark:hover:bg-primary hover:text-white transition-all shadow-sm">
                      <MaterialIcon name="image" className="text-lg" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-gray-500 dark:text-zinc-500">Detail Project</label>
                  <div className="border border-gray-100 dark:border-zinc-800 focus-within:border-green-500 dark:focus-within:border-primary rounded-xl overflow-hidden transition-all">
                    <TiptapEditor 
                      content={formData.description || ''} 
                      onChange={val => setFormData({...formData, description: val})} 
                    />
                  </div>
                </div>

                <label className="flex items-center gap-3 py-2 cursor-pointer select-none">
                  <div className={`w-5 h-5 rounded-lg flex items-center justify-center transition-all ${formData.isActive ? 'bg-green-600 dark:bg-primary' : 'bg-gray-100 dark:bg-zinc-950'}`}>
                    {formData.isActive && <MaterialIcon name="check" className="text-white text-[12px]" />}
                  </div>
                  <input type="checkbox" className="hidden" checked={formData.isActive} onChange={e => setFormData({...formData, isActive: e.target.checked})} />
                  <span className="text-xs font-black uppercase tracking-widest text-gray-600 dark:text-zinc-500">Tampilkan di portfolio utama</span>
                </label>
              </div>

              <div className="p-4 lg:p-8 border-t border-slate-50 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                 <button 
                  onClick={handleSubmit}
                  disabled={isSaving} 
                  className="w-full py-4 bg-primary text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-green-400 dark:hover:bg-primary dark:hover:brightness-[1.3] transition-all active:scale-[0.98] flex items-center justify-center gap-3 shadow-xl"
                >
                  {isSaving ? <MaterialIcon name="refresh" className="animate-spin text-sm" /> : <MaterialIcon name="save" className="text-sm" />}
                  {isSaving ? 'Memproses...' : 'Simpan Project'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-8 right-8 z-[110] bg-emerald-900 text-white px-6 py-4 rounded-none shadow-2xl flex items-center gap-3 border border-emerald-400/20"
          >
            <MaterialIcon name="check_circle" className="text-emerald-400" />
            <span className="font-bold text-xs uppercase tracking-widest">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <MediaPicker
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onSelect={(url) => {
          setFormData(prev => ({ ...prev, imageUrl: url }));
          setIsPickerOpen(false);
        }}
      />
    </div>
  );
}
