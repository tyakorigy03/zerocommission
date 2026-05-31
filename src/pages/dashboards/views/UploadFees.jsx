import React, { useState, useEffect } from 'react';
import { FiDollarSign, FiCalendar, FiUser, FiHome, FiTrendingUp } from 'react-icons/fi';
import { supabase } from '../../../lib/supabase';

const UploadFees = () => {
    const [serviceRequests, setServiceRequests] = useState([]);
    const [services, setServices] = useState([]);
    const [profiles, setProfiles] = useState([]);
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchLedgerData();
    }, []);

    async function fetchLedgerData() {
        try {
            setLoading(true);
            const [srRes, sRes, pRes, lRes] = await Promise.all([
                supabase.from('service_requests').select('*').eq('status', 'Approved'),
                supabase.from('services').select('*'),
                supabase.from('profiles').select('*'),
                supabase.from('listings').select('*')
            ]);

            if (srRes.error) throw srRes.error;
            if (sRes.error) throw sRes.error;
            if (pRes.error) throw pRes.error;
            if (lRes.error) throw lRes.error;

            setServiceRequests(srRes.data || []);
            setServices(sRes.data || []);
            setProfiles(pRes.data || []);
            setListings(lRes.data || []);
        } catch (err) {
            console.error('Error fetching ledger data:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    // Filter for fees (Service requests that are Approved and are related to 'Listing' or 'Publishing')
    // Also include any commissions of type 'Listing Fee' if they exist separately
    const filteredFees = (serviceRequests || [])
        .filter(sr => sr.status === 'Approved')
        .map(sr => {
            const service = (services || []).find(s => s.id === sr.service_id);
            const user = (profiles || []).find(p => p.id === sr.user_id);
            const listing = (listings || []).find(l => l.id === sr.listing_id);

            return {
                id: sr.id,
                date: new Date(sr.created_at).toLocaleDateString(),
                property: listing?.title || "Direct Service Payment",
                agent: user?.full_name || user?.email || "Unknown User",
                fee: service?.price || 0,
                type: service?.name || "Service Fee"
            };
        })
        .filter(item => item.fee > 0)
        .sort((a, b) => new Date(b.date) - new Date(a.date));

    const totalRevenue = filteredFees.reduce((acc, curr) => acc + curr.fee, 0);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-2 pb-6 border-b border-slate-200">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">Upload Fees Ledger</h1>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Track revenue from property listing uploads and service verifications</p>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white border border-slate-200 p-6 rounded-2xl flex items-center justify-between shadow-[0_0_25px_rgba(0,0,0,0.04)]">
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Verified Revenue</p>
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight">RWF {totalRevenue.toLocaleString()}</h3>
                    </div>
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                        <FiTrendingUp size={24} />
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-[0_0_25px_rgba(0,0,0,0.04)] overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-950 text-white border-b border-slate-800">
                                <th className="py-4 px-6 text-[10px] font-black uppercase tracking-[0.16em]">Date</th>
                                <th className="py-4 px-4 text-[10px] font-black uppercase tracking-[0.16em] w-[40%]">Property / Service</th>
                                <th className="py-4 px-4 text-[10px] font-black uppercase tracking-[0.16em]">User</th>
                                <th className="py-4 px-6 text-[10px] font-black uppercase tracking-[0.16em] text-right">Fee Paid</th>
                            </tr>
                        </thead>
                        <tbody className="text-slate-600 text-xs font-medium divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="py-12 text-center text-slate-400 font-black uppercase tracking-widest text-[10px]">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <div className="w-6 h-6 border-2 border-slate-200 border-t-slate-900 rounded-full animate-spin"></div>
                                            <span>Loading ledger...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan="4" className="py-12 text-center text-rose-500 font-black uppercase tracking-widest text-[10px]">Error: {error}</td>
                                </tr>
                            ) : filteredFees.length > 0 ? filteredFees.map((r, index) => (
                                <tr key={r.id || index} className="hover:bg-slate-50 transition-colors group">
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-2">
                                            <FiCalendar className="text-slate-400" />
                                            <span className="font-mono font-bold text-slate-700">{r.date}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-4">
                                        <div className="flex flex-col">
                                            <div className="flex items-center gap-2">
                                                <FiHome className="text-slate-400 shrink-0" />
                                                <span className="truncate max-w-[300px] font-black text-slate-900 tracking-tight">{r.property}</span>
                                            </div>
                                            <span className="text-[9px] font-black uppercase text-slate-400 mt-1 tracking-widest">{r.type}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-4">
                                        <div className="flex items-center gap-2">
                                            <FiUser className="text-slate-400" />
                                            <span className="font-bold text-slate-600">{r.agent}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6 text-right">
                                        <span className="font-mono font-black text-emerald-600 inline-flex items-center gap-1 justify-end text-sm">
                                            RWF {r.fee.toLocaleString()}
                                            <FiDollarSign className="text-emerald-400" size={14} />
                                        </span>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="4" className="py-12 text-center text-slate-400 font-black uppercase tracking-widest text-[10px]">No verified fees found in ledger</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default UploadFees;

