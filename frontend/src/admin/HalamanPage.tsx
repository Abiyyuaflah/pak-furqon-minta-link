import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import MediaPicker from '../components/MediaPicker';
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
  return new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
};

const PAGE_META: Record<string, { label: string; fields: { key: string; label: string; type: 'text' | 'textarea' | 'image' | 'images'; placeholder?: string; group: string }[] }> = {
  'home': {
    label: 'Beranda',
    fields: [
      { key: 'hero_title', label: 'Judul Utama', type: 'textarea', placeholder: 'Data Terpadu, Solusi Cerdas, Hasil Maksimal', group: 'Bagian Atas (Hero)' },
      { key: 'hero_subtitle', label: 'Deskripsi Hero', type: 'textarea', placeholder: 'Kami menghadirkan ekosistem data...', group: 'Bagian Atas (Hero)' },
      { key: 'hero_image', label: 'Gambar Background Hero (Carousel)', type: 'images', placeholder: 'URL Gambar', group: 'Bagian Atas (Hero)' },
      { key: 'services_title', label: 'Judul Seksi Layanan', type: 'text', placeholder: 'Solusi terbaik untuk Anda!', group: 'Layanan Kami' },
      { key: 'services_subtitle', label: 'Deskripsi Seksi Layanan', type: 'textarea', placeholder: 'Kami merancang layanan...', group: 'Layanan Kami' },
      { key: 'about_title', label: 'Judul Tentang Kami', type: 'text', placeholder: 'Memiliki pengalaman...', group: 'Tentang Kami' },
      { key: 'about_body', label: 'Konten Tentang Kami', type: 'textarea', placeholder: 'Wahana Data Utama didirikan...', group: 'Tentang Kami' },
      { key: 'director_name', label: 'Nama Direktur', type: 'text', placeholder: 'Ir. Yudi A. Idrus, M.M', group: 'Direktur' },
      { key: 'director_title', label: 'Jabatan Direktur', type: 'text', placeholder: 'Direktur Utama', group: 'Direktur' },
      { key: 'clients_title', label: 'Judul Seksi Klien', type: 'text', placeholder: 'Kepercayaan klien terhadap kami', group: 'Klien' },
      { key: 'clients_subtitle', label: 'Deskripsi Seksi Klien', type: 'textarea', placeholder: 'Kami bangga menjadi bagian...', group: 'Klien' },
      { key: 'gallery_title', label: 'Judul Galeri', type: 'text', placeholder: 'Galeri Kami', group: 'Galeri Foto' },
    ]
  },
  'tentang-kami': {
    label: 'Tentang Kami',
    fields: [
      { key: 'hero_title', label: 'Judul Utama', type: 'text', placeholder: 'Your Data Is Our Business', group: 'Bagian Atas (Hero)' },
      { key: 'hero_subtitle', label: 'Deskripsi Hero', type: 'textarea', placeholder: 'Dedikasi Kami Untuk Akurasi Data...', group: 'Bagian Atas (Hero)' },
      { key: 'hero_image', label: 'Gambar Hero', type: 'image', placeholder: 'URL Gambar', group: 'Bagian Atas (Hero)' },
      { key: 'about_title', label: 'Judul Profil', type: 'text', placeholder: 'Tentang Kami', group: 'Profil Perusahaan' },
      { key: 'about_body', label: 'Konten Profil', type: 'textarea', placeholder: 'Wahana Data Utama...', group: 'Profil Perusahaan' },
      { key: 'about_image', label: 'Gambar Profil', type: 'image', placeholder: 'URL Gambar Perusahaan', group: 'Profil Perusahaan' },
      { key: 'tagline', label: 'Tagline', type: 'textarea', placeholder: '"Data Is Our Business"', group: 'Tagline' },
      { key: 'tagline_body', label: 'Isi Tagline', type: 'textarea', placeholder: 'Komitmen kami terhadap data...', group: 'Tagline' },
      { key: 'innovation_title', label: 'Judul Inovasi', type: 'text', placeholder: 'Garda Terdepan Inovasi', group: 'Inovasi' },
      { key: 'innovation_body', label: 'Konten Inovasi', type: 'textarea', placeholder: 'Kami terus berinovasi...', group: 'Inovasi' },
      { key: 'visi', label: 'Pernyataan Visi', type: 'textarea', placeholder: 'Menjadi perusahaan...', group: 'Visi & Misi' },
      { key: 'misi', label: 'Daftar Misi', type: 'textarea', placeholder: '• Melakukan riset...', group: 'Visi & Misi' },
      { key: 'team_title', label: 'Judul Tim', type: 'text', placeholder: 'Jajaran Direksi', group: 'Tim' },
      { key: 'team_subtitle', label: 'Deskripsi Tim', type: 'textarea', placeholder: 'Tim kepemimpinan kami...', group: 'Tim' },
      { key: 'dir1_name', label: 'Nama Direktur 1', type: 'text', placeholder: 'Ir. Yudi A. Idrus, M.M', group: 'Direksi' },
      { key: 'dir1_image', label: 'Foto Direktur 1', type: 'image', placeholder: 'URL Foto', group: 'Direksi' },
      { key: 'dir2_name', label: 'Nama Direktur 2', type: 'text', placeholder: 'Nama Direktur', group: 'Direksi' },
      { key: 'dir2_image', label: 'Foto Direktur 2', type: 'image', placeholder: 'URL Foto', group: 'Direksi' },
      { key: 'dir3_name', label: 'Nama Direktur 3', type: 'text', placeholder: 'Nama Direktur', group: 'Direksi' },
      { key: 'dir3_image', label: 'Foto Direktur 3', type: 'image', placeholder: 'URL Foto', group: 'Direksi' },
      { key: 'dir4_name', label: 'Nama Direktur 4', type: 'text', placeholder: 'Nama Direktur', group: 'Direksi' },
      { key: 'dir4_image', label: 'Foto Direktur 4', type: 'image', placeholder: 'URL Foto', group: 'Direksi' },
      { key: 'dir5_name', label: 'Nama Direktur 5', type: 'text', placeholder: 'Nama Direktur', group: 'Direksi' },
      { key: 'dir5_image', label: 'Foto Direktur 5', type: 'image', placeholder: 'URL Foto', group: 'Direksi' },
    ]
  },
  'layanan': {
    label: 'Layanan',
    fields: [
      { key: 'hero_title', label: 'Judul Utama', type: 'textarea', placeholder: 'Solusi Data Terpadu', group: 'Bagian Atas (Hero)' },
      { key: 'hero_subtitle', label: 'Deskripsi Hero', type: 'textarea', placeholder: 'Kami menyediakan solusi...', group: 'Bagian Atas (Hero)' },
      { key: 'hero_image', label: 'Gambar Hero', type: 'image', placeholder: 'URL Gambar', group: 'Bagian Atas (Hero)' },
      { key: 'intro_title', label: 'Judul Intro', type: 'textarea', placeholder: 'Jelajahi beragam solusi terbaik!', group: 'Pendahuluan' },
      { key: 'intro_body', label: 'Konten Intro', type: 'textarea', placeholder: 'Kami menawarkan berbagai layanan...', group: 'Pendahuluan' },
      { key: 'intro_image', label: 'Gambar Intro', type: 'image', placeholder: 'URL Gambar', group: 'Pendahuluan' },
      { key: 'cta_text', label: 'Teks CTA', type: 'text', placeholder: 'Mulai Sekarang', group: 'Ajakan' },
    ]
  },
  'pengalaman': {
    label: 'Pengalaman',
    fields: [
      { key: 'hero_title', label: 'Judul Utama', type: 'text', placeholder: 'Authority in Data', group: 'Bagian Atas (Hero)' },
      { key: 'hero_body', label: 'Deskripsi Hero', type: 'textarea', placeholder: 'Jejak Kolaborasi Dan Kepercayaan...', group: 'Bagian Atas (Hero)' },
      { key: 'hero_image', label: 'Gambar Hero', type: 'image', placeholder: 'URL Gambar', group: 'Bagian Atas (Hero)' },
      { key: 'experience_title', label: 'Judul Pengalaman', type: 'text', placeholder: 'Collaboration Experience', group: 'Pengalaman' },
      { key: 'experience_subtitle', label: 'Deskripsi Pengalaman', type: 'textarea', placeholder: 'Perjalanan kolaborasi kami...', group: 'Pengalaman' },
      { key: 'commitment_body', label: 'Konten Komitmen', type: 'textarea', placeholder: 'Komitmen kami terhadap kualitas...', group: 'Komitmen' },
    ]
  },
  'kontak': {
    label: 'Kontak',
    fields: [
      { key: 'hero_title', label: 'Judul Utama', type: 'text', placeholder: 'Ayo Mulai Diskusi Strategis', group: 'Bagian Atas (Hero)' },
      { key: 'hero_subtitle', label: 'Deskripsi Hero', type: 'textarea', placeholder: 'Hubungi kami untuk diskusi...', group: 'Bagian Atas (Hero)' },
      { key: 'hero_image', label: 'Gambar Hero', type: 'image', placeholder: 'URL Gambar', group: 'Bagian Atas (Hero)' },
    ]
  },
  'article': {
    label: 'Berita',
    fields: [
      { key: 'hero_title', label: 'Judul Utama', type: 'text', placeholder: 'Berita & Artikel', group: 'Bagian Atas (Hero)' },
      { key: 'hero_subtitle', label: 'Deskripsi Hero', type: 'textarea', placeholder: 'Informasi terkini dari Wahana Data Utama...', group: 'Bagian Atas (Hero)' },
      { key: 'hero_image', label: 'Gambar Hero', type: 'image', placeholder: 'URL Gambar', group: 'Bagian Atas (Hero)' },
    ]
  },
};

const INITIAL_PAGES: { slug: string; label: string }[] = [
  { slug: 'home', label: 'Beranda' },
  { slug: 'tentang-kami', label: 'Tentang Kami' },
  { slug: 'layanan', label: 'Layanan' },
  { slug: 'pengalaman', label: 'Pengalaman' },
  { slug: 'article', label: 'Berita' },
  { slug: 'kontak', label: 'Kontak' },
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
      console.error('Failed to fetch pages from API');
      setPages([]);
    } finally {
      setIsLoading(false);
    }
  };

  const openEditor = (page: Page) => {
    const meta = PAGE_META[page.slug];
    if (!meta) return;
    const initial: Record<string, any> = {};
    meta.fields.forEach(f => { initial[f.key] = page.sections?.[f.key] || ''; });
    initial._metaTitle = page.metaTitle || '';
    initial._metaDesc = page.metaDesc || '';
    initial._isPublished = page.isPublished;
    setFormData(initial);
    setEditingPage(page);
  };

  const handleSave = async () => {
    if (!editingPage) return;
    setIsSaving(true);
    try {
      const meta = PAGE_META[editingPage.slug];
      const sections: Record<string, any> = {};
      meta.fields.forEach(f => { sections[f.key] = formData[f.key] || ''; });
      await api.put(`/pages/${editingPage.slug}`, {
        title: editingPage.title, metaTitle: formData._metaTitle, metaDesc: formData._metaDesc, sections, isPublished: formData._isPublished,
      });
      setToast('Perubahan Disimpan');
      setEditingPage(null);
      navigate('/admin/pages');
      fetchPages();
    } catch (err: any) {
      setToast('Gagal Menyimpan');
    } finally {
      setIsSaving(false);
    }
  };

  const pageDisplay = INITIAL_PAGES.map(ip => {
    const found = pages.find(p => p.slug === ip.slug);
    return found ? found : null;
  }).filter(Boolean) as Page[];

  const getGroupedFields = (slug: string) => {
    const meta = PAGE_META[slug];
    if (!meta) return {};
    return meta.fields.reduce((acc, field) => {
      if (!acc[field.group]) acc[field.group] = [];
      acc[field.group].push(field);
      return acc;
    }, {} as Record<string, typeof meta.fields>);
  };

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-20 font-body">
      {/* Page Header */}
      <div className="flex justify-between items-center bg-white dark:bg-brand-900/40 p-8 rounded-3xl border border-slate-200 dark:border-brand-800/40 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Manajemen Halaman</h1>
          <p className="text-sm text-slate-500 dark:text-brand-400 font-medium mt-1">Atur Konten Statis Website Wahana Data Utama</p>
        </div>
      </div>

      {/* Pages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {isLoading ? (
          <div className="col-span-full py-20 text-center opacity-20"><MaterialIcon name="refresh" className="animate-spin text-4xl" /></div>
        ) : pageDisplay.length === 0 ? (
          <div className="col-span-full py-20 text-center">
            <MaterialIcon name="article" className="text-5xl text-slate-300 dark:text-brand-800 mb-4" />
            <h3 className="text-lg font-bold text-slate-500 dark:text-brand-400">Belum ada halaman di database</h3>
            <p className="text-sm text-slate-400 dark:text-brand-500 mt-2">Jalankan seed database untuk membuat halaman default.</p>
          </div>
        ) : (
          pageDisplay.map((page, idx) => (
            <motion.div
              key={page.slug}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}
              className="admin-card p-6 lg:p-8 flex flex-col group cursor-pointer hover:border-brand-500/50 transition-all"
              onClick={() => openEditor(page)}
            >
              <div className="flex justify-between items-start mb-8">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border shadow-sm group-hover:bg-brand-100 transition-colors ${page.isPublished ? 'border-brand-100 dark:border-brand-700 text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-800' : 'border-slate-200 dark:border-brand-800 text-slate-400 dark:text-brand-500 bg-slate-50 dark:bg-brand-900/50'}`}>
                  <MaterialIcon name={page.slug === 'home' ? 'home' : page.slug === 'tentang-kami' ? 'info' : page.slug === 'layanan' ? 'handshake' : page.slug === 'pengalaman' ? 'work' : page.slug === 'kontak' ? 'contact_mail' : 'description'} className="text-2xl" />
                </div>
                <div className={`text-[10px] font-bold uppercase tracking-wider border px-2 py-1 rounded-lg ${page.isPublished ? 'text-brand-600 dark:text-brand-400 border-brand-200 dark:border-brand-700 bg-brand-50 dark:bg-brand-500/10' : 'text-slate-400 dark:text-brand-500 border-slate-200 dark:border-brand-800 bg-slate-50 dark:bg-brand-900/50'}`}>{page.isPublished ? 'Live' : 'Draft'}</div>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight group-hover:text-brand-600 transition-colors">{page.title}</h3>
              <p className="text-xs font-mono text-slate-400 dark:text-brand-500 mt-2">/{page.slug}</p>
              
              <div className="mt-8 pt-6 border-t border-slate-50 dark:border-brand-800/40 flex justify-between items-center opacity-60 group-hover:opacity-100 transition-opacity">
                <span className="text-[10px] font-bold text-slate-400 dark:text-brand-500 uppercase tracking-wider">{timeAgo(page.updatedAt)}</span>
                <MaterialIcon name="arrow_forward" className="text-sm text-brand-600 dark:text-brand-400" />
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Editor Drawer */}
      <AnimatePresence>
        {editingPage && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setEditingPage(null)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }} className="bg-white dark:bg-brand-900 w-full max-w-2xl relative z-10 shadow-2xl flex flex-col h-full border-l border-slate-200 dark:border-brand-800">
              <div className="px-8 py-6 border-b border-slate-100 dark:border-brand-800/40 flex items-center justify-between bg-white/80 dark:bg-brand-900/80 backdrop-blur-md sticky top-0 z-20">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight uppercase">{editingPage.title}</h2>
                  <p className="text-[10px] font-bold text-brand-600 dark:text-brand-400 uppercase tracking-widest mt-0.5">Konfigurasi Konten Halaman</p>
                </div>
                <button onClick={() => setEditingPage(null)} className="p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-brand-800 transition-all"><MaterialIcon name="close" className="text-2xl" /></button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-12 custom-scrollbar">
                {/* SEO Section */}
                <div className="bg-slate-50 dark:bg-brand-950/40 p-8 rounded-3xl border border-slate-100 dark:border-brand-800/40">
                   <h3 className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider mb-6 flex items-center gap-2"><MaterialIcon name="search" className="text-lg" /> Optimasi SEO</h3>
                   <div className="space-y-4">
                     <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-400 dark:text-brand-500 uppercase tracking-widest ml-1">Meta Title</label>
                        <input value={formData._metaTitle || ''} onChange={e => setFormData(p => ({ ...p, _metaTitle: e.target.value }))} className="admin-input bg-white dark:bg-brand-900" placeholder="Judul untuk Google Search..." />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-400 dark:text-brand-500 uppercase tracking-widest ml-1">Meta Description</label>
                        <textarea value={formData._metaDesc || ''} onChange={e => setFormData(p => ({ ...p, _metaDesc: e.target.value }))} className="admin-input bg-white dark:bg-brand-900 resize-none" rows={3} placeholder="Ringkasan halaman untuk Google..." />
                     </div>
                   </div>
                </div>

                {/* Content Sections */}
                {Object.entries(getGroupedFields(editingPage.slug)).map(([groupName, fields]) => (
                  <div key={groupName} className="space-y-6">
                    <h3 className="text-xs font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider flex items-center gap-3">
                      <span className="w-1.5 h-1.5 bg-brand-600 rounded-full" />
                      {groupName}
                    </h3>
                    <div className="space-y-6 pl-4 border-l-2 border-slate-50 dark:border-brand-800/40 ml-1">
                      {fields.map(field => (
                        <div key={field.key} className="space-y-2">
                          <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-brand-400">{field.label}</label>
                          {field.type === 'images' ? (
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                {(Array.isArray(formData[field.key]) ? formData[field.key] : (formData[field.key] ? [formData[field.key]] : [])).map((imgUrl: string, idx: number) => (
                                  <div key={idx} className="relative group aspect-[16/9] rounded-2xl overflow-hidden border-2 border-slate-100 dark:border-brand-800 shadow-sm">
                                    <img src={imgUrl.startsWith('http') ? imgUrl : (import.meta as any).env.VITE_API_URL?.replace('/api/v1', '') + imgUrl} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                      <button 
                                        onClick={() => {
                                          const current = Array.isArray(formData[field.key]) ? formData[field.key] : [formData[field.key]];
                                          const next = [...current];
                                          next.splice(idx, 1);
                                          setFormData(p => ({ ...p, [field.key]: next }));
                                        }}
                                        className="w-10 h-10 bg-red-500 text-white rounded-full flex items-center justify-center hover:scale-110 transition-all shadow-lg"
                                      >
                                        <MaterialIcon name="delete" className="text-xl" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                                <button 
                                  onClick={() => { setActiveField(field.key); setIsPickerOpen(true); }}
                                  className="aspect-[16/9] rounded-2xl border-2 border-dashed border-slate-200 dark:border-brand-800 flex flex-col items-center justify-center text-slate-400 hover:text-brand-600 hover:border-brand-600 hover:bg-brand-50 transition-all"
                                >
                                  <MaterialIcon name="add_photo_alternate" className="text-3xl" />
                                  <span className="text-[10px] font-bold mt-1 uppercase tracking-widest">Tambah</span>
                                </button>
                              </div>
                            </div>
                          ) : field.type === 'textarea' ? (
                            <div className="rounded-2xl border border-slate-200 dark:border-brand-800 shadow-sm overflow-hidden bg-white dark:bg-brand-950/50">
                              <TiptapEditor content={formData[field.key] || ''} onChange={val => setFormData(p => ({ ...p, [field.key]: val }))} />
                            </div>
                          ) : (
                            field.type === 'image' ? (
                              <div className="flex gap-2">
                                <input value={formData[field.key] || ''} onChange={e => setFormData(p => ({ ...p, [field.key]: e.target.value }))} className="admin-input flex-1" placeholder={field.placeholder} />
                                <button onClick={() => { setActiveField(field.key); setIsPickerOpen(true); }} className="p-3 bg-brand-50 dark:bg-brand-800 text-brand-600 dark:text-brand-400 rounded-xl border border-brand-100 dark:border-brand-700 hover:bg-brand-100 transition-all"><MaterialIcon name="image" /></button>
                              </div>
                            ) : (
                              <input value={formData[field.key] || ''} onChange={e => setFormData(p => ({ ...p, [field.key]: e.target.value }))} className="admin-input" placeholder={field.placeholder} />
                            )
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {/* Publish Switch */}
                <label className="flex items-center gap-3 cursor-pointer pt-4 p-1 group">
                  <input type="checkbox" checked={formData._isPublished} onChange={e => setFormData(p => ({ ...p, _isPublished: e.target.checked }))} className="w-5 h-5 rounded-lg accent-brand-600 cursor-pointer" />
                  <span className="text-xs font-bold text-slate-600 dark:text-brand-300 uppercase tracking-wider group-hover:text-brand-600 transition-colors">Tampilkan halaman ke publik</span>
                </label>
              </div>

              <div className="p-8 border-t border-slate-100 dark:border-brand-800/40 bg-slate-50/50 dark:bg-brand-950/30">
                <button onClick={handleSave} disabled={isSaving} className="w-full admin-btn-primary flex items-center justify-center gap-3 py-4 text-base">
                   {isSaving ? <MaterialIcon name="refresh" className="animate-spin text-xl" /> : <MaterialIcon name="save" className="text-xl" />}
                   <span>{isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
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
          if (activeField) { 
            const meta = PAGE_META[editingPage?.slug || ''];
            const field = meta?.fields.find(f => f.key === activeField);
            if (field?.type === 'images') {
              const current = Array.isArray(formData[activeField]) ? formData[activeField] : (formData[activeField] ? [formData[activeField]] : []);
              setFormData(p => ({ ...p, [activeField]: [...current, url] }));
            } else {
              setFormData(p => ({ ...p, [activeField]: url }));
            }
            setIsPickerOpen(false); 
          } 
        }} 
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
