import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { clientService, Client } from '../services/client';
import MediaPicker from '../components/MediaPicker';
import TiptapEditor from '../components/TiptapEditor';
import { logActivity } from '../utils/activityLogger';

interface Project {
  id: string; title: string; client: string; year: number;
  description: string | null; imageUrl: string | null;
  isHighlight: boolean; isActive: boolean; category: string;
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

  useEffect(() => { fetchData(); }, []);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(null), 3000); return () => clearTimeout(t); } }, [toast]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [projRes, clientRes] = await Promise.all([api.get('/projects'), clientService.getAll()]);
      setProjects(projRes.data); setClients(clientRes.data);
    } catch { console.error('Failed to fetch data'); }
    finally { setIsLoading(false); }
  };

  const years = Array.from(new Set(projects.map(p => p.year))).sort((a, b) => b - a);
  const filteredProjects = selectedYear === 'All' ? projects : projects.filter(p => p.year === selectedYear);

  const openProjectDrawer = (project: Project | null = null) => {
    if (project) { setEditingProject(project); setProjectFormData(project); }
    else { setEditingProject(null); setProjectFormData({ title: '', client: '', category: '', year: new Date().getFullYear(), imageUrl: '', description: '', isHighlight: true, isActive: true }); }
    setIsDrawerOpen(true);
  };

  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setIsSaving(true);
    try {
      if (editingProject) {
        await api.put(`/projects/${editingProject.id}`, projectFormData);
        setToast('Portofolio Diperbarui');
        logActivity({ action: 'Mengubah', actor: 'Administrator', target: projectFormData.title || 'Project', section: 'Portofolio', page: 'Admin Panel', type: 'admin' });
      } else {
        await api.post('/projects', projectFormData);
        setToast('Portofolio Berhasil Dibuat');
        logActivity({ action: 'Membuat', actor: 'Administrator', target: projectFormData.title || 'Project Baru', section: 'Portofolio', page: 'Admin Panel', type: 'admin' });
      }
      fetchData(); setIsDrawerOpen(false);
    } catch { setToast('Gagal Menyimpan'); }
    finally { setIsSaving(false); }
  };

  const handleProjectDelete = async (id: string) => {
    if (!window.confirm('Hapus portofolio ini?')) return;
    try {
      const targetTitle = projects.find(p => p.id === id)?.title || 'Project';
      await api.delete(`/projects/${id}`);
      setToast('Portofolio Dihapus');
      logActivity({ action: 'Menghapus', actor: 'Administrator', target: targetTitle, section: 'Portofolio', page: 'Admin Panel', type: 'admin' });
      fetchData();
    } catch { console.error('Failed to delete project'); }
  };

  const openClientModal = (client: Client | null = null) => {
    if (client) { setEditingClient(client); setClientFormData(client); }
    else { setEditingClient(null); setClientFormData({ name: '', category: '', logo: '', isActive: true }); }
    setIsClientModalOpen(true);
  };

  const handleClientSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setIsSaving(true);
    try {
      if (editingClient) {
        await clientService.update(editingClient.id, clientFormData);
        setToast('Klien Diperbarui');
        logActivity({ action: 'Mengubah', actor: 'Administrator', target: clientFormData.name || 'Klien', section: 'Klien Kami', page: 'Admin Panel', type: 'admin' });
      } else {
        await clientService.create(clientFormData as any);
        setToast('Klien Berhasil Ditambahkan');
        logActivity({ action: 'Membuat', actor: 'Administrator', target: clientFormData.name || 'Klien Baru', section: 'Klien Kami', page: 'Admin Panel', type: 'admin' });
      }
      fetchData(); setIsClientModalOpen(false);
    } catch { setToast('Gagal Menyimpan Klien'); }
    finally { setIsSaving(false); }
  };

  const handleClientDelete = async (id: string) => {
    if (!window.confirm('Hapus klien ini?')) return;
    try {
      const targetName = clients.find(c => c.id === id)?.name || 'Klien';
      await clientService.delete(id);
      setToast('Klien Dihapus');
      logActivity({ action: 'Menghapus', actor: 'Administrator', target: targetName, section: 'Klien Kami', page: 'Admin Panel', type: 'admin' });
      fetchData();
    } catch { console.error('Failed to delete client'); }
  };

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-20 font-body">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white dark:bg-brand-900/40 p-8 rounded-3xl border border-slate-200 dark:border-brand-800/40 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Portofolio & Klien</h1>
          <p className="text-sm text-slate-500 dark:text-brand-400 font-medium mt-1">Manajemen Pengalaman dan Rekan Bisnis Wahana Data Utama</p>
        </div>
        
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-brand-800 p-1.5 rounded-2xl">
          <button onClick={() => setActiveTab('projects')} className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'projects' ? 'bg-brand-600 text-white shadow-md' : 'text-slate-500 dark:text-brand-400 hover:text-brand-600'}`}>Proyek</button>
          <button onClick={() => setActiveTab('clients')} className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'clients' ? 'bg-brand-600 text-white shadow-md' : 'text-slate-500 dark:text-brand-400 hover:text-brand-600'}`}>Klien</button>
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {activeTab === 'projects' && (
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value === 'All' ? 'All' : parseInt(e.target.value))}
              className="admin-input py-2.5 pr-10 appearance-none bg-slate-50/50"
            >
              <option value="All">Semua Tahun</option>
              {years.map(year => <option key={year} value={year}>{year}</option>)}
            </select>
          )}
        </div>

        <button
          onClick={() => activeTab === 'projects' ? openProjectDrawer() : openClientModal()}
          className="admin-btn-primary flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          <MaterialIcon name="add_circle" className="text-lg" />
          {activeTab === 'projects' ? 'Tambah Proyek' : 'Tambah Klien'}
        </button>
      </div>

      {isLoading ? (
        <div className="py-20 text-center opacity-20"><MaterialIcon name="refresh" className="animate-spin text-4xl" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {activeTab === 'projects' ? (
            filteredProjects.map((project, i) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="admin-card group cursor-pointer hover:border-brand-500/50 transition-all relative flex flex-col"
                onClick={() => openProjectDrawer(project)}
              >
                <div className="w-full h-48 bg-slate-50 dark:bg-brand-950/40 p-8 flex items-center justify-center relative overflow-hidden">
                  {project.imageUrl ? (
                    <img src={project.imageUrl} alt="" className="max-h-full max-w-full object-contain transition-transform duration-700 group-hover:scale-110" />
                  ) : (
                    <MaterialIcon name="image" className="text-4xl text-slate-200 dark:text-brand-900" />
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="font-bold text-sm tracking-tight text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors line-clamp-2 uppercase leading-snug">{project.title}</h3>
                  <div className="flex items-center justify-between mt-3">
                    <p className="text-[10px] font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider">{project.client}</p>
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-50 dark:bg-brand-800 px-2 py-1 rounded-lg border border-slate-100 dark:border-brand-700">{project.year}</span>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-50 dark:border-brand-800/40 flex justify-between items-center opacity-60 group-hover:opacity-100">
                    <div className="flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full ${project.isActive ? 'bg-brand-500' : 'bg-slate-300'}`} />
                      <span className="text-[10px] font-bold text-slate-400 dark:text-brand-500 uppercase tracking-wider">{project.isActive ? 'Tampil' : 'Draft'}</span>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); handleProjectDelete(project.id); }} className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-rose-500 transition-all"><MaterialIcon name="delete" className="text-lg" /></button>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            clients.map((client, i) => (
              <motion.div
                key={client.id}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="admin-card group cursor-pointer hover:border-brand-500/50 transition-all p-6 text-center relative"
                onClick={() => openClientModal(client)}
              >
                <div className="w-full h-28 flex items-center justify-center p-4 mb-4 bg-slate-50 dark:bg-brand-950/40 rounded-2xl border border-slate-100 dark:border-brand-800/40">
                  <img src={client.logo} alt="" className="max-h-full max-w-full object-contain grayscale group-hover:grayscale-0 transition-all duration-500" />
                </div>
                <h3 className="font-bold text-xs tracking-tight text-slate-900 dark:text-white uppercase truncate">{client.name}</h3>
                <p className="text-[10px] font-medium text-slate-400 dark:text-brand-500 uppercase tracking-wider mt-1">{client.category}</p>
                <button onClick={(e) => { e.stopPropagation(); handleClientDelete(client.id); }} className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 w-8 h-8 bg-rose-50 dark:bg-rose-500/10 text-rose-500 rounded-lg flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all shadow-sm"><MaterialIcon name="delete" className="text-base" /></button>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* Project Drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsDrawerOpen(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm cursor-pointer" />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }} className="bg-white dark:bg-brand-900 w-full sm:max-w-2xl relative z-10 shadow-2xl flex flex-col h-full border-l border-slate-200 dark:border-brand-800">
              <div className="px-8 py-6 border-b border-slate-100 dark:border-brand-800/40 flex items-center justify-between bg-white/80 dark:bg-brand-900/80 backdrop-blur-md sticky top-0 z-20">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight uppercase">{editingProject ? 'Edit Proyek' : 'Proyek Baru'}</h2>
                  <p className="text-[10px] font-bold text-brand-600 dark:text-brand-400 uppercase tracking-widest mt-0.5">Konfigurasi Dokumentasi Proyek</p>
                </div>
                <button onClick={() => setIsDrawerOpen(false)} className="p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-brand-800 transition-all"><MaterialIcon name="close" className="text-2xl" /></button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Judul Proyek</label>
                  <input required className="admin-input" placeholder="Masukkan judul proyek..." value={projectFormData.title} onChange={e => setProjectFormData({...projectFormData, title: e.target.value})} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Client / Instansi</label>
                    <input required className="admin-input" placeholder="Nama klien..." value={projectFormData.client} onChange={e => setProjectFormData({...projectFormData, client: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Tahun</label>
                    <input type="number" required className="admin-input" value={projectFormData.year} onChange={e => setProjectFormData({...projectFormData, year: parseInt(e.target.value)})} />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Visual Utama (URL Gambar)</label>
                  <div className="flex gap-2">
                    <input className="admin-input flex-1" placeholder="https://..." value={projectFormData.imageUrl || ''} onChange={e => setProjectFormData({...projectFormData, imageUrl: e.target.value})} />
                    <button onClick={() => { setPickerTarget('project'); setIsPickerOpen(true); }} className="p-3 bg-brand-50 dark:bg-brand-800 text-brand-600 dark:text-brand-400 rounded-xl border border-brand-100 dark:border-brand-700 hover:bg-brand-100 transition-all"><MaterialIcon name="image" /></button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Detail Proyek</label>
                  <div className="rounded-2xl border border-slate-200 dark:border-brand-800 shadow-sm overflow-hidden bg-white dark:bg-brand-950/50">
                    <TiptapEditor content={projectFormData.description || ''} onChange={val => setProjectFormData({...projectFormData, description: val})} />
                  </div>
                </div>

                <label className="flex items-center gap-3 cursor-pointer p-1 group">
                  <input type="checkbox" checked={projectFormData.isActive} onChange={e => setProjectFormData({...projectFormData, isActive: e.target.checked})} className="w-5 h-5 rounded-lg accent-brand-600 cursor-pointer" />
                  <span className="text-xs font-bold text-slate-600 dark:text-brand-300 uppercase tracking-wider group-hover:text-brand-600 transition-colors">Tampilkan di website</span>
                </label>
              </div>

              <div className="p-8 border-t border-slate-100 dark:border-brand-800/40 bg-slate-50/50 dark:bg-brand-950/30">
                <button onClick={handleProjectSubmit} disabled={isSaving} className="w-full admin-btn-primary flex items-center justify-center gap-3 py-4 text-base">
                  {isSaving ? <MaterialIcon name="refresh" className="animate-spin text-xl" /> : <MaterialIcon name="save" className="text-xl" />}
                  <span>{isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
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
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsClientModalOpen(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
             <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-white dark:bg-brand-900 w-full max-w-lg relative z-10 rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-brand-800">
                <div className="p-6 border-b border-slate-100 dark:border-brand-800/40">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight uppercase text-center">{editingClient ? 'Edit Klien' : 'Tambah Klien Baru'}</h3>
                </div>
                
                <form onSubmit={handleClientSubmit} className="p-8 space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Nama Instansi</label>
                    <input required className="admin-input" placeholder="Masukkan nama instansi..." value={clientFormData.name} onChange={e => setClientFormData({...clientFormData, name: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Logo URL</label>
                    <div className="flex gap-2">
                      <input required className="admin-input flex-1" placeholder="https://..." value={clientFormData.logo || ''} onChange={e => setClientFormData({...clientFormData, logo: e.target.value})} />
                      <button type="button" onClick={() => { setPickerTarget('client'); setIsPickerOpen(true); }} className="p-3 bg-brand-50 dark:bg-brand-800 text-brand-600 dark:text-brand-400 rounded-xl border border-brand-100 dark:border-brand-700 hover:bg-brand-100 transition-all"><MaterialIcon name="image" /></button>
                    </div>
                  </div>
                  <div className="pt-4 flex gap-3">
                    <button type="button" onClick={() => setIsClientModalOpen(false)} className="flex-1 py-3 text-sm font-bold text-slate-500 dark:text-brand-300 hover:bg-slate-100 dark:hover:bg-brand-800 rounded-xl transition-all">Batal</button>
                    <button type="submit" disabled={isSaving} className="flex-[2] admin-btn-primary">{isSaving ? '...' : 'Simpan Klien'}</button>
                  </div>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      <MediaPicker isOpen={isPickerOpen} onClose={() => setIsPickerOpen(false)} onSelect={(url) => {
          if (pickerTarget === 'project') setProjectFormData(p => ({ ...p, imageUrl: url }));
          else setClientFormData(c => ({ ...c, logo: url }));
          setIsPickerOpen(false);
      }} />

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
