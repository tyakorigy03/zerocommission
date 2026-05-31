import React, { useState, useEffect } from 'react';
import { FiCheckCircle, FiClock, FiAlertCircle, FiUser } from 'react-icons/fi';
import { supabase } from '../../../lib/supabase';
import { useUser } from '../../../context/UserContext';

const TrainerTrainees = () => {
    const [trainees, setTrainees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useUser();

    useEffect(() => {
        if (user?.id) {
            fetchTrainees();
        }
    }, [user?.id]);

    async function fetchTrainees() {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('trainer_id', user.id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setTrainees(data || []);
        } catch (err) {
            console.error('Error fetching trainees:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    if (loading) return (
        <div className="flex flex-col items-center justify-center p-12 text-slate-400">
            <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin mb-4"></div>
            <p className="font-black uppercase tracking-widest text-[10px]">Loading Trainees...</p>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-2 pb-6 border-b border-slate-200">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">My Trainees</h1>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Track progress of agents under your mentorship</p>
            </div>

            {/* Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-950 text-white border-b border-slate-200">
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider">Trainee Name</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider">Email</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider w-[25%] opacity-50">Progress</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider text-right">Role</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="text-slate-600 text-xs font-medium">
                            {trainees.length > 0 ? trainees.map((t, index) => (
                                <tr key={index} className="border-b border-slate-100 hover:bg-slate-50 transition-colors group">
                                    <td className="py-3 px-4 font-bold text-slate-900">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 border border-slate-200">
                                                <FiUser />
                                            </div>
                                            {t.full_name || "New Trainee"}
                                        </div>
                                    </td>
                                    <td className="py-3 px-4 font-mono text-[10px] text-slate-400">{t.email}</td>
                                    <td className="py-3 px-4">
                                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full bg-blue-500`}
                                                style={{ width: `75%` }} // Partially mock for now till progress tracked in DB
                                            ></div>
                                        </div>
                                    </td>
                                    <td className="py-3 px-4 text-right">
                                        <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide">
                                            {t.role}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 text-right">
                                        <span className={`inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${t.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                            }`}>
                                            {t.status === 'Active' ? <FiCheckCircle size={10} /> : <FiAlertCircle size={10} />}
                                            {t.status || 'Pending'}
                                        </span>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="5" className="py-10 text-center text-slate-400 uppercase tracking-widest text-[10px]">No trainees assigned to you yet</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default TrainerTrainees;
