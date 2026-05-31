import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import CreateEventModal from '../components/CreateEventModal';
import { FiCalendar, FiMapPin, FiClock, FiPlus, FiMoreHorizontal } from 'react-icons/fi';

export default function AdminEvents() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        fetchEvents();
    }, []);

    async function fetchEvents() {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('events')
                .select('*')
                .order('event_date', { ascending: true });

            if (error) throw error;
            setEvents(data || []);
        } catch (err) {
            console.error('Error fetching events:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    // Stats
    const totalEvents = events?.length || 0;
    const upcomingEvents = events?.filter(e => new Date(e.event_date) > new Date()).length || 0;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Events & Training</h1>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Manage calendar events, training sessions, and deadlines</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm transition-all active:scale-95"
                >
                    <FiPlus size={14} />
                    Create Event
                </button>
            </div>

            <CreateEventModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchEvents}
            />

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Upcoming Events</p>
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight">{upcomingEvents}</h3>
                    </div>
                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
                        <FiClock size={24} />
                    </div>
                </div>
                <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Total Events Logged</p>
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight">{totalEvents}</h3>
                    </div>
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
                        <FiCalendar size={24} />
                    </div>
                </div>
            </div>

            {/* Events Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-950 text-white border-b border-slate-200">
                                <th className="py-2 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 whitespace-nowrap">Event Title</th>
                                <th className="py-2 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 whitespace-nowrap text-left">Date</th>
                                <th className="py-2 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 whitespace-nowrap text-left">Location</th>
                                <th className="py-2 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 whitespace-nowrap text-left">Budget</th>
                                <th className="py-2 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 whitespace-nowrap text-left">Status</th>
                                <th className="py-2 px-3 text-right text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 w-10 whitespace-nowrap">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-slate-600 text-xs font-medium">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="py-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <div className="w-8 h-8 border-2 border-slate-200 border-t-slate-900 rounded-full animate-spin"></div>
                                            <p className="text-sm font-bold opacity-50 uppercase tracking-widest">Loading events...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan="6" className="py-12 text-center text-rose-500">
                                        <p className="text-sm font-bold opacity-50 uppercase tracking-widest">Error: {error}</p>
                                    </td>
                                </tr>
                            ) : events && events.length > 0 ? (
                                events.map((event, index) => {
                                    const isUpcoming = new Date(event.event_date) > new Date();
                                    return (
                                        <tr key={index} className="border-b border-slate-50 hover:bg-slate-50 transition-colors group">
                                            <td className="py-2 px-3 align-middle">
                                                <div className="flex flex-col leading-tight min-w-0">
                                                    <p className="font-black text-slate-950 text-xs tracking-tight truncate max-w-[200px]">{event.title}</p>
                                                    <span className="inline-flex items-center px-1 py-0.5 rounded text-[8px] font-black uppercase tracking-[0.12em] bg-slate-50 text-slate-500 border border-slate-200 mt-0.5 w-fit">
                                                        {event.type || 'General'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-2 px-3 align-middle">
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="font-mono font-black text-slate-900 text-[10px]">{event.event_date ? new Date(event.event_date).toLocaleDateString() : 'N/A'}</span>
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{event.event_date ? new Date(event.event_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                                                </div>
                                            </td>
                                            <td className="py-2 px-3 align-middle">
                                                <div className="flex items-center gap-1.5" title={event.location}>
                                                    <FiMapPin className="text-slate-400 shrink-0" size={10} />
                                                    <span className="truncate max-w-[120px] text-xs font-bold text-slate-600 tracking-tight">{event.location || 'Online'}</span>
                                                </div>
                                            </td>
                                            <td className="py-2 px-3 align-middle font-mono font-black text-slate-950 text-[10px]">
                                                {event.budget ? `RWF ${parseInt(event.budget).toLocaleString()}` : '-'}
                                            </td>
                                            <td className="py-2 px-3 align-middle">
                                                <span className={`inline-flex items-center px-1.5 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wide border ${isUpcoming
                                                    ? 'bg-blue-50 text-blue-700 border-blue-100'
                                                    : 'bg-slate-50 text-slate-500 border-slate-200'
                                                    }`}>
                                                    {isUpcoming ? 'Upcoming' : 'Past'}
                                                </span>
                                            </td>
                                            <td className="py-2 px-3 text-right align-middle">
                                                <button className="text-slate-400 hover:text-slate-950 transition-colors p-1.5 rounded-lg hover:bg-white shadow-sm hover:shadow active:scale-95">
                                                    <FiMoreHorizontal size={14} />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="6" className="py-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <FiCalendar size={32} className="opacity-20" />
                                            <p className="text-sm font-bold opacity-50 uppercase tracking-widest">No events scheduled.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
