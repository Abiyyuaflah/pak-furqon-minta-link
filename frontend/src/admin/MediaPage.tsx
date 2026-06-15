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
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    setIsUploading(true);
    try {
      await api.post('/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setToast('✅ File Berhasil Diunggah');
      fetchData();
    } catch {
      setToast('❌ Gagal Mengunggah File');
    } finally {
      setIsUploading(false);
      if (event.target) event.target.value = '';
    }
  };

  const handleDeleteMedia = async (id: string) => {
    if (!confirm('Hapus file ini permanen?')) return;
    try {
      await api.delete(`/media/${id}`);
      setToast('🗑️ File Dihapus');
      if (selectedFile?.id === id) setSelectedFile(null);
      fetchData();
    } catch {
      setToast('❌ Gagal Menghapus File');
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
        setToast('✅ Galeri Diperbarui');
      } else {
        await galleryService.create(galleryFormData as { title: string; imageUrl: string });
        setToast('✅ Galeri Baru Ditambahkan');
      }
      fetchData();
      setIsGalleryModalOpen(false);
    } catch {
      setToast('❌ Gagal Menyimpan Galeri');
    }
  };

  const handleDeleteGallery = async (id: string) => {
    if (!confirm('Hapus dari carousel HomePage?')) return;
    try {
      await galleryService.delete(id);
      setToast('🗑️ Galeri Dihapus');
      fetchData();
    } catch {
      setToast('❌ Gagal Menghapus');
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
    <div className="p-8 md:p-12 space-y-8 max-w-[1600px] mx-auto pb-20 font-body">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white dark:bg-[#064e3b]/20 p-8 rounded-3xl border border-slate-200 dark:border-emerald-900/20 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Media & Galeri</h1>
          <p className="text-xs text-slate-500 dark:text-emerald-100/50 font-bold mt-1 uppercase tracking-widest">Manajemen Aset dan Carousel Beranda</p>
        </div>
        
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-emerald-900/20 p-1.5 rounded-2xl">
          <button 
            onClick={() => setActiveTab('library')}
            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'library' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-400 dark:text-emerald-100/30 hover:text-emerald-600'}`}
          >
            Library
          </button>
          <button 
            onClick={() => setActiveTab('gallery')}
            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'gallery' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-400 dark:text-emerald-100/30 hover:text-emerald-600'}`}
          >
            Carousel Beranda
          </button>
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-2">
          {activeTab === 'library' && (
            <>
              {['ALL', 'IMAGE', 'DOC'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f as any)}
                  className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${filter === f ? 'bg-slate-900 dark:bg-emerald-700 text-white' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-emerald-900/10'}`}
                >
                  {f === 'ALL' ? 'Semua' : f === 'IMAGE' ? 'Gambar' : 'Dokumen'}
                </button>
              ))}
            </>
          )}
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {activeTab === 'library' ? (
            <label className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-2xl font-black text-[10px] flex items-center justify-center gap-3 shadow-xl shadow-emerald-600/10 active:scale-95 transition-all cursor-pointer uppercase tracking-widest">
              <MaterialIcon name="upload" className="text-lg" />
              Upload File
              <input type="file" className="hidden" onChange={handleFileUpload} disabled={isUploading} />
            </label>
          ) : (
            <button
              onClick={() => openGalleryModal()}
              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-2xl font-black text-[10px] flex items-center justify-center gap-3 shadow-xl shadow-emerald-600/10 active:scale-95 transition-all uppercase tracking-widest"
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
              className="group relative aspect-square rounded-2xl overflow-hidden bg-white dark:bg-[#064e3b]/10 border border-slate-200 dark:border-emerald-900/20 cursor-pointer hover:border-emerald-500 transition-all"
            >
              {file.mimeType.includes('image') ? (
                <img src={getMediaUrl(file.url)} alt={file.filename} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2">
                  <MaterialIcon name="description" className="text-3xl text-emerald-600" />
                  <span className="text-[8px] font-black uppercase text-slate-400">{file.filename.split('.').pop()}</span>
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
              className="group relative rounded-3xl overflow-hidden aspect-video bg-white dark:bg-[#064e3b]/10 border border-slate-200 dark:border-emerald-900/20"
            >
              <img src={getMediaUrl(item.imageUrl)} alt="" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent p-6 flex flex-col justify-end opacity-0 group-hover:opacity-100 transition-all">
                <p className="text-[10px] font-black text-white uppercase tracking-widest">{item.title || 'Tanpa Judul'}</p>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => openGalleryModal(item)} className="px-4 py-2 bg-white/20 hover:bg-white text-white hover:text-slate-900 rounded-xl text-[9px] font-black uppercase transition-all">Edit</button>
                  <button onClick={() => handleDeleteGallery(item.id)} className="px-4 py-2 bg-rose-500/20 hover:bg-rose-500 text-white rounded-xl text-[9px] font-black uppercase transition-all">Hapus</button>
                  <div className="flex-1" />
                  <button onClick={() => handleReorder(item.id, 'up')} className="w-8 h-8 bg-white/10 rounded-lg text-white"><MaterialIcon name="arrow_upward" className="text-sm" /></button>
                  <button onClick={() => handleReorder(item.id, 'down')} className="w-8 h-8 bg-white/10 rounded-lg text-white"><MaterialIcon name="arrow_downward" className="text-sm" /></button>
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
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedFile(null)} className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" />
             <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white dark:bg-[#022c22] w-full max-w-lg relative z-10 rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/5 p-8">
                <div className="w-full aspect-video rounded-2xl bg-slate-50 dark:bg-emerald-900/10 mb-6 flex items-center justify-center overflow-hidden">
                   {selectedFile.mimeType.includes('image') ? (
                     <img src={getMediaUrl(selectedFile.url)} alt="" className="w-full h-full object-contain" />
                   ) : (
                     <MaterialIcon name="description" className="text-6xl text-emerald-600" />
                   )}
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white truncate mb-4">{selectedFile.filename}</h3>
                <div className="grid grid-cols-2 gap-4 mb-8">
                   <div className="p-4 bg-slate-50 dark:bg-emerald-900/10 rounded-2xl">
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Ukuran</p>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{formatSize(selectedFile.size)}</p>
                   </div>
                   <div className="p-4 bg-slate-50 dark:bg-emerald-900/10 rounded-2xl">
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Tipe</p>
                      <p className="text-xs font-bold text-slate-900 dark:text-white uppercase">{selectedFile.mimeType.split('/')[1]}</p>
                   </div>
                </div>
                <div className="flex gap-3">
                   <button onClick={() => { navigator.clipboard.writeText(getMediaUrl(selectedFile.url)); setToast('URL Disalin!'); }} className="flex-1 py-4 bg-slate-900 dark:bg-emerald-700 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl">Salin URL</button>
                   <button onClick={() => handleDeleteMedia(selectedFile.id)} className="px-6 py-4 bg-rose-500 text-white rounded-2xl"><MaterialIcon name="delete" /></button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Gallery Modal */}
      <AnimatePresence>
        {isGalleryModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsGalleryModalOpen(false)} className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" />
             <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white dark:bg-[#022c22] w-full max-w-lg relative z-10 rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/5 p-10">
                <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight mb-8 text-center">{editingGallery ? 'Edit Carousel' : 'Tambah Carousel'}</h3>
                <form onSubmit={handleGallerySubmit} className="space-y-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Judul</label>
                      <input className="w-full px-6 py-4 rounded-2xl outline-none bg-slate-50 dark:bg-emerald-900/10 border border-slate-200 dark:border-emerald-900/20 text-sm font-bold text-slate-900 dark:text-white" value={galleryFormData.title || ''} onChange={e => setGalleryFormData({...galleryFormData, title: e.target.value})} />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Gambar URL</label>
                      <div className="flex gap-2">
                        <input required className="flex-1 px-6 py-4 rounded-2xl outline-none bg-slate-50 dark:bg-emerald-900/10 border border-slate-200 dark:border-emerald-900/20 text-sm font-bold text-slate-900 dark:text-white" value={galleryFormData.imageUrl || ''} onChange={e => setGalleryFormData({...galleryFormData, imageUrl: e.target.value})} />
                        <button type="button" onClick={() => setIsPickerOpen(true)} className="px-6 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-2xl border border-emerald-100 dark:border-emerald-900/30"><MaterialIcon name="image" /></button>
                      </div>
                   </div>
                   <div className="pt-6 flex gap-3">
                      <button type="button" onClick={() => setIsGalleryModalOpen(false)} className="flex-1 py-4 text-xs font-black uppercase tracking-widest text-slate-400">Batal</button>
                      <button type="submit" className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-600/20">Simpan</button>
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
          <motion.div initial={{ opacity: 0, y: 50, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 50, scale: 0.9 }} className="fixed bottom-8 right-8 z-[120] bg-emerald-900 text-white px-6 py-4 rounded-xl shadow-xl flex items-center gap-3 border border-emerald-700">
            <MaterialIcon name="check_circle" className="text-emerald-400 text-base" />
            <span className="font-bold text-sm">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
