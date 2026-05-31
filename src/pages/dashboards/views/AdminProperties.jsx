import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { useNavigate } from 'react-router-dom';
import CreateListingModal from '../components/CreateListingModal';
import { FiPlus, FiCheckCircle, FiXCircle, FiGrid, FiFilter, FiSearch, FiMoreVertical, FiHome, FiActivity, FiArchive, FiEdit3, FiTrash2, FiEye } from 'react-icons/fi';

export default function AdminProperties() {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const [isEditing, setIsEditing] = useState(false);
    const [isOverriding, setIsOverriding] = useState(false);
    const [selectedProperty, setSelectedProperty] = useState(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [filter, setFilter] = useState('All');
    const [activeMenu, setActiveMenu] = useState(null);

    useEffect(() => {
        fetchListings();
    }, []);

    async function fetchListings() {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('listings')
                .select('*')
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

    const filteredListings = listings?.filter(l => {
        if (filter === 'All') return true;
        if (filter === 'Available') return l.status === 'Active';
        if (filter === 'Pending') return l.status === 'Pending';
        if (filter === 'Inactive') return l.status === 'Inactive' || l.status === 'Sold' || l.status === 'Rented';
        return true;
    }) || [];

    const totalCount = listings?.length || 0;
    const activeCount = listings?.filter(l => l.status === 'Active').length || 0;
    const pendingCount = listings?.filter(l => l.status === 'Pending').length || 0;
    const inactiveCount = listings?.filter(l => ['Inactive', 'Sold', 'Rented'].includes(l.status)).length || 0;

    const stats = [
        { label: "Total Properties", value: totalCount, icon: FiHome, accent: "from-blue-500 to-indigo-500", bg: "bg-blue-50 text-blue-700 border-blue-200/60" },
        { label: "Available", value: activeCount, icon: FiCheckCircle, accent: "from-emerald-500 to-teal-500", bg: "bg-emerald-50 text-emerald-700 border-emerald-200/60" },
        { label: "Pending", value: pendingCount, icon: FiActivity, accent: "from-amber-500 to-orange-500", bg: "bg-amber-50 text-amber-700 border-amber-200/60" },
        { label: "Inactive", value: inactiveCount, icon: FiArchive, accent: "from-slate-500 to-slate-700", bg: "bg-slate-100 text-slate-700 border-slate-200/60" },
    ];

    const handleStatusChange = async () => {
        if (selectedProperty && selectedProperty.newStatus) {
            try {
                const { error } = await supabase
                    .from('listings')
                    .update({ status: selectedProperty.newStatus })
                    .eq('id', selectedProperty.id);

                if (error) throw error;

                setListings(prev => prev.map(l => l.id === selectedProperty.id ? { ...l, status: selectedProperty.newStatus } : l));
                setIsOverriding(false);
                setSelectedProperty(null);
            } catch (error) {
                console.error("Failed to update status", error);
                alert("Failed to update status: " + error.message);
            }
        }
    };

    const handleQuickStatus = async (id, status) => {
        try {
            const { error } = await supabase
                .from('listings')
                .update({ status })
                .eq('id', id);

            if (error) throw error;
            setListings(prev => prev.map(l => l.id === id ? { ...l, status } : l));
        }
        catch (error) {
            console.error("Failed to update status", error);
            alert("Failed to update status: " + error.message);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this property? This action cannot be undone.")) {
            try {
                const { error } = await supabase
                    .from('listings')
                    .delete()
                    .eq('id', id);

                if (error) throw error;
                setListings(prev => prev.filter(l => l.id !== id));
            }
            catch (error) {
                console.error("Failed to delete", error);
                alert("Failed to delete property: " + error.message);
            }
        }
    };

    const getBadgeClass = (status) => {
        const variants = {
            Active: "bg-emerald-50 text-emerald-700 border-emerald-200/70 shadow-[0_0_12px_rgba(16,185,129,0.12)]",
            Pending: "bg-amber-50 text-amber-700 border-amber-200/70 shadow-[0_0_12px_rgba(245,158,11,0.12)]",
            Inactive: "bg-slate-100 text-slate-700 border-slate-200/70 shadow-sm",
            Sold: "bg-slate-900 text-white border-slate-800 shadow-sm",
            Rented: "bg-indigo-50 text-indigo-700 border-indigo-200/70 shadow-sm",
            default: "bg-slate-100 text-slate-700 border-slate-200/70 shadow-sm"
        };
        return variants[status] || variants.default;
    };

    return (
        <div className="space-y-5 sm:space-y-7">
            <div className="flex flex-col gap-3 sm:gap-4 pb-4 sm:pb-5 border-b border-slate-200/70">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                    <div>
                        <h1 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">Property Oversight</h1>
                        <p className="text-[10px] sm:text-[11px] text-slate-500 mt-1 font-bold uppercase tracking-[0.18em]">Full control over all platform listings</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={() => navigate('/dashboard/admin/featured')} className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white text-slate-600 text-[10px] font-black uppercase tracking-[0.14em] border border-slate-200/70 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm">
                            <FiGrid size={14} /><span className="hidden sm:inline">Website Order</span>
                        </button>
                        <button onClick={() => setIsCreateModalOpen(true)} className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-950 text-white text-[10px] font-black uppercase tracking-[0.14em] shadow-[0_8px_25px_rgba(15,23,42,0.35)] hover:bg-slate-900 hover:shadow-[0_12px_30px_rgba(15,23,42,0.45)] active:scale-[0.98] transition-all duration-300">
                            <FiPlus size={15} strokeWidth={2.5} />Add Property
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {stats.map((stat, i) => (
                    <div key={i} className="relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-3 sm:p-4 shadow-[0_0_25px_rgba(0,0,0,0.04)] hover:shadow-[0_0_40px_rgba(0,0,0,0.08)] transition-all duration-300 group">
                        <div className={`absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br ${stat.accent} blur-[80px] opacity-10 group-hover:opacity-20 transition-opacity duration-300`} />
                        <div className="relative z-10">
                            <div className={`w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl border ${stat.bg} shadow-sm group-hover:scale-110 transition-transform duration-300 mb-3`}>
                                <stat.icon size={16} strokeWidth={2.5} />
                            </div>
                            <h3 className="text-lg sm:text-2xl font-black text-slate-950 tracking-tight">{stat.value}</h3>
                            <p className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">{stat.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_0_25px_rgba(0,0,0,0.04)]">
                <div className="px-4 sm:px-5 py-4 bg-slate-950 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h3 className="text-[12px] sm:text-sm font-black text-white tracking-tight uppercase">Properties Catalog</h3>
                        <p className="text-[9px] sm:text-[10px] text-slate-400 mt-1 font-bold uppercase tracking-[0.18em]">{filteredListings.length} results in {filter}</p>
                    </div>
                    <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 hide-scrollbar">
                        {['All', 'Available', 'Pending', 'Inactive'].map(f => (
                            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-[0.14em] transition-all whitespace-nowrap ${filter === f ? 'bg-white text-slate-950' : 'bg-slate-900 text-slate-500 hover:bg-slate-800 hover:text-slate-300'}`}>{f}</button>
                        ))}
                    </div>
                </div>
                <div className="overflow-x-auto min-h-[400px]">
                    <table className="w-full sm:min-w-[900px] border-collapse">
                        <thead>
                            <tr className="bg-slate-950 border-b border-slate-800">
                                <th className="px-3 py-2 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap">Property / ID</th>
                                <th className="px-3 py-2 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap hidden sm:table-cell">Location</th>
                                <th className="px-3 py-2 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap hidden md:table-cell">Price</th>
                                <th className="px-3 py-2 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap hidden lg:table-cell">Status</th>
                                <th className="px-3 py-2 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap hidden xl:table-cell">Uploaded</th>
                                <th className="px-3 py-2 text-right text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap w-10">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center">
                                            <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin mb-3"></div>
                                            <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.14em]">Loading properties...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-rose-500">
                                        <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.14em]">Error: {error}</p>
                                    </td>
                                </tr>
                            ) : filteredListings.length > 0 ? (
                                filteredListings.map((r, i) => (
                                    <tr 
                                        key={i} 
                                        className="hover:bg-slate-50 transition-all duration-200 group cursor-pointer"
                                        onClick={() => navigate(`/dashboard/admin/properties/${r.id}`)}
                                    >
                                        <td className="px-3 py-3 align-middle">
                                            <div className="flex items-center gap-2 min-w-0">
                                                {/* Property Thumbnail */}
                                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-400 shadow-sm overflow-hidden shrink-0 border border-slate-200">
                                                    {r.image ? (
                                                        <img 
                                                            src={r.image} 
                                                            alt="" 
                                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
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
                                                    <p className="text-[11px] sm:text-[13px] font-black text-slate-950 truncate tracking-tight">{r.title}</p>
                                                    <p className="mt-0.5 text-[8px] sm:text-[10px] text-slate-500 font-mono tracking-wide truncate">#{String(r.id || '').slice(0, 8)} • {r.type}</p>
                                                    
                                                    {/* Mobile-only Status Badge */}
                                                    <div className="sm:hidden mt-2">
                                                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded-lg text-[7px] font-black uppercase tracking-[0.12em] border ${getBadgeClass(r.status)}`}>
                                                            {r.status}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 align-middle hidden sm:table-cell"><span className="text-[11px] font-bold text-slate-600">{r.location}</span></td>
                                        <td className="px-4 py-4 align-middle hidden md:table-cell"><span className="text-[12px] font-black text-slate-900">{r.price}</span></td>
                                        <td className="px-4 py-4 align-middle hidden lg:table-cell"><span className={`inline-flex items-center px-2 py-0.5 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-[0.12em] border ${getBadgeClass(r.status)}`}>{r.status}</span></td>
                                        <td className="px-4 py-4 align-middle hidden xl:table-cell"><span className="text-[10px] sm:text-[11px] font-bold text-slate-500 whitespace-nowrap">{r.created_at ? new Date(r.created_at).toLocaleDateString() : 'N/A'}</span></td>
                                        <td className="px-4 py-4 text-right align-middle relative">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setActiveMenu(activeMenu === r.id ? null : r.id);
                                                }}
                                                className={`transition-all p-2 rounded-lg ${activeMenu === r.id ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-200'}`}
                                            >
                                                <FiMoreVertical size={16} />
                                            </button>

                                            {activeMenu === r.id && (
                                                <>
                                                    <div className="fixed inset-0 z-20" onClick={(e) => { e.stopPropagation(); setActiveMenu(null); }} />
                                                    <div className="absolute right-5 mt-2 w-48 bg-white rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.15)] border border-slate-100 z-30 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 text-left">
                                                        <div className="p-1">
                                                            <button 
                                                                onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/admin/properties/${r.id}`); }}
                                                                className="flex items-center gap-2 w-full px-3 py-2 text-[11px] font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-950 rounded-lg transition-colors"
                                                            >
                                                                <FiEye size={14} /> View Details
                                                            </button>
                                                            <button 
                                                                onClick={(e) => { e.stopPropagation(); setSelectedProperty(r); setIsEditing(true); setActiveMenu(null); }}
                                                                className="flex items-center gap-2 w-full px-3 py-2 text-[11px] font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-950 rounded-lg transition-colors"
                                                            >
                                                                <FiEdit3 size={14} /> Edit Property
                                                            </button>
                                                            <button 
                                                                onClick={(e) => { e.stopPropagation(); setSelectedProperty({ ...r, newStatus: r.status }); setIsOverriding(true); setActiveMenu(null); }}
                                                                className="flex items-center gap-2 w-full px-3 py-2 text-[11px] font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-950 rounded-lg transition-colors"
                                                            >
                                                                <FiActivity size={14} /> Override Status
                                                            </button>
                                                            <div className="my-1 border-t border-slate-50" />
                                                            <button 
                                                                onClick={(e) => { e.stopPropagation(); handleQuickStatus(r.id, 'Active'); setActiveMenu(null); }}
                                                                className="flex items-center gap-2 w-full px-3 py-2 text-[11px] font-bold text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                                            >
                                                                <FiCheckCircle size={14} /> Mark Active
                                                            </button>
                                                            <button 
                                                                onClick={(e) => { e.stopPropagation(); handleQuickStatus(r.id, 'Inactive'); setActiveMenu(null); }}
                                                                className="flex items-center gap-2 w-full px-3 py-2 text-[11px] font-bold text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                                                            >
                                                                <FiXCircle size={14} /> Mark Inactive
                                                            </button>
                                                            <div className="my-1 border-t border-slate-50" />
                                                            <button 
                                                                onClick={(e) => { e.stopPropagation(); handleDelete(r.id); setActiveMenu(null); }}
                                                                className="flex items-center gap-2 w-full px-3 py-2 text-[11px] font-bold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                                            >
                                                                <FiTrash2 size={14} /> Delete Property
                                                            </button>
                                                        </div>
                                                    </div>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center">
                                            <FiHome size={32} className="mb-3 text-slate-200" strokeWidth={1.5} />
                                            <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.14em]">No properties found for {filter}</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isEditing && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
                    <div className="w-full max-w-md bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] overflow-hidden">
                        <div className="px-6 py-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                            <div><h2 className="text-lg font-black text-white tracking-tight uppercase">Edit Property</h2></div>
                            <button onClick={() => { setIsEditing(false); setSelectedProperty(null); }} className="text-slate-400 hover:text-white"><FiXCircle size={24} /></button>
                        </div>
                        <div className="p-6">
                            <div className="p-4 bg-blue-50 rounded-xl mb-4 border border-blue-100">
                                <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Property ID</p>
                                <p className="text-sm font-black text-blue-900">#{selectedProperty?.id}</p>
                            </div>
                            <p className="text-sm text-slate-600 leading-relaxed">Full editing capabilities including title, price, and description updates will be available in the next release.</p>
                        </div>
                        <div className="px-6 py-5 bg-slate-50 border-t border-slate-100 flex justify-end">
                            <button onClick={() => { setIsEditing(false); setSelectedProperty(null); }} className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-black uppercase tracking-[0.14em] hover:bg-slate-800 transition-colors">Close</button>
                        </div>
                    </div>
                </div>
            )}

            {isOverriding && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
                    <div className="w-full max-w-md bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] overflow-hidden">
                        <div className="px-6 py-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                            <div><h2 className="text-lg font-black text-white tracking-tight uppercase">Status Override</h2></div>
                            <button onClick={() => { setIsOverriding(false); setSelectedProperty(null); }} className="text-slate-400 hover:text-white"><FiXCircle size={24} /></button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
                                <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1">Current Status</p>
                                <p className="text-sm font-black text-amber-900 mb-1">{selectedProperty?.status}</p>
                                <p className="text-xs text-amber-800/70 truncate">{selectedProperty?.title}</p>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">New Status</label>
                                <select value={selectedProperty?.newStatus || ''} onChange={(e) => setSelectedProperty(prev => ({ ...prev, newStatus: e.target.value }))} className="w-full px-4 py-3 text-sm font-bold border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-slate-900">
                                    <option value="Active">Active / Available</option>
                                    <option value="Pending">Pending Approval</option>
                                    <option value="Rented">Rented</option>
                                    <option value="Sold">Sold</option>
                                    <option value="Inactive">Inactive</option>
                                </select>
                            </div>
                            <div className="p-3 bg-rose-50 rounded-xl border border-rose-100 flex items-center gap-2">
                                <FiActivity className="text-rose-500" />
                                <p className="text-[10px] text-rose-600 font-bold">This status change will be logged.</p>
                            </div>
                        </div>
                        <div className="px-6 py-5 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                            <button onClick={() => { setIsOverriding(false); setSelectedProperty(null); }} className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-black uppercase tracking-[0.14em] hover:bg-slate-100 transition-colors">Cancel</button>
                            <button onClick={handleStatusChange} className="px-5 py-2.5 rounded-xl bg-amber-600 text-white text-xs font-black uppercase tracking-[0.14em] hover:bg-amber-700 transition-colors shadow-lg shadow-amber-900/10">Apply</button>
                        </div>
                    </div>
                </div>
            )}
            <CreateListingModal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} onSuccess={fetchListings} />
        </div>
    );
}
