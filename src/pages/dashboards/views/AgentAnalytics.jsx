import React, { useState, useEffect } from 'react';
import { FiTrendingUp, FiEye, FiPhoneCall, FiBarChart2, FiLoader } from 'react-icons/fi';
import { supabase } from '../../../lib/supabase';
import { useUser } from '../../../context/UserContext';

const AgentAnalytics = () => {
    const [stats, setStats] = useState({
        leadsCount: 0,
        convertedLeads: 0,
        listingsCount: 0,
        conversionRate: 0
    });
    const [loading, setLoading] = useState(true);
    const { user } = useUser();

    useEffect(() => {
        if (user?.id) {
            fetchAnalytics();
        }
    }, [user?.id]);

    async function fetchAnalytics() {
        try {
            setLoading(true);
            const [leadsRes, listingsRes] = await Promise.all([
                supabase.from('leads').select('*').eq('agent_id', user.id),
                supabase.from('listings').select('*').eq('agent_id', user.id)
            ]);

            if (leadsRes.error) throw leadsRes.error;
            if (listingsRes.error) throw listingsRes.error;

            const leads = leadsRes.data || [];
            const listings = listingsRes.data || [];
            const converted = leads.filter(l => l.status === 'Converted').length;
            const rate = leads.length > 0 ? ((converted / leads.length) * 100).toFixed(1) : 0;

            setStats({
                leadsCount: leads.length,
                convertedLeads: converted,
                listingsCount: listings.length,
                conversionRate: rate
            });
        } catch (err) {
            console.error('Error fetching analytics:', err);
        } finally {
            setLoading(false);
        }
    }

    if (loading) return (
        <div className="flex flex-col items-center justify-center p-12 text-slate-400">
            <FiLoader className="animate-spin text-3xl mb-4 text-slate-900" />
            <p className="font-black uppercase tracking-widest text-[10px]">Analyzing Performance...</p>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-2 pb-6 border-b border-slate-200">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">Performance Analytics</h1>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Deep dive into your listings performance</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between h-full">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                            <FiEye size={24} />
                        </div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">Total Leads</h3>
                    </div>
                    <div>
                        <p className="text-3xl font-black text-slate-900 tracking-tight">{stats.leadsCount}</p>
                        <p className="text-xs text-slate-400 font-bold mt-2 flex items-center gap-1 uppercase tracking-wide">
                            From Listings & Referrals
                        </p>
                    </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between h-full">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
                            <FiPhoneCall size={24} />
                        </div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">Converted Leads</h3>
                    </div>
                    <div>
                        <p className="text-3xl font-black text-slate-900 tracking-tight">{stats.convertedLeads}</p>
                        <p className="text-xs text-emerald-600 font-bold mt-2 flex items-center gap-1 uppercase tracking-wide">
                            Successful Deals
                        </p>
                    </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between h-full">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
                            <FiBarChart2 size={24} />
                        </div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">Conversion Rate</h3>
                    </div>
                    <div>
                        <p className="text-3xl font-black text-slate-900 tracking-tight">{stats.conversionRate}%</p>
                        <p className="text-xs text-slate-400 font-bold mt-2 uppercase tracking-wide">
                            Avg: {stats.conversionRate > 2 ? 'Above' : 'At'} Target
                        </p>
                    </div>
                </div>
            </div>

            {/* Chart Section */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide mb-6">Traffic Overview (Last 30 Days)</h3>
                <div className="h-64 bg-slate-50 border border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center text-slate-400 gap-2">
                    <FiBarChart2 size={32} className="opacity-20" />
                    <span className="text-xs font-bold uppercase tracking-widest opacity-50">Chart Visualization Placeholder</span>
                </div>
            </div>
        </div>
    );
};

export default AgentAnalytics;
