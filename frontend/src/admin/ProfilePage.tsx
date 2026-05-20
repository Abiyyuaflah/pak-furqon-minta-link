import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';

const MaterialIcon = ({ name, className = "" }: { name: string, className?: string }) => (
  <span className={`material-symbols-outlined ${className}`} style={{ fontVariationSettings: `'FILL' 1` }}>{name}</span>
);

export default function ProfilePage() {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    name: user?.name || 'Admin User',
    email: user?.email || 'admin@wdu.co.id',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const payload: Record<string, string> = { name: formData.name, email: formData.email };
      if (formData.newPassword) {
        if (formData.newPassword !== formData.confirmPassword) {
          setToast('Konfirmasi password tidak cocok');
          setIsSaving(false);
          return;
        }
        if (formData.currentPassword) {
          payload.currentPassword = formData.currentPassword;
        }
        payload.newPassword = formData.newPassword;
      }
      await api.put('/users/me/profile', payload);
      setToast('Profil berhasil diperbarui!');
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Gagal menyimpan profil';
      setToast(msg);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto pb-20 font-body">
      <div className="flex justify-between items-center bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-slate-100 dark:border-zinc-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-emerald-900 dark:text-white uppercase tracking-tight">Profil Saya</h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400 font-medium mt-1">Kelola informasi profil dan keamanan akun Anda.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        {/* Card 1: Avatar — row-span-2, col 1 */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="md:row-span-2 md:col-start-1 md:row-start-1">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-8 border border-slate-100 dark:border-zinc-800 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-300 h-full flex flex-col items-center text-center">
            <div className="relative mb-5">
              <img
                src="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80"
                alt="Profile"
                className="w-28 h-28 rounded-full object-cover border-4 border-emerald-50 dark:border-zinc-700 shadow-lg"
              />
              <button className="absolute bottom-0 right-0 w-9 h-9 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full flex items-center justify-center shadow-lg transition-all border-2 border-white dark:border-zinc-900">
                <MaterialIcon name="photo_camera" className="text-base" />
              </button>
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{formData.name}</h2>
            <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-1 mb-6">{user?.role || 'SUPER_ADMIN'}</p>
            <div className="w-full pt-5 border-t border-slate-100 dark:border-zinc-800 space-y-3 text-left">
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-zinc-400">
                <MaterialIcon name="calendar_today" className="text-emerald-600 text-base" />
                <span>Bergabung: Januari 2024</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-zinc-400">
                <MaterialIcon name="schedule" className="text-emerald-600 text-base" />
                <span>Terakhir login: Hari ini</span>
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
              Aktivitas
            </label>
            <div className="space-y-3">
              {[
                { icon: 'login', label: 'Login terakhir', value: '2 jam yang lalu', color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-zinc-800' },
                { icon: 'edit', label: 'Perubahan profil', value: '3 hari yang lalu', color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-zinc-800' },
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
              Keamanan
            </label>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-zinc-800 rounded-xl border border-slate-100 dark:border-zinc-800">
                <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-zinc-800 flex items-center justify-center">
                  <MaterialIcon name="verified_user" className="text-purple-500 text-sm" />
                </div>
                <div className="flex-1">
                  <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-400 uppercase tracking-widest">2FA</p>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">Belum diaktifkan</p>
                </div>
                <div className="w-8 h-5 rounded-full bg-slate-200 dark:bg-zinc-700 relative cursor-not-allowed">
                  <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow" />
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-zinc-800 rounded-xl border border-slate-100 dark:border-zinc-800">
                <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-zinc-800 flex items-center justify-center">
                  <MaterialIcon name="lock_reset" className="text-rose-500 text-sm" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 dark:text-zinc-400 uppercase tracking-widest">Ganti password</p>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">30 hari yang lalu</p>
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
              Ubah Password
            </label>
            <div className="space-y-4">
              <div>
                <label className="text-[9px] font-black text-slate-400 dark:text-zinc-400 uppercase tracking-widest flex items-center gap-2 mb-2">
                  <MaterialIcon name="key" className="text-emerald-600 text-sm" />
                  Password Saat Ini
                </label>
                <input
                  type="password"
                  value={formData.currentPassword}
                  onChange={(e) => setFormData({...formData, currentPassword: e.target.value})}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-100 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white outline-none focus:border-green-500 dark:focus:border-primary transition-all placeholder:text-slate-300 dark:placeholder:text-zinc-500 dark:[&:-webkit-autofill]:shadow-[0_0_0_1000px_#27272a_inset] dark:[&:-webkit-autofill]:[-webkit-text-fill-color:#ffffff]"
                />
              </div>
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

        {/* Card 7: Save — row 4, col-span-3 */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="md:col-span-3 md:row-start-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-5 border border-slate-100 dark:border-zinc-800 shadow-sm flex items-center justify-between">
            <p className="text-[10px] font-medium text-slate-400 dark:text-zinc-400">
              <span className="text-emerald-600">*</span> Pastikan data yang dimasukkan sudah benar
            </p>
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
        </motion.div>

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
