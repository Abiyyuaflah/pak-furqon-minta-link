import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import MediaPicker from '../components/MediaPicker';
import TiptapEditor from '../components/TiptapEditor';
import { logActivity } from '../utils/activityLogger';

interface Article {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  content: string | null;
  featuredImage: string | null;
  category: string | null;
  author: string | null;
  tags: string[];
  publishedAt: string | null;
  views: number;
  isFeatured: boolean;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

const MaterialIcon = ({ name, className = "" }: { name: string; className?: string }) => (
  <span className={`material-symbols-outlined ${className}`}>{name}</span>
);

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

export default function NewsPageAdmin() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [toast, setToast] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const [formData, setFormData] = useState({
    slug: '',
    title: '',
    summary: '',
    content: '',
    featuredImage: '',
    category: '',
    author: '',
    tags: '',
    publishedAt: new Date().toISOString().split('T')[0],
    isFeatured: false,
    isPublished: true,
  });

  useEffect(() => {
    fetchArticles();
    fetchCategories();
  }, []);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const fetchArticles = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (filterCategory !== 'all') params.append('category', filterCategory);
      const res = await api.get(`/articles?${params}`);
      setArticles(res.data.articles);
    } catch (error) {
      console.error('Failed to fetch articles:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      setCategories(res.data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  useEffect(() => {
    const delay = setTimeout(() => {
      fetchArticles();
    }, 300);
    return () => clearTimeout(delay);
  }, [searchQuery, filterCategory]);

  const openDrawer = (article?: Article) => {
    if (article) {
      setEditingArticle(article);
      setFormData({
        slug: article.slug,
        title: article.title,
        summary: article.summary || '',
        content: article.content || '',
        featuredImage: article.featuredImage || '',
        category: article.category || '',
        author: article.author || '',
        tags: article.tags?.join(', ') || '',
        publishedAt: article.publishedAt ? article.publishedAt.split('T')[0] : new Date().toISOString().split('T')[0],
        isFeatured: article.isFeatured,
        isPublished: article.isPublished,
      });
    } else {
      setEditingArticle(null);
      setFormData({
        slug: '', title: '', summary: '', content: '', featuredImage: '', category: '', author: '', tags: '',
        publishedAt: new Date().toISOString().split('T')[0], isFeatured: false, isPublished: true,
      });
    }
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setEditingArticle(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const data = { ...formData, tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean) };
    try {
      if (editingArticle) {
        await api.put(`/articles/${editingArticle.id}`, data);
        setToast('Perubahan Disimpan');
        logActivity({ action: 'Mengubah', actor: 'Administrator', target: formData.title, section: 'Berita', page: 'Admin Panel', type: 'admin' });
      } else {
        await api.post('/articles', data);
        setToast('Berita Berhasil Ditambahkan');
        logActivity({ action: 'Membuat', actor: 'Administrator', target: formData.title, section: 'Berita', page: 'Admin Panel', type: 'admin' });
      }
      fetchArticles();
      closeDrawer();
    } catch (error: any) {
      setToast('Gagal Menyimpan');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm('Hapus berita ini?')) return;
    try {
      await api.delete(`/articles/${id}`);
      setToast('Berita Dihapus');
      logActivity({ action: 'Menghapus', actor: 'Administrator', target: title, section: 'Berita', page: 'Admin Panel', type: 'admin' });
      fetchArticles();
    } catch (error) {
      setToast('Gagal Menghapus');
    }
  };

  const handleAddCategory = async () => {
    const name = prompt('Masukkan nama kategori baru:');
    if (!name) return;
    try {
      await api.post('/categories', { name });
      setToast('Kategori Ditambahkan');
      fetchCategories();
    } catch {
      setToast('Gagal');
    }
  };

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-20 font-body">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white dark:bg-brand-900/40 p-8 rounded-3xl border border-slate-200 dark:border-brand-800/40 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Manajemen Berita</h1>
          <p className="text-sm text-slate-500 dark:text-brand-400 font-medium mt-1">Atur Artikel, Kabar, dan Kategori Website</p>
        </div>
        
        <button
          onClick={() => openDrawer()}
          className="admin-btn-primary flex items-center justify-center gap-2"
        >
          <MaterialIcon name="add_circle" className="text-lg" />
          Tulis Berita Baru
        </button>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-96 group">
          <MaterialIcon name="search" className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-600 transition-colors" />
          <input
            type="text"
            placeholder="Cari berita..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="admin-input pl-12"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
           <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="admin-input flex-1 sm:flex-none py-2.5 pr-10 appearance-none bg-slate-50/50"
            >
              <option value="all">Semua Kategori</option>
              {categories.map((cat) => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
            </select>
            <button onClick={handleAddCategory} className="p-2.5 bg-brand-50 dark:bg-brand-800 text-brand-600 dark:text-brand-400 rounded-xl border border-brand-100 dark:border-brand-700 hover:bg-brand-100 dark:hover:bg-brand-700 transition-all shadow-sm"><MaterialIcon name="category" /></button>
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 text-center opacity-20">
          <MaterialIcon name="refresh" className="animate-spin text-4xl" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {articles.map((article, i) => (
            <motion.div
              key={article.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="admin-card group cursor-pointer hover:border-brand-500/50 transition-all relative overflow-hidden flex flex-col"
              onClick={() => openDrawer(article)}
            >
              <div className="w-full h-44 bg-slate-100 dark:bg-brand-950/40 relative overflow-hidden">
                 {article.featuredImage ? (
                   <img src={article.featuredImage} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                 ) : (
                   <div className="w-full h-full flex items-center justify-center"><MaterialIcon name="article" className="text-4xl text-slate-200 dark:text-brand-900" /></div>
                 )}
                 <div className="absolute top-3 left-3 flex gap-2">
                    <span className="px-2.5 py-1 bg-brand-600/90 backdrop-blur-md text-white text-[10px] font-bold rounded-lg uppercase tracking-wider">{article.category || 'Berita'}</span>
                    {article.isFeatured && <span className="p-1.5 bg-amber-500/90 backdrop-blur-md text-white rounded-lg shadow-lg"><MaterialIcon name="star" className="text-[12px]" /></span>}
                 </div>
              </div>

              <div className="p-6 flex-1 flex flex-col">
                <h3 className="font-bold text-sm tracking-tight text-slate-900 dark:text-white leading-snug group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-2">{article.title}</h3>
                <p className="text-xs text-slate-500 dark:text-brand-400 mt-2 line-clamp-2 font-medium flex-1">{article.summary || 'Tidak ada ringkasan tersedia.'}</p>

                <div className="mt-6 pt-4 border-t border-slate-50 dark:border-brand-800/40 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${article.isPublished ? 'bg-brand-500' : 'bg-slate-300'}`} />
                    <span className="text-[10px] font-bold text-slate-400 dark:text-brand-500 uppercase tracking-wider">{article.isPublished ? 'Live' : 'Draft'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 dark:text-brand-500">
                     <MaterialIcon name="visibility" className="text-sm opacity-50" />
                     {article.views}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Editor Drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeDrawer} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm cursor-pointer" />
            <motion.div 
              initial={{ x: '100%' }} 
              animate={{ x: 0 }} 
              exit={{ x: '100%' }} 
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="bg-white dark:bg-brand-900 w-full sm:max-w-2xl relative z-10 shadow-2xl flex flex-col h-full border-l border-slate-200 dark:border-brand-800"
            >
              <div className="px-8 py-6 border-b border-slate-100 dark:border-brand-800/40 flex items-center justify-between bg-white/80 dark:bg-brand-900/80 backdrop-blur-md sticky top-0 z-20">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight uppercase">{editingArticle ? 'Edit Berita' : 'Tulis Berita Baru'}</h2>
                  <p className="text-[10px] font-bold text-brand-600 dark:text-brand-400 uppercase tracking-widest mt-0.5">Editor Konten & Publikasi</p>
                </div>
                <button onClick={closeDrawer} className="p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-brand-800 transition-all">
                  <MaterialIcon name="close" className="text-2xl" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Judul Berita</label>
                  <input required placeholder="Ketik judul berita..." className="admin-input" value={formData.title} onChange={e => { setFormData({...formData, title: e.target.value, slug: generateSlug(e.target.value)}); }} />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">URL Slug (Otomatis)</label>
                  <input required placeholder="slug-artikel" className="admin-input font-mono text-xs bg-slate-50 dark:bg-brand-950/50" value={formData.slug} onChange={e => setFormData({...formData, slug: generateSlug(e.target.value)})} />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Visual Utama (URL Gambar)</label>
                  <div className="flex gap-2">
                    <input placeholder="https://..." className="admin-input flex-1" value={formData.featuredImage} onChange={e => setFormData({...formData, featuredImage: e.target.value})} />
                    <button onClick={() => setIsPickerOpen(true)} className="p-3 bg-brand-50 dark:bg-brand-800 text-brand-600 dark:text-brand-400 rounded-xl border border-brand-100 dark:border-brand-700 hover:bg-brand-100 transition-all"><MaterialIcon name="image" /></button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Kategori</label>
                    <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="admin-input appearance-none">
                       <option value="">Pilih Kategori</option>
                       {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Penulis</label>
                    <input placeholder="Nama Penulis" className="admin-input" value={formData.author} onChange={e => setFormData({...formData, author: e.target.value})} />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Ringkasan Singkat</label>
                  <textarea placeholder="Ringkasan singkat artikel..." className="admin-input resize-none" rows={2} value={formData.summary} onChange={e => setFormData({...formData, summary: e.target.value})} />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Konten Artikel</label>
                  <div className="rounded-2xl border border-slate-200 dark:border-brand-800 shadow-sm overflow-hidden bg-white dark:bg-brand-950/50">
                    <TiptapEditor content={formData.content} onChange={val => setFormData({...formData, content: val})} />
                  </div>
                </div>

                <div className="flex items-center gap-6 p-1">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input type="checkbox" checked={formData.isPublished} onChange={e => setFormData({...formData, isPublished: e.target.checked})} className="w-5 h-5 rounded-lg accent-brand-600 cursor-pointer" />
                    <span className="text-xs font-bold text-slate-600 dark:text-brand-300 uppercase tracking-wider group-hover:text-brand-600 transition-colors">Publikasikan</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input type="checkbox" checked={formData.isFeatured} onChange={e => setFormData({...formData, isFeatured: e.target.checked})} className="w-5 h-5 rounded-lg accent-amber-500 cursor-pointer" />
                    <span className="text-xs font-bold text-slate-600 dark:text-brand-300 uppercase tracking-wider group-hover:text-amber-500 transition-colors">Utamakan</span>
                  </label>
                </div>
              </div>

              <div className="p-8 border-t border-slate-100 dark:border-brand-800/40 bg-slate-50/50 dark:bg-brand-950/30 flex gap-4">
                {editingArticle && (
                  <button 
                    onClick={() => { handleDelete(editingArticle.id, editingArticle.title); closeDrawer(); }} 
                    className="p-4 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-2xl border border-rose-100 dark:border-rose-900/40 hover:bg-rose-100 transition-all flex items-center justify-center"
                  >
                    <MaterialIcon name="delete" className="text-xl" />
                  </button>
                )}
                <button onClick={handleSubmit} disabled={isSaving} className="flex-1 admin-btn-primary flex items-center justify-center gap-3 py-4 text-base">
                  {isSaving ? <MaterialIcon name="refresh" className="animate-spin text-xl" /> : <MaterialIcon name="save" className="text-xl" />}
                  <span>{isSaving ? 'Menyimpan...' : editingArticle ? 'Simpan Perubahan' : 'Terbitkan Berita'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <MediaPicker isOpen={isPickerOpen} onClose={() => setIsPickerOpen(false)} onSelect={(url) => { setFormData(p => ({ ...p, featuredImage: url })); setIsPickerOpen(false); }} />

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