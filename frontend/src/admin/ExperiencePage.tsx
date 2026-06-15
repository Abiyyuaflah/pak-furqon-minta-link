import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { clientService, Client } from '../services/client';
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
}

const MaterialIcon = ({ name, className = "" }: { name: string, className?: string }) => (
  <span className={`material-symbols-outlined ${className}`}>{name}</span>
);

export default function ExperiencePage() {
  const [activeTab, setActiveTab] = useState<'projects' | 'clients'>('projects');
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  const [projectFormData, setProjectFormData] = useState<Partial<Project>>({
    title: '', client: '', category: '', year: new Date().getFullYear(), imageUrl: '', description: '', isHighlight: true, isActive: true
  });
  const [clientFormData, setClientFormData] = useState<Partial<Client>>({
    name: '', category: '', logo: '', isActive: true
  });

  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<'project' | 'client'>('project');
  const [toast, setToast] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<number | 'All'>('All');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [projRes, clientRes] = await Promise.all([
        api.get('/projects'),
        clientService.getAll()
      ]);
      setProjects(projRes.data);
      setClients(clientRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const years = Array.from(new Set(projects.map(p => p.year))).sort((a, b) => b - a);
  const filteredProjects = selectedYear === 'All'
    ? projects
    : projects.filter(p => p.year === selectedYear);

  // Project Handlers
  const openProjectDrawer = (project: Project | null = null) => {
    if (project) {
      setEditingProject(project);
      setProjectFormData(project);
    } else {
      setEditingProject(null);
      setProjectFormData({
        title: '', client: '', category: '', year: new Date().getFullYear(), imageUrl: '', description: '', isHighlight: true, isActive: true
      });
    }
    setIsDrawerOpen(true);
  };

  const closeProjectDrawer = () => {
    setIsDrawerOpen(false);
    setEditingProject(null);
  };

  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (editingProject) {
        await api.put(`/projects/${editingProject.id}`, projectFormData);
        setToast('✅ Portofolio Berhasil Diperbarui');
        logActivity({ action: 'Mengubah', actor: 'Administrator', target: projectFormData.title || 'Project', section: 'Portofolio', page: 'Admin Panel', type: 'admin' });
      } else {
        await api.post('/projects', projectFormData);
        setToast('✅ Portofolio Baru Berhasil Dibuat');
        logActivity({ action: 'Membuat', actor: 'Administrator', target: projectFormData.title || 'Project Baru', section: 'Portofolio', page: 'Admin Panel', type: 'admin' });
      }
      fetchData();
      closeProjectDrawer();
    } catch (error) {
      setToast('❌ Gagal Menyimpan');
    } finally {
      setIsSaving(false);
    }
  };

  const handleProjectDelete = async (id: string) => {
    if (window.confirm('Hapus portofolio ini?')) {
      try {
        const targetTitle = projects.find(p => p.id === id)?.title || 'Project';
        await api.delete(`/projects/${id}`);
        setToast('🗑️ Portofolio Dihapus');
        logActivity({ action: 'Menghapus', actor: 'Administrator', target: targetTitle, section: 'Portofolio', page: 'Admin Panel', type: 'admin' });
        fetchData();
      } catch (error) {
        console.error('Failed to delete project:', error);
      }
    }
  };

  // Client Handlers
  const openClientModal = (client: Client | null = null) => {
    if (client) {
      setEditingClient(client);
      setClientFormData(client);
    } else {
      setEditingClient(null);
      setClientFormData({ name: '', category: '', logo: '', isActive: true });
    }
    setIsClientModalOpen(true);
  };

  const handleClientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (editingClient) {
        await clientService.update(editingClient.id, clientFormData);
        setToast('✅ Klien Berhasil Diperbarui');
        logActivity({ action: 'Mengubah', actor: 'Administrator', target: clientFormData.name || 'Klien', section: 'Klien Kami', page: 'Admin Panel', type: 'admin' });
      } else {
        await clientService.create(clientFormData as { name: string; category: string; logo: string });
        setToast('✅ Klien Baru Berhasil Ditambahkan');
        logActivity({ action: 'Membuat', actor: 'Administrator', target: clientFormData.name || 'Klien Baru', section: 'Klien Kami', page: 'Admin Panel', type: 'admin' });
      }
      fetchData();
      setIsClientModalOpen(false);
    } catch (error) {
      setToast('❌ Gagal Menyimpan Klien');
    } finally {
      setIsSaving(false);
    }
  };

  const handleClientDelete = async (id: string) => {
    if (window.confirm('Hapus klien ini?')) {
      try {
        const targetName = clients.find(c => c.id === id)?.name || 'Klien';
        await clientService.delete(id);
        setToast('🗑️ Klien Dihapus');
        logActivity({ action: 'Menghapus', actor: 'Administrator', target: targetName, section: 'Klien Kami', page: 'Admin Panel', type: 'admin' });
        fetchData();
      } catch (error) {
        console.error('Failed to delete client:', error);
      }
    }
  };

  return (
    <div className="p-8 md:p-12 space-y-8 max-w-[1600px] mx-auto pb-20 font-body">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white dark:bg-[#064e3b]/20 p-8 rounded-3xl border border-slate-200 dark:border-emerald-900/20 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Portofolio & Klien</h1>
          <p className="text-xs text-slate-500 dark:text-emerald-100/50 font-bold mt-1 uppercase tracking-widest">Manajemen Pengalaman dan Partner Bisnis</p>
        </div>
        
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-emerald-900/20 p-1.5 rounded-2xl">
          <button 
            onClick={() => setActiveTab('projects')}
            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'projects' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-400 dark:text-emerald-100/30 hover:text-emerald-600'}`}
          >
            Proyek
          </button>
          <button 
            onClick={() => setActiveTab('clients')}
            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'clients' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-400 dark:text-emerald-100/30 hover:text-emerald-600'}`}
          >
            Klien & Logo
          </button>
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4 w-full sm:w-auto">
          {activeTab === 'projects' && (
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value === 'All' ? 'All' : parseInt(e.target.value))}
              className="bg-white dark:bg-[#064e3b]/20 border border-slate-200 dark:border-emerald-900/20 px-6 py-3 rounded-2xl font-black text-[10px] text-slate-900 dark:text-white uppercase tracking-widest outline-none transition-all cursor-pointer"
            >
              <option value="All">Semua Tahun</option>
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          )}
        </div>

        <button
          onClick={() => activeTab === 'projects' ? openProjectDrawer() : openClientModal()}
          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-2xl font-black text-[10px] flex items-center justify-center gap-3 shadow-xl shadow-emerald-600/10 active:scale-95 transition-all uppercase tracking-widest"
        >
          <MaterialIcon name="add_circle" className="text-lg" />
          {activeTab === 'projects' ? 'Tambah Proyek' : 'Tambah Klien'}
        </button>
      </div>

      {isLoading ? (
        <div className="py-20 text-center opacity-20">
          <MaterialIcon name="refresh" className="animate-spin text-4xl" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {activeTab === 'projects' ? (
            filteredProjects.map((project, i) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white dark:bg-[#064e3b]/10 p-6 rounded-3xl border border-slate-200 dark:border-emerald-900/20 flex flex-col group cursor-pointer hover:border-emerald-500/50 transition-all relative overflow-hidden shadow-sm"
                onClick={() => openProjectDrawer(project)}
              >
                <div className="w-full h-44 bg-slate-50 dark:bg-emerald-900/5 rounded-2xl flex items-center justify-center p-6 mb-6 overflow-hidden">
                  {project.imageUrl ? (
                    <img src={project.imageUrl} alt={project.title} className="max-h-full max-w-full object-contain grayscale group-hover:grayscale-0 transition-all duration-500" />
                  ) : (
                    <MaterialIcon name="image" className="text-4xl text-slate-200" />
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="font-black text-sm tracking-tight text-slate-900 dark:text-white uppercase leading-tight group-hover:text-emerald-600 transition-colors line-clamp-2">{project.title}</h3>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">{project.client}</p>
                    <span className="text-[9px] font-black text-slate-400 bg-slate-100 dark:bg-emerald-900/40 px-2 py-1 rounded-lg">{project.year}</span>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-slate-100 dark:border-emerald-900/10 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${project.isActive ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">{project.isActive ? 'Tampil' : 'Draft'}</span>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleProjectDelete(project.id); }}
                    className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-rose-500 transition-all"
                  >
                    <MaterialIcon name="delete" className="text-lg" />
                  </button>
                </div>
              </motion.div>
            ))
          ) : (
            clients.map((client, i) => (
              <motion.div
                key={client.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white dark:bg-[#064e3b]/10 p-6 rounded-3xl border border-slate-200 dark:border-emerald-900/20 flex flex-col group cursor-pointer hover:border-emerald-500/50 transition-all relative overflow-hidden shadow-sm text-center"
                onClick={() => openClientModal(client)}
              >
                <div className="w-full h-32 flex items-center justify-center p-6 mb-4 bg-slate-50 dark:bg-emerald-900/5 rounded-2xl">
                  <img src={client.logo} alt={client.name} className="max-h-full max-w-full object-contain grayscale group-hover:grayscale-0 transition-all duration-500" />
                </div>
                <h3 className="font-black text-[10px] tracking-widest text-slate-900 dark:text-white uppercase truncate">{client.name}</h3>
                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1">{client.category}</p>
                
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all">
                   <button
                    onClick={(e) => { e.stopPropagation(); handleClientDelete(client.id); }}
                    className="w-8 h-8 bg-rose-50 text-rose-500 rounded-xl flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all"
                  >
                    <MaterialIcon name="delete" className="text-sm" />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* Project Drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeProjectDrawer} className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm cursor-pointer" />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} className="bg-white dark:bg-[#022c22] w-full sm:max-w-2xl relative z-10 shadow-2xl flex flex-col h-full border-l border-white/5">
              <div className="px-8 py-6 border-b border-slate-100 dark:border-emerald-900/20 flex items-center justify-between bg-white/80 dark:bg-[#022c22]/80 backdrop-blur-xl sticky top-0 z-20">
                <div>
                  <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight uppercase">{editingProject ? 'Edit Proyek' : 'Proyek Baru'}</h2>
                  <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest mt-1">Konfigurasi Dokumentasi</p>
                </div>
                <button onClick={closeProjectDrawer} className="w-10 h-10 rounded-2xl border border-slate-100 dark:border-emerald-900/20 flex items-center justify-center text-slate-400 hover:bg-slate-50 transition-all">
                  <MaterialIcon name="close" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-emerald-100/30">Judul Proyek</label>
                  <input required className="w-full px-6 py-4 rounded-2xl outline-none bg-slate-50 dark:bg-emerald-900/10 border border-slate-200 dark:border-emerald-900/20 focus:border-emerald-500 text-sm font-bold text-slate-900 dark:text-white transition-all" value={projectFormData.title} onChange={e => setProjectFormData({...projectFormData, title: e.target.value})} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-emerald-100/30">Client / Instansi</label>
                    <input required className="w-full px-6 py-4 rounded-2xl outline-none bg-slate-50 dark:bg-emerald-900/10 border border-slate-200 dark:border-emerald-900/20 focus:border-emerald-500 text-sm font-bold text-slate-900 dark:text-white transition-all" value={projectFormData.client} onChange={e => setProjectFormData({...projectFormData, client: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-emerald-100/30">Tahun</label>
                    <input type="number" required className="w-full px-6 py-4 rounded-2xl outline-none bg-slate-50 dark:bg-emerald-900/10 border border-slate-200 dark:border-emerald-900/20 focus:border-emerald-500 text-sm font-bold text-slate-900 dark:text-white transition-all" value={projectFormData.year} onChange={e => setProjectFormData({...projectFormData, year: parseInt(e.target.value)})} />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-emerald-100/30">Visual Utama</label>
                  <div className="flex gap-2">
                    <input className="flex-1 px-6 py-4 rounded-2xl outline-none bg-slate-50 dark:bg-emerald-900/10 border border-slate-200 dark:border-emerald-900/20 text-sm font-bold text-slate-900 dark:text-white transition-all" value={projectFormData.imageUrl || ''} onChange={e => setProjectFormData({...projectFormData, imageUrl: e.target.value})} />
                    <button onClick={() => { setPickerTarget('project'); setIsPickerOpen(true); }} className="px-6 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-2xl border border-emerald-100 dark:border-emerald-900/30"><MaterialIcon name="image" /></button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-emerald-100/30">Detail Proyek</label>
                  <div className="rounded-2xl border border-slate-200 dark:border-emerald-900/20 overflow-hidden bg-white dark:bg-emerald-900/10">
                    <TiptapEditor content={projectFormData.description || ''} onChange={val => setProjectFormData({...projectFormData, description: val})} />
                  </div>
                </div>

                <label className="flex items-center gap-4 cursor-pointer">
                  <input type="checkbox" checked={projectFormData.isActive} onChange={e => setProjectFormData({...projectFormData, isActive: e.target.checked})} className="w-6 h-6 rounded-xl accent-emerald-600" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Tampilkan di website</span>
                </label>
              </div>

              <div className="p-8 border-t border-slate-100 dark:border-emerald-900/20">
                <button onClick={handleProjectSubmit} disabled={isSaving} className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-700 shadow-xl shadow-emerald-600/20 transition-all flex items-center justify-center gap-3">
                  {isSaving ? <MaterialIcon name="refresh" className="animate-spin" /> : <MaterialIcon name="save" />}
                  {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Client Modal */}
      <AnimatePresence>
        {isClientModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsClientModalOpen(false)} className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" />
             <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white dark:bg-[#022c22] w-full max-w-lg relative z-10 rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/5 p-10">
                <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight mb-8 text-center">{editingClient ? 'Edit Klien' : 'Tambah Klien'}</h3>
                
                <form onSubmit={handleClientSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Nama Instansi</label>
                    <input required className="w-full px-6 py-4 rounded-2xl outline-none bg-slate-50 dark:bg-emerald-900/10 border border-slate-200 dark:border-emerald-900/20 text-sm font-bold text-slate-900 dark:text-white" value={clientFormData.name} onChange={e => setClientFormData({...clientFormData, name: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Logo URL</label>
                    <div className="flex gap-2">
                      <input required className="flex-1 px-6 py-4 rounded-2xl outline-none bg-slate-50 dark:bg-emerald-900/10 border border-slate-200 dark:border-emerald-900/20 text-sm font-bold text-slate-900 dark:text-white" value={clientFormData.logo || ''} onChange={e => setClientFormData({...clientFormData, logo: e.target.value})} />
                      <button type="button" onClick={() => { setPickerTarget('client'); setIsPickerOpen(true); }} className="px-6 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-2xl border border-emerald-100 dark:border-emerald-900/30"><MaterialIcon name="image" /></button>
                    </div>
                  </div>
                  <div className="pt-6 flex gap-3">
                    <button type="button" onClick={() => setIsClientModalOpen(false)} className="flex-1 py-4 text-xs font-black uppercase tracking-widest text-slate-400">Batal</button>
                    <button type="submit" disabled={isSaving} className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-600/20">{isSaving ? '...' : 'Simpan'}</button>
                  </div>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      <MediaPicker 
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onSelect={(url) => {
          if (pickerTarget === 'project') setProjectFormData(p => ({ ...p, imageUrl: url }));
          else setClientFormData(c => ({ ...c, logo: url }));
          setIsPickerOpen(false);
        }}
      />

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
