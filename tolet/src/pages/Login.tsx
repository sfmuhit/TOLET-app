import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { LogIn, Mail, Lock } from 'lucide-react';
import { motion } from 'motion/react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center bg-slate-50 p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm space-y-8 rounded-xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/50"
      >
        <div className="text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded bg-slate-900 text-white">
            <LogIn size={20} />
          </div>
          <h2 className="mt-4 text-2xl font-black tracking-tighter text-slate-900 uppercase">System_Access</h2>
          <p className="mt-1 text-[10px] text-slate-400 font-mono font-bold uppercase tracking-widest">Provision session credentials</p>
        </div>

        <form className="mt-8 space-y-5" onSubmit={handleLogin}>
          {error && (
            <div className="rounded border border-red-100 bg-red-50 p-3 text-[9px] font-black uppercase tracking-widest text-red-600">
              Error_Code: {error}
            </div>
          )}
          
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Identity_PNT</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  className="w-full rounded border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all font-mono"
                  placeholder="name@node.local"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Cipher_Key</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  className="w-full rounded border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all font-mono"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded bg-indigo-600 py-3 text-[11px] font-black uppercase tracking-widest text-white transition-all hover:bg-indigo-700 shadow-lg shadow-indigo-100 active:scale-[0.99] disabled:bg-slate-300"
          >
            {loading ? 'Decrypting...' : 'Initialize_Session'}
          </button>
        </form>

        <div className="text-center text-[10px]">
          <span className="text-slate-400 font-bold uppercase tracking-tight">New subject? </span>
          <Link to="/register" className="font-black text-indigo-600 hover:underline uppercase tracking-tight">
            Register_New_Identity
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
