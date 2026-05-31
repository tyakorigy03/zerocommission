import React, { useState, useEffect } from 'react';
import { FiCalendar, FiUsers, FiCompass, FiPlus, FiClock } from 'react-icons/fi';
import { supabase } from '../../../lib/supabase';
import { useUser } from '../../../context/UserContext';

const TrainerEvents = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useUser();

    useEffect(() => {
        if (user?.id) {
            fetchEvents();
        }
    }, [user?.id]);

    async function fetchEvents() {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('events')
                .select('*')
                .or(`trainer_id.eq.${user.id},trainer_id.is.null`)
                .order('event_date', { ascending: true });

            if (error) throw error;
            setEvents(data || []);
        } catch (err) {
            console.error('Error fetching trainer events:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    if (loading) return (
        <div className="flex flex-col items-center justify-center p-12 text-slate-400">
            <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin mb-4"></div>
            <p className="font-black uppercase tracking-widest text-[10px]">Loading Events...</p>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Training Events</h1>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Manage your training schedule</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm transition-all active:scale-95">
                    <FiPlus size={14} />
                    New Session
                </button>
            </div>

            {/* Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-950 text-white border-b border-slate-200">
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider w-[40%]">Event Title</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider">Date</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider">Type</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider text-right">Attendees</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider">Status</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-slate-600 text-xs font-medium">
                            {error ? (
                                <tr>
                                    <td colSpan="6" className="py-10 text-center text-rose-500 uppercase tracking-widest text-[10px]">Error: {error}</td>
                                </tr>
                            ) : events.length > 0 ? events.map((event, index) => (
                                <tr key={index} className="border-b border-slate-100 hover:bg-slate-50 transition-colors group">
                                    <td className="py-3 px-4 font-bold text-slate-900">{event.title}</td>
                                    <td className="py-3 px-4">
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono font-bold text-slate-700">{event.event_date ? new Date(event.event_date).toLocaleDateString() : 'TBD'}</span>
                                            {event.event_date && <span className="text-[10px] text-slate-400 font-medium bg-slate-100 px-1 rounded">{new Date(event.event_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>}
                                        </div>
                                    </td>
                                    <td className="py-3 px-4">
                                        <div className="flex items-center gap-1.5 uppercase text-[9px]">
                                            {event.type === 'Webinar' ? <FiCompass className="text-blue-500" /> : <FiUsers className="text-emerald-500" />}
                                            {event.type || 'Session'}
                                        </div>
                                    </td>
                                    <td className="py-3 px-4 text-right font-mono font-bold">{event.attendees || 0}</td>
                                    <td className="py-3 px-4">
                                        <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${(event.status === 'Upcoming' || !event.status) ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'
                                            }`}>
                                            {(event.status === 'Upcoming' || !event.status) && <FiClock size={10} />}
                                            {event.status || 'Upcoming'}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 text-right">
                                        <button className="text-[10px] font-bold text-blue-600 hover:text-blue-800 uppercase hover:underline">
                                            Manage
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="6" className="py-10 text-center text-slate-400 uppercase tracking-widest text-[10px]">No events scheduled</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default TrainerEvents;
