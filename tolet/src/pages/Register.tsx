import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { UserPlus, Mail, Lock, User, Briefcase } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'owner' | 'renter'>('renter');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) throw authError;

      if (authData.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: authData.user.id,
            email,
            full_name: fullName,
            role,
          });

        if (profileError) throw profileError;
      }

      alert("Registration successful! You can now log in.");
      navigate('/login');
    } catch (err: any) {
      setError(err.message || 'Failed to register');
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
            <UserPlus size={20} />
          </div>
          <h2 className="mt-4 text-2xl font-black tracking-tighter text-slate-900 uppercase">Identity_REG</h2>
          <p className="mt-1 text-[10px] text-slate-400 font-mono font-bold uppercase tracking-widest">Construct new subject node</p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleRegister}>
          {error && (
            <div className="rounded border border-red-100 bg-red-50 p-3 text-[9px] font-black uppercase tracking-widest text-red-600">
              Error_Sync: {error}
            </div>
          )}
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole('renter')}
                className={cn(
                  "flex items-center justify-center gap-2 rounded border px-3 py-2 transition-all active:scale-95",
                  role === 'renter' ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-100 bg-slate-50 text-slate-400"
                )}
              >
                <User size={14} />
                <span className="text-[9px] font-black uppercase tracking-widest">Renter</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('owner')}
                className={cn(
                  "flex items-center justify-center gap-2 rounded border px-3 py-2 transition-all active:scale-95",
                  role === 'owner' ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-100 bg-slate-50 text-slate-400"
                )}
              >
                <Briefcase size={14} />
                <span className="text-[9px] font-black uppercase tracking-widest">Owner</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Subject_Label</label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  className="w-full rounded border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all font-mono"
                  placeholder="Full name..."
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Identity_PNT</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  className="w-full rounded border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all font-mono"
                  placeholder="email@node.ext"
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
                  placeholder="Minimum 6 chars..."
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
            {loading ? 'Executing...' : 'Deploy_Identity'}
          </button>
        </form>

        <div className="text-center text-[10px]">
          <span className="text-slate-400 font-bold uppercase tracking-tight">Active subject? </span>
          <Link to="/login" className="font-black text-indigo-600 hover:underline uppercase tracking-tight">
            Initialize_Existing_Session
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
