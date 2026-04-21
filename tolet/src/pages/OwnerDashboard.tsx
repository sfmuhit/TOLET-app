import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Room, Booking, Requirement, Features } from '../types';
import { Plus, LayoutDashboard, List, CheckCircle, XCircle, Trash2, Edit3, Image as ImageIcon } from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'listings' | 'bookings' | 'add'>('listings');

  // Form State
  const [newRoom, setNewRoom] = useState<Partial<Room>>({
    title: '',
    description: '',
    location: '',
    rent: 5000,
    requirement: 'family',
    features: {
      lineGas: false,
      parking: false,
      wifi: false,
      generator: false,
      lift: false,
      emergencyExit: false,
    },
    status: 'available'
  });

  useEffect(() => {
    fetchOwnerData();
  }, [user]);

  const fetchOwnerData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Fetch rooms
      const { data: roomData, error: roomError } = await supabase
        .from('rooms')
        .select('*')
        .eq('owner_id', user.id);
      
      if (roomError) throw roomError;
      setRooms(roomData || []);

      // Fetch bookings
      const { data: bookingData, error: bookingError } = await supabase
        .from('bookings')
        .select('*, room:rooms(*), renter:profiles(*)')
        .eq('owner_id', user.id);

      if (bookingError) throw bookingError;
      setBookings(bookingData || []);
    } catch (err) {
      console.error('Error fetching owner data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const { error } = await supabase.from('rooms').insert({
        ...newRoom,
        owner_id: user.id,
      });

      if (error) throw error;
      alert('Room added successfully!');
      setActiveTab('listings');
      fetchOwnerData();
    } catch (err) {
      console.error('Error adding room:', err);
    }
  };

  const handleBookingAction = async (id: string, status: 'confirmed' | 'cancelled') => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status })
        .eq('id', id);

      if (error) throw error;
      fetchOwnerData();
    } catch (err) {
      console.error('Error updating booking:', err);
    }
  };

  if (loading) return (
    <div className="flex h-[50vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-900 border-t-transparent" />
    </div>
  );

  return (
    <div className="flex-1 overflow-hidden flex flex-col p-6 space-y-6 bg-slate-50">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between shrink-0">
        <div className="space-y-1">
          <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase">Provider Terminal</h1>
          <p className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-widest">Active session: {user?.email}</p>
        </div>
        <div className="flex p-0.5 rounded bg-slate-200 border border-slate-300">
          <button 
            onClick={() => setActiveTab('listings')}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded text-[10px] font-black uppercase tracking-widest transition-all",
              activeTab === 'listings' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            <List size={12} /> Units
          </button>
          <button 
            onClick={() => setActiveTab('bookings')}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded text-[10px] font-black uppercase tracking-widest transition-all",
              activeTab === 'bookings' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            <CheckCircle size={12} /> Queued
          </button>
          <button 
            onClick={() => setActiveTab('add')}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded text-[10px] font-black uppercase tracking-widest transition-all",
              activeTab === 'add' ? "bg-indigo-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            <Plus size={12} /> Register_New
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'listings' && (
            <motion.div 
              key="listings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid gap-3"
            >
              {rooms.length === 0 ? (
                <div className="py-20 text-center rounded-xl border border-dashed border-slate-200 bg-white">
                  <p className="text-slate-400 font-mono text-[10px] font-bold uppercase">No records found on current cloud node.</p>
                  <button 
                    onClick={() => setActiveTab('add')}
                    className="mt-4 text-[10px] font-black text-indigo-600 uppercase tracking-widest underline"
                  >
                    Execute: register_initial_unit
                  </button>
                </div>
              ) : (
                rooms.map(room => (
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
                        <div className="text-sm font-bold text-slate-900 uppercase tracking-tight">{room.title}</div>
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
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-0.5">Rent_Rate</div>
                      <div className="text-sm font-mono font-black text-slate-900">{formatCurrency(room.rent).replace('BDT', '৳')}</div>
                    </div>

                    <div className="col-span-12 md:col-span-3 flex justify-end gap-2">
                       <button className="px-3 py-1.5 rounded bg-white border border-slate-200 text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50 transition-all">
                        Modify
                      </button>
                      <button className="p-1.5 rounded bg-slate-900 text-white hover:bg-red-600 transition-all">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </motion.div>
          )}

          {activeTab === 'bookings' && (
            <motion.div 
              key="bookings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm"
            >
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 border-b border-slate-800">
                    <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-indigo-400">Subject_Identity</th>
                    <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-indigo-400">Target_Unit</th>
                    <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-indigo-400">Status_Vector</th>
                    <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-indigo-400 text-right">Operations</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {bookings.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-slate-400 text-[10px] font-bold uppercase">Buffer_Empty: No pending requests detected.</td>
                    </tr>
                  ) : (
                    bookings.map(booking => (
                      <tr key={booking.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="font-black text-slate-900 text-xs uppercase">{booking.renter?.full_name || 'ANON_USER'}</div>
                          <div className="text-[9px] text-slate-400">{booking.renter?.email}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-[10px] font-bold text-slate-700 uppercase">{booking.room?.title}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            "text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded",
                            booking.status === 'confirmed' ? "bg-green-50 text-green-700" :
                            booking.status === 'cancelled' ? "bg-slate-100 text-slate-600" :
                            "bg-indigo-50 text-indigo-700 animate-pulse"
                          )}>
                            {booking.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            {booking.status === 'pending' && (
                              <>
                                <button 
                                  onClick={() => handleBookingAction(booking.id, 'confirmed')}
                                  className="h-7 px-3 flex items-center justify-center rounded bg-indigo-600 text-white hover:bg-indigo-700 transition-all text-[9px] font-black uppercase tracking-widest"
                                >
                                  Authorize
                                </button>
                                <button 
                                  onClick={() => handleBookingAction(booking.id, 'cancelled')}
                                  className="h-7 px-3 flex items-center justify-center rounded bg-slate-900 text-white hover:bg-slate-800 transition-all text-[9px] font-black uppercase tracking-widest"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </motion.div>
          )}

          {activeTab === 'add' && (
            <motion.div 
              key="add"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-3xl mx-auto rounded-xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/50"
            >
              <form onSubmit={handleAddRoom} className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Unit Label</label>
                    <input
                      required
                      className="w-full rounded border border-slate-200 bg-slate-50 py-2 px-3 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all font-mono"
                      placeholder="e.g. LUX_SUITE_01"
                      value={newRoom.title}
                      onChange={e => setNewRoom({...newRoom, title: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Geographic Coordinate</label>
                    <input
                      required
                      className="w-full rounded border border-slate-200 bg-slate-50 py-2 px-3 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all font-mono"
                      placeholder="e.g. DHAKA_CENTRAL"
                      value={newRoom.location}
                      onChange={e => setNewRoom({...newRoom, location: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Valuation (BDT)</label>
                    <input
                      type="number"
                      required
                      className="w-full rounded border border-slate-200 bg-slate-50 py-2 px-3 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all font-mono font-black"
                      value={newRoom.rent}
                      onChange={e => setNewRoom({...newRoom, rent: Number(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Requirement Mask</label>
                    <select
                      className="w-full rounded border border-slate-200 bg-slate-50 py-2 px-3 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all font-mono appearance-none font-bold uppercase"
                      value={newRoom.requirement}
                      onChange={e => setNewRoom({...newRoom, requirement: e.target.value as any})}
                    >
                      <option value="family">FAMILY_ONLY</option>
                      <option value="bachelor">BACHELOR_ONLY</option>
                      <option value="sublet">SUBLET_ONLY</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Telematic Description</label>
                  <textarea
                    className="w-full h-24 rounded border border-slate-200 bg-slate-50 py-2 px-3 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-all font-mono"
                    placeholder="Enter technical specifications and environmental details..."
                    value={newRoom.description}
                    onChange={e => setNewRoom({...newRoom, description: e.target.value})}
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Utility Bitmask</label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {Object.keys(newRoom.features || {}).map(f => (
                      <label key={f} className="group flex items-center gap-3 p-2 rounded border border-slate-100 bg-slate-50 cursor-pointer hover:bg-slate-100 transition-colors">
                        <input
                          type="checkbox"
                          className="h-3 w-3 rounded accent-indigo-600"
                          checked={(newRoom.features as any)[f]}
                          onChange={e => setNewRoom({
                            ...newRoom, 
                            features: {
                              ...newRoom.features!,
                              [f]: e.target.checked
                            }
                          })}
                        />
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 group-hover:text-slate-900 transition-colors">
                          {f.replace(/([A-Z])/g, '_$1').toUpperCase()}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded bg-indigo-600 py-3 text-[11px] font-black uppercase tracking-widest text-white transition-all hover:bg-indigo-700 shadow-lg shadow-indigo-100 active:scale-[0.99]"
                >
                  Commit_to_Database
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
