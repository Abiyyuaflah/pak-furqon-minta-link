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
        <div className="w-12 h-12 border-4 border-brand-500/30 border-t-brand-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-20 font-body">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white dark:bg-brand-900/40 p-8 rounded-3xl border border-slate-200 dark:border-brand-800/40 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Pengaturan Sistem</h1>
          <p className="text-sm text-slate-500 dark:text-brand-400 font-medium mt-1">Konfigurasi utama identitas website PT. Wahana Data Utama.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="admin-card p-6 lg:p-8 space-y-6"
        >
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-3 border-b border-slate-100 dark:border-brand-800/40 pb-4">
            <MaterialIcon name="language" className="text-brand-600 dark:text-brand-400 text-xl" />
            General Branding
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider mb-2 ml-1">Nama Website</label>
              <input 
                className="admin-input" 
                value={configs.site_name} 
                onChange={e => handleUpdate('site_name', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider mb-2 ml-1">Slogan / Tagline</label>
              <input 
                className="admin-input" 
                value={configs.site_tagline} 
                onChange={e => handleUpdate('site_tagline', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider mb-2 ml-1">Teks Copyright Footer</label>
              <input 
                className="admin-input" 
                value={configs.site_footer_copyright} 
                onChange={e => handleUpdate('site_footer_copyright', e.target.value)}
              />
            </div>
            <div className="pt-4">
              <button 
                onClick={handleSave}
                disabled={isSaving}
                className="w-full admin-btn-primary py-4 flex items-center justify-center gap-2 text-base"
              >
                {isSaving ? (
                  <>
                    <MaterialIcon name="refresh" className="animate-spin text-xl" />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <MaterialIcon name="save" className="text-xl" />
                    Simpan Perubahan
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
          className="admin-card p-6 lg:p-8 space-y-6"
        >
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-3 border-b border-slate-100 dark:border-brand-800/40 pb-4">
            <MaterialIcon name="contact_mail" className="text-brand-600 dark:text-brand-400 text-xl" />
            Kontak & Sosial Media
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider mb-2 ml-1">Email Perusahaan</label>
              <input 
                className="admin-input" 
                value={configs.company_email} 
                onChange={e => handleUpdate('company_email', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider mb-2 ml-1">Nomor Telepon</label>
              <input 
                className="admin-input" 
                value={configs.company_phone} 
                onChange={e => handleUpdate('company_phone', e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider mb-2 ml-1">YouTube URL</label>
                <input 
                  className="admin-input" 
                  value={configs.youtube_url} 
                  onChange={e => handleUpdate('youtube_url', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider mb-2 ml-1">Instagram URL</label>
                <input 
                  className="admin-input" 
                  value={configs.instagram_url} 
                  onChange={e => handleUpdate('instagram_url', e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider mb-2 ml-1">Alamat Perusahaan</label>
              <textarea 
                className="admin-input resize-none" 
                rows={2}
                value={configs.company_address} 
                onChange={e => handleUpdate('company_address', e.target.value)}
                placeholder="Masukkan alamat lengkap kantor..."
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider mb-2 ml-1">Company Profile (PDF)</label>
              <div className="flex gap-2">
                <input
                  className="admin-input flex-1"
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
                  className="admin-btn-secondary px-6"
                >
                  {isUploading ? (
                    <MaterialIcon name="refresh" className="animate-spin" />
                  ) : (
                    'Upload'
                  )}
                </button>
              </div>
              <p className="text-[10px] text-slate-400 dark:text-brand-500 mt-2 ml-1 font-medium italic">*Upload file PDF Company Profile. Maks 10MB.</p>
              {configs.company_profile_pdf && (
                <div className="flex items-center gap-4 mt-3 ml-1">
                  <a
                    href={configs.company_profile_pdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] font-bold text-brand-600 dark:text-brand-400 flex items-center gap-1.5 hover:underline uppercase tracking-wider"
                  >
                    <MaterialIcon name="visibility" className="text-sm" />
                    Lihat PDF Saat Ini
                  </a>
                  <button
                    onClick={() => {
                      setConfigs(prev => ({ ...prev, company_profile_pdf: '' }));
                    }}
                    className="text-[10px] font-bold text-rose-500 flex items-center gap-1.5 hover:underline uppercase tracking-wider"
                  >
                    <MaterialIcon name="delete" className="text-sm" />
                    Hapus File
                  </button>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 50, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 50, scale: 0.9 }} className="fixed bottom-8 right-8 z-[110] bg-slate-900 dark:bg-brand-800 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-800 dark:border-brand-700">
            <MaterialIcon name="check_circle" className="text-brand-400 text-xl" />
            <span className="font-semibold text-sm">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
