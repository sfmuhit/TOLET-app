import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Home, PlusSquare, LayoutDashboard, LogOut, LogIn, Shield } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Navbar() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <nav className="h-14 shrink-0 border-b border-slate-200 bg-white sticky top-0 z-50 flex items-center justify-between px-6">
      <div className="flex items-center gap-8">
        <Link to="/" className="text-2xl font-black tracking-tighter text-indigo-600">TOLET.</Link>
        <div className="hidden md:flex gap-6 text-sm font-medium">
          <Link to="/" className={cn(
            "h-14 flex items-center transition-all px-1 border-b-2",
            window.location.pathname === '/' ? "text-indigo-600 border-indigo-600" : "text-slate-500 hover:text-slate-900 border-transparent"
          )}>
            Renter Portal
          </Link>
          {profile?.role === 'owner' && (
            <Link to="/owner" className={cn(
              "h-14 flex items-center transition-all px-1 border-b-2",
              window.location.pathname.startsWith('/owner') ? "text-indigo-600 border-indigo-600" : "text-slate-500 hover:text-slate-900 border-transparent"
            )}>
              Owner Dashboard
            </Link>
          )}
          {profile?.role === 'admin' && (
            <Link to="/admin" className={cn(
              "h-14 flex items-center transition-all px-1 border-b-2",
              window.location.pathname.startsWith('/admin') ? "text-indigo-600 border-indigo-600" : "text-slate-500 hover:text-slate-900 border-transparent"
            )}>
              Admin Panel
            </Link>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4">
        {user ? (
          <>
            <div className="hidden sm:flex bg-slate-100 px-3 py-1.5 rounded text-[10px] font-mono border border-slate-200 uppercase tracking-widest font-bold text-slate-500">
              ROLE: {profile?.role || 'user'}
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right hidden xs:block">
                <div className="text-xs font-bold text-slate-900">{profile?.full_name || user.email?.split('@')[0]}</div>
                <div className="text-[10px] text-slate-400 font-mono tracking-tight">{user.email}</div>
              </div>
              <button
                onClick={handleSignOut}
                className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-all"
                title="Sign Out"
              >
                <LogOut size={14} />
              </button>
            </div>
          </>
        ) : (
          <Link
            to="/login"
            className="bg-indigo-600 text-white px-4 py-2 rounded text-sm font-semibold hover:bg-indigo-700 transition-all active:scale-95"
          >
            Sign In
          </Link>
        )}
      </div>
    </nav>
  );
}
