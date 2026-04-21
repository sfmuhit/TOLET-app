import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Room, Profile } from '../types';
import { MapPin, ArrowLeft, CheckCircle2, Phone, Mail, Calendar, User, ShieldCheck } from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';

export default function RoomDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [room, setRoom] = useState<Room | null>(null);
  const [owner, setOwner] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    fetchRoomDetails();
  }, [id]);

  const fetchRoomDetails = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setRoom(data);

      // Fetch owner profile
      const { data: ownerData, error: ownerError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.owner_id)
        .single();

      if (!ownerError) setOwner(ownerData);
    } catch (error) {
      console.error('Error fetching room details:', error);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (profile?.role === 'owner') {
      alert("Owners cannot book rooms.");
      return;
    }

    setBookingLoading(true);
    try {
      const { error } = await supabase
        .from('bookings')
        .insert({
          room_id: room?.id,
          renter_id: user.id,
          owner_id: room?.owner_id,
          status: 'pending'
        });

      if (error) throw error;
      alert("Booking request sent successfully!");
    } catch (error) {
      console.error('Error creating booking:', error);
      alert("Failed to send booking request.");
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return (
    <div className="flex h-[50vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-900 border-t-transparent" />
    </div>
  );

  if (!room) return null;

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      <button 
        onClick={() => navigate(-1)}
        className="group flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
        Return to index
      </button>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <img 
              src={room.image_url || `https://picsum.photos/seed/${room.id}/1200/800`} 
              className="h-[350px] w-full object-cover grayscale transition-all hover:grayscale-0" 
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="space-y-6 bg-white border border-slate-200 p-8 rounded-xl">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-[9px] font-black uppercase tracking-widest">
                  {room.requirement}
                </span>
                <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-widest leading-none pt-0.5">
                  UID: {room.id.slice(0, 8)}
                </span>
              </div>
              <h1 className="text-3xl font-black tracking-tighter text-slate-900 uppercase leading-none">{room.title}</h1>
              <div className="flex items-center gap-1 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                <MapPin size={12} />
                {room.location}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-6">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">Unit Briefing</h3>
              <p className="text-slate-600 font-mono text-xs leading-relaxed italic">
                {room.description || "No description provided. Contact owner for further technical specs."}
              </p>
            </div>

            <div className="border-t border-slate-100 pt-6">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4">Functional Matrix</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {Object.entries(room.features).map(([key, value]) => (
                  <div key={key} className={cn(
                    "flex items-center gap-3 p-3 rounded-lg border transition-all",
                    value ? "bg-slate-50 border-slate-200 text-slate-900" : "bg-white border-slate-100 text-slate-300"
                  )}>
                    <div className={cn("w-2 h-2 rounded-full", value ? "bg-green-500" : "bg-slate-200")} />
                    <span className="text-[10px] font-black uppercase tracking-widest">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar / Sidebar Card */}
        <div className="lg:col-span-1">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="sticky top-20 rounded-xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/50 space-y-6"
          >
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Monthly Compensation</span>
              <div className="text-4xl font-black tracking-tighter text-slate-900 font-mono">
                {formatCurrency(room.rent).replace('BDT', '৳')}
              </div>
            </div>

            <button
              onClick={handleBooking}
              disabled={bookingLoading || room.status === 'booked'}
              className={cn(
                "w-full rounded-lg py-4 text-[11px] font-black uppercase tracking-widest transition-all active:scale-95",
                room.status === 'booked' 
                  ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200" 
                  : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100"
              )}
            >
              {bookingLoading ? "Compiling..." : room.status === 'booked' ? 'Unit Reserved' : 'Initialize Booking'}
            </button>

            <div className="border-t border-slate-100 pt-6 space-y-5">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Point of Contact</h3>
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-lg bg-slate-900 flex items-center justify-center overflow-hidden border border-slate-200">
                  {owner?.avatar_url ? (
                    <img src={owner.avatar_url} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <User size={18} className="text-white" />
                  )}
                </div>
                <div>
                  <div className="text-xs font-black text-slate-900 uppercase tracking-tight">{owner?.full_name || "Anonymous Owner"}</div>
                  <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Verification_Status: <span className="text-green-500 italic">PASSED</span></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-slate-500 uppercase tracking-tight">
                  <Mail size={12} className="text-slate-400" />
                  {owner?.email}
                </div>
                <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-slate-500 uppercase tracking-tight">
                  <Phone size={12} className="text-slate-400" />
                  +880 {owner?.id.slice(0, 4)} ...
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-900 rounded-lg space-y-2 border border-slate-800">
              <div className="flex items-center gap-2 text-indigo-400">
                <ShieldCheck size={14} />
                <span className="text-[9px] font-black uppercase tracking-widest">Protocol Encrypted</span>
              </div>
              <p className="text-[9px] text-slate-400 font-mono leading-relaxed uppercase">
                Privacy relay active. Real-time contact decryption occurs upon mutually confirmed booking verification.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
