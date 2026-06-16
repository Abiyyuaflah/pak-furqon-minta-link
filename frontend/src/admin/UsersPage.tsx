import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { userService, User } from '../services/user';
import { useAuthStore } from '../store/authStore';

const MaterialIcon = ({ name, className = "" }: { name: string, className?: string }) => (
  <span className={`material-symbols-outlined ${className}`} style={{ fontVariationSettings: `'FILL' 1` }}>{name}</span>
);

export default function UsersPage() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState<'add' | 'edit' | 'reset' | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'EDITOR' as 'EDITOR' | 'SUPER_ADMIN' });
  const [error, setError] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (user && user.role !== 'SUPER_ADMIN') {
      navigate('/admin');
      return;
    }
    fetchUsers();
  }, [user]);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data } = await userService.getAll();
      setUsers(data);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (type: 'add' | 'edit' | 'reset', user?: User) => {
    setError('');
    setSelectedUser(user || null);
    if (type === 'edit' && user) {
      setFormData({ name: user.name, email: user.email, password: '', role: user.role });
    } else if (type === 'add') {
      setFormData({ name: '', email: '', password: '', role: 'EDITOR' });
    } else if (type === 'reset') {
      setFormData({ ...formData, password: '' });
    }
    setShowModal(type);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (showModal === 'add') {
        await userService.create(formData);
      } else if (showModal === 'edit' && selectedUser) {
        await userService.update(selectedUser.id, { name: formData.name, email: formData.email, role: formData.role });
      } else if (showModal === 'reset' && selectedUser) {
        await userService.resetPassword(selectedUser.id, formData.password);
      }
      setShowModal(null);
      setToast(showModal === 'add' ? 'User berhasil ditambahkan!' : showModal === 'edit' ? 'User berhasil diperbarui!' : 'Password berhasil direset!');
      fetchUsers();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Terjadi kesalahan sistem');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus user ini?')) {
      try {
        await userService.delete(id);
        setToast('User berhasil dihapus');
        fetchUsers();
      } catch (err) {
        setToast('Gagal menghapus user');
      }
    }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-20 font-body">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-brand-900/40 p-8 rounded-3xl border border-slate-200 dark:border-brand-800/40 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Manajemen Admin</h1>
          <p className="text-sm text-slate-500 dark:text-brand-400 font-medium mt-1">Kelola akun yang memiliki akses ke dashboard CMS ini.</p>
        </div>
        <button 
          onClick={() => handleOpenModal('add')}
          className="admin-btn-primary flex items-center gap-2"
        >
          <MaterialIcon name="person_add" className="text-lg" />
          Tambah Admin
        </button>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="admin-table-container"
      >
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nama Pengguna</th>
                <th>Role / Akses</th>
                <th>Terdaftar Pada</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                 <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-400 dark:text-brand-500 font-semibold text-sm">Memuat data...</td></tr>
              ) : users.length === 0 ? (
                 <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-400 dark:text-brand-500 font-semibold text-sm">Tidak ada data admin.</td></tr>
              ) : users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-brand-900/20 transition-colors group">
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-800 text-brand-600 dark:text-brand-300 flex items-center justify-center font-bold text-sm border border-brand-100 dark:border-brand-700">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{u.name}</p>
                        <p className="text-[11px] text-slate-400 dark:text-brand-500 font-medium">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`px-2.5 py-1 text-[10px] font-bold rounded-lg uppercase tracking-wider ${
                      u.role === 'SUPER_ADMIN' 
                        ? 'bg-brand-50 dark:bg-brand-500/10 text-brand-700 dark:text-brand-300 border border-brand-100 dark:border-brand-500/20' 
                        : 'bg-slate-50 dark:bg-brand-800 text-slate-600 dark:text-brand-400 border border-slate-100 dark:border-brand-700'
                    }`}>
                      {u.role.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="text-sm font-medium text-slate-500 dark:text-brand-400">
                    {new Date(u.createdAt!).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </td>
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button 
                        onClick={() => navigate(`/admin/profile/${u.id}`)}
                        className="p-2 text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition-all rounded-lg hover:bg-brand-50 dark:hover:bg-brand-800" 
                        title="Lihat Profil"
                      >
                        <MaterialIcon name="account_circle" className="text-xl" />
                      </button>
                      <button 
                        onClick={() => handleOpenModal('reset', u)}
                        className="p-2 text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition-all rounded-lg hover:bg-brand-50 dark:hover:bg-brand-800" 
                        title="Reset Password"
                      >
                        <MaterialIcon name="lock_reset" className="text-xl" />
                      </button>
                      <button 
                        onClick={() => handleOpenModal('edit', u)}
                        className="p-2 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20" 
                        title="Edit Admin"
                      >
                        <MaterialIcon name="edit" className="text-xl" />
                      </button>
                      <button 
                        onClick={() => handleDelete(u.id)}
                        className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-all rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/20" 
                        title="Hapus Admin"
                      >
                        <MaterialIcon name="delete" className="text-xl" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Modal Add / Edit / Reset */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowModal(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white dark:bg-brand-900 rounded-3xl w-full max-w-md relative z-10 border border-slate-200 dark:border-brand-800 shadow-2xl overflow-hidden"
            >
              <form onSubmit={handleSubmit}>
                <div className="p-6 border-b border-slate-100 dark:border-brand-800/40 flex justify-between items-center">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                    {showModal === 'add' ? 'Tambah Admin Baru' : showModal === 'edit' ? 'Edit Admin' : 'Reset Password'}
                  </h3>
                  <button type="button" onClick={() => setShowModal(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition-all">
                    <MaterialIcon name="close" className="text-xl" />
                  </button>
                </div>

                <div className="p-6 space-y-5">
                  {error && (
                    <div className="p-4 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-bold rounded-xl border border-rose-200 dark:border-rose-500/20">
                      {error}
                    </div>
                  )}

                  {showModal !== 'reset' && (
                    <>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider mb-2">Nama Lengkap</label>
                        <input 
                          required
                          type="text" 
                          value={formData.name}
                          onChange={e => setFormData({ ...formData, name: e.target.value })}
                          className="admin-input" 
                          placeholder="Masukkan nama lengkap"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider mb-2">Email</label>
                        <input 
                          required
                          type="email" 
                          value={formData.email}
                          onChange={e => setFormData({ ...formData, email: e.target.value })}
                          className="admin-input"
                          placeholder="nama@email.com"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider mb-2">Role / Hak Akses</label>
                        <select 
                          value={formData.role}
                          onChange={e => setFormData({ ...formData, role: e.target.value as any })}
                          className="admin-input appearance-none"
                        >
                          <option value="EDITOR">EDITOR</option>
                          <option value="SUPER_ADMIN">SUPER ADMIN</option>
                        </select>
                      </div>
                    </>
                  )}

                  {(showModal === 'add' || showModal === 'reset') && (
                    <div>
                      <label className="block text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider mb-2">
                        {showModal === 'add' ? 'Password' : 'Password Baru'}
                      </label>
                      <input 
                        required
                        type="password" 
                        value={formData.password}
                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                        className="admin-input"
                        placeholder="••••••••"
                      />
                    </div>
                  )}
                </div>

                <div className="p-6 border-t border-slate-100 dark:border-brand-800/40 flex gap-3 bg-slate-50/50 dark:bg-brand-950/20">
                  <button 
                    type="button"
                    onClick={() => setShowModal(null)} 
                    className="flex-1 py-3 text-sm font-semibold text-slate-500 dark:text-brand-300 hover:bg-slate-100 dark:hover:bg-brand-800 rounded-xl transition-all"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    className="flex-[2] admin-btn-primary"
                  >
                    {showModal === 'add' ? 'Simpan Admin' : 'Simpan Perubahan'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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