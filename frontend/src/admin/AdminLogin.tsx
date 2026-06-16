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
      {/* Background with overlay */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat transition-transform duration-[10000ms] scale-110"
        style={{ backgroundImage: 'url("/img/wdu-building.jpg")' }}
      />
      <div className="absolute inset-0 z-0 bg-brand-950/80 backdrop-blur-[2px]" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="w-full max-w-[440px] relative z-10"
      >
        <div className="bg-white/95 dark:bg-brand-900/90 backdrop-blur-md border border-white/20 dark:border-brand-800/50 shadow-2xl rounded-3xl overflow-hidden">
          <div className="p-8 lg:p-12">
            <div className="flex flex-col items-center mb-10">
              <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center shadow-lg mb-6 p-4">
                <img src="/img/wdu-ijo.png" alt="Logo" className="w-full h-full object-contain" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight text-center">Admin Panel</h1>
              <p className="text-sm text-slate-500 dark:text-brand-400 font-medium mt-1 text-center">Wahana Data Utama CMS</p>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }} 
                  animate={{ opacity: 1, height: 'auto' }} 
                  className="mb-6 p-4 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold rounded-xl border border-rose-100 dark:border-rose-500/20"
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Email Address</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-brand-500 group-focus-within:text-brand-600 transition-colors" />
                  <input 
                    {...register('email')} 
                    type="email" 
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-100 dark:bg-brand-950/50 border border-transparent focus:border-brand-500 focus:bg-white dark:focus:bg-brand-950 outline-none text-sm font-medium rounded-2xl dark:text-white transition-all"
                    placeholder="nama@email.com"
                  />
                </div>
                {errors.email && <p className="text-[10px] text-rose-500 font-bold ml-1">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 dark:text-brand-400 uppercase tracking-wider ml-1">Password</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-brand-500 group-focus-within:text-brand-600 transition-colors" />
                  <input 
                    {...register('password')} 
                    type="password" 
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-100 dark:bg-brand-950/50 border border-transparent focus:border-brand-500 focus:bg-white dark:focus:bg-brand-950 outline-none text-sm font-medium rounded-2xl dark:text-white transition-all"
                    placeholder="••••••••"
                  />
                </div>
                {errors.password && <p className="text-[10px] text-rose-500 font-bold ml-1">{errors.password.message}</p>}
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting} 
                className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-brand-600/20 active:scale-95 transition-all flex items-center justify-center gap-2 group disabled:opacity-70 disabled:active:scale-100"
              >
                {isSubmitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <span>Sign In</span>
                    <MaterialIcon name="login" className="text-xl group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          </div>
          <div className="p-6 bg-slate-50/50 dark:bg-brand-950/30 border-t border-slate-100 dark:border-brand-800/40 text-center">
            <p className="text-[10px] font-bold text-slate-400 dark:text-brand-500 uppercase tracking-widest">© 2026 Wahana Data Utama • Admin Panel</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

const MaterialIcon = ({ name, className = "" }: { name: string, className?: string }) => (
  <span className={`material-symbols-outlined ${className}`}>{name}</span>
);
