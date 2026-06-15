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
        <div className="w-12 h-12 border-4 border-emerald-500/30 border-t-emerald-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  const isSelf = targetUser?.id === currentUser?.id;

  return (
    <div className="space-y-5 max-w-6xl mx-auto pb-20 font-body">
      <div className="flex justify-between items-center bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-slate-100 dark:border-zinc-800 shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(currentUser?.role === 'SUPER_ADMIN' ? '/admin/users' : '/admin')}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-100 dark:border-zinc-700 text-slate-500 dark:text-zinc-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 hover:text-emerald-600 transition-all"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <div>
            <h1 className="text-2xl font-extrabold text-emerald-900 dark:text-white uppercase tracking-tight">
              {isSelf ? 'Profil Saya' : `Profil ${targetUser?.role === 'EDITOR' ? 'Editor' : 'Admin'}`}
            </h1>
            <p className="text-sm text-slate-500 dark:text-zinc-400 font-medium mt-1">
              {isSelf ? 'Kelola informasi profil dan keamanan akun Anda.' : `Mengelola profil ${targetUser?.name}.`}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        {/* Card 1: Avatar — row-span-2, col 1 */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="md:row-span-2 md:col-start-1 md:row-start-1">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-8 border border-slate-100 dark:border-zinc-800 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-300 h-full flex flex-col items-center text-center">
            <div className="relative mb-5">
              <div className="w-28 h-28 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center border-4 border-emerald-50 dark:border-zinc-700 shadow-lg overflow-hidden">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={formData.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl font-black text-emerald-700 dark:text-emerald-400">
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
                    className="absolute bottom-0 right-0 w-9 h-9 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full flex items-center justify-center shadow-lg transition-all border-2 border-white dark:border-zinc-900 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isUploadingAvatar ? (
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    ) : (
                      <MaterialIcon name="photo_camera" className="text-base" />
                    )}
                  </button>
                </>
              )}
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{formData.name}</h2>
            <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-1 mb-6">{targetUser?.role || 'EDITOR'}</p>
            <div className="w-full pt-5 border-t border-slate-100 dark:border-zinc-800 space-y-3 text-left">
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-zinc-400">
                <MaterialIcon name="calendar_today" className="text-emerald-600 text-base" />
                <span>Terdaftar: {targetUser?.createdAt ? new Date(targetUser.createdAt).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) : '-'}</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-zinc-400">
                <MaterialIcon name="mail" className="text-emerald-600 text-base" />
                <span className="truncate">{formData.email}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Card 2: Nama — col 2, row 1 */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="md:col-start-2 md:row-start-1">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-100 dark:border-zinc-800 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-300">
            <label className="text-[9px] font-black text-slate-400 dark:text-zinc-400 uppercase tracking-widest flex items-center gap-2 mb-3">
              <MaterialIcon name="person" className="text-emerald-600 text-sm" />
              Nama Lengkap
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-100 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 outline-none focus:border-green-500 dark:focus:border-primary transition-all"
            />
          </div>
        </motion.div>

        {/* Card 3: Email — col 3, row 1 */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="md:col-start-3 md:row-start-1">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-100 dark:border-zinc-800 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-300">
            <label className="text-[9px] font-black text-slate-400 dark:text-zinc-400 uppercase tracking-widest flex items-center gap-2 mb-3">
              <MaterialIcon name="mail" className="text-emerald-600 text-sm" />
              Email
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-100 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 outline-none focus:border-green-500 dark:focus:border-primary transition-all"
            />
          </div>
        </motion.div>

        {/* Card 4: Aktivitas — col 2, row 2 */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="md:col-start-2 md:row-start-2">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-100 dark:border-zinc-800 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-300 h-full">
            <label className="text-[9px] font-black text-slate-400 dark:text-zinc-400 uppercase tracking-widest flex items-center gap-2 mb-4">
              <MaterialIcon name="insights" className="text-emerald-600 text-sm" />
              Status Akun
            </label>
            <div className="space-y-3">
              {[
                { icon: 'verified', label: 'Verifikasi', value: 'Terverifikasi', color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-zinc-800' },
                { icon: 'history', label: 'Terakhir Update', value: targetUser?.updatedAt ? new Date(targetUser.updatedAt).toLocaleDateString('id-ID') : 'Belum pernah', color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-zinc-800' },
              ].map((a, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-zinc-800 rounded-xl border border-slate-100 dark:border-zinc-800">
                  <div className={`w-8 h-8 rounded-lg ${a.bg} flex items-center justify-center`}>
                    <MaterialIcon name={a.icon} className={`${a.color} text-sm`} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-400 uppercase tracking-widest">{a.label}</p>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{a.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Card 5: Keamanan — col 3, row 2 */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="md:col-start-3 md:row-start-2">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-100 dark:border-zinc-800 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-300 h-full">
            <label className="text-[9px] font-black text-slate-400 dark:text-zinc-400 uppercase tracking-widest flex items-center gap-2 mb-4">
              <MaterialIcon name="security" className="text-emerald-600 text-sm" />
              Keamanan Akun
            </label>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-zinc-800 rounded-xl border border-slate-100 dark:border-zinc-800">
                <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-zinc-800 flex items-center justify-center">
                  <MaterialIcon name="verified_user" className="text-purple-500 text-sm" />
                </div>
                <div className="flex-1">
                  <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-400 uppercase tracking-widest">Akses</p>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{targetUser?.role === 'SUPER_ADMIN' ? 'Penuh' : 'Terbatas (Editor)'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-zinc-800 rounded-xl border border-slate-100 dark:border-zinc-800">
                <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-zinc-800 flex items-center justify-center">
                  <MaterialIcon name="lock" className="text-rose-500 text-sm" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-400 uppercase tracking-widest">Proteksi</p>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">Password Aktif</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Card 6: Ubah Password — row 3, col-span-3 */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="md:col-span-3 md:row-start-3">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-100 dark:border-zinc-800 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-300">
            <label className="text-[9px] font-black text-slate-400 dark:text-zinc-400 uppercase tracking-widest flex items-center gap-2 mb-4">
              <MaterialIcon name="lock" className="text-emerald-600 text-sm" />
              {isSelf ? 'Ganti Password Saya' : `Atur Ulang Password ${targetUser?.name}`}
            </label>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-slate-400 dark:text-zinc-400 uppercase tracking-widest flex items-center gap-2 mb-2">
                    <MaterialIcon name="lock_reset" className="text-emerald-600 text-sm" />
                    Password Baru
                  </label>
                  <input
                    type="password"
                    value={formData.newPassword}
                    onChange={(e) => setFormData({...formData, newPassword: e.target.value})}
                    placeholder="Minimal 8 karakter"
                    className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-100 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white outline-none focus:border-green-500 dark:focus:border-primary transition-all placeholder:text-slate-300 dark:placeholder:text-zinc-500"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black text-slate-400 dark:text-zinc-400 uppercase tracking-widest flex items-center gap-2 mb-2">
                    <MaterialIcon name="verified" className="text-emerald-600 text-sm" />
                    Konfirmasi Password
                  </label>
                  <input
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                    placeholder="Ulangi password baru"
                    className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-100 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white outline-none focus:border-green-500 dark:focus:border-primary transition-all placeholder:text-slate-300 dark:placeholder:text-zinc-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="flex justify-end md:col-span-3">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-extrabold flex items-center gap-2 shadow-lg hover:bg-emerald-700 hover:scale-105 active:scale-95 transition-all disabled:opacity-70 disabled:hover:scale-100"
          >
            {isSaving ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                Menyimpan...
              </>
            ) : (
              <>
                <MaterialIcon name="save" className="text-sm" />
                Simpan Perubahan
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
            className="fixed bottom-8 right-8 z-[200] bg-emerald-900 text-white px-6 py-4 rounded-xl shadow-xl flex items-center gap-3 border border-emerald-700"
          >
            <MaterialIcon name="check_circle" className="text-emerald-400 text-base" />
            <span className="font-bold text-sm">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
