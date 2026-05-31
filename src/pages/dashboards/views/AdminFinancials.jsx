import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import {
    FiDollarSign,
    FiTrendingUp,
    FiTrendingDown,
    FiCreditCard,
    FiPieChart,
    FiDownload,
    FiRefreshCw,
    FiSearch,
    FiFilter,
    FiChevronRight,
    FiCheckCircle,
    FiXCircle,
    FiAlertCircle
} from 'react-icons/fi';

export default function AdminFinancials() {
    const [commissions, setCommissions] = useState([]);
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [isViewingTransaction, setIsViewingTransaction] = useState(false);

    useEffect(() => {
        fetchFinancialData();
    }, []);

    async function fetchFinancialData() {
        try {
            setLoading(true);
            const [commRes, expRes] = await Promise.all([
                supabase.from('commissions').select('*'),
                supabase.from('expenses').select('*')
            ]);

            if (commRes.error) throw commRes.error;
            if (expRes.error) throw expRes.error;

            setCommissions(commRes.data || []);
            setExpenses(expRes.data || []);
        } catch (err) {
            console.error('Error fetching financial data:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    // Combine Commissions (Income) and Expenses (Out)
    const transactions = [
        ...(commissions || []).map(c => ({ ...c, category: 'Income', title: `Commission - ${c.type}`, date: c.created_at })),
        ...(expenses || []).map(e => ({ ...e, category: 'Expense', title: e.description || 'Expense', date: e.created_at }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date));

    // Stats Logic
    const totalRevenue = commissions?.reduce((acc, curr) => acc + (curr.amount || 0), 0) || 0;
    const totalExpenses = expenses?.reduce((acc, curr) => acc + (curr.amount || 0), 0) || 0;
    const netProfit = totalRevenue - totalExpenses;
    const pendingPayouts = expenses?.filter(e => e.status === 'Pending').reduce((acc, curr) => acc + (curr.amount || 0), 0) || 0;

    const stats = [
        {
            label: "Total Revenue",
            value: `RWF ${totalRevenue.toLocaleString()}`,
            icon: FiDollarSign,
            accent: "from-emerald-500 to-teal-500",
            bg: "bg-emerald-50 text-emerald-700 border-emerald-200/60"
        },
        {
            label: "Toatl Expenses",
            value: `RWF ${totalExpenses.toLocaleString()}`,
            icon: FiTrendingDown,
            accent: "from-rose-500 to-red-500",
            bg: "bg-rose-50 text-rose-700 border-rose-200/60"
        },
        {
            label: "Net Profit",
            value: `RWF ${netProfit.toLocaleString()}`,
            icon: FiPieChart,
            accent: "from-slate-800 to-slate-950",
            bg: "bg-slate-900 text-white border-slate-700"
        },
        {
            label: "Pending Payouts",
            value: `RWF ${pendingPayouts.toLocaleString()}`,
            icon: FiCreditCard,
            accent: "from-amber-500 to-orange-500",
            bg: "bg-amber-50 text-amber-700 border-amber-200/60"
        },
    ];

    return (
        <div className="space-y-5 sm:space-y-7">
            {/* HEADER */}
            <div className="flex flex-col gap-3 sm:gap-4 pb-4 sm:pb-5 border-b border-slate-200/70">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                    <div>
                        <h1 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
                            Financial Control
                        </h1>
                        <p className="text-[10px] sm:text-[11px] text-slate-500 mt-1 font-bold uppercase tracking-[0.18em]">
                            Revenue, expenses, and reconciliation
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white text-slate-600 text-[10px] font-black uppercase tracking-[0.14em] border border-slate-200/70 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm">
                            <FiDownload size={14} />
                            <span className="hidden sm:inline">Export Report</span>
                        </button>
                        <button className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-[10px] font-black uppercase tracking-[0.14em] shadow-lg shadow-emerald-900/10 hover:bg-emerald-700 transition-all duration-300">
                            <FiRefreshCw size={14} />
                            Reconcile
                        </button>
                    </div>
                </div>
            </div>

            {/* STATS GRID */}
            <div>
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 ml-1">Overview</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {stats.map((stat, i) => (
                        <div
                            key={i}
                            className="relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_0_25px_rgba(0,0,0,0.04)] hover:shadow-[0_0_40px_rgba(0,0,0,0.08)] transition-all duration-300 group"
                        >
                            <div className={`absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br ${stat.accent} blur-[80px] opacity-10 group-hover:opacity-20 transition-opacity duration-300`} />

                            <div className="relative z-10 flex flex-col h-full justify-between">
                                <div className="flex items-start justify-between mb-4">
                                    <div className={`w-10 h-10 flex items-center justify-center rounded-xl border ${stat.bg} shadow-sm group-hover:scale-110 transition-transform duration-300`}>
                                        <stat.icon size={18} strokeWidth={2.5} />
                                    </div>
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">{stat.label}</p>
                                </div>
                                <h3 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">{stat.value}</h3>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* TRANSACTIONS TABLE */}
            <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_0_25px_rgba(0,0,0,0.04)]">
                <div className="px-4 sm:px-5 py-4 bg-slate-950 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h3 className="text-[12px] sm:text-sm font-black text-white tracking-tight uppercase">
                            Transactions Log
                        </h3>
                        <p className="text-[9px] sm:text-[10px] text-slate-400 mt-1 font-bold uppercase tracking-[0.18em]">
                            {transactions.length} Records Found
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        {loading && <FiRefreshCw className="text-slate-400 animate-spin" size={14} />}
                        <div className="relative group flex-1 sm:flex-none">
                            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-slate-300 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search transactions..."
                                className="pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-bold text-white placeholder:text-slate-600 focus:outline-none focus:border-slate-700 transition-all w-full sm:w-64"
                            />
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[800px] border-collapse">
                        <thead>
                            <tr className="bg-slate-950 border-b border-slate-800">
                                <th className="px-3 py-2 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap">Transaction / ID</th>
                                <th className="px-3 py-2 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap">Category</th>
                                <th className="px-3 py-2 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap">Amount</th>
                                <th className="px-3 py-2 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap">Status</th>
                                <th className="px-3 py-2 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap">Date</th>
                                <th className="px-3 py-2 text-right text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap w-10">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center">
                                            <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin mb-3"></div>
                                            <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.14em]">Loading transactions...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-rose-500">
                                        <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.14em]">Error: {error}</p>
                                    </td>
                                </tr>
                            ) : transactions.length > 0 ? (
                                transactions.map((r, i) => (
                                    <tr key={i} className="hover:bg-slate-50 transition-all duration-200 group">
                                        <td className="px-3 py-2.5 align-middle">
                                            <div className="flex flex-col leading-tight min-w-0">
                                                <p className="text-[12px] font-black text-slate-950 truncate max-w-[200px] tracking-tight">
                                                    {r.title}
                                                </p>
                                                <p className="mt-0.5 text-[9px] text-slate-400 font-mono tracking-wide truncate">
                                                    #{r.id}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5 align-middle">
                                            <span className={`inline-flex items-center px-1.5 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-[0.12em] border shadow-sm ${r.category === 'Income' ? 'bg-emerald-50 text-emerald-700 border-emerald-200/60' : 'bg-rose-50 text-rose-700 border-rose-200/60'
                                                }`}>
                                                {r.category}
                                            </span>
                                        </td>
                                        <td className="px-3 py-2.5 align-middle">
                                            <span className={`text-[11px] font-black tracking-tight ${r.category === 'Income' ? 'text-emerald-700' : 'text-rose-700'
                                                }`}>
                                                {r.category === 'Income' ? '+' : '-'} RWF {r.amount?.toLocaleString()}
                                            </span>
                                        </td>
                                        <td className="px-3 py-2.5 align-middle">
                                            <span className={`inline-flex items-center px-1.5 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-[0.12em] border ${r.status === 'Paid' || r.status === 'Confirmed'
                                                ? 'bg-slate-100 text-slate-700 border-slate-200/70'
                                                : 'bg-amber-50 text-amber-700 border-amber-200/60'
                                                }`}>
                                                {r.status || 'Pending'}
                                            </span>
                                        </td>
                                        <td className="px-3 py-2.5 align-middle">
                                            <span className="text-[10px] font-bold text-slate-500 whitespace-nowrap">
                                                {r.date ? new Date(r.date).toLocaleDateString() : 'N/A'}
                                            </span>
                                        </td>
                                        <td className="px-3 py-2.5 text-right align-middle">
                                            <button
                                                onClick={() => { setSelectedTransaction(r); setIsViewingTransaction(true); }}
                                                className="group inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-[9px] font-black uppercase tracking-[0.14em] hover:bg-slate-800 transition-all duration-300 shadow-sm"
                                            >
                                                Details
                                                <FiChevronRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center">
                                            <FiDollarSign size={32} className="mb-3 text-slate-200" strokeWidth={1.5} />
                                            <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.14em]">
                                                No financial records found
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* View Transaction Modal */}
            {isViewingTransaction && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
                    <div className="w-full max-w-md bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="px-6 py-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-black text-white tracking-tight uppercase">Transaction Details</h2>
                            </div>
                            <button onClick={() => { setIsViewingTransaction(false); setSelectedTransaction(null); }} className="text-slate-400 hover:text-white">
                                <FiXCircle size={24} />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            <div className="text-center">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">{selectedTransaction?.category}</p>
                                <h3 className={`text-3xl font-black tracking-tight ${selectedTransaction?.category === 'Income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                    {selectedTransaction?.category === 'Income' ? '+' : '-'} RWF {selectedTransaction?.amount?.toLocaleString()}
                                </h3>
                                <p className="text-xs font-bold text-slate-500 mt-2">{selectedTransaction?.title}</p>
                            </div>

                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Date</span>
                                    <span className="text-xs font-bold text-slate-900">{new Date(selectedTransaction?.date).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ID</span>
                                    <span className="text-xs font-bold text-slate-900 font-mono">#{selectedTransaction?.id}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</span>
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-[0.12em] border ${selectedTransaction?.status === 'Paid' || selectedTransaction?.status === 'Confirmed'
                                        ? 'bg-white text-emerald-700 border-emerald-200'
                                        : 'bg-white text-amber-700 border-amber-200'
                                        }`}>
                                        {selectedTransaction?.status || 'Pending'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="px-6 py-5 bg-slate-50 border-t border-slate-100 flex justify-end">
                            <button onClick={() => { setIsViewingTransaction(false); setSelectedTransaction(null); }} className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-black uppercase tracking-[0.14em] hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/10">
                                Close Details
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
