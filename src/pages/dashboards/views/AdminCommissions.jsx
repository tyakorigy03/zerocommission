import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { FiDollarSign, FiTrendingUp, FiSearch, FiFilter, FiDownload, FiCheckCircle, FiClock } from 'react-icons/fi';

const AdminCommissions = () => {
    const [commissions, setCommissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchCommissions();
    }, []);

    async function fetchCommissions() {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('commissions')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setCommissions(data || []);
        } catch (err) {
            console.error('Error fetching commissions:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    const commissionsList = commissions || [];

    const totalCommissions = commissionsList.reduce((acc, curr) => acc + (curr.amount || 0), 0);
    const pendingCommissions = commissionsList.filter(c => c.status === 'Pending').reduce((acc, curr) => acc + (curr.amount || 0), 0);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Commissions Ledger</h1>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Track all platform commissions and revenue</p>
                </div>
                <div className="flex items-center gap-2">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-slate-50 transition-colors">
                        <FiFilter /> Filter
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-slate-800 transition-colors shadow-sm">
                        <FiDownload /> Export
                    </button>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-200 p-5 rounded-xl flex items-center justify-between shadow-sm">
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Revenue</p>
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight">RWF {totalCommissions.toLocaleString()}</h3>
                    </div>
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
                        <FiDollarSign size={24} />
                    </div>
                </div>
                <div className="bg-white border border-slate-200 p-5 rounded-xl flex items-center justify-between shadow-sm">
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pending Clearance</p>
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight">RWF {pendingCommissions.toLocaleString()}</h3>
                    </div>
                    <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
                        <FiClock size={24} />
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">Recent Transactions</h3>
                    <div className="relative">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search commissions..."
                            className="pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 transition-colors w-64"
                        />
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100">
                                <th className="px-3 py-2 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 whitespace-nowrap">Date</th>
                                <th className="px-3 py-2 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 whitespace-nowrap">Type / ID</th>
                                <th className="px-3 py-2 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 whitespace-nowrap">Source</th>
                                <th className="px-3 py-2 text-right text-[9px] sm:text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 whitespace-nowrap">Amount</th>
                                <th className="px-3 py-2 text-right text-[9px] sm:text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 whitespace-nowrap w-10">Status</th>
                            </tr>
                        </thead>
                        <tbody className="text-slate-600 text-xs font-medium">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="py-8 text-center text-slate-400 text-xs italic">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <div className="w-5 h-5 border-2 border-slate-200 border-t-slate-900 rounded-full animate-spin"></div>
                                            <span>Loading commissions...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan="5" className="py-8 text-center text-rose-500 text-xs italic">Error: {error}</td>
                                </tr>
                            ) : commissionsList.length > 0 ? (
                                commissionsList.map((c, index) => (
                                    <tr key={index} className="border-b border-slate-50 hover:bg-slate-50 transition-colors last:border-0 group">
                                        <td className="px-3 py-2.5 font-mono text-slate-500 text-[10px] align-middle">{c.created_at ? new Date(c.created_at).toLocaleDateString() : 'N/A'}</td>
                                        <td className="px-3 py-2.5 align-middle">
                                            <div className="flex flex-col leading-tight min-w-0">
                                                <p className="font-black text-slate-900 text-xs tracking-tight">{c.type}</p>
                                                <p className="text-[9px] text-slate-400 font-mono">#{c.id}</p>
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5 align-middle">
                                            <span className="font-black text-slate-700 text-[11px] tracking-tight">{c.source || 'Standard Sale'}</span>
                                        </td>
                                        <td className="px-3 py-2.5 text-right align-middle">
                                            <span className="font-mono font-black text-emerald-600 text-[11px]">RWF {c.amount?.toLocaleString()}</span>
                                        </td>
                                        <td className="px-3 py-2.5 text-right align-middle">
                                            <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-[0.12em] border ${c.status === 'Paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-200/60' : 'bg-amber-50 text-amber-700 border-amber-200/60'
                                                }`}>
                                                {c.status === 'Paid' ? <FiCheckCircle size={10} /> : <FiClock size={10} />}
                                                {c.status || 'Pending'}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="py-8 text-center text-slate-400 text-xs italic">No commissions recorded yet.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminCommissions;
