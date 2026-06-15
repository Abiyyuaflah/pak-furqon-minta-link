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
        setToast('✅ Perubahan Disimpan');
        logActivity({ action: 'Mengubah', actor: 'Administrator', target: formData.title, section: 'Berita', page: 'Admin Panel', type: 'admin' });
      } else {
        await api.post('/articles', data);
        setToast('✅ Berita Berhasil Ditambahkan');
        logActivity({ action: 'Membuat', actor: 'Administrator', target: formData.title, section: 'Berita', page: 'Admin Panel', type: 'admin' });
      }
      fetchArticles();
      closeDrawer();
    } catch (error: any) {
      setToast('❌ Gagal Menyimpan');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm('Hapus berita ini?')) return;
    try {
      await api.delete(`/articles/${id}`);
      setToast('🗑️ Berita Dihapus');
      logActivity({ action: 'Menghapus', actor: 'Administrator', target: title, section: 'Berita', page: 'Admin Panel', type: 'admin' });
      fetchArticles();
    } catch (error) {
      setToast('❌ Gagal Menghapus');
    }
  };

  const handleAddCategory = async () => {
    const name = prompt('Masukkan nama kategori baru:');
    if (!name) return;
    try {
      await api.post('/categories', { name });
      setToast('✅ Kategori Ditambahkan');
      fetchCategories();
    } catch {
      setToast('❌ Gagal');
    }
  };

  return (
    <div className="p-8 md:p-12 space-y-8 max-w-[1600px] mx-auto pb-20 font-body">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white dark:bg-[#064e3b]/20 p-8 rounded-[2rem] border border-slate-200 dark:border-emerald-900/20 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Manajemen Berita</h1>
          <p className="text-xs text-slate-500 dark:text-emerald-100/50 font-bold mt-1 uppercase tracking-widest">Atur Artikel, Kabar, dan Kategori</p>
        </div>
        
        <button
          onClick={() => openDrawer()}
          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-2xl font-black text-[10px] flex items-center justify-center gap-3 shadow-xl shadow-emerald-600/10 active:scale-95 transition-all uppercase tracking-widest"
        >
          <MaterialIcon name="add_circle" className="text-lg" />
          Tulis Berita
        </button>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-96">
          <MaterialIcon name="search" className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari berita..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-6 py-4 rounded-2xl outline-none bg-white dark:bg-[#064e3b]/10 border border-slate-200 dark:border-emerald-900/20 text-sm font-bold text-slate-900 dark:text-white"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
           <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="flex-1 sm:flex-none px-6 py-4 rounded-2xl outline-none bg-white dark:bg-[#064e3b]/10 border border-slate-200 dark:border-emerald-900/20 text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-white"
            >
              <option value="all">Semua Kategori</option>
              {categories.map((cat) => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
            </select>
            <button onClick={handleAddCategory} className="p-4 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-2xl border border-emerald-100 dark:border-emerald-800/50"><MaterialIcon name="category" /></button>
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
              className="bg-white dark:bg-[#064e3b]/10 p-6 rounded-[2.5rem] border border-slate-200 dark:border-emerald-900/20 flex flex-col group cursor-pointer hover:border-emerald-500/50 transition-all relative overflow-hidden shadow-sm"
              onClick={() => openDrawer(article)}
            >
              <div className="w-full h-44 rounded-3xl bg-slate-50 dark:bg-emerald-900/10 mb-6 overflow-hidden relative">
                 {article.featuredImage ? (
                   <img src={article.featuredImage} alt="" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                 ) : (
                   <div className="w-full h-full flex items-center justify-center"><MaterialIcon name="article" className="text-4xl text-slate-200" /></div>
                 )}
                 <div className="absolute top-4 left-4 flex gap-2">
                    <span className="px-3 py-1 bg-emerald-600 text-white text-[8px] font-black uppercase tracking-widest rounded-lg">{article.category || '-'}</span>
                    {article.isFeatured && <span className="p-1 bg-amber-400 text-white rounded-lg"><MaterialIcon name="star" className="text-[12px]" /></span>}
                 </div>
              </div>

              <h3 className="font-black text-sm tracking-tight text-slate-900 dark:text-white uppercase leading-tight group-hover:text-emerald-600 transition-colors line-clamp-2">{article.title}</h3>
              <p className="text-[10px] text-slate-400 dark:text-emerald-100/30 mt-2 line-clamp-2 font-medium">{article.summary || 'Tidak ada ringkasan'}</p>

              <div className="mt-8 pt-6 border-t border-slate-50 dark:border-emerald-900/10 flex justify-between items-center opacity-40 group-hover:opacity-100 transition-opacity">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${article.isPublished ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">{article.isPublished ? 'Live' : 'Draft'}</span>
                </div>
                <div className="flex items-center gap-1 text-[9px] font-black text-slate-400">
                   <MaterialIcon name="visibility" className="text-xs" />
                   {article.views}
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
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeDrawer} className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm cursor-pointer" />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} className="bg-white dark:bg-[#022c22] w-full sm:max-w-2xl relative z-10 shadow-2xl flex flex-col h-full border-l border-white/5">
              <div className="px-8 py-6 border-b border-slate-100 dark:border-emerald-900/20 flex items-center justify-between bg-white/80 dark:bg-[#022c22]/80 backdrop-blur-xl sticky top-0 z-20">
                <div>
                  <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight uppercase">{editingArticle ? 'Edit Berita' : 'Tulis Berita'}</h2>
                  <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest mt-1">Konfigurasi Konten Artikel</p>
                </div>
                <button onClick={closeDrawer} className="w-10 h-10 rounded-2xl border border-slate-100 dark:border-emerald-900/20 flex items-center justify-center text-slate-400 hover:bg-slate-50 transition-all">
                  <MaterialIcon name="close" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-emerald-100/30">Judul Berita</label>
                  <input required placeholder="Ketik judul..." className="w-full px-6 py-4 rounded-2xl outline-none bg-slate-50 dark:bg-emerald-900/10 border border-slate-200 dark:border-emerald-900/20 focus:border-emerald-500 text-sm font-bold text-slate-900 dark:text-white" value={formData.title} onChange={e => { setFormData({...formData, title: e.target.value, slug: generateSlug(e.target.value)}); }} />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-emerald-100/30">URL Slug (Auto)</label>
                  <input required placeholder="judul-berita" className="w-full px-6 py-4 rounded-2xl outline-none bg-slate-50 dark:bg-emerald-900/10 border border-slate-200 dark:border-emerald-900/20 text-xs font-mono text-slate-400" value={formData.slug} onChange={e => setFormData({...formData, slug: generateSlug(e.target.value)})} />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-emerald-100/30">Visual Utama</label>
                  <div className="flex gap-2">
                    <input placeholder="URL Gambar..." className="flex-1 px-6 py-4 rounded-2xl outline-none bg-slate-50 dark:bg-emerald-900/10 border border-slate-200 dark:border-emerald-900/20 text-sm font-bold text-slate-900 dark:text-white" value={formData.featuredImage} onChange={e => setFormData({...formData, featuredImage: e.target.value})} />
                    <button onClick={() => setIsPickerOpen(true)} className="px-6 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-2xl border border-emerald-100 dark:border-emerald-900/30"><MaterialIcon name="image" /></button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-emerald-100/30">Kategori</label>
                    <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full px-6 py-4 rounded-2xl outline-none bg-slate-50 dark:bg-emerald-900/10 border border-slate-200 dark:border-emerald-900/20 text-sm font-bold text-slate-900 dark:text-white">
                       <option value="">Pilih Kategori</option>
                       {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-emerald-100/30">Penulis</label>
                    <input placeholder="Nama Penulis..." className="w-full px-6 py-4 rounded-2xl outline-none bg-slate-50 dark:bg-emerald-900/10 border border-slate-200 dark:border-emerald-900/20 text-sm font-bold text-slate-900 dark:text-white" value={formData.author} onChange={e => setFormData({...formData, author: e.target.value})} />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-emerald-100/30">Ringkasan</label>
                  <textarea placeholder="Ringkasan singkat..." className="w-full px-6 py-4 rounded-2xl outline-none bg-slate-50 dark:bg-emerald-900/10 border border-slate-200 dark:border-emerald-900/20 focus:border-emerald-500 text-sm font-bold text-slate-900 dark:text-white resize-none" rows={2} value={formData.summary} onChange={e => setFormData({...formData, summary: e.target.value})} />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-emerald-100/30">Konten Artikel</label>
                  <div className="rounded-2xl border border-slate-200 dark:border-emerald-900/20 overflow-hidden bg-white dark:bg-[#022c22]">
                    <TiptapEditor content={formData.content} onChange={val => setFormData({...formData, content: val})} />
                  </div>
                </div>

                <div className="flex gap-4">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" checked={formData.isPublished} onChange={e => setFormData({...formData, isPublished: e.target.checked})} className="w-5 h-5 rounded-lg accent-emerald-600" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Publikasikan</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" checked={formData.isFeatured} onChange={e => setFormData({...formData, isFeatured: e.target.checked})} className="w-5 h-5 rounded-lg accent-amber-500" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Unggulan</span>
                  </label>
                </div>
              </div>

              <div className="p-8 border-t border-slate-100 dark:border-emerald-900/20 bg-white dark:bg-[#022c22]">
                <button onClick={handleSubmit} disabled={isSaving} className="w-full py-5 bg-emerald-600 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-widest hover:bg-emerald-700 shadow-xl shadow-emerald-600/20 transition-all flex items-center justify-center gap-3">
                  {isSaving ? <MaterialIcon name="refresh" className="animate-spin" /> : <MaterialIcon name="save" />}
                  {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <MediaPicker isOpen={isPickerOpen} onClose={() => setIsPickerOpen(false)} onSelect={(url) => { setFormData(p => ({ ...p, featuredImage: url })); setIsPickerOpen(false); }} />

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
