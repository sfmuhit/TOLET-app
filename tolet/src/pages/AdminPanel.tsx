import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Profile, Room, Booking } from '../types';
import { Shield, Users, Home, ClipboardList, TrendingUp, Trash2, ShieldCheck, Mail } from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function AdminPanel() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'users' | 'listings' | 'analytics'>('users');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [profilesRes, roomsRes, bookingsRes] = await Promise.all([
        supabase.from('profiles').select('*'),
        supabase.from('rooms').select('*'),
        supabase.from('bookings').select('*, room:rooms(*), renter:profiles(*)')
      ]);

      setProfiles(profilesRes.data || []);
      setRooms(roomsRes.data || []);
      setBookings(bookingsRes.data || []);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateUserRole = async (userId: string, role: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role })
        .eq('id', userId);

      if (error) throw error;
      fetchAdminData();
    } catch (err) {
      console.error('Error updating role:', err);
    }
  };

  const deleteRoom = async (id: string) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    try {
      await supabase.from('rooms').delete().eq('id', id);
      fetchAdminData();
    } catch (err) {
      console.error('Error deleting room:', err);
    }
  };

  const stats = [
    { label: 'Total Users', value: profiles.length, icon: Users, color: 'bg-blue-500' },
    { label: 'Live Listings', value: rooms.length, icon: Home, color: 'bg-orange-500' },
    { label: 'Bookings', value: bookings.length, icon: ClipboardList, color: 'bg-green-500' },
    { label: 'Revenue (Est)', value: rooms.reduce((acc, r) => acc + (r.status === 'booked' ? r.rent : 0), 0), icon: TrendingUp, color: 'bg-purple-500' },
  ];

  const chartData = [
    { name: 'Family', count: rooms.filter(r => r.requirement === 'family').length },
    { name: 'Bachelor', count: rooms.filter(r => r.requirement === 'bachelor').length },
    { name: 'Sublet', count: rooms.filter(r => r.requirement === 'sublet').length },
  ];

  if (loading) return (
    <div className="flex h-[50vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-900 border-t-transparent" />
    </div>
  );

  return (
    <div className="flex-1 overflow-hidden flex flex-col p-6 space-y-6 bg-slate-50">
      <div className="space-y-1 shrink-0">
        <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase">Administrator Terminal</h1>
        <p className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-widest leading-none">Security_Clearance: ARCHITECT_LEVEL_01</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 shrink-0">
        {stats.map((stat, i) => (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            key={stat.label} 
            className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 transition-all hover:shadow-lg hover:shadow-slate-200/50"
          >
            <div className="flex items-center justify-between">
              <div className={cn("p-2 rounded-lg text-white", stat.color.replace('bg-', 'bg-slate-900/10 !text-slate-900'))}>
                <stat.icon size={18} />
              </div>
              <div className="text-2xl font-black tracking-tighter font-mono text-slate-900">
                {typeof stat.value === 'number' && stat.label.includes('Revenue') ? `${(stat.value / 1000).toFixed(1)}K` : stat.value}
              </div>
            </div>
            <div className="mt-3 text-[10px] font-black uppercase tracking-widest text-slate-400">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex-1 overflow-hidden flex flex-col space-y-4">
        <div className="flex border-b border-slate-200 shrink-0">
          {(['users', 'listings', 'analytics'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-6 py-3 text-[10px] font-black uppercase tracking-widest transition-all relative",
                activeTab === tab ? "text-indigo-600" : "text-slate-400 hover:text-slate-600"
              )}
            >
              {tab.replace('_', ' ')}
              {activeTab === tab && (
                <motion.div layoutId="admin-tab-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />
              )}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            {activeTab === 'users' && (
              <motion.div 
                key="users"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm"
              >
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-900 text-indigo-400">
                      <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest">Identify_Vect</th>
                      <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-center">Permissions</th>
                      <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {profiles.map(profile => (
                      <tr key={profile.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="font-black text-slate-900 uppercase text-xs">{profile.full_name}</div>
                          <div className="text-[9px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <Mail size={10} /> {profile.email}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <select 
                            value={profile.role}
                            onChange={(e) => updateUserRole(profile.id, e.target.value)}
                            className="bg-slate-100 border border-slate-200 rounded px-3 py-1 text-[9px] font-black uppercase tracking-widest focus:ring-1 ring-indigo-500 hover:bg-slate-200 transition-all cursor-pointer outline-none"
                          >
                            <option value="renter">RENTER</option>
                            <option value="owner">OWNER</option>
                            <option value="admin">ADMIN</option>
                          </select>
                        </td>
                        <td className="px-6 py-4 text-right">
                           <button className="text-[9px] font-black uppercase tracking-widest text-red-400 hover:text-red-700 transition-colors opacity-0 group-hover:opacity-100 italic">Terminate_Session</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </motion.div>
            )}

            {activeTab === 'listings' && (
              <motion.div 
                key="listings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid gap-3"
              >
                {rooms.map(room => (
                  <div key={room.id} className="grid grid-cols-12 px-6 py-4 bg-white border border-slate-200 rounded-xl items-center hover:shadow-xl hover:shadow-slate-200/50 transition-all group">
                    <div className="col-span-12 md:col-span-5 flex gap-4">
                      <div className="w-12 h-12 bg-slate-100 rounded-lg overflow-hidden shrink-0 border border-slate-200">
                        <img 
                          src={room.image_url || `https://picsum.photos/seed/${room.id}/200/200`} 
                          className="h-full w-full object-cover grayscale group-hover:grayscale-0 transition-all" 
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{room.title}</div>
                        <div className="text-[10px] text-slate-500 font-mono tracking-tight flex items-center gap-1 mt-0.5">
                          UID: {room.id.slice(0, 8)} · {room.location}
                        </div>
                      </div>
                    </div>

                    <div className="hidden md:block col-span-2">
                       <span className={cn(
                        "text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded",
                        room.status === 'available' ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-500"
                      )}>
                        {room.status}
                      </span>
                    </div>

                    <div className="hidden md:block col-span-2">
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-0.5">Net_Value</div>
                      <div className="text-sm font-mono font-black text-slate-900">{formatCurrency(room.rent).replace('BDT', '৳')}</div>
                    </div>

                    <div className="col-span-12 md:col-span-3 text-right">
                      <button onClick={() => deleteRoom(room.id)} className="p-2 rounded bg-slate-900 text-white hover:bg-red-600 transition-all">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {activeTab === 'analytics' && (
              <motion.div 
                key="analytics"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="grid gap-6 lg:grid-cols-2"
              >
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6">Market_Sector_Distribution</h3>
                  <div className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <XAxis dataKey="name" fontSize={9} axisLine={false} tickLine={false} />
                        <YAxis hide />
                        <Tooltip 
                          contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '9px', fontWeight: 'bold' }}
                        />
                        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                          {chartData.map((_entry, index) => (
                            <Cell key={`cell-${index}`} fill={['#0f172a', '#4f46e5', '#94a3b8'][index % 3]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-white shadow-xl">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-indigo-400">System_Kernel_Logs</h3>
                    <div className="flex gap-1">
                       <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                       <div className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                       <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    </div>
                  </div>
                  <div className="space-y-3 font-mono text-[9px] opacity-80 leading-relaxed uppercase">
                    {[
                      { time: '04:01:05', msg: 'DATABASE_LIFECYCLE: CONNECTED', color: 'text-green-500' },
                      { time: '04:02:18', msg: 'METADATA_LOAD: 124_RECORDS_SYNICED', color: 'text-green-500' },
                      { time: '04:05:22', msg: 'ANOMALY_DETECTION: CLOAK_REQUEST_ Gulshan', color: 'text-orange-500' },
                      { time: '04:10:00', msg: 'KERNAL_HEARTBEAT: NOMINAL', color: 'text-indigo-400' },
                    ].map((log, i) => (
                      <div key={i} className="flex gap-4 border-b border-white/5 pb-2">
                        <span className={log.color}>[{log.time}]</span>
                        <span>{log.msg}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
