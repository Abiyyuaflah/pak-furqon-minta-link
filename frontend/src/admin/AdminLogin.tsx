import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Mail, Loader2 } from 'lucide-react';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';

const loginSchema = z.object({
  email: z.string().email('Alamat email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function AdminLogin() {
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    const saved = localStorage.getItem('admin-theme');
    if (saved === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, []);

  const onSubmit = async (data: LoginForm) => {
    setError('');
    try {
      const res = await api.post('/auth/login', data);
      localStorage.setItem('accessToken', res.data.accessToken);
      localStorage.setItem('refreshToken', res.data.refreshToken);
      setAuth(res.data.user, res.data.accessToken);
      navigate('/admin');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Email atau password salah');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 font-body relative overflow-hidden bg-slate-900">
      {/* Full Screen Background Image */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url("/img/wdu-building.jpg")' }}
      />
      {/* Dark Minimalist Overlay */}
      <div className="absolute inset-0 z-0 bg-[#022c22]/80 backdrop-blur-sm" />

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-[400px] relative z-10">
        <div className="bg-white/95 dark:bg-emerald-950/90 border border-white/10 shadow-2xl rounded-2xl">
          <div className="p-10">
            <div className="flex flex-col items-center mb-10">
              <img src="/img/wdu-ijo.png" alt="Logo" className="max-h-12 w-auto object-contain mb-6" />
              <h1 className="text-[10px] font-black text-slate-900 dark:text-white tracking-[0.4em] uppercase opacity-40 text-center">Content Management System</h1>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6 p-4 bg-rose-50 text-rose-600 text-[10px] font-black uppercase tracking-widest border-l-4 border-rose-500">
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 dark:text-emerald-200/50" />
                  <input {...register('email')} type="email" className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-emerald-950 border border-transparent focus:border-emerald-500/30 outline-none text-xs font-bold rounded-xl dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 dark:text-emerald-200/50" />
                  <input {...register('password')} type="password" className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-emerald-950 border border-transparent focus:border-emerald-500/30 outline-none text-xs font-bold rounded-xl dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500" />
                </div>
              </div>

              <button type="submit" disabled={isSubmitting} className="w-full bg-emerald-600 text-white font-bold py-4 uppercase tracking-[0.2em] text-[10px] active:scale-95 transition-all rounded-xl hover:scale-105">
                {isSubmitting ? '...' : 'Sign In'}
              </button>
            </form>
          </div>
          <div className="p-6 border-t border-slate-50 dark:border-emerald-900/10 text-center">
            <p className="text-[8px] font-bold text-slate-300 uppercase tracking-widest">© 2026 Wahana Data Utama</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
