import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';

// Lazy load pages for better performance
const Home = React.lazy(() => import('./pages/Home'));
const OwnerDashboard = React.lazy(() => import('./pages/OwnerDashboard'));
const AdminPanel = React.lazy(() => import('./pages/AdminPanel'));
const Login = React.lazy(() => import('./pages/Login'));
const Register = React.lazy(() => import('./pages/Register'));
const RoomDetails = React.lazy(() => import('./pages/RoomDetails'));

function ProtectedRoute({ children, role }: { children: React.ReactNode; role?: string }) {
  const { user, profile, loading } = useAuth();

  if (loading) return (
    <div className="flex h-screen items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-900 border-t-transparent" />
    </div>
  );

  if (!user) return <Navigate to="/login" />;
  
  if (role && profile?.role !== role && profile?.role !== 'admin') {
    return <Navigate to="/" />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex flex-col h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
          <Navbar />
          <main className="flex-1 overflow-hidden flex flex-col">
            <React.Suspense fallback={
              <div className="flex h-[50vh] items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-900 border-t-transparent" />
              </div>
            }>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/room/:id" element={<RoomDetails />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                
                <Route path="/owner/*" element={
                  <ProtectedRoute role="owner">
                    <OwnerDashboard />
                  </ProtectedRoute>
                } />
                
                <Route path="/admin/*" element={
                  <ProtectedRoute role="admin">
                    <AdminPanel />
                  </ProtectedRoute>
                } />
                
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </React.Suspense>
          </main>
          
          <footer className="h-8 shrink-0 border-t border-slate-200 bg-slate-50 flex items-center justify-between px-6">
            <div className="flex gap-4">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Region: DHAKA_ZONE_A</span>
              <span className="text-[10px] font-mono text-slate-400">© {new Date().getFullYear()} TOLET INC</span>
            </div>
            <div className="flex gap-4 items-center">
               <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Postgres_Ready</span>
               <span className="text-[10px] font-bold text-slate-400 italic underline cursor-pointer">Documentation</span>
            </div>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}
