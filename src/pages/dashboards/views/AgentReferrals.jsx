import React, { useState, useEffect } from 'react';
import { FiDollarSign, FiUsers, FiHash, FiCheckCircle, FiClock } from 'react-icons/fi';
import { supabase } from '../../../lib/supabase';
import { useUser } from '../../../context/UserContext';

const AgentReferrals = () => {
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useUser();

    useEffect(() => {
        if (user?.id) {
            fetchLeads();
        }
    }, [user?.id, user?.role]);

    async function fetchLeads() {
        try {
            setLoading(true);
            let query = supabase.from('leads').select('*').order('created_at', { ascending: false });

            if (user?.role !== 'admin') {
                query = query.eq('agent_id', user.id);
            }

            const { data, error } = await query;
            if (error) throw error;
            setLeads(data || []);
        } catch (err) {
            console.error('Error fetching leads:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    if (loading) return (
        <div className="flex flex-col items-center justify-center p-12 text-slate-400">
            <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin mb-4"></div>
            <p className="font-black uppercase tracking-widest text-[10px]">Loading Leads...</p>
        </div>
    );

    const totalLeads = leads.length;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-2 pb-6 border-b border-slate-200">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">My Leads</h1>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Track your leads and referral progress</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                    { label: "Total Leads", value: totalLeads.toString(), icon: FiUsers, color: "blue" },
                    { label: "Active Deals", value: leads.filter(l => l.status === 'In Progress').length.toString(), icon: FiHash, color: "amber" },
                    { label: "Closed Deals", value: leads.filter(l => l.status === 'Completed').length.toString(), icon: FiCheckCircle, color: "emerald" },
                ].map((stat, i) => (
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

            {/* Referrals Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-950 text-white border-b border-slate-200">
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider">Lead Name</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider">Interest</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider">Status</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider text-right">Date Created</th>
                            </tr>
                        </thead>
                        <tbody className="text-slate-600 text-xs font-medium">
                            {error ? (
                                <tr>
                                    <td colSpan="4" className="py-10 text-center text-rose-500 uppercase tracking-widest text-[10px]">Error: {error}</td>
                                </tr>
                            ) : leads.length > 0 ? leads.map((r, index) => (
                                <tr key={index} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                    <td className="py-3 px-4 font-bold text-slate-900">{r.client_name || r.name || 'Unknown'}</td>
                                    <td className="py-3 px-4">{r.service_type || 'General'}</td>
                                    <td className="py-3 px-4">
                                        <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${r.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                            }`}>
                                            {r.status === 'Completed' ? <FiCheckCircle size={10} /> : <FiClock size={10} />}
                                            {r.status || 'New'}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 text-right font-mono">{r.created_at ? new Date(r.created_at).toLocaleDateString() : 'N/A'}</td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="4" className="py-10 text-center text-slate-400 uppercase tracking-widest text-[10px]">No leads found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AgentReferrals;
