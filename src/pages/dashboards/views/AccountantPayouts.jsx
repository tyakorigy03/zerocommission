import React, { useState, useEffect } from 'react';
import { FiCheck, FiX, FiDollarSign, FiCreditCard, FiClock } from 'react-icons/fi';
import { supabase } from '../../../lib/supabase';

const AccountantPayouts = () => {
    const [commissions, setCommissions] = useState([]);
    const [profiles, setProfiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchPayoutData();
    }, []);

    async function fetchPayoutData() {
        try {
            setLoading(true);
            const [commRes, profRes] = await Promise.all([
                supabase.from('commissions').select('*').order('created_at', { ascending: false }),
                supabase.from('profiles').select('*')
            ]);

            if (commRes.error) throw commRes.error;
            if (profRes.error) throw profRes.error;

            setCommissions(commRes.data || []);
            setProfiles(profRes.data || []);
        } catch (err) {
            console.error('Error fetching payout data:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    const getAgentName = (id) => profiles.find(p => p.id === id)?.full_name || profiles.find(p => p.id === id)?.email || "Unknown Agent";

    const handleAction = async (id, status) => {
        try {
            const { error } = await supabase
                .from('commissions')
                .update({ status })
                .eq('id', id);

            if (error) throw error;

            setCommissions(prev => prev.map(c => c.id === id ? { ...c, status } : c));
        } catch (error) {
            console.error("Payout action failed", error);
            alert("Payout update failed: " + error.message);
        }
    };

    if (loading) return <div className="p-10 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">Loading Payouts...</div>;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-2 pb-6 border-b border-slate-200">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">Payout Approvals</h1>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Review and approve agent commission payouts</p>
            </div>

            {/* Table */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-[0_0_25px_rgba(0,0,0,0.04)] overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-950 text-white border-b border-slate-800">
                                <th className="py-4 px-4 text-[10px] font-black uppercase tracking-[0.16em]">Payout ID</th>
                                <th className="py-4 px-4 text-[10px] font-black uppercase tracking-[0.16em]">Agent</th>
                                <th className="py-4 px-4 text-[10px] font-black uppercase tracking-[0.16em] text-right">Amount (RWF)</th>
                                <th className="py-4 px-4 text-[10px] font-black uppercase tracking-[0.16em]">Type</th>
                                <th className="py-4 px-4 text-[10px] font-black uppercase tracking-[0.16em]">Date</th>
                                <th className="py-4 px-4 text-[10px] font-black uppercase tracking-[0.16em]">Status</th>
                                <th className="py-4 px-4 text-[10px] font-black uppercase tracking-[0.16em] text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-slate-600 text-xs font-medium">
                            {error ? (
                                <tr>
                                    <td colSpan="7" className="py-10 text-center text-rose-500 uppercase tracking-widest text-[10px]">Error: {error}</td>
                                </tr>
                            ) : commissions && commissions.length > 0 ? commissions.map((payout, index) => (
                                <tr key={index} className="border-b border-slate-100 hover:bg-slate-50 transition-colors group">
                                    <td className="py-3 px-4 font-mono font-bold text-slate-500">#{String(payout.id).slice(0, 8)}</td>
                                    <td className="py-3 px-4 font-bold text-slate-900">{getAgentName(payout.recipient_id)}</td>
                                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600">{(payout.amount || 0).toLocaleString()}</td>
                                    <td className="py-3 px-4">
                                        <div className="flex items-center gap-1.5 uppercase text-[10px]">
                                            <FiDollarSign className="text-blue-500" />
                                            {payout.type}
                                        </div>
                                    </td>
                                    <td className="py-3 px-4 font-mono">{payout.created_at ? new Date(payout.created_at).toLocaleDateString() : 'N/A'}</td>
                                    <td className="py-3 px-4">
                                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${payout.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' :
                                            payout.status === 'Rejected' ? 'bg-rose-100 text-rose-700' :
                                                'bg-amber-100 text-amber-700'
                                            }`}>
                                            {payout.status || 'Pending'}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 text-right">
                                        {(payout.status === 'Pending' || !payout.status) && (
                                            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => handleAction(payout.id, 'Paid')}
                                                    className="p-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded transition-colors"
                                                    title="Approve"
                                                >
                                                    <FiCheck size={14} />
                                                </button>
                                                <button
                                                    onClick={() => handleAction(payout.id, 'Rejected')}
                                                    className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded transition-colors"
                                                    title="Reject"
                                                >
                                                    <FiX size={14} />
                                                </button>
                                            </div>
                                        )}
                                        {payout.status === 'Paid' && <span className="text-emerald-500 font-bold uppercase text-[9px]">Completed</span>}
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="7" className="py-10 text-center text-slate-400 uppercase tracking-widest text-[10px]">No payout requests found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AccountantPayouts;
