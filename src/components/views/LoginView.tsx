import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Mail, Activity, ArrowRight, UserPlus } from 'lucide-react';
import { fetchWithAuth } from '../../lib/api';

interface LoginViewProps {
  onLogin: () => void;
}

export default function LoginView({ onLogin }: LoginViewProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");
    
    try {
      if (isRegister) {
        await fetchWithAuth('/auth/register', {
          method: 'POST',
          body: JSON.stringify(formData)
        });
        // Auto login after register
      }

      const res = await fetchWithAuth('/auth/login', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      
      localStorage.setItem('auth_token', res.access_token);
      onLogin();

    } catch (err: any) {
      if (err.message === 'Failed to fetch' || err.message.toLowerCase().includes('network')) {
         setErrorMsg('Network error: Could not reach the backend. Check CORS and ensure your API URL is correct and secure (HTTPS if needed).');
      } else {
         setErrorMsg(err.message || 'Authentication failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleMode = () => {
    setIsRegister(!isRegister);
    setErrorMsg("");
  };

  return (
    <div className="absolute inset-0 bg-slate-50/50 flex flex-col items-center justify-center p-4 overflow-hidden font-sans">
      <Helmet>
        <title>{isRegister ? 'Sign Up' : 'Sign In'} | Lively Health</title>
        <meta name="description" content="Sign in or create an account to access your Lively personal health dashboard." />
      </Helmet>
      {/* Decorative background blur */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-emerald-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-indigo-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md bg-white/80 backdrop-blur-xl rounded-[2.5rem] p-8 sm:p-10 shadow-[var(--shadow-soft)] border border-white relative z-10"
      >
        
        <div className="flex justify-center mb-8">
          <div className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <Activity className="w-8 h-8" />
          </div>
        </div>

        <div className="text-center mb-10">
          <h1 className="text-3xl font-semibold text-slate-800 tracking-tight mb-2">
            {isRegister ? 'Create Account' : 'Welcome back'}
          </h1>
          <p className="text-slate-500 text-sm">
            {isRegister ? 'Join us to track your health metrics.' : 'Please enter your details to sign in.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <AnimatePresence>
            {errorMsg && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100 text-center">
                  {errorMsg}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-2 text-left">
            <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase ml-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input 
                type="email" 
                required
                value={formData.email}
                onChange={(e) => setFormData(p => ({ ...p, email: e.target.value }))}
                placeholder="alex@example.com" 
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)]"
              />
            </div>
          </div>

          <div className="space-y-2 text-left">
            <div className="flex justify-between items-center px-1">
              <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">Password</label>
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input 
                type="password" 
                required
                value={formData.password}
                onChange={(e) => setFormData(p => ({ ...p, password: e.target.value }))}
                placeholder="••••••••" 
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)]"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-700 text-white font-medium py-4 px-8 rounded-2xl transition-all duration-300 shadow-md shadow-slate-900/10 active:scale-[0.98] mt-4"
          >
            {isLoading ? (
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
              />
            ) : isRegister ? (
              <>Sign Up <UserPlus className="w-4 h-4 ml-1" /></>
            ) : (
              <>Sign In <ArrowRight className="w-4 h-4 ml-1" /></>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-8">
          {isRegister ? 'Already have an account?' : "Don't have an account?"} 
          <button type="button" onClick={handleToggleMode} className="ml-1 font-medium text-emerald-600 hover:text-emerald-700 transition-colors">
            {isRegister ? 'Sign in' : 'Sign up'}
          </button>
        </p>

      </motion.div>
    </div>
  );
}
