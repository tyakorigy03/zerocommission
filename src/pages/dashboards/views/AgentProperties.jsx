import React, { useState, useEffect } from 'react';
import { useUser } from '../../../context/UserContext';
import { FiHome, FiPlus, FiFilter, FiSearch, FiMoreVertical, FiEye, FiEdit2, FiTrash2, FiClock, FiCheckCircle, FiAlertCircle, FiMessageSquare, FiLoader } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { supabase } from '../../../lib/supabase';
import CreateListingModal from '../components/CreateListingModal';
import PropertyDetailsModal from '../components/PropertyDetailsModal';

// ─────────────────────────────────────────────────────────────────
// AGENT PROPERTIES PAGE
//
// Shows all listings where current user is the agent or creator.
// Displays TWO status dimensions:
//   - listing.status (internal workflow: Pending, Active, Sold, etc.)
//   - listing.payment_status (fee collection: Unpaid, Verified, etc.)
//
// Allows agents to see the full picture of their portfolio.
// ─────────────────────────────────────────────────────────────────

const AgentProperties = () => {
    const { user } = useUser();
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [selectedProperty, setSelectedProperty] = useState(null);
    const [filterStatus, setFilterStatus] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [updatingId, setUpdatingId] = useState(null);

    useEffect(() => {
        if (!user?.id) return;

        const fetchMyListings = async () => {
            setLoading(true);
            try {
                const { data, error } = await supabase
                    .from('listings')
                    .select('*')
                    .or(`agent_id.eq.${user.id},created_by_id.eq.${user.id},userEmail.eq.${user.email}`)
                    .order('created_at', { ascending: false });

                if (error) throw error;
                setListings(data || []);
            } catch (err) {
                console.error('AgentProperties fetch error:', err);
                setListings([]);
            } finally {
                setLoading(false);
            }
        };

        fetchMyListings();
    }, [user?.id, user?.email]);

    // Filter by status and search
    const filteredListings = listings.filter(l => {
        const matchesStatus = filterStatus === 'All' || l.status === filterStatus;
        const matchesSearch = 
            l.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
            l.location?.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    const handleStatusUpdate = async (id, newStatus) => {
        setUpdatingId(id);
        try {
            const { error } = await supabase
                .from('listings')
                .update({ status: newStatus })
                .eq('id', id);

            if (error) throw error;

            setListings(prev => prev.map(l => l.id === id ? { ...l, status: newStatus } : l));
            alert(`Listing status updated to ${newStatus}.`);
        } catch (err) {
            console.error('Status update error:', err);
            alert('Failed to update status: ' + err.message);
        } finally {
            setUpdatingId(null);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'Active':
                return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-emerald-50 text-emerald-600 border border-emerald-100"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>Active</span>;
            case 'Pending':
                return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-amber-50 text-amber-600 border border-amber-100"><span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>Pending Review</span>;
            case 'Rejected':
                return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-rose-50 text-rose-600 border border-rose-100"><FiAlertCircle size={10} />Rejected</span>;
            case 'Sold':
                return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-slate-900 text-white border border-slate-700">Sold</span>;
            case 'Rented':
                return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-indigo-50 text-indigo-600 border border-indigo-100">Rented</span>;
            case 'Inactive':
                return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-slate-100 text-slate-500 border border-slate-200">Inactive</span>;
            default:
                return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-slate-50 text-slate-500 border border-slate-200">{status}</span>;
        }
    };

    const getPaymentBadge = (paymentStatus) => {
        const map = {
            Verified: { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100', label: 'Fee Verified' },
            Waived:   { bg: 'bg-teal-50',    text: 'text-teal-600',    border: 'border-teal-100',    label: 'Fee Waived' },
            Pending:  { bg: 'bg-amber-50',   text: 'text-amber-600',   border: 'border-amber-100',   label: 'Fee Pending' },
            Unpaid:   { bg: 'bg-rose-50',    text: 'text-rose-600',    border: 'border-rose-100',    label: 'Fee Unpaid' },
        };
        const style = map[paymentStatus] || { bg: 'bg-slate-50', text: 'text-slate-500', border: 'border-slate-200', label: paymentStatus || 'Unknown' };
        return (
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${style.bg} ${style.text} border ${style.border}`}>
                {style.label}
            </span>
        );
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-center py-32">
                    <div className="text-center">
                        <FiLoader className="animate-spin text-4xl text-slate-400 mx-auto mb-4" />
                        <p className="text-sm font-bold text-slate-500">Loading properties…</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">My Properties</h1>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">
                        Manage pending submissions and active listings
                    </p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/20 active:scale-95"
                >
                    <FiPlus size={16} /> Upload New Property
                </button>
            </div>

            {/* Filters & Search */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
                    {['All', 'Active', 'Pending', 'Sold', 'Rented', 'Rejected'].map(status => (
                        <button
                            key={status}
                            onClick={() => setFilterStatus(status)}
                            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
                                filterStatus === status
                                    ? 'bg-slate-900 text-white shadow-md'
                                    : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                            }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
                <div className="relative w-full sm:w-64">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    <input
                        type="text"
                        placeholder="Search properties..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all"
                    />
                </div>
            </div>

            {/* Properties Grid/List */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                {filteredListings.length > 0 ? (
                    <div className="grid grid-cols-1 divide-y divide-slate-100">
                        {filteredListings.map((property) => (
                            <div key={property.id} className="p-5 flex flex-col sm:flex-row gap-5 hover:bg-slate-50 transition-colors group">
                                {/* Image & Basic Info */}
                                <div className="flex items-start gap-4 flex-1">
                                    <div className="w-24 h-24 sm:w-32 sm:h-24 bg-slate-200 rounded-xl overflow-hidden shrink-0 relative">
                                        <img
                                            src={property.image || property.image_url || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=200'}
                                            alt={property.title}
                                            className="w-full h-full object-cover"
                                            onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=200'; }}
                                        />
                                        <div className="absolute top-2 left-2">
                                            {getStatusBadge(property.status)}
                                        </div>
                                    </div>
                                    <div className="space-y-1 flex-1">
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-bold text-slate-900 text-base">{property.title}</h3>
                                            <span className="font-mono text-xs font-medium text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                                #{property.id}
                                            </span>
                                        </div>
                                        <p className="text-xs font-medium text-slate-500 flex items-center gap-1">
                                            <span className="truncate">{property.location || 'No location'}</span>
                                        </p>
                                        <p className="font-mono font-bold text-slate-900 mt-2">{property.price}</p>

                                        {/* Payment Status Badge */}
                                        <div className="mt-2">
                                            {getPaymentBadge(property.payment_status)}
                                        </div>

                                        {/* Contextual Messages */}
                                        {property.status === 'Rejected' && (
                                            <div className="mt-2 flex items-center gap-2 text-rose-600 bg-rose-50 px-3 py-2 rounded-lg text-xs font-bold border border-rose-100">
                                                <FiMessageSquare size={14} />
                                                <span>
                                                    {property.details?.rejection_reason || 'Admin requested changes.'}
                                                </span>
                                            </div>
                                        )}
                                        {property.status === 'Pending' && (
                                            <div className="mt-2 flex items-center gap-2 text-amber-600 text-xs font-bold">
                                                <FiClock size={14} />
                                                <span>
                                                    Submitted for review on{' '}
                                                    {property.created_at
                                                        ? new Date(property.created_at).toLocaleDateString()
                                                        : 'N/A'}
                                                </span>
                                            </div>
                                        )}
                                        {property.status === 'Active' && property.payment_status === 'Unpaid' && (
                                            <div className="mt-2 flex items-center gap-2 text-rose-600 bg-rose-50 px-3 py-2 rounded-lg text-xs font-bold border border-rose-100">
                                                <FiAlertCircle size={14} />
                                                <span>Payment integrity issue — listing fee not verified</span>
                                            </div>
                                        )}
                                        {(property.status === 'Sold' || property.status === 'Rented') && (
                                            <div className="mt-2 flex items-center gap-2 text-slate-600 text-xs font-semibold">
                                                <FiCheckCircle size={14} className="text-emerald-500" />
                                                <span>
                                                    Deal closed offline — referral margin pending accountant payout
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex sm:flex-col justify-between sm:justify-center items-end gap-2 border-t sm:border-t-0 sm:border-l border-slate-100 pt-4 sm:pt-0 sm:pl-5 mt-4 sm:mt-0 min-w-[140px]">
                                    <button
                                        onClick={() => {
                                            setSelectedProperty(property);
                                            setIsDetailsModalOpen(true);
                                        }}
                                        className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-blue-600 transition-colors"
                                    >
                                        <FiEye size={14} /> View Details
                                    </button>
                                    {property.status === 'Active' && (
                                        <Link
                                            to={`/product/${property.id}`}
                                            className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-emerald-600 transition-colors"
                                        >
                                            <FiEye size={14} /> View Public
                                        </Link>
                                    )}
                                    {property.status === 'Active' && (
                                        <button
                                            onClick={() => handleStatusUpdate(property.id, 'Sold')}
                                            disabled={updatingId === property.id}
                                            className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-emerald-600 transition-colors disabled:opacity-50"
                                        >
                                            {updatingId === property.id ? <FiLoader className="animate-spin" size={14} /> : <FiCheckCircle size={14} />} Mark Sold
                                        </button>
                                    )}
                                    {property.status === 'Active' && (
                                        <button
                                            onClick={() => handleStatusUpdate(property.id, 'Rented')}
                                            disabled={updatingId === property.id}
                                            className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors disabled:opacity-50"
                                        >
                                            {updatingId === property.id ? <FiLoader className="animate-spin" size={14} /> : <FiCheckCircle size={14} />} Mark Rented
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="p-12 text-center text-slate-400">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                            <FiHome size={32} />
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 mb-1">No properties found</h3>
                        <p className="text-xs">Try adjusting your filters or upload a new property.</p>
                    </div>
                )}

                {/* Legend */}
                {filteredListings.length > 0 && (
                    <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 text-xs text-slate-500">
                        <p className="mb-1">
                            <span className="font-bold text-slate-700">Workflow Status:</span> Internal approval state (Pending = awaiting admin, Active = public)
                        </p>
                        <p>
                            <span className="font-bold text-slate-700">Fee Status:</span> Listing fee verification by accountant (Unpaid/Pending/Verified/Waived)
                        </p>
                    </div>
                )}
            </div>

            <CreateListingModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
            />
            <PropertyDetailsModal
                isOpen={isDetailsModalOpen}
                onClose={() => {
                    setIsDetailsModalOpen(false);
                    setSelectedProperty(null);
                }}
                property={selectedProperty}
                onStatusChange={handleStatusUpdate}
            />
        </div>
    );
};

export default AgentProperties;