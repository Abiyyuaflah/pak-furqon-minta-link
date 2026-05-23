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
  <span className={`material-symbols-outlined ${className}`} style={{ fontVariationSettings: `'FILL' 1` }}>
    {name}
  </span>
);

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
};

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
    }
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setEditingArticle(null);
  };

  const handleTitleChange = (title: string) => {
    setFormData(prev => ({
      ...prev,
      title,
      slug: prev.slug || generateSlug(title),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const data = {
      ...formData,
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
    };

    try {
      if (editingArticle) {
        await api.put(`/articles/${editingArticle.id}`, data);
        setToast('✅ Perubahan Disimpan');
        logActivity({
          action: 'Mengubah',
          actor: 'Administrator',
          target: formData.title,
          section: 'Berita',
          page: 'Admin Panel',
          type: 'admin'
        });
      } else {
        await api.post('/articles', data);
        setToast('✅ Berita Berhasil Ditambahkan');
        logActivity({
          action: 'Membuat',
          actor: 'Administrator',
          target: formData.title,
          section: 'Berita',
          page: 'Admin Panel',
          type: 'admin'
        });
      }
      fetchArticles();
      closeDrawer();
    } catch (error: any) {
      setToast(`❌ ${error.response?.data?.error || 'Gagal menyimpan'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm('Hapus berita ini?')) return;
    try {
      await api.delete(`/articles/${id}`);
      setToast('✅ Berita Dihapus');
      logActivity({
        action: 'Menghapus',
        actor: 'Administrator',
        target: title,
        section: 'Berita',
        page: 'Admin Panel',
        type: 'admin'
      });
      fetchArticles();
    } catch (error) {
      setToast('❌ Gagal menghapus');
    }
  };

  const toggleFeatured = async (article: Article) => {
    try {
      await api.patch(`/articles/${article.id}/featured`, { isFeatured: !article.isFeatured });
      fetchArticles();
    } catch (error) {
      setToast('❌ Gagal mengubah status');
    }
  };

  const togglePublish = async (article: Article) => {
    try {
      await api.patch(`/articles/${article.id}/publish`, { isPublished: !article.isPublished });
      fetchArticles();
    } catch (error) {
      setToast('❌ Gagal mengubah status');
    }
  };

  const handleAddCategory = async () => {
    const name = prompt('Masukkan nama kategori baru:');
    if (!name) return;
    try {
      await api.post('/categories', { name });
      setToast('✅ Kategori Ditambahkan');
      fetchCategories();
    } catch (error: any) {
      setToast(`❌ ${error.response?.data?.error || 'Gagal menambahkan kategori'}`);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-20 font-body">
      <div className="flex justify-between items-center bg-white dark:bg-emerald-950/20 p-6 rounded-xl border border-slate-100 dark:border-emerald-900/10 shadow-sm">
        <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-widest uppercase">Berita</h1>
        <button
          onClick={() => openDrawer()}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-none font-black text-[10px] uppercase tracking-widest active:scale-95 transition-all flex items-center gap-2 shadow-lg shadow-emerald-900/10"
        >
          <MaterialIcon name="add" className="text-sm" />
          Tambah Baru
        </button>
      </div>

      <div className="bg-white dark:bg-emerald-950/20 rounded-xl border border-slate-100 dark:border-emerald-900/10 shadow-sm">
        <div className="p-4 border-b border-slate-100 dark:border-emerald-900/10 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <MaterialIcon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-emerald-100/30" />
            <input
              type="text"
              placeholder="Cari berita..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-emerald-900/20 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none bg-white dark:bg-emerald-900/10 text-slate-900 dark:text-white"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-2 border border-slate-200 dark:border-emerald-900/20 rounded-lg focus:border-emerald-500 outline-none bg-white dark:bg-emerald-900/10 text-slate-900 dark:text-white"
            >
              <option value="all" className="dark:bg-emerald-950 dark:text-white">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name} className="dark:bg-emerald-950 dark:text-white">{cat.name}</option>
              ))}
            </select>
            <button
              onClick={handleAddCategory}
              className="px-4 py-2 border border-slate-200 dark:border-emerald-900/20 rounded-lg hover:bg-slate-50 dark:hover:bg-emerald-900/10 text-slate-600 dark:text-emerald-100/60"
            >
              + Kategori
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0 border-t border-l border-slate-100 dark:border-emerald-900/10">
          {isLoading ? (
            <div className="col-span-full py-20 text-center opacity-20">
              <MaterialIcon name="refresh" className="animate-spin text-4xl" />
            </div>
          ) : articles.length === 0 ? (
            <div className="col-span-full py-20 text-center text-slate-400 dark:text-emerald-100/30">
              <MaterialIcon name="newspaper" className="text-4xl mb-4 opacity-30" />
              <p className="text-[10px] font-black uppercase tracking-widest">Belum ada berita</p>
            </div>
          ) : (
            articles.map((article, i) => (
              <motion.div
                key={article.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                className="bg-white dark:bg-emerald-950/20 p-6 border-r border-b border-slate-100 dark:border-emerald-900/10 flex flex-col group cursor-pointer hover:bg-slate-50 dark:hover:bg-emerald-900/10 transition-colors relative overflow-hidden"
                onClick={() => openDrawer(article)}
              >
                <div className="absolute top-0 left-0 w-1 h-0 bg-emerald-600 group-hover:h-full transition-all duration-300" />

                <div className="flex justify-between items-start mb-4">
                  {article.featuredImage ? (
                    <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-100 dark:border-emerald-900/40">
                      <img src={article.featuredImage} alt="" className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center border border-emerald-100 dark:border-emerald-900/40">
                      <MaterialIcon name="article" className="text-xl text-emerald-600 dark:!text-emerald-300" />
                    </div>
                  )}
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(article.id, article.title); }}
                    className="opacity-0 group-hover:opacity-100 w-8 h-8 flex items-center justify-center text-slate-300 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-all rounded-none"
                  >
                    <MaterialIcon name="delete" className="text-sm" />
                  </button>
                </div>

                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-[8px] font-bold rounded-full">
                    {article.category || '-'}
                  </span>
                  <div className="flex items-center gap-1 text-[8px] text-slate-400 dark:text-emerald-100/40">
                    <MaterialIcon name="visibility" className="text-[10px]" />
                    {article.views}
                  </div>
                </div>

                <h3 className="font-black text-xs tracking-widest text-slate-900 dark:text-white uppercase mb-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors line-clamp-2">
                  {article.title}
                </h3>

                <p className="text-[9px] font-medium text-slate-400 dark:text-emerald-100/30 line-clamp-2 mb-4">
                  {article.summary || 'Tidak ada ringkasan'}
                </p>

                <div className="mt-auto pt-3 flex items-center justify-between border-t border-slate-50 dark:border-emerald-900/10 opacity-60 group-hover:opacity-100 transition-opacity">
                  <div className="flex items-center gap-2 text-[8px] text-slate-400 dark:text-emerald-100/40">
                    <MaterialIcon name="person" className="text-[10px]" />
                    <span>{article.author || '-'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => { e.stopPropagation(); togglePublish(article); }}
                      className={`px-1.5 py-0.5 text-[7px] font-black rounded-none uppercase tracking-wider ${article.isPublished ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}
                    >
                      {article.isPublished ? 'Live' : 'Draft'}
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleFeatured(article); }}
                      className={`px-1.5 py-0.5 text-[7px] font-black rounded-none uppercase tracking-wider ${article.isFeatured ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'}`}
                    >
                      {article.isFeatured ? 'Feat' : '-'}
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      <AnimatePresence>
        {isDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeDrawer}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm cursor-pointer"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="bg-white dark:bg-emerald-950 w-full max-w-2xl relative z-10 shadow-2xl flex flex-col h-full border-l border-white/5"
            >
              <div className="px-8 py-6 border-b border-slate-50 dark:border-emerald-900/10 flex items-center justify-between sticky top-0 z-20 bg-white dark:bg-emerald-950">
                <div>
                  <h2 className="text-sm font-black text-slate-900 dark:text-white tracking-widest uppercase">
                    {editingArticle ? 'Edit Berita' : 'Berita Baru'}
                  </h2>
                  <p className="text-[8px] font-black text-emerald-600 uppercase tracking-[0.2em] mt-1">Konfigurasi Artikel</p>
                </div>
                <button onClick={closeDrawer} className="w-10 h-10 border border-slate-100 dark:border-emerald-900/30 flex items-center justify-center text-slate-400 hover:text-red-500 transition-all">
                  <MaterialIcon name="close" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 dark:text-emerald-100/50 uppercase tracking-widest">Judul</label>
                  <input
                    required
                    placeholder="Judul berita"
                    value={formData.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-5 py-4 text-xs font-bold outline-none focus:border-emerald-600 transition-all dark:text-white dark:placeholder:text-emerald-100/30"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 dark:text-emerald-100/50 uppercase tracking-widest">Slug</label>
                  <input
                    required
                    placeholder="judul-berita"
                    value={formData.slug}
                    onChange={(e) => setFormData(prev => ({ ...prev, slug: generateSlug(e.target.value) }))}
                    className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-5 py-4 text-xs font-bold outline-none focus:border-emerald-600 transition-all font-mono dark:text-white dark:placeholder:text-emerald-100/30"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 dark:text-emerald-100/50 uppercase tracking-widest">Ringkasan</label>
                  <textarea
                    value={formData.summary}
                    onChange={(e) => setFormData(prev => ({ ...prev, summary: e.target.value }))}
                    rows={3}
                    className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-5 py-4 text-xs font-bold outline-none focus:border-emerald-600 transition-all resize-none dark:text-white dark:placeholder:text-emerald-100/30"
                    placeholder="Ringkasan singkat berita"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 dark:text-emerald-100/50 uppercase tracking-widest">Konten</label>
                  <div className="border border-slate-100 dark:border-emerald-900/20 focus-within:border-emerald-600 transition-all">
                    <TiptapEditor
                      content={formData.content}
                      onChange={(content) => setFormData(prev => ({ ...prev, content }))}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 dark:text-emerald-100/50 uppercase tracking-widest">Gambar Utama</label>
                  <div className="relative group">
                    <input
                      value={formData.featuredImage}
                      onChange={(e) => setFormData(prev => ({ ...prev, featuredImage: e.target.value }))}
                      className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-5 py-4 text-xs font-bold outline-none pr-14 focus:border-emerald-600 transition-all dark:text-white dark:placeholder:text-emerald-100/30"
                      placeholder="URL gambar..."
                    />
                    <button
                      type="button"
                      onClick={() => setIsPickerOpen(true)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white transition-all shadow-sm active:scale-90"
                    >
                      <MaterialIcon name="image" className="text-lg" />
                    </button>
                  </div>
                  {formData.featuredImage && (
                    <img src={formData.featuredImage} alt="Preview" className="mt-2 w-32 h-20 object-cover rounded-none" />
                  )}
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-400 dark:text-emerald-100/50 uppercase tracking-widest">Kategori</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-5 py-4 text-xs font-bold outline-none focus:border-emerald-600 transition-all dark:text-white"
                    >
                      <option value="" className="dark:bg-emerald-950 dark:text-white">Pilih Kategori</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.name} className="dark:bg-emerald-950 dark:text-white">{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-400 dark:text-emerald-100/50 uppercase tracking-widest">Author</label>
                    <input
                      value={formData.author}
                      onChange={(e) => setFormData(prev => ({ ...prev, author: e.target.value }))}
                      className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-5 py-4 text-xs font-bold outline-none focus:border-emerald-600 transition-all dark:text-white dark:placeholder:text-emerald-100/30"
                      placeholder="Nama author"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 dark:text-emerald-100/50 uppercase tracking-widest">Tags (pisahkan dengan koma)</label>
                  <input
                    value={formData.tags}
                    onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                    className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-5 py-4 text-xs font-bold outline-none focus:border-emerald-600 transition-all dark:text-white dark:placeholder:text-emerald-100/30"
                    placeholder="tag1, tag2, tag3"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 dark:text-emerald-100/50 uppercase tracking-widest">Tanggal Publish</label>
                  <input
                    type="date"
                    value={formData.publishedAt}
                    onChange={(e) => setFormData(prev => ({ ...prev, publishedAt: e.target.value }))}
                    className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-5 py-4 text-xs font-bold outline-none focus:border-emerald-600 transition-all dark:text-white"
                  />
                </div>

                <div className="p-6 bg-slate-50 dark:bg-emerald-900/5 border border-slate-100 dark:border-emerald-900/10 flex items-center justify-between">
                  <div>
                    <p className="text-[9px] font-black text-slate-400 dark:text-emerald-100/50 uppercase tracking-widest">Status Featured</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, isFeatured: !prev.isFeatured }))}
                    className={`w-14 h-7 rounded-none relative transition-all ${formData.isFeatured ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-600'}`}
                  >
                    <div className={`absolute top-1 w-5 h-5 bg-white transition-all ${formData.isFeatured ? 'left-8' : 'left-1'}`} />
                  </button>
                </div>

                <div className="p-6 bg-slate-50 dark:bg-emerald-900/5 border border-slate-100 dark:border-emerald-900/10 flex items-center justify-between">
                  <div>
                    <p className="text-[9px] font-black text-slate-400 dark:text-emerald-100/50 uppercase tracking-widest">Status Publikasi</p>
                    <p className="text-[7px] font-bold text-emerald-600 uppercase mt-1">
                      {formData.isPublished ? 'Artikel ini sudah Live' : 'Artikel ini dalam Draft'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, isPublished: !prev.isPublished }))}
                    className={`w-14 h-7 rounded-none relative transition-all ${formData.isPublished ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-600'}`}
                  >
                    <div className={`absolute top-1 w-5 h-5 bg-white transition-all ${formData.isPublished ? 'left-8' : 'left-1'}`} />
                  </button>
                </div>
              </form>

              <div className="p-8 border-t border-slate-50 dark:border-emerald-900/10 bg-white dark:bg-emerald-950">
                <button
                  onClick={handleSubmit}
                  disabled={isSaving}
                  className="w-full py-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-none font-black text-[10px] uppercase tracking-widest active:scale-[0.98] transition-all flex items-center justify-center gap-3 shadow-xl shadow-emerald-900/10 disabled:opacity-70"
                >
                  {isSaving ? <MaterialIcon name="refresh" className="animate-spin text-sm" /> : <MaterialIcon name="save" className="text-sm" />}
                  {isSaving ? 'Memproses...' : 'Simpan Berita'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <MediaPicker
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onSelect={(url) => {
          setFormData(prev => ({ ...prev, featuredImage: url }));
          setIsPickerOpen(false);
        }}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-8 right-8 z-[110] bg-emerald-900 text-white px-6 py-4 rounded-none shadow-2xl flex items-center gap-3 border border-emerald-400/20"
          >
            <span className="material-symbols-outlined text-emerald-400">check_circle</span>
            <span className="font-bold text-sm tracking-widest uppercase text-[10px]">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
