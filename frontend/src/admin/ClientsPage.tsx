import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clientService, Client } from '../services/client';
import MediaPicker from '../components/MediaPicker';
import { logActivity } from '../utils/activityLogger';

// Material Icon Helper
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
        setToast('✅ Klien Berhasil Diperbarui');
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
        setToast('✅ Klien Baru Berhasil Ditambahkan');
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
      setToast('❌ Gagal Menyimpan');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Hapus klien ini?')) {
      try {
        const targetName = clients.find(c => c.id === id)?.name || 'Klien';
        await clientService.delete(id);
        setToast('🗑️ Klien Dihapus');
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
    <div className="p-8 md:p-12 space-y-12 max-w-[1600px] mx-auto pb-20 font-body">
      <div className="flex justify-between items-center bg-white dark:bg-emerald-950/20 p-8 rounded-none border border-slate-100 dark:border-emerald-900/10 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-widest">Klien Kami</h1>
          <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mt-1">Manajemen Representasi Brand & Partner</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-none font-black text-[10px] flex items-center gap-2 shadow-lg shadow-emerald-900/10 active:scale-95 transition-all uppercase tracking-widest group"
        >
          <MaterialIcon name="add_circle" className="text-base group-hover:rotate-90 transition-transform" />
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
                onClick={(e) => { e.stopPropagation(); handleDelete(client.id); }} 
                className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-rose-600 transition-all"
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
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white dark:bg-emerald-950 w-full max-w-md relative z-10 shadow-2xl border border-white/10 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-emerald-600 h-2 w-full"></div>
              <div className="p-10">
                <div className="flex justify-between items-center mb-10">
                  <h3 className="text-lg font-black uppercase tracking-widest text-slate-900 dark:text-white">{editingClient ? 'Edit Klien' : 'Klien Baru'}</h3>
                  <button onClick={handleCloseModal} className="text-slate-400 hover:text-rose-600 transition-colors">
                    <MaterialIcon name="close" />
                  </button>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-gray-400 dark:text-zinc-500">Kategori</label>
                  <input
                    required
                    className="w-full px-4 py-3 rounded-xl outline-none transition-all text-sm font-medium bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:border-green-500 dark:focus:border-primary text-gray-900 dark:text-white"
                    value={formData.category || ''}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                    placeholder="cth: utama, teknologi, pendidikan"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-gray-400 dark:text-zinc-500">Logo URL</label>
                  <div className="relative flex gap-2">
                    <input 
                      required
                      className="w-full px-4 py-3 rounded-xl outline-none transition-all text-sm font-medium bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-900 focus:border-green-500 dark:focus:border-primary text-gray-900 dark:text-white"
                      value={formData.logo || ''}
                      onChange={e => setFormData({...formData, logo: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Kategori</label>
                    <input
                      required
                      placeholder="Contoh: Government, Private, etc."
                      className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-5 py-4 text-xs font-bold outline-none focus:border-emerald-600 transition-all dark:text-white"
                      value={formData.category || ''}
                      onChange={e => setFormData({...formData, category: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Logo URL</label>
                    <div className="relative flex gap-2">
                      <input 
                        required
                        className="w-full bg-slate-50 dark:bg-emerald-900/10 border border-slate-100 dark:border-emerald-900/20 rounded-none px-5 py-4 text-xs font-bold outline-none pr-14 focus:border-emerald-600 transition-all dark:text-white"
                        value={formData.logo || ''}
                        onChange={e => setFormData({...formData, logo: e.target.value})}
                      />
                      <button 
                        type="button"
                        onClick={() => setIsPickerOpen(true)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white transition-all shadow-sm active:scale-90"
                      >
                        <MaterialIcon name="image_search" className="text-lg" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-6 bg-slate-50 dark:bg-emerald-900/5 border border-slate-100 dark:border-emerald-900/10">
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Status Aktif</p>
                      <p className="text-[7px] font-bold text-emerald-600 uppercase mt-1">Tampilkan di slider klien</p>
                    </div>
                    <button 
                      type="button" 
                      onClick={() => setFormData({...formData, isActive: !formData.isActive})} 
                      className={`w-12 h-6 rounded-none relative transition-all ${formData.isActive ? 'bg-emerald-600' : 'bg-slate-300'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 bg-white transition-all ${formData.isActive ? 'left-7' : 'left-1'}`} />
                    </button>
                  </div>
                  <div className="pt-4 flex gap-4">
                    <button type="button" onClick={handleCloseModal} className="flex-1 py-4 text-[9px] font-black uppercase text-slate-400 hover:bg-slate-50 tracking-widest transition-all">Batal</button>
                    <button type="submit" disabled={isSaving} className="flex-1 py-4 bg-emerald-600 text-white rounded-none font-black text-[9px] uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2">
                       {isSaving ? <MaterialIcon name="refresh" className="animate-spin text-sm" /> : <MaterialIcon name="check_circle" className="text-sm" />}
                       {isSaving ? 'Memproses...' : 'Konfirmasi'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: 20 }} 
            className="fixed bottom-8 right-8 z-[110] bg-emerald-900 text-white px-6 py-4 rounded-none shadow-2xl flex items-center gap-3 border border-emerald-400/20"
          >
            <MaterialIcon name="check_circle" className="text-emerald-400" />
            <span className="font-bold text-xs uppercase tracking-widest">{toast}</span>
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
