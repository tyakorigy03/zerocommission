import React from 'react';
import { FiCheck, FiX, FiEye } from 'react-icons/fi';
import Navbar from '../components/navbar';
import Footer from '../components/Footer';
import ProfileSidebar from '../components/ProfileSidebar';
import { supabase } from '../lib/supabase';
import { useUser } from '../context/UserContext';

import { useNavigate } from 'react-router-dom';

export default function AdminApprovals() {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useUser();
    const navigate = useNavigate();

    useEffect(() => {
        fetchPendingListings();
    }, []);

    async function fetchPendingListings() {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('listings')
                .select('*')
                .eq('status', 'Pending')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setListings(data || []);
        } catch (err) {
            console.error('Error fetching pending listings:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    // List of pending listings
    const pendingListings = listings;

    const handleApprove = async (id) => {
        try {
            const { error } = await supabase
                .from('listings')
                .update({ status: 'Active' })
                .eq('id', id);

            if (error) throw error;
            setListings(prev => prev.filter(l => l.id !== id));
            alert(`Listing Approved!`);
        } catch (err) {
            alert("Approval failed: " + err.message);
        }
    };

    const handleReject = async (id) => {
        try {
            const { error } = await supabase
                .from('listings')
                .update({ status: 'Rejected' })
                .eq('id', id);

            if (error) throw error;
            setListings(prev => prev.filter(l => l.id !== id));
            alert(`Listing Rejected.`);
        } catch (err) {
            alert("Rejection failed: " + err.message);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            <Navbar />

            <main className="flex-grow py-8 px-4 md:px-6 max-w-[1400px] mx-auto w-full">
                <h1 className="text-2xl font-bold text-blue-900 mb-8">Pending Approvals</h1>

                <div className="flex flex-col lg:flex-row gap-8 items-start">
                    <div className="w-full lg:w-72 flex-shrink-0">
                        <ProfileSidebar />
                    </div>

                    <div className="flex-1 w-full bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">

                        {/* Desktop Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 text-sm uppercase">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold">Listing Details</th>
                                        <th className="px-6 py-4 font-semibold">Submitted By</th>
                                        <th className="px-6 py-4 font-semibold">Date</th>
                                        <th className="px-6 py-4 font-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {loading ? (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                                                <div className="flex flex-col items-center justify-center gap-2">
                                                    <div className="w-6 h-6 border-2 border-slate-200 border-t-slate-900 rounded-full animate-spin"></div>
                                                    <span>Loading pending approvals...</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : error ? (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-8 text-center text-rose-500">
                                                Error: {error}
                                            </td>
                                        </tr>
                                    ) : pendingListings.length > 0 ? pendingListings.map(item => (
                                        <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div>
                                                    <h4 className="font-bold text-gray-900 text-sm">{item.title}</h4>
                                                    <span className="text-xs text-blue-600 font-semibold">{item.price} • {item.category}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{item.userEmail || 'Unknown'}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{item.date}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <button onClick={() => handleApprove(item.id)} className="flex items-center gap-1 px-3 py-1.5 bg-green-100 text-green-700 rounded-md text-xs font-bold hover:bg-green-200 transition-colors">
                                                        <FiCheck /> Approve
                                                    </button>
                                                    <button onClick={() => handleReject(item.id)} className="flex items-center gap-1 px-3 py-1.5 bg-red-100 text-red-700 rounded-md text-xs font-bold hover:bg-red-200 transition-colors">
                                                        <FiX /> Reject
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                                                No pending approvals.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
