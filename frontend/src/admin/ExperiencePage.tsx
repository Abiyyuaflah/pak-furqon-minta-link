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
  category: string;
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
    title: '', client: '', category: '', year: new Date().getFullYear(), imageUrl: '', description: '', isHighlight: true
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
        title: '', client: '', category: '', year: new Date().getFullYear(), imageUrl: '', description: '', isHighlight: true
      });
    }
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setEditingProject(null);
    setFormData({
      title: '', client: '', category: '', year: new Date().getFullYear(), imageUrl: '', description: '', isHighlight: true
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
      <div className="flex justify-between items-center bg-white dark:bg-emerald-950/20 p-8 rounded-none border border-slate-100 dark:border-emerald-900/10 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-widest">Portfolio</h1>
          <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mt-1">Manajemen Dokumentasi Project & Pengalaman</p>
        </div>
        <div className="flex items-center gap-4">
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
              className="bg-white dark:bg-emerald-950/20 p-8 border-r border-b border-slate-100 dark:border-emerald-900/10 flex flex-col group cursor-pointer hover:bg-slate-50 dark:hover:bg-emerald-900/10 transition-colors relative overflow-hidden"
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
                  <span className={`w-1.5 h-1.5 rounded-none ${project.isActive ? 'bg-emerald-600 dark:bg-emerald-300' : 'bg-slate-300 dark:bg-slate-600'}`}></span>
                  <span className="text-[7px] font-black uppercase tracking-widest dark:text-slate-300">{project.isActive ? 'Aktif' : 'Hidden'}</span>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(project.id); }}
                  className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-rose-600 transition-all"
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
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeDrawer} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm cursor-pointer" />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="bg-white dark:bg-emerald-950 w-full max-w-2xl relative z-10 shadow-2xl flex flex-col h-full border-l border-white/5"
            >
              {/* Drawer Header */}
              <div className="px-8 py-6 border-b border-slate-50 dark:border-emerald-900/10 flex items-center justify-between sticky top-0 z-20 bg-white dark:bg-emerald-950">
                <div>
                  <h2 className="text-sm font-black text-slate-900 dark:text-white tracking-widest uppercase">{editingProject ? 'Edit Project' : 'Project Baru'}</h2>
                  <p className="text-[8px] font-black text-emerald-600 uppercase tracking-[0.2em] mt-1">Konfigurasi Dokumentasi</p>
                </div>
                <button onClick={closeDrawer} className="w-10 h-10 border border-slate-100 dark:border-emerald-900/30 flex items-center justify-center text-slate-400 hover:text-red-500 transition-all">
                  <MaterialIcon name="close" />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Judul Project</label>
                  <input required placeholder="Nama Project..." className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-5 py-4 text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/60 outline-none focus:border-emerald-600 transition-all" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Client / Instansi</label>
                    <input required placeholder="Nama Client..." className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-5 py-4 text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/60 outline-none focus:border-emerald-600 transition-all" value={formData.client} onChange={e => setFormData({ ...formData, client: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Tahun</label>
                    <input type="number" required className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-5 py-4 text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/60 outline-none focus:border-emerald-600 transition-all" value={formData.year} onChange={e => setFormData({ ...formData, year: parseInt(e.target.value) })} />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Kategori</label>
                  <input required placeholder="Contoh: Web Development" className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-5 py-4 text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/60 outline-none focus:border-emerald-600 transition-all" value={formData.category || ''} onChange={e => setFormData({ ...formData, category: e.target.value })} />
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Visual Utama (Gambar/Logo)</label>
                  <div className="relative">
                    <input required className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-5 py-4 text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/60 outline-none pr-14 focus:border-emerald-600 transition-all" value={formData.imageUrl || ''} onChange={e => setFormData({ ...formData, imageUrl: e.target.value })} />
                    <button type="button" onClick={() => setIsPickerOpen(true)} className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white transition-all shadow-sm active:scale-90">
                      <MaterialIcon name="image_search" className="text-lg" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Detail Project</label>
                  <div className="border border-slate-100 dark:border-emerald-900/20 focus-within:border-emerald-600 transition-all">
                    <TiptapEditor
                      content={formData.description || ''}
                      onChange={val => setFormData({ ...formData, description: val })}
                    />
                  </div>
                </div>

                <div className="p-6 bg-slate-50 dark:bg-emerald-900/5 border border-slate-100 dark:border-emerald-900/10 flex items-center justify-between">
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Visibilitas Publik</p>
                    <p className="text-[7px] font-bold text-emerald-600 uppercase mt-1">Tampilkan di portfolio utama</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, isActive: !formData.isActive })}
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
                  className="w-full py-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-none font-black text-[10px] uppercase tracking-widest active:scale-[0.98] transition-all flex items-center justify-center gap-3 shadow-xl shadow-emerald-900/10"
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
