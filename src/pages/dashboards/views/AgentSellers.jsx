import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { useUser } from '../../../context/UserContext';
import { FiUsers, FiPlus, FiSearch, FiMoreVertical, FiMail, FiPhone, FiHome, FiCheckCircle, FiTrash2 } from 'react-icons/fi';
import CreateUserModal from '../components/CreateUserModal';

const AgentSellers = () => {
    const [profiles, setProfiles] = useState([]);
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useUser();
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [activeMenu, setActiveMenu] = useState(null);
    const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        if (user) {
            fetchData();
        }
    }, [user]);

    async function fetchData() {
        try {
            setLoading(true);
            const [profilesRes, listingsRes] = await Promise.all([
                supabase.from('profiles').select('*'),
                supabase.from('listings').select('*')
            ]);

            if (profilesRes.error) throw profilesRes.error;
            if (listingsRes.error) throw listingsRes.error;

            setProfiles(profilesRes.data || []);
            setListings(listingsRes.data || []);
        } catch (err) {
            console.error('Error fetching data:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    // Filter profiles added by this agent or marked as their sellers
    // Admin sees all sellers/users
    const mySellers = profiles?.filter(p => {
        const isTargetRole = p.role === 'seller' || p.role === 'user';
        if (!isTargetRole) return false;

        if (user?.role === 'admin') return true;

        return p.created_by_id === user?.id || p.agent_id === user?.id;
    }) || [];

    const filteredSellers = mySellers.filter(p =>
        (p.full_name || p.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.phone || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getPropertiesCount = (sellerId) => {
        return listings?.filter(l => l.owner_id === sellerId || l.userEmail === profiles.find(p => p.id === sellerId)?.email).length || 0;
    };

    const toggleMenu = (e, id) => {
        if (activeMenu === id) {
            setActiveMenu(null);
        } else {
            const rect = e.currentTarget.getBoundingClientRect();
            setMenuPosition({
                top: rect.bottom + 8,
                left: rect.right - 192
            });
            setActiveMenu(id);
        }
    };

    // Close menu on scroll or resize
    useEffect(() => {
        const handleClose = () => setActiveMenu(null);
        window.addEventListener('scroll', handleClose, true);
        window.addEventListener('resize', handleClose);
        return () => {
            window.removeEventListener('scroll', handleClose, true);
            window.removeEventListener('resize', handleClose);
        };
    }, []);

    return (
        <div className="space-y-6 min-h-[600px]">
            {/* Header and Search ... (kept as is) */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">My Sellers</h1>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">Manage property owners you've onboarded</p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/20 active:scale-95"
                >
                    <FiPlus size={16} strokeWidth={3} /> Onboard New Owner
                </button>
            </div>

            <div className="relative w-full sm:w-80 bg-white p-2 rounded-2xl border border-slate-200">
                <FiSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                <input
                    type="text"
                    placeholder="Search by name, email, or phone..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all"
                />
            </div>

            {/* Sellers List */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100">
                                <th className="py-4 px-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Seller / Owner</th>
                                <th className="py-4 px-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Contact Details</th>
                                <th className="py-4 px-6 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Properties</th>
                                <th className="py-4 px-6 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="py-20 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center">
                                            <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin mb-3"></div>
                                            <p className="text-sm font-bold opacity-50 uppercase tracking-widest">Loading sellers...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan="4" className="py-20 text-center text-rose-500">
                                        <p className="text-sm font-bold opacity-50 uppercase tracking-widest">Error: {error}</p>
                                    </td>
                                </tr>
                            ) : filteredSellers.length > 0 ? (
                                filteredSellers.map((seller) => (
                                    <tr key={seller.id} className="hover:bg-slate-50 transition-colors group">
                                        <td className="py-4 px-6">
                                            <div className="flex items-center gap-3">
                                                {seller.avatar_url ? (
                                                    <img
                                                        src={seller.avatar_url}
                                                        alt={seller.full_name || seller.name}
                                                        className="w-10 h-10 rounded-full object-cover ring-4 ring-slate-50 shadow-sm"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-sm uppercase ring-4 ring-slate-50">
                                                        {(seller.full_name || seller.name || 'U').charAt(0)}
                                                    </div>
                                                )}
                                                <div>
                                                    <p className="font-bold text-slate-900">{seller.full_name || seller.name}</p>
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Onboarded {seller.created_at ? new Date(seller.created_at).toLocaleDateString() : 'N/A'}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 text-xs text-slate-600">
                                                    <FiMail className="text-slate-400" size={12} />
                                                    <span className="font-medium">{seller.email}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-xs text-slate-600">
                                                    <FiPhone className="text-slate-400" size={12} />
                                                    <span className="font-mono font-bold tracking-tight">{seller.phone || 'No Phone'}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 text-center">
                                            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-bold border border-slate-200">
                                                <FiHome size={12} />
                                                {getPropertiesCount(seller.id)}
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <div className="flex justify-end">
                                                <button
                                                    onClick={(e) => toggleMenu(e, seller.id)}
                                                    className={`p-2 rounded-lg transition-colors ${activeMenu === seller.id ? 'bg-slate-900 text-white' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-200'}`}
                                                >
                                                    <FiMoreVertical size={18} strokeWidth={3} />
                                                </button>

                                                {/* Dropdown Menu - Portable via Fixed Positioning */}
                                                {activeMenu === seller.id && (
                                                    <>
                                                        <div
                                                            className="fixed inset-0 z-[60]"
                                                            onClick={() => setActiveMenu(null)}
                                                        />
                                                        <div
                                                            className="fixed w-48 bg-white rounded-xl shadow-2xl border border-slate-100 py-2 z-[70] animate-in fade-in zoom-in duration-200"
                                                            style={{
                                                                top: `${menuPosition.top}px`,
                                                                left: `${menuPosition.left}px`
                                                            }}
                                                        >
                                                            <a
                                                                href={`mailto:${seller.email}`}
                                                                className="flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
                                                                onClick={() => setActiveMenu(null)}
                                                            >
                                                                <FiMail size={14} className="text-blue-500" />
                                                                Email Seller
                                                            </a>
                                                            {seller.phone && (
                                                                <a
                                                                    href={`tel:${seller.phone}`}
                                                                    className="flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
                                                                    onClick={() => setActiveMenu(null)}
                                                                >
                                                                    <FiPhone size={14} className="text-emerald-500" />
                                                                    Call Seller
                                                                </a>
                                                            )}
                                                            <div className="h-px bg-slate-50 my-1" />
                                                            <button
                                                                onClick={async () => {
                                                                    setActiveMenu(null);
                                                                    if (window.confirm(`Are you sure you want to delete ${seller.full_name || seller.name}?`)) {
                                                                        try {
                                                                            const { error } = await supabase
                                                                                .from('profiles')
                                                                                .delete()
                                                                                .eq('id', seller.id);
                                                                            if (error) throw error;
                                                                            setProfiles(prev => prev.filter(p => p.id !== seller.id));
                                                                        } catch (err) {
                                                                            alert('Error deleting seller: ' + err.message);
                                                                        }
                                                                    }
                                                                }}
                                                                className="flex items-center gap-3 w-full px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors text-left"
                                                            >
                                                                <FiTrash2 size={14} />
                                                                Remove Seller
                                                            </button>
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="py-20 text-center">
                                        <div className="flex flex-col items-center justify-center text-slate-300">
                                            <FiUsers size={48} strokeWidth={1} className="mb-4" />
                                            <h3 className="text-sm font-bold text-slate-900 mb-1 uppercase tracking-widest">No Sellers Found</h3>
                                            <p className="text-xs">Agents can onboard owners via the "Onboard New Owner" button.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <CreateUserModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSuccess={fetchData}
                initialRole="seller"
            />
        </div>
    );
};

export default AgentSellers;
