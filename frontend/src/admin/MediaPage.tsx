import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { galleryService, Gallery } from '../services/gallery';
import MediaPicker from '../components/MediaPicker';

const BACKEND_URL = (import.meta as any).env?.VITE_API_URL
  ? (import.meta as any).env.VITE_API_URL.replace('/api/v1', '')
  : 'http://localhost:3001';

const getMediaUrl = (url: string) =>
  url.startsWith('http') ? url : `${BACKEND_URL}${url}`;

interface MediaFile {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
  size: number;
  createdAt: string;
}

const MaterialIcon = ({ name, className = "" }: { name: string, className?: string }) => (
  <span className={`material-symbols-outlined ${className}`}>{name}</span>
);

export default function MediaPage() {
  const [activeTab, setActiveTab] = useState<'library' | 'gallery'>('library');
  const [media, setMedia] = useState<MediaFile[]>([]);
  const [galleries, setGalleries] = useState<Gallery[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'IMAGE' | 'DOC'>('ALL');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [selectedFile, setSelectedFile] = useState<MediaFile | null>(null);

  // Gallery specific states
  const [isGalleryModalOpen, setIsGalleryModalOpen] = useState(false);
  const [editingGallery, setEditingGallery] = useState<Gallery | null>(null);
  const [galleryFormData, setGalleryFormData] = useState<Partial<Gallery>>({
    title: '', imageUrl: '', category: '', description: '', isActive: true
  });
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [mediaRes, galleryRes] = await Promise.all([
        api.get('/media'),
        galleryService.getAll()
      ]);
      setMedia(mediaRes.data);
      setGalleries(galleryRes.data);
    } catch {
      setToast('Gagal memuat data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(t);
    }
  }, [toast]);

  // Media Handlers
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i]);
    }

    setIsUploading(true);
    try {
      await api.post('/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setToast(`${files.length} File Berhasil Diunggah`);
      fetchData();
    } catch {
      setToast('Gagal Mengunggah File');
    } finally {
      setIsUploading(false);
      if (event.target) event.target.value = '';
    }
  };

  const handleDeleteMedia = async (id: string) => {
    if (!confirm('Hapus file ini permanen?')) return;
    try {
      await api.delete(`/media/${id}`);
      setToast('File Dihapus');
      if (selectedFile?.id === id) setSelectedFile(null);
      fetchData();
    } catch {
      setToast('Gagal Menghapus File');
    }
  };

  // Gallery Handlers
  const openGalleryModal = (gallery: Gallery | null = null) => {
    if (gallery) {
      setEditingGallery(gallery);
      setGalleryFormData(gallery);
    } else {
      setEditingGallery(null);
      setGalleryFormData({ title: '', imageUrl: '', category: '', description: '', isActive: true });
    }
    setIsGalleryModalOpen(true);
  };

  const handleGallerySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingGallery) {
        await galleryService.update(editingGallery.id, galleryFormData);
        setToast('Galeri Diperbarui');
      } else {
        await galleryService.create(galleryFormData as { title: string; imageUrl: string });
        setToast('Galeri Baru Ditambahkan');
      }
      fetchData();
      setIsGalleryModalOpen(false);
    } catch {
      setToast('Gagal Menyimpan Galeri');
    }
  };

  const handleDeleteGallery = async (id: string) => {
    if (!confirm('Hapus dari carousel HomePage?')) return;
    try {
      await galleryService.delete(id);
      setToast('Galeri Dihapus');
      fetchData();
    } catch {
      setToast('Gagal Menghapus');
    }
  };

  const handleReorder = async (id: string, direction: 'up' | 'down') => {
    const idx = galleries.findIndex(g => g.id === id);
    if (idx === -1) return;
    if (direction === 'up' && idx === 0) return;
    if (direction === 'down' && idx === galleries.length - 1) return;

    const newGalleries = [...galleries];
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    [newGalleries[idx], newGalleries[targetIdx]] = [newGalleries[targetIdx], newGalleries[idx]];
    
    setGalleries(newGalleries);
    try {
      await galleryService.reorder(newGalleries.map((g, i) => ({ id: g.id, order: i + 1 })));
    } catch {
      fetchData();
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const filteredMedia = media.filter(file => {
    if (filter === 'ALL') return true;
    if (filter === 'IMAGE') return file.mimeType.includes('image');
    if (filter === 'DOC') return !file.mimeType.includes('image');
    return true;
  });

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-20 font-body">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white dark:bg-brand-900/40 p-8 rounded-3xl border border-slate-200 dark:border-brand-800/40 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Media & Galeri</h1>
          <p className="text-sm text-slate-500 dark:text-brand-400 font-medium mt-1">Manajemen Aset File dan Carousel Beranda</p>
        </div>
        
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-brand-800 p-1.5 rounded-2xl">
          <button 
            onClick={() => setActiveTab('library')}
            className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'library' ? 'bg-brand-600 text-white shadow-md' : 'text-slate-500 dark:text-brand-400 hover:text-brand-600'}`}
          >
            Library File
          </button>
          <button 
            onClick={() => setActiveTab('gallery')}
            className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'gallery' ? 'bg-brand-600 text-white shadow-md' : 'text-slate-500 dark:text-brand-400 hover:text-brand-600'}`}
          >
            Carousel Beranda
          </button>
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-2">
          {activeTab === 'library' && (
            <div className="bg-white dark:bg-brand-900/50 p-1.5 rounded-2xl border border-slate-200 dark:border-brand-800/40 flex">
              {['ALL', 'IMAGE', 'DOC'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f as any)}
                  className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all ${filter === f ? 'bg-slate-900 dark:bg-brand-700 text-white shadow-sm' : 'text-slate-500 dark:text-brand-400 hover:bg-slate-100 dark:hover:bg-brand-800'}`}
                >
                  {f === 'ALL' ? 'Semua' : f === 'IMAGE' ? 'Gambar' : 'Dokumen'}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {activeTab === 'library' ? (
            <label className="w-full sm:w-auto admin-btn-primary flex items-center justify-center gap-2 cursor-pointer">
              {isUploading ? <MaterialIcon name="refresh" className="animate-spin text-lg" /> : <MaterialIcon name="upload" className="text-lg" />}
              {isUploading ? 'Mengunggah...' : 'Upload File Baru'}
              <input type="file" className="hidden" onChange={handleFileUpload} disabled={isUploading} multiple />
            </label>
          ) : (
            <button
              onClick={() => openGalleryModal()}
              className="w-full sm:w-auto admin-btn-primary flex items-center justify-center gap-2"
            >
              <MaterialIcon name="add_photo_alternate" className="text-lg" />
              Tambah Carousel
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 text-center opacity-20">
          <MaterialIcon name="refresh" className="animate-spin text-4xl" />
        </div>
      ) : activeTab === 'library' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
          {filteredMedia.map((file, i) => (
            <motion.div
              key={file.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.02 }}
              onClick={() => setSelectedFile(file)}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-white dark:bg-brand-950/40 border border-slate-200 dark:border-brand-800/40 cursor-pointer hover:border-brand-500 transition-all shadow-sm"
            >
              {file.mimeType.includes('image') ? (
                <img src={getMediaUrl(file.url)} alt={file.filename} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-slate-50 dark:bg-brand-900/20">
                  <MaterialIcon name="description" className="text-3xl text-brand-600 dark:text-brand-400 opacity-80" />
                  <span className="text-[10px] font-bold uppercase text-slate-400 dark:text-brand-500">{file.filename.split('.').pop()}</span>
                </div>
              )}
              <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                 <button onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(getMediaUrl(file.url)); setToast('URL Disalin!'); }} className="w-8 h-8 bg-white/20 hover:bg-white/40 rounded-lg text-white transition-all">
                    <MaterialIcon name="content_copy" className="text-sm" />
                 </button>
                 <button onClick={(e) => { e.stopPropagation(); handleDeleteMedia(file.id); }} className="w-8 h-8 bg-rose-500/20 hover:bg-rose-500 rounded-lg text-white transition-all">
                    <MaterialIcon name="delete" className="text-sm" />
                 </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {galleries.map((item, i) => (
            <motion.div 
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="group relative rounded-3xl overflow-hidden aspect-video bg-white dark:bg-brand-950/40 border border-slate-200 dark:border-brand-800/40 shadow-sm"
            >
              <img src={getMediaUrl(item.imageUrl)} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent p-6 flex flex-col justify-end opacity-0 group-hover:opacity-100 transition-all">
                <p className="text-xs font-bold text-white uppercase tracking-wider">{item.title || 'Tanpa Judul'}</p>
                <div className="flex gap-2 mt-4">
                  <button onClick={() => openGalleryModal(item)} className="px-4 py-2 bg-white/20 hover:bg-white text-white hover:text-slate-900 rounded-xl text-[10px] font-bold uppercase transition-all backdrop-blur-sm">Edit</button>
                  <button onClick={() => handleDeleteGallery(item.id)} className="px-4 py-2 bg-rose-500/20 hover:bg-rose-500 text-white rounded-xl text-[10px] font-bold uppercase transition-all backdrop-blur-sm">Hapus</button>
                  <div className="flex-1" />
                  <button onClick={() => handleReorder(item.id, 'up')} className="w-8 h-8 bg-white/20 hover:bg-white/40 rounded-lg text-white backdrop-blur-sm transition-all"><MaterialIcon name="arrow_upward" className="text-sm" /></button>
                  <button onClick={() => handleReorder(item.id, 'down')} className="w-8 h-8 bg-white/20 hover:bg-white/40 rounded-lg text-white backdrop-blur-sm transition-all"><MaterialIcon name="arrow_downward" className="text-sm" /></button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* File Detail Modal */}
      <AnimatePresence>
        {selectedFile && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedFile(null)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
             <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-white dark:bg-brand-900 w-full max-w-lg relative z-10 rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-brand-800 p-8">
                <div className="w-full aspect-video rounded-2xl bg-slate-50 dark:bg-brand-950/40 border border-slate-100 dark:border-brand-800/40 mb-6 flex items-center justify-center overflow-hidden">
                   {selectedFile.mimeType.includes('image') ? (
                     <img src={getMediaUrl(selectedFile.url)} alt="" className="w-full h-full object-contain" />
                   ) : (
                     <MaterialIcon name="description" className="text-6xl text-brand-600 dark:text-brand-400 opacity-80" />
                   )}
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white truncate mb-4">{selectedFile.filename}</h3>
                <div className="grid grid-cols-2 gap-4 mb-8">
                   <div className="p-4 bg-slate-50 dark:bg-brand-950/40 rounded-xl border border-slate-100 dark:border-brand-800/40">
                      <p className="text-[10px] font-bold text-slate-400 dark:text-brand-500 uppercase tracking-widest mb-1">Ukuran File</p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{formatSize(selectedFile.size)}</p>
                   </div>
                   <div className="p-4 bg-slate-50 dark:bg-brand-950/40 rounded-xl border border-slate-100 dark:border-brand-800/40">
                      <p className="text-[10px] font-bold text-slate-400 dark:text-brand-500 uppercase tracking-widest mb-1">Tipe File</p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white uppercase">{selectedFile.mimeType.split('/')[1]}</p>
                   </div>
                </div>
                <div className="flex gap-3">
                   <button onClick={() => { navigator.clipboard.writeText(getMediaUrl(selectedFile.url)); setToast('URL Disalin!'); }} className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-brand-800 dark:hover:bg-brand-700 text-slate-700 dark:text-brand-100 rounded-xl font-bold text-sm transition-all">Salin URL</button>
                   <button onClick={() => handleDeleteMedia(selectedFile.id)} className="px-6 py-3 bg-rose-500 hover:bg-rose-600 text-white rounded-xl transition-all shadow-md shadow-rose-500/20"><MaterialIcon name="delete" /></button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Gallery Modal */}
      <AnimatePresence>
        {isGalleryModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsGalleryModalOpen(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
             <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-white dark:bg-brand-900 w-full max-w-lg relative z-10 rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-brand-800">
                <div className="p-6 border-b border-slate-100 dark:border-brand-800/40">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight uppercase text-center">{editingGallery ? 'Edit Carousel' : 'Tambah Carousel'}</h3>
                </div>
                <form onSubmit={handleGallerySubmit} className="p-8 space-y-6">
                   <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Judul / Keterangan</label>
                      <input className="admin-input" placeholder="Masukkan judul..." value={galleryFormData.title || ''} onChange={e => setGalleryFormData({...galleryFormData, title: e.target.value})} />
                   </div>
                   <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Gambar URL</label>
                      <div className="flex gap-2">
                        <input required className="admin-input flex-1" placeholder="https://..." value={galleryFormData.imageUrl || ''} onChange={e => setGalleryFormData({...galleryFormData, imageUrl: e.target.value})} />
                        <button type="button" onClick={() => setIsPickerOpen(true)} className="p-3 bg-brand-50 dark:bg-brand-800 text-brand-600 dark:text-brand-400 rounded-xl border border-brand-100 dark:border-brand-700 hover:bg-brand-100 transition-all"><MaterialIcon name="image" /></button>
                      </div>
                   </div>
                   <div className="pt-4 flex gap-3">
                      <button type="button" onClick={() => setIsGalleryModalOpen(false)} className="flex-1 py-3 text-sm font-bold text-slate-500 dark:text-brand-300 hover:bg-slate-100 dark:hover:bg-brand-800 rounded-xl transition-all">Batal</button>
                      <button type="submit" className="flex-[2] admin-btn-primary">Simpan</button>
                   </div>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      <MediaPicker 
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onSelect={(url) => { setGalleryFormData(g => ({ ...g, imageUrl: url })); setIsPickerOpen(false); }}
      />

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
