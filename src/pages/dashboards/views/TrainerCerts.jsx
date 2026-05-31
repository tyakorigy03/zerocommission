import React, { useState, useEffect } from 'react';
import { FiDownload, FiAward, FiCalendar, FiLoader, FiUser } from 'react-icons/fi';
import { supabase } from '../../../lib/supabase';
import { useUser } from '../../../context/UserContext';

const TrainerCerts = () => {
    const [trainees, setTrainees] = useState([]);
    const [loading, setLoading] = useState(true);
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
                .eq('trainer_id', user.id);
            
            if (error) throw error;
            setTrainees(data || []);
        } catch (err) {
            console.error('Error fetching trainees for certs:', err);
        } finally {
            setLoading(false);
        }
    }

    if (loading) return (
        <div className="flex flex-col items-center justify-center p-12 text-slate-400">
            <FiLoader className="animate-spin text-3xl mb-4 text-slate-900" />
            <p className="font-black uppercase tracking-widest text-[10px]">Loading Trainees...</p>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-2 pb-6 border-b border-slate-200">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">Agent Training Status</h1>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Monitor progress and certification eligibility</p>
            </div>

            {/* Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-950 text-white border-b border-slate-200">
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider">Agent Name</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider">Email</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider">Role</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider">Joined</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="text-slate-600 text-xs font-medium">
                            {trainees.length > 0 ? trainees.map((t, index) => (
                                <tr key={index} className="border-b border-slate-100 hover:bg-slate-50 transition-colors group">
                                    <td className="py-3 px-4 font-bold text-slate-900">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center text-[10px]">
                                                <FiUser />
                                            </div>
                                            {t.full_name || 'New Trainee'}
                                        </div>
                                    </td>
                                    <td className="py-3 px-4 text-slate-500">{t.email}</td>
                                    <td className="py-3 px-4">
                                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-blue-50 text-blue-600 border border-blue-100">
                                            {t.role || 'Agent'}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 font-mono text-slate-500">{t.created_at ? new Date(t.created_at).toLocaleDateString() : 'N/A'}</td>
                                    <td className="py-3 px-4 text-right">
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${t.status === 'Active'
                                                ? 'bg-emerald-100 text-emerald-700'
                                                : 'bg-amber-100 text-amber-700'
                                            }`}>
                                            {t.status || 'Pending'}
                                        </span>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="5" className="py-12 text-center text-slate-400 italic">No trainees found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default TrainerCerts;
