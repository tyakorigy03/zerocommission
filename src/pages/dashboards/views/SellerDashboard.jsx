import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { useUser } from '../../../context/UserContext';
import { FiHome, FiStar, FiMessageSquare, FiTrendingUp, FiPlus, FiMoreHorizontal } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

export default function SellerDashboard() {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useUser();
    const navigate = useNavigate();

    useEffect(() => {
        if (user?.email) {
            fetchMyListings();
        }
    }, [user]);

    async function fetchMyListings() {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('listings')
                .select('*')
                .or(`owner_email.eq.${user.email},owner.eq.${user.full_name || user.name}`)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setListings(data || []);
        } catch (err) {
            console.error('Error fetching listings:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    // Filter listings for the current user (already filtered by query, but good to keep as a variable)
    const myListings = listings;

    // Stats
    const totalListings = myListings.length;
    const activeListings = myListings.filter(l => l.status === 'Active').length;
    const totalViews = myListings.reduce((acc, l) => acc + (l.views || 0), 0);
    const favorites = 0;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Seller Dashboard</h1>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Manage your property listings and performance</p>
                </div>
                <button
                    onClick={() => navigate('/create-listing')}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm transition-all active:scale-95"
                >
                    <FiPlus size={14} />
                    Add Property
                </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: "My Listings", value: totalListings, icon: FiHome, color: "blue" },
                    { label: "Active", value: activeListings, icon: FiTrendingUp, color: "emerald" },
                    { label: "Total Views", value: totalViews, icon: FiStar, color: "amber" },
                    { label: "Inquiries", value: "0", icon: FiMessageSquare, color: "indigo" },
                ].map((stat, i) => (
                    <div key={i} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{stat.label}</p>
                            <h3 className="text-2xl font-black text-slate-900 tracking-tight">{stat.value}</h3>
                        </div>
                        <div className={`p-3 rounded-lg bg-${stat.color}-50 text-${stat.color}-600`}>
                            <stat.icon size={20} />
                        </div>
                    </div>
                ))}
            </div>

            {/* Reach Out / Call CTA for Sellers */}
            <div className="bg-slate-900 rounded-2xl p-6 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-slate-900/10">
                <div className="flex items-center gap-4 text-center md:text-left">
                    <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center shrink-0">
                        <FiPhone size={24} className="text-blue-400" />
                    </div>
                    <div>
                        <h3 className="text-lg font-black uppercase tracking-tight">Need help with your listings?</h3>
                        <p className="text-xs font-medium text-slate-400 uppercase tracking-widest">Our experts are just a call away for photos & pricing advice</p>
                    </div>
                </div>
                <button
                    onClick={() => navigate('/create-listing')}
                    className="bg-white text-slate-900 px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg active:scale-95 transition-all hover:bg-slate-50"
                >
                    Reach Out Now
                </button>
            </div>

            {/* Listings Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">My Properties</h3>
                    <span className="px-2 py-1 bg-blue-50 text-blue-700 text-[10px] font-bold uppercase rounded tracking-wide">{activeListings} Active</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-950 text-white border-b border-slate-200">
                                <th className="py-4 px-6 text-[10px] font-bold uppercase tracking-wider w-[40%]">Property / Desc</th>
                                <th className="py-4 px-6 text-[10px] font-bold uppercase tracking-wider">Price</th>
                                <th className="py-4 px-6 text-[10px] font-bold uppercase tracking-wider">Status</th>
                                <th className="py-4 px-6 text-[10px] font-bold uppercase tracking-wider">Date</th>
                                <th className="py-4 px-6 text-[10px] font-bold uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-slate-600 text-xs font-medium">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="py-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center">
                                            <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin mb-3"></div>
                                            <p className="text-sm font-bold opacity-50 uppercase tracking-widest">Loading listings...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan="5" className="py-12 text-center text-rose-500">
                                        <p className="text-sm font-bold opacity-50 uppercase tracking-widest">Error: {error}</p>
                                    </td>
                                </tr>
                            ) : myListings.length > 0 ? (
                                myListings.map((r, index) => (
                                    <tr key={index} className="border-b border-slate-100 hover:bg-slate-50 transition-colors group">
                                        <td className="py-3 px-6">
                                            <div className="flex gap-3 items-center">
                                                <div className="w-10 h-10 bg-slate-200 rounded-lg overflow-hidden shrink-0">
                                                    {r.image ? <img src={r.image} alt="" className="w-full h-full object-cover" /> : null}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-900 line-clamp-1">{r.title}</p>
                                                    <p className="text-[10px] text-slate-400 uppercase tracking-wide">{r.type} • {r.location}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-3 px-6 font-mono font-bold text-slate-700">{r.price}</td>
                                        <td className="py-3 px-6">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${r.status === 'Active' ? 'bg-emerald-100 text-emerald-700' :
                                                r.status === 'Pending' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'
                                                }`}>
                                                {r.status}
                                            </span>
                                        </td>
                                        <td className="py-3 px-6 font-mono">{r.created_at ? new Date(r.created_at).toLocaleDateString() : 'N/A'}</td>
                                        <td className="py-3 px-6 text-right">
                                            <button className="text-[10px] font-bold text-slate-400 uppercase hover:text-blue-600 transition-colors flex items-center gap-1 justify-end ml-auto">
                                                Edit
                                                <FiMoreHorizontal />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="py-12 text-center text-slate-400">
                                        <p className="text-sm font-bold opacity-50">You haven't uploaded any properties yet.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
