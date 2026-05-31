import React, { useState, useEffect } from 'react';
import { FiTrendingUp, FiDollarSign, FiActivity, FiLoader } from 'react-icons/fi';
import { supabase } from '../../../lib/supabase';
import { useUser } from '../../../context/UserContext';

const RentSaleTracking = () => {
    const [deals, setDeals] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useUser();

    useEffect(() => {
        if (user?.id) {
            fetchDeals();
        }
    }, [user?.id]);

    async function fetchDeals() {
        try {
            setLoading(true);
            // Fetch commissions and join with listings if possible, 
            // but for simplicity we can fetch commissions and then fetch listings details
            const { data: commissions, error: commError } = await supabase
                .from('commissions')
                .select('*, listings(title, price, type)')
                .eq('recipient_id', user.id);
            
            if (commError) throw commError;

            const formattedDeals = (commissions || []).map(c => ({
                id: c.id.slice(0, 8),
                property: c.listings?.title || 'Unknown Property',
                price: c.listings?.price || 'N/A',
                type: c.listings?.type || 'N/A',
                commission: `RWF ${c.amount?.toLocaleString()}`,
                status: c.status
            }));

            setDeals(formattedDeals);
        } catch (err) {
            console.error('Error fetching deals:', err);
        } finally {
            setLoading(false);
        }
    }

    if (loading) return (
        <div className="flex flex-col items-center justify-center p-12 text-slate-400">
            <FiLoader className="animate-spin text-3xl mb-4 text-slate-900" />
            <p className="font-black uppercase tracking-widest text-[10px]">Tracking Deals...</p>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-2 pb-6 border-b border-slate-200">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">Rent & Sale Tracking</h1>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Monitor closed deals and commission splits</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-950 text-white border-b border-slate-200">
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider">Deal ID</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider">Property</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider">Type</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider">Price</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider text-right">Commission</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="text-slate-600 text-xs font-medium">
                            {deals.length > 0 ? deals.map((deal, index) => (
                                <tr key={index} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                    <td className="py-3 px-4 font-bold text-slate-900">{deal.id}</td>
                                    <td className="py-3 px-4">{deal.property}</td>
                                    <td className="py-3 px-4">
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${deal.type === 'Sale'
                                                ? 'bg-blue-100 text-blue-700'
                                                : 'bg-emerald-100 text-emerald-700'
                                            }`}>
                                            {deal.type}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 font-mono">{deal.price}</td>
                                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600">{deal.commission}</td>
                                    <td className="py-3 px-4 text-right">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${deal.status === 'Paid' || deal.status === 'Closed'
                                                ? 'bg-emerald-100 text-emerald-700'
                                                : 'bg-amber-100 text-amber-700'
                                            }`}>
                                            {(deal.status === 'Paid' || deal.status === 'Closed') && <FiActivity />}
                                            {deal.status}
                                        </span>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="6" className="py-12 text-center text-slate-400 italic">No deals tracked yet.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default RentSaleTracking;
