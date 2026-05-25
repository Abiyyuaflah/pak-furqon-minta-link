import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface QuickActionProps {
  onNewProject?: () => void;
  onNewService?: () => void;
  onUploadMedia?: () => void;
}

const menuItems = [
  { label: 'Proyek & Klien Baru', icon: 'add_circle', action: 'onNewProject' },
  { label: 'Layanan Baru', icon: 'handshake', action: 'onNewService' },
  { label: 'Upload Media', icon: 'cloud_upload', action: 'onUploadMedia' },
];

export default function QuickAction({ onNewProject, onNewService, onUploadMedia }: QuickActionProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleAction = (action: string) => {
    switch (action) {
      case 'onNewProject':
        onNewProject?.();
        break;
      case 'onNewService':
        onNewService?.();
        break;
      case 'onUploadMedia':
        onUploadMedia?.();
        break;
    }
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-10 right-10 z-50 flex flex-col items-end font-body">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-3 mb-6"
          >
            {menuItems.map((item, index) => (
              <motion.button
                key={item.label}
                initial={{ opacity: 0, scale: 0.8, x: 20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                transition={{ 
                  duration: 0.3, 
                  delay: index * 0.05,
                  ease: [0.22, 1, 0.36, 1]
                }}
                onClick={() => handleAction(item.action)}
                className="group flex items-center gap-4 bg-white dark:bg-emerald-900 border border-slate-100 dark:border-emerald-800 rounded-[1.5rem] pl-6 pr-8 py-4 shadow-2xl hover:bg-emerald-50 dark:hover:bg-emerald-800 transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-xl text-emerald-600 dark:text-emerald-400">
                  {item.icon}
                </span>
                <span className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-widest whitespace-nowrap">
                  {item.label}
                </span>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-16 h-16 bg-emerald-600 rounded-[2rem] shadow-2xl shadow-emerald-600/30 flex items-center justify-center overflow-hidden border-4 border-white dark:border-[#022c22]"
        aria-label="Quick actions"
      >
        <motion.div
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-white text-3xl font-bold">
            add
          </span>
        </motion.div>
      </motion.button>
    </div>
  );
}
