import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import MediaPicker from '../components/MediaPicker';
import { logActivity } from '../utils/activityLogger';
import TiptapEditor from '../components/TiptapEditor';

interface Page {
  id: string;
  slug: string;
  title: string;
  metaTitle: string | null;
  metaDesc: string | null;
  sections: any;
  isPublished: boolean;
  updatedAt: string;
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

const timeAgo = (date: string) => {
  const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return 'Baru saja';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}j lalu`;
  return new Date(date).toLocaleDateString('id-ID');
};

interface PageField {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'image';
  placeholder?: string;
  group: string;
}

const PAGE_META: Record<string, { label: string; fields: PageField[] }> = {
  'home': {
    label: 'Beranda',
    fields: [
      { key: 'hero_title', label: 'Judul Utama', type: 'textarea', placeholder: 'Data Terpadu, Solusi Cerdas, Hasil Maksimal', group: 'Bagian Atas (Hero)' },
      { key: 'hero_subtitle', label: 'Deskripsi Hero', type: 'textarea', placeholder: 'Kami menghadirkan ekosistem data...', group: 'Bagian Atas (Hero)' },
      { key: 'hero_image', label: 'Gambar Background Hero', type: 'image', placeholder: 'URL Gambar', group: 'Bagian Atas (Hero)' },
      { key: 'services_title', label: 'Judul Seksi Layanan', type: 'text', placeholder: 'Solusi terbaik untuk Anda!', group: 'Layanan Kami' },
      { key: 'gallery_title', label: 'Judul Galeri', type: 'text', placeholder: 'Galeri Kami', group: 'Galeri Foto' },
    ]
  },
  'tentang-kami': {
    label: 'Tentang Kami',
    fields: [
      { key: 'hero_title', label: 'Judul Utama', type: 'text', placeholder: 'Your Data Is Our Business', group: 'Bagian Atas (Hero)' },
      { key: 'about_title', label: 'Judul Profil', type: 'text', placeholder: 'Tentang Kami', group: 'Profil Perusahaan' },
      { key: 'visi', label: 'Pernyataan Visi', type: 'textarea', placeholder: 'Menjadi perusahaan...', group: 'Visi & Misi' },
      { key: 'misi', label: 'Daftar Misi', type: 'textarea', placeholder: '• Melakukan riset...', group: 'Visi & Misi' },
    ]
  },
  'layanan': {
    label: 'Layanan',
    fields: [
      { key: 'hero_title', label: 'Judul Utama', type: 'textarea', placeholder: 'Solusi Data Terpadu', group: 'Bagian Atas (Hero)' },
    ]
  },
  'pengalaman': {
    label: 'Pengalaman',
    fields: [
      { key: 'hero_title', label: 'Judul Utama', type: 'text', placeholder: 'Authority in Data', group: 'Bagian Atas (Hero)' },
    ]
  },
};

const INITIAL_PAGES: { slug: string; label: string }[] = [
  { slug: 'home', label: 'Beranda' },
  { slug: 'tentang-kami', label: 'Tentang Kami' },
  { slug: 'layanan', label: 'Layanan' },
  { slug: 'pengalaman', label: 'Pengalaman' },
];

export default function HalamanPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [pages, setPages] = useState<Page[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingPage, setEditingPage] = useState<Page | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [activeField, setActiveField] = useState<string | null>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [newPageData, setNewPageData] = useState({ title: '', slug: '' });
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  useEffect(() => { fetchPages(); }, []);

  useEffect(() => {
    if (pages.length > 0 && slug) {
      const found = pages.find(p => p.slug === slug);
      if (found) openEditor(found);
    }
  }, [pages, slug]);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const fetchPages = async () => {
    try {
      const res = await api.get('/pages');
      setPages(res.data);
    } catch {
      setPages(INITIAL_PAGES.map((p, i) => ({
        id: String(i), slug: p.slug, title: p.label, sections: {}, isPublished: true, updatedAt: new Date().toISOString(),
      } as Page)));
    } finally {
      setIsLoading(false);
    }
  };

  const openEditor = (page: Page) => {
    const meta = PAGE_META[page.slug];
    const initial: Record<string, any> = {};
    
    if (meta) {
      meta.fields.forEach(f => { initial[f.key] = page.sections?.[f.key] || ''; });
    } else {
      initial['content'] = page.sections?.['content'] || '';
    }
    
    initial._metaTitle = page.metaTitle || '';
    initial._metaDesc = page.metaDesc || '';
    initial._isPublished = page.isPublished;
    setFormData(initial);
    setEditingPage(page);
    navigate(`/admin/pages/${page.slug}`);
  };

  const handleSave = async () => {
    if (!editingPage) return;
    setIsSaving(true);
    try {
      const meta = PAGE_META[editingPage.slug];
      const sections: Record<string, string> = {};
      if (meta) {
        meta.fields.forEach(f => { sections[f.key] = formData[f.key] || ''; });
      } else {
        sections['content'] = formData['content'] || '';
      }
      
      await api.put(`/pages/${editingPage.slug}`, {
        title: editingPage.title, metaTitle: formData._metaTitle, metaDesc: formData._metaDesc, sections, isPublished: formData._isPublished,
      });
      setToast('Disimpan');
      logActivity({
        action: 'Mengubah',
        actor: 'Administrator',
        target: editingPage.title,
        section: 'Halaman',
        page: 'Admin Panel',
        type: 'admin'
      });
      setEditingPage(null);
      navigate('/admin/pages');
      fetchPages();
    } catch (err: any) {
      setToast('Gagal');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreatePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPageData.title) return;
    setIsSaving(true);
    try {
      await api.post('/pages', {
        title: newPageData.title,
        slug: newPageData.slug || newPageData.title.toLowerCase().replace(/\s+/g, '-'),
        isPublished: false,
        sections: {}
      });
      setToast('Halaman Baru Berhasil Dibuat');
      logActivity({
        action: 'Membuat',
        actor: 'Administrator',
        target: newPageData.title,
        section: 'Halaman',
        page: 'Admin Panel',
        type: 'admin'
      });
      setIsNewModalOpen(false);
      setNewPageData({ title: '', slug: '' });
      fetchPages();
    } catch (err: any) {
      setToast(err.response?.data?.error || 'Gagal membuat halaman');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeletePage = async (slug: string) => {
    if (INITIAL_PAGES.find(p => p.slug === slug)) {
      setToast('Halaman Utama tidak bisa dihapus');
      return;
    }
    
    if (window.confirm('Hapus halaman ini secara permanen?')) {
      try {
        await api.delete(`/pages/${slug}`);
        logActivity({
          action: 'Menghapus',
          actor: 'Administrator',
          target: 'Halaman',
          section: slug,
          page: 'Admin Panel',
          type: 'admin'
        });
        setToast('Halaman Dihapus');
        fetchPages();
      } catch (err: any) {
        setToast('Gagal menghapus halaman');
      }
    }
  };

  const pageDisplay = [
    ...INITIAL_PAGES.map(ip => {
      const found = pages.find(p => p.slug === ip.slug);
      return found || ({ id: ip.slug, slug: ip.slug, title: ip.label, sections: {}, isPublished: true, updatedAt: new Date().toISOString() } as Page);
    }),
    ...pages.filter(p => !INITIAL_PAGES.find(ip => ip.slug === p.slug))
  ];

  const getGroupedFields = (slug: string): Record<string, PageField[]> => {
    const meta = PAGE_META[slug];
    if (!meta) {
      return {
        'Konten Halaman': [
          { key: 'content', label: 'Isi Konten', type: 'textarea', group: 'Konten Halaman' }
        ]
      };
    };
    return meta.fields.reduce((acc, field) => {
      if (!acc[field.group]) acc[field.group] = [];
      acc[field.group].push(field);
      return acc;
    }, {} as Record<string, PageField[]>);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-20 font-body">
      <div className="flex justify-between items-center bg-white dark:bg-emerald-950/20 p-6 rounded-xl border border-slate-100 dark:border-emerald-900/10 shadow-sm">
        <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-widest uppercase">Halaman</h1>
        <button onClick={() => setToast('Segera hadir')} className="bg-emerald-600 text-white px-5 py-2 rounded-lg font-black text-[9px] uppercase tracking-widest active:scale-95 transition-all">Baru</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0 border-t border-l border-slate-100 dark:border-emerald-900/10">
        {isLoading ? (
          <div className="col-span-full py-20 text-center opacity-20"><MaterialIcon name="refresh" className="animate-spin text-4xl" /></div>
        ) : (
          pageDisplay.map((page, idx) => (
            <motion.div
              key={page.slug}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.05 }}
              className="bg-white dark:bg-emerald-950/20 p-8 border-r border-b border-slate-100 dark:border-emerald-900/10 flex flex-col group cursor-pointer hover:bg-slate-50 dark:hover:bg-emerald-900/10 transition-colors"
              onClick={() => openEditor(page)}
            >
              <div className="flex justify-between items-start mb-10">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center border ${page.isPublished ? 'border-emerald-100 dark:border-emerald-900/40 text-emerald-600 dark:!text-emerald-300 bg-emerald-50 dark:bg-emerald-900/20' : 'border-slate-100 dark:border-slate-700 text-slate-400 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50'}`}>
                  <MaterialIcon name={page.slug === 'home' ? 'home' : page.slug === 'tentang-kami' ? 'info' : page.slug === 'layanan' ? 'handshake' : 'description'} className="text-xl" />
                </div>
                <div className="flex items-center gap-3">
                  <div className={`text-[7px] font-black uppercase tracking-widest border px-1.5 py-0.5 ${page.isPublished ? 'text-emerald-500 dark:!text-emerald-300 border-emerald-500/20 dark:border-emerald-300/20' : 'text-slate-300 dark:text-slate-400 border-slate-200 dark:border-slate-700'}`}>{page.isPublished ? 'LIVE' : 'DRAFT'}</div>
                  {!INITIAL_PAGES.find(ip => ip.slug === page.slug) && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDeletePage(page.slug); }} 
                      className="opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center text-slate-300 hover:text-rose-600 transition-all"
                    >
                      <MaterialIcon name="delete" className="text-sm" />
                    </button>
                  )}
                </div>
              </div>
              <h3 className="text-xs font-black text-slate-900 dark:text-white tracking-widest uppercase group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors">{page.title}</h3>
              <p className="text-[9px] font-mono text-slate-500 dark:text-emerald-100/30 mt-2">/{page.slug}</p>
              <div className="mt-10 pt-4 flex justify-between items-center opacity-60 group-hover:opacity-100 transition-opacity">
                <span className="text-[8px] font-bold text-slate-500 dark:text-emerald-100/40 uppercase tracking-widest">{timeAgo(page.updatedAt)}</span>
                <MaterialIcon name="arrow_forward" className="text-sm text-emerald-600 dark:!text-emerald-300" />
              </div>
            </motion.div>
          ))
        )}
      </div>

      <AnimatePresence>
        {editingPage && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => { setEditingPage(null); navigate('/admin/pages'); }} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }} className="bg-white dark:bg-emerald-950 w-full max-w-2xl relative z-10 shadow-2xl flex flex-col h-full border-l border-white/5">
              <div className="px-8 py-6 border-b border-slate-50 dark:border-emerald-900/10 flex items-center justify-between sticky top-0 z-20 bg-white dark:bg-emerald-950">
                <div>
                  <h2 className="text-md font-black text-slate-900 dark:text-white tracking-widest uppercase">{editingPage.title}</h2>
                  <p className="text-[8px] font-black text-emerald-600 uppercase tracking-[0.2em] mt-1">Konfigurasi Konten</p>
                </div>
                <button onClick={() => { setEditingPage(null); navigate('/admin/pages'); }} className="w-8 h-8 border border-slate-100 dark:border-emerald-900/30 flex items-center justify-center text-slate-400 hover:text-red-500 transition-all"><MaterialIcon name="close" /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                <div className="bg-slate-50 dark:bg-emerald-900/5 p-8 rounded-xl border border-slate-100 dark:border-emerald-900/10">
                   <h3 className="text-[9px] font-black text-slate-400 dark:text-white uppercase tracking-widest mb-6">Optimasi Meta</h3>
                   <div className="space-y-4">
                     <input value={formData._metaTitle || ''} onChange={e => setFormData(p => ({ ...p, _metaTitle: e.target.value }))} className="w-full bg-white dark:bg-emerald-900/20 border border-slate-100 dark:border-emerald-900/20 rounded-lg px-4 py-3 text-xs font-bold outline-none" placeholder="Meta Title" />
                     <textarea value={formData._metaDesc || ''} onChange={e => setFormData(p => ({ ...p, _metaDesc: e.target.value }))} className="w-full bg-white dark:bg-emerald-900/20 border border-slate-100 dark:border-emerald-900/20 rounded-lg px-4 py-3 text-xs font-bold outline-none resize-none" rows={3} placeholder="Meta Description" />
                   </div>
                </div>
                {(Object.entries(getGroupedFields(editingPage.slug)) as [string, PageField[]][]).map(([groupName, fields]) => (
                  <div key={groupName} className="space-y-6">
                    <h3 className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] border-b border-emerald-100 pb-2">{groupName}</h3>
                    {fields.map((field: PageField) => (
                      <div key={field.key} className="space-y-2">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{field.label}</label>
                        {field.type === 'textarea' ? (
                          <TiptapEditor content={formData[field.key] || ''} onChange={val => setFormData(p => ({ ...p, [field.key]: val }))} />
                        ) : (
                          <div className="relative group">
                            <input value={formData[field.key] || ''} onChange={e => setFormData(p => ({ ...p, [field.key]: e.target.value }))} className="w-full bg-white dark:bg-emerald-900/20 border border-slate-100 dark:border-emerald-900/20 rounded-lg px-4 py-3 text-xs font-bold outline-none" placeholder={field.placeholder} />
                            {field.type === 'image' && <button type="button" onClick={() => { setActiveField(field.key); setIsPickerOpen(true); }} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white transition-all"><MaterialIcon name="image" className="text-sm" /></button>}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ))}

                <div className="p-6 bg-slate-50 dark:bg-emerald-900/5 border border-slate-100 dark:border-emerald-900/10 flex items-center justify-between">
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Status Publikasi</p>
                    <p className="text-[8px] font-bold text-emerald-600 uppercase mt-1">{formData._isPublished ? 'Halaman ini sedang Live' : 'Halaman ini dalam Draf'}</p>
                  </div>
                  <button 
                    type="button" 
                    onClick={() => setFormData(p => ({ ...p, _isPublished: !p._isPublished }))} 
                    className={`w-12 h-6 rounded-none relative transition-all ${formData._isPublished ? 'bg-emerald-600' : 'bg-slate-200'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white transition-all ${formData._isPublished ? 'left-7' : 'left-1'}`} />
                  </button>
                </div>
              </div>
              <div className="p-8 border-t border-slate-50 dark:border-emerald-900/10 bg-white dark:bg-emerald-950 flex gap-3">
                <button onClick={handleSave} disabled={isSaving} className="w-full py-4 bg-emerald-600 text-white rounded-none font-black text-[9px] uppercase tracking-widest active:scale-95 transition-all flex items-center justify-center gap-2">
                  {isSaving && <MaterialIcon name="refresh" className="animate-spin text-sm" />}
                  {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <MediaPicker isOpen={isPickerOpen} onClose={() => setIsPickerOpen(false)} onSelect={(url) => { if (activeField) { setFormData(p => ({ ...p, [activeField]: url })); setIsPickerOpen(false); } }} />

      {/* Modal Halaman Baru */}
      <AnimatePresence>
        {isNewModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsNewModalOpen(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white dark:bg-emerald-950 w-full max-w-md relative z-10 shadow-2xl p-8 border border-emerald-900/20">
              <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-widest uppercase mb-6">Tambah Halaman Baru</h2>
              <form onSubmit={handleCreatePage} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Judul Halaman</label>
                  <input required autoFocus value={newPageData.title} onChange={e => setNewPageData(p => ({ ...p, title: e.target.value }))} className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-4 py-3 text-xs font-bold outline-none" placeholder="Contoh: Portofolio" />
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Slug (Opsional)</label>
                  <input value={newPageData.slug} onChange={e => setNewPageData(p => ({ ...p, slug: e.target.value }))} className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-4 py-3 text-xs font-bold outline-none font-mono" placeholder="portofolio" />
                </div>
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setIsNewModalOpen(false)} className="flex-1 py-3 border border-slate-100 dark:border-emerald-900/30 text-slate-400 font-black text-[9px] uppercase tracking-widest transition-all">Batal</button>
                  <button type="submit" disabled={isSaving} className="flex-1 py-3 bg-emerald-600 text-white font-black text-[9px] uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2">
                    {isSaving && <MaterialIcon name="refresh" className="animate-spin text-sm" />}
                    {isSaving ? 'Proses...' : 'Buat Halaman'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast */}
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

