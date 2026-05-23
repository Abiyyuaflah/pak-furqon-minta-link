import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import MediaPicker from '../components/MediaPicker';
import TiptapEditor from '../components/TiptapEditor';
import { logActivity } from '../utils/activityLogger';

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

const PAGE_META: Record<string, { label: string; fields: { key: string; label: string; type: 'text' | 'textarea' | 'image'; placeholder?: string; group: string }[] }> = {
  'home': {
    label: 'Beranda',
    fields: [
      { key: 'hero_title', label: 'Judul Utama', type: 'textarea', placeholder: 'Data Terpadu, Solusi Cerdas, Hasil Maksimal', group: 'Bagian Atas (Hero)' },
      { key: 'hero_subtitle', label: 'Deskripsi Hero', type: 'textarea', placeholder: 'Kami menghadirkan ekosistem data...', group: 'Bagian Atas (Hero)' },
      { key: 'hero_image', label: 'Gambar Background Hero', type: 'image', placeholder: 'URL Gambar', group: 'Bagian Atas (Hero)' },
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
};

const INITIAL_PAGES: { slug: string; label: string }[] = [
  { slug: 'home', label: 'Beranda' },
  { slug: 'tentang-kami', label: 'Tentang Kami' },
  { slug: 'layanan', label: 'Layanan' },
  { slug: 'pengalaman', label: 'Pengalaman' },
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
      setPages(INITIAL_PAGES.map((p, i) => ({
        id: String(i), slug: p.slug, title: p.label, sections: {}, isPublished: true, updatedAt: new Date().toISOString(),
      } as Page)));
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

  const handleDeletePage = async (slug: string) => {
    if (!confirm(`Hapus halaman "${slug}"?`)) return;
    try {
      await api.delete(`/pages/${slug}`);
      setToast('Dihapus');
      fetchPages();
    } catch {
      setToast('Gagal menghapus');
    }
  };

  const handleSave = async () => {
    if (!editingPage) return;
    setIsSaving(true);
    try {
      const meta = PAGE_META[editingPage.slug];
      const sections: Record<string, string> = {};
      meta.fields.forEach(f => { sections[f.key] = formData[f.key] || ''; });
      await api.put(`/pages/${editingPage.slug}`, {
        title: editingPage.title, metaTitle: formData._metaTitle, metaDesc: formData._metaDesc, sections, isPublished: formData._isPublished,
      });
      setToast('Disimpan');
      setEditingPage(null);
      navigate('/admin/pages');
      fetchPages();
    } catch (err: any) {
      setToast('Gagal');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeletePage = async (slug: string) => {
    if (window.confirm('Hapus halaman ini?')) {
      try {
        await api.delete(`/pages/${slug}`);
        setToast('Dihapus');
        fetchPages();
      } catch (err: any) {
        setToast('Gagal');
      }
    }
  };

  const pageDisplay = INITIAL_PAGES.map(ip => {
    const found = pages.find(p => p.slug === ip.slug);
    return found || ({ id: ip.slug, slug: ip.slug, title: ip.label, sections: {}, isPublished: true, updatedAt: new Date().toISOString() } as Page);
  });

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
    <div className="space-y-6 max-w-7xl mx-auto pb-20 font-body">
      <div className="flex justify-between items-center bg-white dark:bg-emerald-900/10 p-8 rounded-2xl emerald-glow border border-outline-variant/10 shadow-sm">
        <h1 className="text-2xl font-extrabold text-emerald-900 dark:text-white uppercase tracking-tight">Halaman</h1>
        <button onClick={() => setToast('Segera hadir')} className="bg-emerald-600 text-white px-5 py-2 rounded-xl font-bold text-[10px] uppercase tracking-widest active:scale-95 transition-all hover:scale-105">Baru</button>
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
                  <MaterialIcon name={page.slug === 'home' ? 'home' : page.slug === 'tentang-kami' ? 'info' : page.slug === 'layanan' ? 'handshake' : page.slug === 'pengalaman' ? 'work' : page.slug === 'kontak' ? 'contact_mail' : 'description'} className="text-xl" />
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
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setEditingPage(null)} className="absolute inset-0 bg-black/60 backdrop-blur-md" />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }} className="bg-white dark:bg-zinc-900 w-full max-w-2xl relative z-10 shadow-2xl flex flex-col h-full border-l border-white/5">
              <div className="px-8 py-6 border-b border-slate-50 dark:border-zinc-800 flex items-center justify-between sticky top-0 z-20 bg-white dark:bg-zinc-900">
                <div>
                  <h2 className="text-md font-black text-slate-900 dark:text-white tracking-widest uppercase">{editingPage.title}</h2>
                  <p className="text-[8px] font-black text-emerald-600 uppercase tracking-[0.2em] mt-1">Konfigurasi Konten</p>
                </div>
                <button onClick={() => { setEditingPage(null); navigate('/admin/pages'); }} className="w-10 h-10 border border-slate-100 dark:border-zinc-800 flex items-center justify-center text-slate-400 dark:text-zinc-500 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-all"><MaterialIcon name="close" /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                <div className="bg-gray-50 dark:bg-zinc-950 p-8 rounded-2xl border border-gray-100 dark:border-zinc-800">
                   <h3 className="text-[10px] font-black text-gray-500 dark:text-zinc-500 uppercase tracking-widest mb-6">Optimasi Meta</h3>
                   <div className="space-y-4">
                     <input value={formData._metaTitle || ''} onChange={e => setFormData(p => ({ ...p, _metaTitle: e.target.value }))} className="w-full px-4 py-3 rounded-xl outline-none transition-all text-sm font-medium bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:border-green-500 dark:focus:border-primary text-gray-900 dark:text-white" placeholder="Meta Title" />
                     <textarea value={formData._metaDesc || ''} onChange={e => setFormData(p => ({ ...p, _metaDesc: e.target.value }))} className="w-full px-4 py-3 rounded-xl outline-none transition-all text-sm font-medium bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:border-green-500 dark:focus:border-primary text-gray-900 dark:text-white resize-none" rows={3} placeholder="Meta Description" />
                   </div>
                </div>
                {Object.entries(getGroupedFields(editingPage.slug)).map(([groupName, fields]) => (
                  <div key={groupName} className="space-y-6">
                    <h3 className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] border-b border-emerald-100 dark:border-zinc-700 pb-2">{groupName}</h3>
                    {fields.map(field => (
                      <div key={field.key} className="space-y-1">
                        <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-gray-500 dark:text-zinc-500">{field.label}</label>
                        {field.type === 'textarea' ? (
                          <div className="border border-gray-100 dark:border-zinc-800 focus-within:border-green-500 dark:focus-within:border-primary rounded-xl overflow-hidden transition-all">
                            <TiptapEditor content={formData[field.key] || ''} onChange={val => setFormData(p => ({ ...p, [field.key]: val }))} />
                          </div>
                        ) : (
                          field.type === 'image' ? (
                            <div className="relative flex gap-2">
                              <input value={formData[field.key] || ''} onChange={e => setFormData(p => ({ ...p, [field.key]: e.target.value }))} className="w-full px-4 py-3 rounded-xl outline-none transition-all text-sm font-medium bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:border-green-500 dark:focus:border-primary text-gray-900 dark:text-white" placeholder={field.placeholder} />
                              <button type="button" onClick={() => { setActiveField(field.key); setIsPickerOpen(true); }} className="p-3 bg-green-50 dark:bg-zinc-700 text-green-700 dark:text-white rounded-xl hover:bg-green-700 dark:hover:bg-primary hover:text-white transition-all shadow-sm"><MaterialIcon name="image" className="text-lg" /></button>
                            </div>
                          ) : (
                            <input value={formData[field.key] || ''} onChange={e => setFormData(p => ({ ...p, [field.key]: e.target.value }))} className="w-full px-4 py-3 rounded-xl outline-none transition-all text-sm font-medium bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:border-green-500 dark:focus:border-primary text-gray-900 dark:text-white" placeholder={field.placeholder} />
                          )
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
              <div className="p-8 border-t border-slate-50 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex gap-3">
                <button onClick={handleSave} disabled={isSaving} className="w-full py-4 bg-emerald-600 text-white rounded-xl font-bold text-[10px] uppercase tracking-widest active:scale-95 transition-all hover:bg-green-400 dark:hover:bg-emerald-600 dark:hover:brightness-[1.3] hover:scale-105">Simpan Perubahan</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <MediaPicker isOpen={isPickerOpen} onClose={() => setIsPickerOpen(false)} onSelect={(url) => { if (activeField) { setFormData(p => ({ ...p, [activeField]: url })); setIsPickerOpen(false); } }} />
    </div>
  );
}
