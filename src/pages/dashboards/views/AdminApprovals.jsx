import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import {
    FiCheckCircle,
    FiXCircle,
    FiClock,
    FiFilter,
    FiSearch,
    FiAlertCircle,
    FiChevronRight,
    FiMapPin,
    FiDollarSign,
    FiHome
} from 'react-icons/fi';

export default function AdminApprovals() {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedProperty, setSelectedProperty] = useState(null);
    const [isReviewing, setIsReviewing] = useState(false);
    const [filter, setFilter] = useState('Pending'); // 'Pending', 'History'

    useEffect(() => {
        fetchApprovals();
    }, []);

    async function fetchApprovals() {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('listings')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setListings(data || []);
        } catch (err) {
            console.error('Error fetching approvals:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    // Filter for Pending items
    const pendingListings = listings?.filter(l => l.status === 'Pending') || [];
    const historyListings = listings?.filter(l => l.status !== 'Pending') || [];

    const displayListings = filter === 'Pending' ? pendingListings : historyListings;

    const handleApprove = async () => {
        if (selectedProperty) {
            try {
                const { error } = await supabase
                    .from('listings')
                    .update({ status: 'Active' })
                    .eq('id', selectedProperty.id);

                if (error) throw error;

                setListings(prev => prev.map(l => l.id === selectedProperty.id ? { ...l, status: 'Active' } : l));
                setIsReviewing(false);
                setSelectedProperty(null);
            } catch (error) {
                console.error("Failed to approve", error);
                alert("Failed to approve: " + error.message);
            }
        }
    };

    const handleReject = async () => {
        if (selectedProperty) {
            try {
                const { error } = await supabase
                    .from('listings')
                    .update({ status: 'Inactive' })
                    .eq('id', selectedProperty.id);

                if (error) throw error;

                setListings(prev => prev.map(l => l.id === selectedProperty.id ? { ...l, status: 'Inactive' } : l));
                setIsReviewing(false);
                setSelectedProperty(null);
            } catch (error) {
                console.error("Failed to reject", error);
                alert("Failed to reject: " + error.message);
            }
        }
    };

    const getBadgeClass = (status) => {
        const variants = {
            Active: "bg-emerald-50 text-emerald-700 border-emerald-200/70 shadow-[0_0_12px_rgba(16,185,129,0.12)]",
            Pending: "bg-amber-50 text-amber-700 border-amber-200/70 shadow-[0_0_12px_rgba(245,158,11,0.12)]",
            Inactive: "bg-slate-100 text-slate-700 border-slate-200/70 shadow-sm",
            Rejected: "bg-rose-50 text-rose-700 border-rose-200/70",
            default: "bg-slate-100 text-slate-700 border-slate-200/70 shadow-sm"
        };
        return variants[status] || variants.default;
    };

    return (
        <div className="space-y-5 sm:space-y-7">
            {/* HEADER */}
            <div className="flex flex-col gap-3 sm:gap-4 pb-4 sm:pb-5 border-b border-slate-200/70">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                    <div>
                        <h1 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
                            Pending Approvals
                        </h1>
                        <p className="text-[10px] sm:text-[11px] text-slate-500 mt-1 font-bold uppercase tracking-[0.18em]">
                            Review and authorize property listings
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setFilter('Pending')}
                            className={`px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.14em] transition-all duration-300 border ${filter === 'Pending' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-500 border-slate-200/70 hover:border-slate-300'}`}
                        >
                            Pending
                        </button>
                        <button
                            onClick={() => setFilter('History')}
                            className={`px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.14em] transition-all duration-300 border ${filter === 'History' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-500 border-slate-200/70 hover:border-slate-300'}`}
                        >
                            History
                        </button>
                    </div>
                </div>
            </div>

            {/* ACTION REQUIRED CARD */}
            {pendingListings.length > 0 && filter === 'Pending' && (
                <div className="relative overflow-hidden rounded-2xl border border-amber-200/60 bg-amber-50/40 p-5 sm:p-6 group">
                    <div className="absolute -top-24 -right-24 w-64 h-64 bg-amber-200 blur-[100px] opacity-30 group-hover:opacity-40 transition-opacity duration-500" />

                    <div className="relative z-10 flex items-start gap-4 sm:gap-6">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center text-amber-600 border border-amber-100">
                            <FiAlertCircle size={24} strokeWidth={2} />
                        </div>
                        <div>
                            <h3 className="text-lg sm:text-xl font-black text-amber-900 tracking-tight">
                                {pendingListings.length} Listings Awaiting Review
                            </h3>
                            <p className="mt-1 text-[11px] sm:text-[12px] font-bold text-amber-800/70 uppercase tracking-[0.14em] leading-relaxed max-w-2xl">
                                These properties have been submitted by agents or sellers and require your approval before they become visible on the platform.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* TABLE LIST */}
            <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_0_25px_rgba(0,0,0,0.04)]">
                <div className="px-4 sm:px-5 py-4 bg-slate-950 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h3 className="text-[12px] sm:text-sm font-black text-white tracking-tight uppercase">
                            {filter} List
                        </h3>
                        <p className="text-[9px] sm:text-[10px] text-slate-400 mt-1 font-bold uppercase tracking-[0.18em]">
                            {displayListings.length} Items Found
                        </p>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px] border-collapse">
                        <thead>
                            <tr className="bg-slate-950 border-b border-slate-800">
                                <th className="px-3 py-2 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap">Property</th>
                                <th className="px-3 py-2 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap">Type</th>
                                <th className="px-3 py-2 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap">Price</th>
                                <th className="px-3 py-2 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap">Date</th>
                                <th className="px-3 py-2 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap">Status</th>
                                <th className="px-3 py-2 text-right text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap w-10">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center">
                                            <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin mb-3"></div>
                                            <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.14em]">Loading listings...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-rose-500">
                                        <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.14em]">Error: {error}</p>
                                    </td>
                                </tr>
                            ) : displayListings.length > 0 ? (
                                displayListings.map((property, i) => (
                                    <tr key={i} className="hover:bg-slate-50 transition-all duration-200 group">
                                        <td className="px-3 py-3 align-middle">
                                            <div className="flex items-center gap-2 min-w-0">
                                                {/* Property Thumbnail */}
                                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-400 shadow-sm overflow-hidden shrink-0 border border-slate-200 group-hover:scale-105 transition-transform duration-300">
                                                    {property.image ? (
                                                        <img 
                                                            src={property.image} 
                                                            alt="" 
                                                            className="w-full h-full object-cover"
                                                            onError={(e) => {
                                                                e.target.style.display = 'none';
                                                                e.target.parentElement.innerHTML = '<svg stroke="currentColor" fill="none" stroke-width="1.5" viewBox="0 0 24 24" aria-hidden="true" height="14" width="14" xmlns="http://www.w3.org/2000/svg" class="text-slate-400"><path stroke-linecap="round" stroke-linejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"></path></svg>';
                                                            }}
                                                        />
                                                    ) : (
                                                        <FiHome size={14} strokeWidth={1.5} />
                                                    )}
                                                </div>
                                                <div className="flex flex-col leading-tight min-w-0">
                                                    <p className="text-[12px] font-black text-slate-950 truncate max-w-[180px] tracking-tight">
                                                        {property.title}
                                                    </p>
                                                    <p className="mt-0.5 text-[9px] font-bold text-slate-400 font-mono uppercase tracking-[0.16em] truncate">
                                                        {property.owner || 'Unknown Owner'}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-3 py-3 align-middle">
                                            <span className="inline-flex items-center px-1.5 py-0.5 rounded-lg bg-slate-50 text-slate-700 text-[9px] font-black uppercase tracking-[0.12em] border border-slate-200/70">
                                                {property.type}
                                            </span>
                                        </td>
                                        <td className="px-3 py-3 align-middle">
                                            <span className="text-[11px] font-black text-slate-950 tracking-tight whitespace-nowrap">
                                                {property.price}
                                            </span>
                                        </td>
                                        <td className="px-3 py-3 align-middle">
                                            <span className="text-[10px] font-bold text-slate-500 whitespace-nowrap">
                                                {property.created_at ? new Date(property.created_at).toLocaleDateString() : 'N/A'}
                                            </span>
                                        </td>
                                        <td className="px-3 py-3 align-middle">
                                            <span className={`inline-flex items-center px-1.5 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-[0.12em] border ${getBadgeClass(property.status)}`}>
                                                {property.status}
                                            </span>
                                        </td>
                                        <td className="px-3 py-3 text-right align-middle">
                                            <button
                                                onClick={() => { setSelectedProperty(property); setIsReviewing(true); }}
                                                className="group inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-[10px] font-black uppercase tracking-[0.14em] hover:bg-slate-800 transition-all duration-300 shadow-sm hover:shadow-md"
                                            >
                                                Review
                                                <FiChevronRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center">
                                            <FiCheckCircle size={32} className="mb-3 text-slate-200" strokeWidth={1.5} />
                                            <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.14em]">
                                                No properties found in {filter}
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* REVIEW MODAL */}
            {isReviewing && selectedProperty && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
                    <div className="w-full max-w-2xl bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        {/* Modal Header */}
                        <div className="px-6 py-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-black text-white tracking-tight uppercase">Review Property</h2>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.18em] mt-1">
                                    Decision Required
                                </p>
                            </div>
                            <button
                                onClick={() => { setIsReviewing(false); setSelectedProperty(null); }}
                                className="text-slate-400 hover:text-white transition-colors"
                            >
                                <FiXCircle size={24} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 max-h-[70vh] overflow-y-auto">
                            <div className="space-y-6">
                                {/* Property Header Info */}
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <h3 className="text-xl font-black text-slate-900 tracking-tight">{selectedProperty.title}</h3>
                                        <div className="flex items-center gap-2 mt-2 text-slate-500">
                                            <FiMapPin size={14} />
                                            <p className="text-xs font-bold uppercase tracking-wide">{selectedProperty.location}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-lg font-black text-emerald-600 tracking-tight">{selectedProperty.price}</p>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{selectedProperty.type}</p>
                                    </div>
                                </div>

                                <div className="h-px w-full bg-slate-100" />

                                {/* Description */}
                                <div>
                                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Description</h4>
                                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                        <p className="text-sm font-medium text-slate-700 leading-relaxed">
                                            {selectedProperty.description || "No description provided."}
                                        </p>
                                    </div>
                                </div>

                                {/* Meta Info Grid */}
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                    <div className="p-3 rounded-2xl border border-slate-100 bg-white">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Owner</p>
                                        <p className="text-xs font-bold text-slate-900 truncate">{selectedProperty.owner || 'Unknown'}</p>
                                    </div>
                                    <div className="p-3 rounded-2xl border border-slate-100 bg-white">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">ID</p>
                                        <p className="text-xs font-bold text-slate-900 font-mono">#{selectedProperty.id}</p>
                                    </div>
                                    <div className="p-3 rounded-2xl border border-slate-100 bg-white">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Submitted</p>
                                        <p className="text-xs font-bold text-slate-900">{selectedProperty.created_at ? new Date(selectedProperty.created_at).toLocaleDateString() : 'N/A'}</p>
                                    </div>
                                    <div className="p-3 rounded-2xl border border-slate-100 bg-white">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Current Status</p>
                                        <p className="text-xs font-bold text-slate-900">{selectedProperty.status}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="px-6 py-5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
                            <button
                                onClick={handleReject}
                                className="px-5 py-2.5 rounded-xl border border-rose-200/70 bg-white text-rose-600 text-xs font-black uppercase tracking-[0.14em] hover:bg-rose-50 transition-colors shadow-sm"
                            >
                                Reject
                            </button>
                            <button
                                onClick={handleApprove}
                                className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-black uppercase tracking-[0.14em] hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/10"
                            >
                                Approve & Publish
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
