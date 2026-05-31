import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { FiDollarSign, FiSearch, FiFilter, FiPlus, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';

const AdminExpenses = () => {
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchExpenses();
    }, []);

    async function fetchExpenses() {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('expenses')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setExpenses(data || []);
        } catch (err) {
            console.error('Error fetching expenses:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    const expensesList = expenses || [];

    const totalExpenses = expensesList.reduce((acc, curr) => acc + (curr.amount || 0), 0);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Expenses & Payouts</h1>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Manage platform operational costs and payouts</p>
                </div>
                <div className="flex items-center gap-2">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-slate-50 transition-colors">
                        <FiFilter /> Filter
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-rose-600 text-white text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-rose-700 transition-colors shadow-sm shadow-rose-200">
                        <FiPlus /> Record Expense
                    </button>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-200 p-5 rounded-xl flex items-center justify-between shadow-sm">
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Expenses</p>
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight">RWF {totalExpenses.toLocaleString()}</h3>
                    </div>
                    <div className="p-3 bg-rose-50 text-rose-600 rounded-lg">
                        <FiDollarSign size={24} />
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">Expense Log</h3>
                    <div className="relative">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search expenses..."
                            className="pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-rose-500 transition-colors w-64"
                        />
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100">
                                <th className="py-2 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 whitespace-nowrap">Date</th>
                                <th className="py-2 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 whitespace-nowrap">Description</th>
                                <th className="py-2 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 whitespace-nowrap">Category</th>
                                <th className="py-2 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 text-right whitespace-nowrap">Amount</th>
                                <th className="py-2 px-3 text-right text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 w-10 whitespace-nowrap">Status</th>
                            </tr>
                        </thead>
                        <tbody className="text-slate-600 text-xs font-medium">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="py-8 text-center text-slate-400 text-xs italic">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <div className="w-5 h-5 border-2 border-slate-200 border-t-slate-900 rounded-full animate-spin"></div>
                                            <span>Loading expenses...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan="5" className="py-8 text-center text-rose-500 text-xs italic">Error: {error}</td>
                                </tr>
                            ) : expensesList.length > 0 ? (
                                expensesList.map((e, index) => (
                                    <tr key={index} className="border-b border-slate-50 hover:bg-slate-50 transition-colors last:border-0 group">
                                        <td className="py-2.5 px-3 font-mono text-slate-500 text-[10px] align-middle">{e.created_at ? new Date(e.created_at).toLocaleDateString() : 'N/A'}</td>
                                        <td className="py-2.5 px-3 align-middle">
                                            <span className="font-black text-slate-900 text-xs tracking-tight">{e.description || 'General Expense'}</span>
                                        </td>
                                        <td className="py-2.5 px-3 align-middle">
                                            <span className="inline-flex items-center px-1 py-0.5 rounded text-[8px] font-black uppercase tracking-[0.12em] bg-slate-50 text-slate-500 border border-slate-200 w-fit">
                                                {e.category || 'Operational'}
                                            </span>
                                        </td>
                                        <td className="py-2.5 px-3 text-right align-middle">
                                            <span className="font-mono font-black text-rose-600 text-[11px]">- RWF {e.amount?.toLocaleString()}</span>
                                        </td>
                                        <td className="py-2.5 px-3 text-right align-middle">
                                            <span className={`inline-flex items-center gap-1 px-1 py-0.5 rounded text-[8px] font-black uppercase tracking-[0.12em] border ${e.status === 'Paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                                                }`}>
                                                {e.status === 'Paid' ? <FiCheckCircle size={10} /> : <FiAlertCircle size={10} />}
                                                {e.status || 'Pending'}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="py-8 text-center text-slate-400 text-xs italic">No expenses recorded yet.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminExpenses;
