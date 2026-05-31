import React, { useState, useEffect } from 'react';
import { FiUsers, FiAward, FiStar, FiBarChart2, FiLoader, FiCheckCircle, FiTrendingUp } from 'react-icons/fi';
import { supabase } from '../../../lib/supabase';
import { useUser } from '../../../context/UserContext';

const TrainerPerformance = () => {
    const [trainees, setTrainees] = useState([]);
    const [stats, setStats] = useState({
        totalTrained: 0,
        activeAgents: 0,
        retentionRate: 0
    });
    const [loading, setLoading] = useState(true);
    const { user } = useUser();

    useEffect(() => {
        if (user?.id) {
            fetchPerformanceData();
        }
    }, [user?.id]);

    async function fetchPerformanceData() {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('trainer_id', user.id);

            if (error) throw error;
            
            const total = data?.length || 0;
            const active = data?.filter(p => p.status === 'Active').length || 0;
            const rate = total > 0 ? ((active / total) * 100).toFixed(0) : 100;

            setTrainees(data || []);
            setStats({
                totalTrained: total,
                activeAgents: active,
                retentionRate: rate
            });
        } catch (err) {
            console.error('Error fetching trainer performance:', err);
        } finally {
            setLoading(false);
        }
    }

    if (loading) return (
        <div className="flex flex-col items-center justify-center p-12 text-slate-400">
            <FiLoader className="animate-spin text-3xl mb-4 text-slate-900" />
            <p className="font-black uppercase tracking-widest text-[10px]">Calculating Performance...</p>
        </div>
    );

    const performanceCards = [
        { label: "Agents Mentored", value: stats.totalTrained.toString(), icon: FiAward, color: "emerald" },
        { label: "Retention Rate", value: `${stats.retentionRate}%`, icon: FiTrendingUp, color: "blue" },
        { label: "Active Pipeline", value: stats.activeAgents.toString(), icon: FiUsers, color: "amber" },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-2 pb-6 border-b border-slate-200">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">Trainer Performance</h1>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Your impact and mentoring statistics</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {performanceCards.map((stat, i) => (
                    <div key={i} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{stat.label}</p>
                            <h3 className="text-xl font-black text-slate-900 tracking-tight">{stat.value}</h3>
                        </div>
                        <div className={`p-3 rounded-lg bg-${stat.color}-50 text-${stat.color}-600`}>
                            <stat.icon size={20} />
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Trainee Success */}
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide mb-6">Recent Mentorship Activity</h3>
                    <div className="space-y-4">
                        {trainees.length > 0 ? trainees.slice(0, 5).map((t, i) => (
                            <div key={i} className="p-4 bg-slate-50 border border-slate-100 rounded-lg group hover:bg-white hover:shadow-sm transition-all pb-3 last:mb-0">
                                <div className="flex flex-col gap-2">
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-2 text-emerald-600">
                                            <FiCheckCircle size={14} />
                                            <span className="text-[10px] font-black uppercase">Active Mentorship</span>
                                        </div>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-white border border-slate-200 px-2 py-0.5 rounded-full">{t.full_name || t.email}</span>
                                    </div>
                                    <p className="text-sm font-medium text-slate-700 italic">"Currently mentoring for platform operations and listing management."</p>
                                </div>
                            </div>
                        )) : (
                            <p className="text-xs text-slate-400 italic py-8 text-center uppercase tracking-widest font-black opacity-50">No activity available yet.</p>
                        )}
                    </div>
                </div>

                {/* Conversion Placeholder */}
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 flex flex-col">
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide mb-6">Mentored Agent Success</h3>
                    <div className="flex-1 min-h-[200px] bg-slate-50 border border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center text-slate-400 gap-2">
                        <FiBarChart2 size={32} className="opacity-20" />
                        <span className="text-xs font-bold uppercase tracking-widest opacity-50 text-center px-6">Performance data will aggregate as agents complete deals</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TrainerPerformance;
