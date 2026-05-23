import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clientService, Client } from '../services/client';
import MediaPicker from '../components/MediaPicker';
import { logActivity } from '../utils/activityLogger';

const MaterialIcon = ({ name, className = "" }: { name: string, className?: string }) => (
  <span className={`material-symbols-outlined ${className}`}>{name}</span>
);

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [formData, setFormData] = useState<Partial<Client>>({
    name: '', category: '', logo: '', isActive: true
  });
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchClients();
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const fetchClients = async () => {
    try {
      setIsLoading(true);
      const { data } = await clientService.getAll();
      setClients(data);
    } catch (error) {
      console.error('Failed to fetch clients:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenModal = (client: Client | null = null) => {
    if (client) {
      setEditingClient(client);
      setFormData(client);
    } else {
      setEditingClient(null);
      setFormData({ name: '', category: '', logo: '', isActive: true });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingClient(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (editingClient) {
        await clientService.update(editingClient.id, formData);
        setToast('Klien berhasil diperbarui!');
        logActivity({
          action: 'Mengubah',
          actor: 'Administrator',
          target: formData.name || 'Klien',
          section: 'Klien Kami',
          page: 'Admin Panel',
          type: 'admin'
        });
      } else {
        await clientService.create(formData as { name: string; category: string; logo: string });
        setToast('Klien baru berhasil ditambahkan!');
        logActivity({
          action: 'Membuat',
          actor: 'Administrator',
          target: formData.name || 'Klien Baru',
          section: 'Klien Kami',
          page: 'Admin Panel',
          type: 'admin'
        });
      }
      fetchClients();
      handleCloseModal();
    } catch (error) {
      setToast('Gagal menyimpan klien');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Hapus klien ini?')) {
      try {
        const targetName = clients.find(c => c.id === id)?.name || 'Klien';
        await clientService.delete(id);
        setToast('Klien berhasil dihapus');
        logActivity({
          action: 'Menghapus',
          actor: 'Administrator',
          target: targetName,
          section: 'Klien Kami',
          page: 'Admin Panel',
          type: 'admin'
        });
        fetchClients();
      } catch (error) {
        console.error('Failed to delete client:', error);
      }
    }
  };

  return (
    <div className="p-8 md:p-12 space-y-12 max-w-[1600px] mx-auto pb-20">
      <div className="flex justify-between items-center bg-white dark:bg-zinc-900 p-8 rounded-2xl emerald-glow border border-outline-variant/10 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-emerald-900 dark:text-white">Klien Kami</h1>
          <p className="text-sm text-outline font-medium mt-1">Manajemen logo klien untuk website Anda.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-extrabold flex items-center gap-2 shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all uppercase"
        >
          <MaterialIcon name="add_circle" className="text-base" />
          Tambah Klien
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-0 border-t border-l border-slate-100 dark:border-emerald-900/10">
        {isLoading ? (
          <div className="col-span-full py-20 text-center opacity-20">
            <MaterialIcon name="refresh" className="animate-spin text-4xl" />
          </div>
        ) : clients.map((client, i) => (
          <motion.div 
            key={client.id} 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.05 }}
            className="p-8 border-r border-b border-slate-100 dark:border-emerald-900/10 transition-all duration-300 group relative overflow-hidden bg-white dark:bg-emerald-950/20 hover:bg-slate-50 dark:hover:bg-emerald-900/10"
            onClick={() => handleOpenModal(client)}
          >
            <div className="absolute top-0 left-0 w-1 h-0 bg-emerald-600 group-hover:h-full transition-all duration-300" />
            
            <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-all z-20">
              <button 
                onClick={(e) => { e.stopPropagation(); handleOpenModal(client); }} 
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-all bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400 hover:bg-blue-600 dark:hover:bg-blue-600 hover:text-white shadow-sm"
                title="Edit Klien"
              >
                <MaterialIcon name="edit" className="text-base" />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); handleDelete(client.id); }} 
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-all bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400 hover:bg-red-600 dark:hover:bg-red-600 hover:text-white shadow-sm"
                title="Hapus Klien"
              >
                <MaterialIcon name="delete" className="text-base" />
              </button>
            </div>

            <div className="w-full h-24 flex items-center justify-center p-4 mb-6 bg-slate-50 dark:bg-emerald-900/5 rounded-none">
              <img 
                src={client.logo} 
                alt={client.name}
                className="max-h-full max-w-full object-contain grayscale group-hover:grayscale-0 transition-all duration-500" 
              />
            </div>

            <div className="text-center">
              <h3 className="font-black text-[10px] tracking-widest text-slate-900 dark:text-white uppercase truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors">{client.name}</h3>
              <div className="flex items-center justify-center gap-2 mt-3 opacity-40 group-hover:opacity-100 transition-opacity">
                <span className={`w-1.5 h-1.5 rounded-none ${client.isActive ? 'bg-emerald-600 dark:bg-emerald-300' : 'bg-slate-300 dark:bg-slate-600'}`}></span>
                <span className="text-[7px] font-black uppercase tracking-widest dark:text-slate-300">{client.isActive ? 'Aktif' : 'Hidden'}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 bg-black/60 backdrop-blur-md overflow-y-auto pt-20 pb-20">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-10 py-8 border-b border-gray-50 dark:border-zinc-800 flex justify-between items-center bg-gray-50/50 dark:bg-zinc-800/50">
                <h3 className="text-xl font-black uppercase tracking-tighter text-gray-900 dark:text-white">{editingClient ? 'Edit Klien' : 'Klien Baru'}</h3>
                <button onClick={handleCloseModal} className="text-zinc-500 hover:text-zinc-300 transition-colors"><MaterialIcon name="close" /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-gray-500 dark:text-zinc-500">Nama Klien</label>
                  <input 
                    required
                    className="w-full px-4 py-3 rounded-xl outline-none transition-all text-sm font-medium bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:border-green-500 dark:focus:border-primary text-gray-900 dark:text-white"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-gray-500 dark:text-zinc-500">Kategori</label>
                  <input
                    required
                    className="w-full px-4 py-3 rounded-xl outline-none transition-all text-sm font-medium bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:border-green-500 dark:focus:border-primary text-gray-900 dark:text-white"
                    value={formData.category || ''}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                    placeholder="cth: utama, teknologi, pendidikan"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-gray-500 dark:text-zinc-500">Logo URL</label>
                  <div className="relative flex gap-2">
                    <input 
                      required
                      className="w-full px-4 py-3 rounded-xl outline-none transition-all text-sm font-medium bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:border-green-500 dark:focus:border-primary text-gray-900 dark:text-white"
                      value={formData.logo || ''}
                      onChange={e => setFormData({...formData, logo: e.target.value})}
                    />
                    <button 
                      type="button"
                      onClick={() => setIsPickerOpen(true)}
                      className="p-3 bg-green-50 dark:bg-zinc-700 text-green-700 dark:text-white rounded-xl hover:bg-green-700 dark:hover:bg-primary hover:text-white transition-all shadow-sm"
                    >
                      <MaterialIcon name="image" className="text-lg" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-3 py-2">
                  <input 
                    type="checkbox"
                    id="isClientActive"
                    checked={formData.isActive}
                    onChange={e => setFormData({...formData, isActive: e.target.checked})}
                    className="w-5 h-5 rounded-lg border-none transition-all bg-gray-100 dark:bg-zinc-800 accent-green-600 dark:accent-primary"
                  />
                  <label htmlFor="isClientActive" className="text-xs font-black uppercase tracking-widest text-gray-600 dark:text-zinc-500">Klien Aktif / Tampilkan</label>
                </div>
                <div className="pt-6 flex justify-end gap-4">
                  <button type="button" onClick={handleCloseModal} className="px-6 py-3 text-xs font-black uppercase text-zinc-500 hover:text-zinc-300 tracking-widest transition-colors">Batal</button>
                  <button type="submit" disabled={isSaving} className="px-10 py-3 bg-primary text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-green-400 dark:hover:bg-primary dark:hover:brightness-[1.3] transition-all shadow-lg active:scale-95">{isSaving ? 'Memproses...' : 'Simpan Klien'}</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="fixed bottom-8 right-8 z-[110] bg-emerald-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 border border-emerald-400/20">
            <MaterialIcon name="check_circle" className="text-emerald-400" />
            <span className="font-bold text-sm">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <MediaPicker 
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onSelect={(url) => {
          setFormData(p => ({ ...p, logo: url }));
          setIsPickerOpen(false);
        }}
      />
    </div>
  );
}
