import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { userService, User } from '../services/user';

const MaterialIcon = ({ name, className = "" }: { name: string, className?: string }) => (
  <span className={`material-symbols-outlined ${className}`} style={{ fontVariationSettings: `'FILL' 1` }}>{name}</span>
);

export default function ProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, updateUser } = useAuthStore();
  const [targetUser, setTargetUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchUser = async () => {
      setIsLoading(true);
      try {
        if (id && currentUser?.role === 'SUPER_ADMIN') {
          const { data } = await userService.getById(id);
          setTargetUser(data);
          setFormData(prev => ({ ...prev, name: data.name, email: data.email }));
          setAvatarUrl(data.avatarUrl);
        } else {
          // Default to current user
          setTargetUser(currentUser as User);
          setFormData(prev => ({ 
            ...prev, 
            name: currentUser?.name || '', 
            email: currentUser?.email || '' 
          }));
          setAvatarUrl(currentUser?.avatarUrl);
        }
      } catch (err) {
        console.error('Failed to fetch user:', err);
        setToast('Gagal memuat data user');
        // If failed to fetch specific user, fallback to self
        setTargetUser(currentUser as User);
        setFormData(prev => ({ 
          ...prev, 
          name: currentUser?.name || '', 
          email: currentUser?.email || '' 
        }));
        setAvatarUrl(currentUser?.avatarUrl);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [id, currentUser]);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleSave = async () => {
    if (!targetUser) return;
    
    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      setToast('Konfirmasi password tidak cocok');
      return;
    }

    setIsSaving(true);
    try {
      // 1. Update Profile Info
      await userService.update(targetUser.id, {
        name: formData.name,
        email: formData.email
      });

      // 2. Update Password if provided
      if (formData.newPassword) {
        await userService.resetPassword(targetUser.id, formData.newPassword);
      }

      setToast('Profil berhasil diperbarui!');
      
      // Update local state if editing self
      if (targetUser.id === currentUser?.id) {
        // Note: Ideally we'd have a method in authStore to update current user info
        // For now, it will refresh on next login or reload if using a real store
      }
      
      setFormData(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
    } catch (err) {
      console.error('Failed to save profile:', err);
      setToast('Gagal menyimpan perubahan');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !targetUser) return;

    setIsUploadingAvatar(true);
    try {
      // 1. Upload file to server
      const { data: uploadData } = await userService.uploadAvatar(file);

      // 2. Update avatar URL in user record
      await userService.updateAvatar(targetUser.id, uploadData.url);

      // 3. Update local state
      setAvatarUrl(uploadData.url);

      // 4. Update auth store if editing self
      if (targetUser.id === currentUser?.id) {
        updateUser({ avatarUrl: uploadData.url });
      }

      setToast('Foto profil berhasil diperbarui!');
    } catch (err) {
      console.error('Failed to upload avatar:', err);
      setToast('Gagal mengunggah foto profil');
    } finally {
      setIsUploadingAvatar(false);
      // Reset file input
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-brand-500/30 border-t-brand-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  const isSelf = targetUser?.id === currentUser?.id;

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-20 font-body">
      <div className="flex justify-between items-center bg-white dark:bg-brand-900/40 p-8 rounded-3xl border border-slate-200 dark:border-brand-800/40 shadow-sm">
        <div className="flex items-center gap-6">
          <button
            onClick={() => navigate(currentUser?.role === 'SUPER_ADMIN' ? '/admin/users' : '/admin')}
            className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white dark:bg-brand-800 border border-slate-200 dark:border-brand-700 text-slate-500 dark:text-brand-300 hover:bg-slate-50 dark:hover:bg-brand-700 hover:text-brand-600 transition-all shadow-sm"
          >
            <MaterialIcon name="arrow_back" className="text-xl" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {isSelf ? 'Profil Saya' : `Profil ${targetUser?.role === 'EDITOR' ? 'Editor' : 'Admin'}`}
            </h1>
            <p className="text-sm text-slate-500 dark:text-brand-400 font-medium mt-1">
              {isSelf ? 'Kelola informasi profil dan keamanan akun Anda.' : `Mengelola profil ${targetUser?.name}.`}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

        {/* Card 1: Avatar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="md:row-span-2 md:col-start-1 md:row-start-1">
          <div className="admin-card p-8 h-full flex flex-col items-center text-center">
            <div className="relative mb-6">
              <div className="w-32 h-32 rounded-full bg-brand-50 dark:bg-brand-900/40 flex items-center justify-center border border-slate-200 dark:border-brand-700 shadow-sm overflow-hidden">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={formData.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-5xl font-bold text-brand-600 dark:text-brand-400">
                    {formData.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              {isSelf && (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    className="hidden"
                    onChange={handleAvatarUpload}
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingAvatar}
                    className="absolute bottom-0 right-0 w-10 h-10 bg-brand-600 hover:bg-brand-700 text-white rounded-full flex items-center justify-center shadow-lg transition-all border-2 border-white dark:border-brand-950 disabled:opacity-50"
                  >
                    {isUploadingAvatar ? (
                      <MaterialIcon name="refresh" className="animate-spin text-sm" />
                    ) : (
                      <MaterialIcon name="photo_camera" className="text-lg" />
                    )}
                  </button>
                </>
              )}
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">{formData.name}</h2>
            <p className="text-xs font-bold text-brand-600 dark:text-brand-400 mt-1.5 mb-8 uppercase tracking-wider">{targetUser?.role?.replace('_', ' ') || 'EDITOR'}</p>
            
            <div className="w-full pt-6 border-t border-slate-100 dark:border-brand-800/40 space-y-4 text-left">
              <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-brand-950/40 rounded-xl">
                <MaterialIcon name="calendar_today" className="text-brand-600 dark:text-brand-400 text-lg opacity-70" />
                <div className="min-w-0">
                   <p className="text-[10px] font-bold text-slate-400 dark:text-brand-500 uppercase tracking-widest">Terdaftar</p>
                   <p className="text-xs font-semibold text-slate-700 dark:text-brand-100 truncate">{targetUser?.createdAt ? new Date(targetUser.createdAt).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) : '-'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-brand-950/40 rounded-xl">
                <MaterialIcon name="mail" className="text-brand-600 dark:text-brand-400 text-lg opacity-70" />
                <div className="min-w-0">
                   <p className="text-[10px] font-bold text-slate-400 dark:text-brand-500 uppercase tracking-widest">Email</p>
                   <p className="text-xs font-semibold text-slate-700 dark:text-brand-100 truncate">{formData.email}</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Info Form */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="md:col-span-2 admin-card p-6 lg:p-8 space-y-6">
           <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-3 border-b border-slate-100 dark:border-brand-800/40 pb-4">
            <MaterialIcon name="person" className="text-brand-600 dark:text-brand-400 text-xl" />
            Informasi Personal
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Nama Lengkap</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="admin-input"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Alamat Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="admin-input"
                />
              </div>
          </div>
        </motion.div>

        {/* Password Update */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="md:col-span-2 admin-card p-6 lg:p-8 space-y-6">
           <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-3 border-b border-slate-100 dark:border-brand-800/40 pb-4">
            <MaterialIcon name="lock" className="text-brand-600 dark:text-brand-400 text-xl" />
            Keamanan & Password
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Password Baru</label>
                <input
                  type="password"
                  placeholder="Minimal 8 karakter"
                  value={formData.newPassword}
                  onChange={(e) => setFormData({...formData, newPassword: e.target.value})}
                  className="admin-input"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Konfirmasi Password Baru</label>
                <input
                  type="password"
                  placeholder="Ulangi password baru"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                  className="admin-input"
                />
              </div>
          </div>
        </motion.div>

        <div className="flex justify-end md:col-span-3">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full md:w-auto admin-btn-primary px-10 py-4 flex items-center justify-center gap-3 text-base"
          >
            {isSaving ? (
              <>
                <MaterialIcon name="refresh" className="animate-spin text-xl" />
                Menyimpan...
              </>
            ) : (
              <>
                <MaterialIcon name="save" className="text-xl" />
                Simpan Perubahan Profil
              </>
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-8 right-8 z-[200] bg-slate-900 dark:bg-brand-800 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-800 dark:border-brand-700"
          >
            <MaterialIcon name="check_circle" className="text-brand-400 text-xl" />
            <span className="font-semibold text-sm">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
