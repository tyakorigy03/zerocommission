import React, { useState, useEffect } from 'react';
import { FiEdit2, FiTrash2, FiEye, FiMoreVertical, FiTrendingUp, FiLoader, FiAlertCircle } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/navbar';
import Footer from '../components/Footer';
import ProfileSidebar from '../components/ProfileSidebar';
import { supabase } from '../lib/supabase';
import { useUser } from '../context/UserContext';

// ─────────────────────────────────────────────────────────────────
// MY LISTINGS PAGE
//
// Shows ALL listings created by the current user, regardless of status.
// This is the user's personal view of their properties, including:
//   - Active (publicly visible)
//   - Pending (awaiting approval)
//   - Unpaid (fee not yet paid)
//   - Rejected (admin rejected)
//
// Displays both listing.status (internal workflow) AND payment_status
// so users understand where each listing sits in the approval process.
// ─────────────────────────────────────────────────────────────────

export default function MyListings() {
    const { user } = useUser();
    const navigate = useNavigate();

    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        if (!user?.id) return;

        const fetchMyListings = async () => {
            setLoading(true);
            try {
                const { data, error } = await supabase
                    .from('listings')
                    .select('*')
                    .eq('created_by_id', user.id)
                    .order('created_at', { ascending: false });

                if (error) throw error;
                setListings(data || []);
            } catch (err) {
                console.error('MyListings fetch error:', err);
                setListings([]);
            } finally {
                setLoading(false);
            }
        };

        fetchMyListings();
    }, [user?.id]);

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
            return;
        }

        setDeletingId(id);
        try {
            const { error } = await supabase
                .from('listings')
                .delete()
                .eq('id', id)
                .eq('created_by_id', user.id);  // Security: only delete own listings

            if (error) throw error;

            setListings(prev => prev.filter(l => l.id !== id));
            alert('Listing deleted successfully.');
        } catch (err) {
            console.error('Delete error:', err);
            alert('Failed to delete listing: ' + err.message);
        } finally {
            setDeletingId(null);
        }
    };

    const handleSponsor = async (listingId) => {
        if (!window.confirm('Promote this listing? You will be redirected to payment for the sponsor service.')) {
            return;
        }

        try {
            // Get "Sponsor Product" service
            const { data: service, error: serviceError } = await supabase
                .from('services')
                .select('id, name, price')
                .eq('name', 'Sponsor Product')
                .maybeSingle();

            if (serviceError) throw serviceError;
            if (!service) {
                alert('Sponsor service is not available at this time.');
                return;
            }

            // Create service request
            const { error: srError } = await supabase
                .from('service_requests')
                .insert([{
                    service_id: service.id,
                    user_id: user.id,
                    listing_id: listingId,
                    status: 'Pending',
                    payment_proof_meta: {
                        service_name: service.name,
                        amount: service.price,
                        requested_at: new Date().toISOString(),
                    }
                }]);

            if (srError) throw srError;

            alert(`Sponsor request created! Fee: RWF ${service.price}. Please submit payment proof and wait for accountant verification.`);
            // Optionally navigate to a payment page or service requests page
            // navigate('/profile/service-requests');
        } catch (err) {
            console.error('Sponsor request error:', err);
            alert('Failed to create sponsor request: ' + err.message);
        }
    };

    // ── Status badge helpers ─────────────────────────────────────
    const getStatusBadge = (status) => {
        const map = {
            Active:   'bg-green-100 text-green-700',
            Pending:  'bg-yellow-100 text-yellow-700',
            Rejected: 'bg-red-100 text-red-700',
            Sold:     'bg-slate-100 text-slate-600',
            Rented:   'bg-indigo-100 text-indigo-700',
            Inactive: 'bg-gray-100 text-gray-500',
        };
        return map[status] ?? 'bg-gray-100 text-gray-500';
    };

    const getPaymentBadge = (paymentStatus) => {
        const map = {
            Verified: 'bg-emerald-100 text-emerald-700',
            Waived:   'bg-teal-100 text-teal-700',
            Pending:  'bg-amber-100 text-amber-700',
            Unpaid:   'bg-rose-100 text-rose-700',
        };
        return map[paymentStatus] ?? 'bg-gray-100 text-gray-500';
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
                <Navbar />
                <main className="flex-grow py-8 px-4 md:px-6 max-w-[1400px] mx-auto w-full">
                    <div className="flex items-center justify-center py-32">
                        <div className="text-center">
                            <FiLoader className="animate-spin text-4xl text-blue-500 mx-auto mb-4" />
                            <p className="text-gray-500 font-semibold">Loading your listings…</p>
                        </div>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            <Navbar />

            <main className="flex-grow py-8 px-4 md:px-6 max-w-[1400px] mx-auto w-full">
                <h1 className="text-2xl font-bold text-blue-900 mb-8">My Listings</h1>

                <div className="flex flex-col lg:flex-row gap-8 items-start">
                    <div className="w-full lg:w-72 flex-shrink-0">
                        <ProfileSidebar />
                    </div>

                    <div className="flex-1 w-full bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">

                        {listings.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16 px-4">
                                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                                    <FiAlertCircle className="text-4xl text-gray-300" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">No listings yet</h3>
                                <p className="text-gray-500 text-center max-w-md mb-6">
                                    You haven't uploaded any properties yet. Start by creating your first listing.
                                </p>
                                <button
                                    onClick={() => navigate('/create-listing')}
                                    className="px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition shadow-lg shadow-blue-500/30"
                                >
                                    Create Listing
                                </button>
                            </div>
                        ) : (
                            <>
                                {/* Desktop Table */}
                                <div className="hidden md:block overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 text-sm uppercase">
                                            <tr>
                                                <th className="px-6 py-4 font-semibold">Property</th>
                                                <th className="px-6 py-4 font-semibold">Date</th>
                                                <th className="px-6 py-4 font-semibold">Workflow</th>
                                                <th className="px-6 py-4 font-semibold">Fee Status</th>
                                                <th className="px-6 py-4 font-semibold">Views</th>
                                                <th className="px-6 py-4 font-semibold">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {listings.map(item => (
                                                <tr key={item.id} className="hover:bg-gray-50 hover:bg-opacity-50 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-4">
                                                            <img
                                                                src={item.image || item.image_url || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=200'}
                                                                alt={item.title}
                                                                className="w-16 h-12 rounded object-cover"
                                                                onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=200'; }}
                                                            />
                                                            <div>
                                                                <h4 className="font-bold text-gray-900 text-sm line-clamp-1">{item.title}</h4>
                                                                <span className="text-xs text-blue-600 font-semibold">{item.price}</span>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-600">
                                                        {item.created_at ? new Date(item.created_at).toLocaleDateString() : 'N/A'}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-2 py-1 rounded text-xs font-bold ${getStatusBadge(item.status)}`}>
                                                            {item.status || 'Unknown'}
                                                        </span>
                                                        {item.status === 'Pending' && (
                                                            <p className="text-[10px] text-gray-400 mt-0.5">awaiting approval</p>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-2 py-1 rounded text-xs font-bold ${getPaymentBadge(item.payment_status)}`}>
                                                            {item.payment_status || 'Unpaid'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-600">{item.views || 0}</td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={() => navigate(`/product/${item.id}`)}
                                                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                                                                title="View Details"
                                                            >
                                                                <FiEye />
                                                            </button>
                                                            <button
                                                                onClick={() => handleSponsor(item.id)}
                                                                className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg"
                                                                title="Sponsor Listing"
                                                            >
                                                                <FiTrendingUp />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(item.id)}
                                                                disabled={deletingId === item.id}
                                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50"
                                                                title="Delete"
                                                            >
                                                                {deletingId === item.id ? <FiLoader className="animate-spin" /> : <FiTrash2 />}
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Mobile Cards */}
                                <div className="md:hidden divide-y divide-gray-100">
                                    {listings.map(item => (
                                        <div key={item.id} className="p-4 flex gap-4">
                                            <img
                                                src={item.image || item.image_url || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=200'}
                                                alt={item.title}
                                                className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                                                onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=200'; }}
                                            />
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-start mb-1">
                                                    <h4 className="font-bold text-gray-900 text-sm line-clamp-2">{item.title}</h4>
                                                </div>
                                                <p className="text-blue-600 text-sm font-bold mb-2">{item.price}</p>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className={`px-2 py-1 rounded text-xs font-bold ${getStatusBadge(item.status)}`}>
                                                        {item.status}
                                                    </span>
                                                    <span className={`px-2 py-1 rounded text-xs font-bold ${getPaymentBadge(item.payment_status)}`}>
                                                        {item.payment_status || 'Unpaid'}
                                                    </span>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-1 text-xs text-gray-500">
                                                        <FiEye /> {item.views || 0} views
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            onClick={() => navigate(`/product/${item.id}`)}
                                                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                                                        >
                                                            <FiEye />
                                                        </button>
                                                        <button
                                                            onClick={() => handleSponsor(item.id)}
                                                            className="p-1.5 text-orange-600 hover:bg-orange-50 rounded-lg"
                                                        >
                                                            <FiTrendingUp />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(item.id)}
                                                            disabled={deletingId === item.id}
                                                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50"
                                                        >
                                                            {deletingId === item.id ? <FiLoader className="animate-spin" /> : <FiTrash2 />}
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}

                        {/* Status Legend */}
                        {listings.length > 0 && (
                            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 text-xs text-gray-500">
                                <p className="mb-1">
                                    <span className="font-bold text-gray-700">Workflow Status:</span> Where your listing sits in the approval process (Pending = awaiting admin approval, Active = publicly visible)
                                </p>
                                <p>
                                    <span className="font-bold text-gray-700">Fee Status:</span> Whether your listing fee has been paid and verified by the accountant
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}