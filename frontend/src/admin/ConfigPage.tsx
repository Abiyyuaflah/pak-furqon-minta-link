import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const MaterialIcon = ({ name, className = "" }: { name: string, className?: string }) => (
  <span className={`material-symbols-outlined ${className}`} style={{ fontVariationSettings: `'FILL' 1` }}>{name}</span>
);

interface ConfigItem {
  key: string;
  value: string;
}

export default function ConfigPage() {
  const [configs, setConfigs] = useState<Record<string, string>>({
    site_name: 'PT. Wahana Data Utama',
    site_tagline: 'Data Terpadu, Solusi Cerdas, Hasil Maksimal',
    company_email: 'wahanadata@yahoo.com',
    company_phone: '(0251) 755 2099',
    youtube_url: 'https://www.youtube.com/@wahanadatautama9110',
    instagram_url: 'https://www.instagram.com/wahanadatautama',
    site_footer_copyright: '© 2026 PT. Wahana Data Utama. All rights reserved.',
    company_profile_pdf: '',
    company_address: ''
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    fetchConfigs();
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const fetchConfigs = async () => {
    try {
      const res = await api.get('/config');
      const configMap = res.data.reduce((acc: any, item: ConfigItem) => {
        acc[item.key] = item.value;
        return acc;
      }, {});
      setConfigs(prev => ({ ...prev, ...configMap }));
    } catch (err) {
      console.error('Error fetching config:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdate = async (key: string, value: string) => {
    setConfigs(prev => ({ ...prev, [key]: value }));
  };

  const handleUploadPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      setToast('File harus berformat PDF');
      return;
    }
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('document', file);
      const res = await api.post('/upload/document', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setConfigs(prev => ({ ...prev, company_profile_pdf: res.data.url }));
      setToast('PDF berhasil diupload!');
    } catch {
      setToast('Gagal upload PDF');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await api.post('/config/bulk', configs);
      setToast('Pengaturan berhasil disimpan!');
      fetchConfigs();
    } catch (err) {
      setToast('Gagal menyimpan pengaturan');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-emerald-500/30 border-t-emerald-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-6xl mx-auto pb-20 font-body">
      <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-slate-100 dark:border-zinc-800 shadow-sm">
        <h1 className="text-2xl font-extrabold text-emerald-900 dark:text-white uppercase tracking-tight">Pengaturan Sistem</h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400 font-medium mt-1">Konfigurasi utama identitas website PT. Wahana Data Utama.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-slate-100 dark:border-zinc-800 shadow-sm space-y-6"
        >
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-zinc-800 pb-4">
            <MaterialIcon name="language" className="text-emerald-600 text-xl" />
            General Branding
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-2">Nama Website</label>
              <input 
                className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white outline-none focus:border-emerald-500 dark:focus:border-emerald-500 transition-all" 
                value={configs.site_name} 
                onChange={e => handleUpdate('site_name', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-2">Slogan / Tagline</label>
              <input 
                className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white outline-none focus:border-emerald-500 dark:focus:border-emerald-500 transition-all" 
                value={configs.site_tagline} 
                onChange={e => handleUpdate('site_tagline', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-2">Teks Copyright Footer</label>
              <input 
                className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white outline-none focus:border-emerald-500 dark:focus:border-emerald-500 transition-all" 
                value={configs.site_footer_copyright} 
                onChange={e => handleUpdate('site_footer_copyright', e.target.value)}
              />
            </div>
            <div className="pt-4">
              <button 
                onClick={handleSave}
                disabled={isSaving}
                className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-extrabold flex items-center gap-2 shadow-lg hover:bg-emerald-700 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100"
              >
                {isSaving ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    MENYIMPAN...
                  </>
                ) : (
                  <>
                    <MaterialIcon name="save" className="text-sm" />
                    SIMPAN PERUBAHAN
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-slate-100 dark:border-zinc-800 shadow-sm space-y-6"
        >
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-zinc-800 pb-4">
            <MaterialIcon name="contact_mail" className="text-emerald-600 text-xl" />
            Kontak & Sosial Media
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-2">Email Perusahaan</label>
              <input 
                className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white outline-none focus:border-emerald-500 dark:focus:border-emerald-500 transition-all" 
                value={configs.company_email} 
                onChange={e => handleUpdate('company_email', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-2">Nomor Telepon</label>
              <input 
                className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white outline-none focus:border-emerald-500 dark:focus:border-emerald-500 transition-all" 
                value={configs.company_phone} 
                onChange={e => handleUpdate('company_phone', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-2">YouTube URL</label>
              <input 
                className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white outline-none focus:border-emerald-500 dark:focus:border-emerald-500 transition-all" 
                value={configs.youtube_url} 
                onChange={e => handleUpdate('youtube_url', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-2">Instagram URL</label>
              <input 
                className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white outline-none focus:border-emerald-500 dark:focus:border-emerald-500 transition-all" 
                value={configs.instagram_url} 
                onChange={e => handleUpdate('instagram_url', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-2">Alamat Perusahaan</label>
              <textarea 
                className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white outline-none focus:border-emerald-500 dark:focus:border-emerald-500 transition-all resize-none" 
                rows={3}
                value={configs.company_address} 
                onChange={e => handleUpdate('company_address', e.target.value)}
                placeholder="Masukkan alamat lengkap kantor..."
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-2">Company Profile (PDF)</label>
              <div className="flex gap-2">
                <input
                  className="flex-1 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white outline-none"
                  value={configs.company_profile_pdf}
                  placeholder="Belum ada file PDF"
                  readOnly
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={handleUploadPdf}
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-4 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-200 dark:hover:bg-emerald-900/50 transition-all disabled:opacity-50"
                >
                  {isUploading ? (
                    <MaterialIcon name="refresh" className="text-sm animate-spin" />
                  ) : (
                    'UPLOAD'
                  )}
                </button>
              </div>
              <p className="text-[9px] text-slate-400 dark:text-zinc-500 mt-1.5 font-medium italic">*Upload file PDF Company Profile. Maks 10MB.</p>
              {configs.company_profile_pdf && (
                <div className="flex items-center gap-3 mt-2">
                  <a
                    href={configs.company_profile_pdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1 hover:underline uppercase tracking-widest"
                  >
                    <MaterialIcon name="visibility" className="text-sm" />
                    Lihat PDF Saat Ini
                  </a>
                  <button
                    onClick={() => {
                      setConfigs(prev => ({ ...prev, company_profile_pdf: '' }));
                    }}
                    className="text-[10px] font-black text-rose-500 flex items-center gap-1 hover:underline uppercase tracking-widest"
                  >
                    <MaterialIcon name="delete" className="text-sm" />
                    Hapus
                  </button>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 50, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 50, scale: 0.9 }} className="fixed bottom-8 right-8 z-[110] bg-emerald-900 text-white px-6 py-4 rounded-xl shadow-xl flex items-center gap-3 border border-emerald-700">
            <MaterialIcon name="check_circle" className="text-emerald-400 text-base" />
            <span className="font-bold text-sm">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
