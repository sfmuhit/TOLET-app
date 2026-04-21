import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Room, Requirement } from '../types';
import { Search, MapPin, Filter, Home as HomeIcon, Plus } from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';

export default function Home() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [maxRent, setMaxRent] = useState<number>(100000);
  const [requirement, setRequirement] = useState<Requirement | 'all'>('all');

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .eq('status', 'available')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRooms(data || []);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredRooms = rooms.filter(room => {
    const matchesSearch = room.title.toLowerCase().includes(search.toLowerCase()) || 
                         room.description.toLowerCase().includes(search.toLowerCase());
    const matchesLocation = room.location.toLowerCase().includes(location.toLowerCase());
    const matchesRent = room.rent <= maxRent;
    const matchesRequirement = requirement === 'all' || room.requirement === requirement;

    return matchesSearch && matchesLocation && matchesRent && matchesRequirement;
  });

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Sidebar: Filters */}
      <aside className="w-64 border-r border-slate-200 bg-white p-5 flex flex-col gap-6 shrink-0 overflow-y-auto">
        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Search Query</label>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search rentals..."
                className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 pl-9 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Location Identifier</label>
            <div className="relative">
              <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Dhaka, CTG..."
                className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 pl-9 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Requirement Matrix</label>
            <div className="space-y-1">
              {(['all', 'family', 'bachelor', 'sublet'] as const).map(type => (
                <button
                  key={type}
                  onClick={() => setRequirement(type as any)}
                  className={cn(
                    "w-full text-left px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-tight transition-all",
                    requirement === type ? "bg-indigo-600 text-white" : "text-slate-500 hover:bg-slate-100"
                  )}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Rent Envelope (BDT)</label>
            <input
              type="range"
              min="1000"
              max="100000"
              step="1000"
              className="w-full accent-indigo-600"
              value={maxRent}
              onChange={(e) => setMaxRent(Number(e.target.value))}
            />
            <div className="flex justify-between text-[9px] font-mono font-bold text-slate-400 mt-1">
              <span>1K</span>
              <span className="text-indigo-600">{formatCurrency(maxRent).replace('BDT', '')}K</span>
              <span>100K</span>
            </div>
          </div>
        </div>

        <div className="mt-auto pt-6 border-t border-slate-100">
           <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Status</div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[10px] font-mono text-slate-900 font-bold uppercase">DB_LIVE_CONNECTED</span>
              </div>
           </div>
        </div>
      </aside>

      {/* Content: Room List */}
      <main className="flex-1 p-6 overflow-y-auto flex flex-col bg-slate-50">
        <header className="flex justify-between items-end mb-6 shrink-0">
          <div>
            <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase">Available Units</h1>
            <p className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-widest mt-1">
              {filteredRooms.length} results indexed in current viewport
            </p>
          </div>
          <div className="flex gap-2">
            <button className="p-2 bg-white border border-slate-200 rounded text-slate-400 hover:text-indigo-600 transition-all shadow-sm">
              <Filter size={14} />
            </button>
            <button className="p-2 bg-indigo-600 border border-indigo-600 rounded text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all">
              <Plus size={14} />
            </button>
          </div>
        </header>

        <div className="space-y-3">
          {loading ? (
            <div className="grid gap-3">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-16 animate-pulse bg-white border border-slate-200 rounded-lg" />
              ))}
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {filteredRooms.length > 0 ? (
                filteredRooms.map((room) => (
                  <motion.div
                    layout
                    key={room.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                  >
                    <Link 
                      to={`/room/${room.id}`}
                      className="grid grid-cols-12 px-6 py-4 bg-white border border-slate-200 rounded-xl items-center hover:shadow-xl hover:shadow-slate-200/50 transition-all group"
                    >
                      <div className="col-span-12 md:col-span-5 flex gap-4">
                        <div className="w-12 h-12 bg-slate-100 rounded-lg overflow-hidden shrink-0 border border-slate-200">
                          <img 
                            src={room.image_url || `https://picsum.photos/seed/${room.id}/200/200`} 
                            className="h-full w-full object-cover grayscale transition-all group-hover:grayscale-0"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{room.title}</div>
                          <div className="text-[10px] text-slate-500 font-mono tracking-tight flex items-center gap-1 mt-0.5">
                            <MapPin size={10} /> {room.location}
                          </div>
                        </div>
                      </div>

                      <div className="hidden md:block col-span-2">
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-0.5">Monthly</div>
                        <div className="text-sm font-mono font-black text-slate-900">{formatCurrency(room.rent).replace('BDT', '৳')}</div>
                      </div>

                      <div className="hidden md:block col-span-2">
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1.5">Requirement</div>
                        <span className={cn(
                          "px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest",
                          room.requirement === 'family' ? "bg-slate-900 text-white" :
                          room.requirement === 'bachelor' ? "bg-indigo-50 text-indigo-700" :
                          "bg-slate-100 text-slate-600"
                        )}>
                          {room.requirement}
                        </span>
                      </div>

                      <div className="hidden md:flex col-span-2 gap-1 px-4">
                        {room.features.lineGas && <div title="Line Gas" className="w-5 h-5 bg-orange-50 border border-orange-100 rounded flex items-center justify-center text-[8px] font-bold text-orange-600">G</div>}
                        {room.features.wifi && <div title="Wifi" className="w-5 h-5 bg-indigo-50 border border-indigo-100 rounded flex items-center justify-center text-[8px] font-bold text-indigo-600">W</div>}
                        {room.features.parking && <div title="Parking" className="w-5 h-5 bg-green-50 border border-green-100 rounded flex items-center justify-center text-[8px] font-bold text-green-600">P</div>}
                        {room.features.generator && <div title="Generator" className="w-5 h-5 bg-yellow-50 border border-yellow-100 rounded flex items-center justify-center text-[8px] font-bold text-yellow-600">GN</div>}
                      </div>

                      <div className="col-span-12 md:col-span-1 text-right">
                        <div className="h-2 w-2 rounded-full bg-green-500 ml-auto" />
                      </div>
                    </Link>
                  </motion.div>
                ))
              ) : (
                <div className="py-20 text-center rounded-3xl border border-dashed border-slate-200 bg-white">
                  <HomeIcon size={32} className="mx-auto text-slate-200" />
                  <h3 className="mt-4 text-sm font-black uppercase tracking-widest text-slate-900">Zero matches cached</h3>
                  <p className="mt-1 text-[10px] text-slate-400 font-mono italic">Adjust sequence filters to expand search</p>
                </div>
              )}
            </AnimatePresence>
          )}
        </div>
      </main>
    </div>
  );
}
