import React, { useState, useEffect } from 'react';
import {
    FiUsers, FiHome, FiDollarSign, FiCalendar, FiPhone, FiMessageCircle,
    FiCheckCircle, FiClock, FiPlus, FiUploadCloud, FiSearch, FiMoreVertical,
    FiExternalLink, FiUserPlus, FiAlertTriangle
} from 'react-icons/fi';
import { useUser } from '../../../context/UserContext';
import { Link } from 'react-router-dom';
import CreateListingModal from '../components/CreateListingModal';
import CreateUserModal from '../components/CreateUserModal';
import AddLeadModal from '../components/AddLeadModal';
import AddTaskModal from '../components/AddTaskModal';
import PropertyDetailsModal, { PaymentStatusBadge } from '../components/PropertyDetailsModal';
import { supabase } from '../../../lib/supabase';

function ListingPaymentCell({ listing, serviceRequestMap }) {
    const sr = serviceRequestMap?.[listing.id] ?? null;
    return (
        <div className="flex flex-col gap-1">
            <span className="font-mono text-slate-700 text-xs">{listing.price}</span>
            <PaymentStatusBadge listing={listing} serviceRequest={sr} size="sm" />
        </div>
    );
}

export default function TrainerDashboard() {
    const { user } = useUser();

    const [leads, setLeads] = useState([]);
    const [listings, setListings] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [commissions, setCommissions] = useState([]);
    const [trainees, setTrainees] = useState([]);
    const [srMap, setSrMap] = useState({});
    
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [isOnboardAgentOpen, setIsOnboardAgentOpen] = useState(false);
    const [isAddLeadModalOpen, setIsAddLeadModalOpen] = useState(false);
    const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
    const [isPropertyDetailsOpen, setIsPropertyDetailsOpen] = useState(false);
    const [selectedProperty, setSelectedProperty] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);

    const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';

    const fetchData = async () => {
        if (!user?.id) return;
        setLoading(true);
        setError(null);
        try {
            let leadsQ = supabase.from('leads').select('*');
            let listingsQ = supabase.from('listings').select('*');
            let tasksQ = supabase.from('tasks').select('*');
            let commissionsQ = supabase.from('commissions').select('*');

            if (!isAdmin) {
                leadsQ = leadsQ.eq('agent_id', user.id);
                listingsQ = listingsQ.or(`agent_id.eq.${user.id},created_by_id.eq.${user.id},userEmail.eq.${user.email}`);
                tasksQ = tasksQ.eq('agent_id', user.id);
                commissionsQ = commissionsQ.eq('recipient_id', user.id);
            }

            const [leadsRes, listingsRes, tasksRes, commissionsRes, traineesRes] = await Promise.all([
                leadsQ, 
                listingsQ, 
                tasksQ, 
                commissionsQ,
                supabase.from('profiles').select('*').eq('trainer_id', user.id)
            ]);

            if (leadsRes.error) throw leadsRes.error;
            if (listingsRes.error) throw listingsRes.error;
            if (tasksRes.error) throw tasksRes.error;
            if (commissionsRes.error) throw commissionsRes.error;
            if (traineesRes.error) throw traineesRes.error;

            const fetchedListings = listingsRes.data || [];
            setLeads(leadsRes.data || []);
            setListings(fetchedListings);
            setTasks(tasksRes.data || []);
            setCommissions(commissionsRes.data || []);
            setTrainees(traineesRes.data || []);

            // fetch service_requests for all visible listings
            if (fetchedListings.length > 0) {
                const ids = fetchedListings.map(l => l.id);
                const { data: srData } = await supabase
                    .from('service_requests')
                    .select('*')
                    .in('listing_id', ids);

                const map = {};
                (srData || []).forEach(sr => {
                    const existing = map[sr.listing_id];
                    if (!existing || new Date(sr.created_at) > new Date(existing.created_at)) {
                        map[sr.listing_id] = sr;
                    }
                });
                setSrMap(map);
            }

        } catch (err) {
            console.error('Dashboard fetch error:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, [user?.id, user?.email, isAdmin]);

    const totalLeads = leads.length;
    const activeListings = listings.filter(l => l.status === 'Active').length;
    const pendingCommissions = commissions.filter(c => c.status === 'Pending').reduce((a, c) => a + (c.amount || 0), 0);
    const activeTasksCount = tasks.filter(t => t.status !== 'Completed' && t.status !== 'Archived').length;
    const activeTrainees = trainees.length;

    const integrityIssues = listings.filter(l => {
        const sr = srMap[l.id];
        return (l.status === 'Active' && l.payment_status === 'Unpaid') ||
            (l.payment_status === 'Waived' && !sr?.verified_by_id);
    }).length;

    const handleStatusChange = async (id, newStatus) => {
        setUpdatingId(id);
        try {
            const { error } = await supabase.from('listings').update({ status: newStatus }).eq('id', id);
            if (error) throw error;
            setListings(prev => prev.map(l => l.id === id ? { ...l, status: newStatus } : l));
        } catch (err) {
            alert('Failed to update status: ' + err.message);
        } finally {
            setUpdatingId(null);
        }
    };

    const getStatusColor = (status) => ({
        Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        Pending: 'bg-amber-50   text-amber-700   border-amber-200',
        Sold: 'bg-slate-900  text-white        border-slate-700',
        Rented: 'bg-indigo-50  text-indigo-700  border-indigo-200',
    }[status] || 'bg-slate-100 text-slate-500 border-slate-200');

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
                <div className="w-12 h-12 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin mx-auto mb-4" />
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Loading dashboard…</p>
            </div>
        </div>
    );

    if (error) return (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-6 text-center">
            <p className="text-rose-600 font-bold mb-2">Error loading dashboard</p>
            <p className="text-xs text-rose-500">{error}</p>
            <button onClick={fetchData} className="mt-4 px-4 py-2 bg-rose-600 text-white text-xs font-bold rounded-lg">Retry</button>
        </div>
    );

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Trainer Workspace</h1>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">Manage network, leads, properties, and earnings</p>
                </div>
                <div className="flex flex-wrap gap-3">
                    <button onClick={() => setIsOnboardAgentOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-blue-100 border border-blue-200 transition-all shadow-sm active:scale-95">
                        <FiUserPlus size={16} /> Onboard Agent
                    </button>
                    <button onClick={() => setIsUserModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-white text-slate-900 text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-slate-50 border border-slate-200 transition-all shadow-sm active:scale-95">
                        <FiUserPlus size={16} /> Onboard Owner
                    </button>
                    <button onClick={() => setIsUploadModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/20 active:scale-95">
                        <FiUploadCloud size={16} /> Upload Property
                    </button>
                </div>
            </div>

            {/* Payment Integrity Alert Banner */}
            {integrityIssues > 0 && (
                <div className="flex items-start gap-3 bg-rose-50 border border-rose-200 rounded-xl p-4">
                    <div className="p-2 bg-rose-100 rounded-lg text-rose-600 shrink-0"><FiAlertTriangle size={16} /></div>
                    <div>
                        <p className="text-xs font-black text-rose-800 mb-0.5">
                            {integrityIssues} listing{integrityIssues > 1 ? 's have' : ' has'} a payment integrity issue
                        </p>
                        <p className="text-xs text-rose-700">
                            {isAdmin
                                ? 'Some listings are Active or marked Waived without proper payment verification. Click the ↗ icon on any flagged row to review and resolve.'
                                : 'Some properties have a payment status discrepancy. Contact your accountant or admin to resolve.'}
                        </p>
                    </div>
                </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                    { label: 'Active Agents', value: activeTrainees, icon: FiUsers, color: 'blue' },
                    { label: 'Total Leads', value: totalLeads, icon: FiUsers, color: 'emerald' },
                    { label: 'Active Listings', value: activeListings, icon: FiHome, color: 'emerald' },
                    { label: 'Pending Margins', value: `RWF ${pendingCommissions.toLocaleString()}`, icon: FiDollarSign, color: 'amber' },
                    { label: 'Tasks Today', value: activeTasksCount, icon: FiCalendar, color: 'indigo' },
                ].map((stat, i) => (
                    <div key={i} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow group">
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 line-clamp-1">{stat.label}</p>
                            <h3 className="text-xl font-black text-slate-900 tracking-tight">{stat.value}</h3>
                        </div>
                        <div className={`p-3.5 rounded-xl bg-${stat.color}-50 text-${stat.color}-600 group-hover:scale-110 transition-transform`}>
                            <stat.icon size={20} />
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <div className="xl:col-span-2 space-y-8">

                    {/* My Agents / Trainees */}
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col relative">
                        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">My Recent Agents</h3>
                            <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-bold uppercase rounded tracking-wide">{activeTrainees} Total</span>
                        </div>
                        <div className="overflow-x-auto flex-1">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-100">
                                        <th className="py-3 px-5 text-[10px] font-bold text-slate-500 uppercase tracking-wider w-[60%]">Agent</th>
                                        <th className="py-3 px-5 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">Joined</th>
                                    </tr>
                                </thead>
                                <tbody className="text-slate-600 text-xs font-medium">
                                    {trainees.length > 0 ? trainees.slice(0, 5).map((r, index) => (
                                        <tr key={index} className="border-b border-slate-50 hover:bg-slate-50/80 transition-colors last:border-0 group">
                                            <td className="py-3 px-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                                                        {(r.full_name || r.email || 'A').charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-slate-900">{r.full_name || 'New Agent'}</p>
                                                        <p className="text-[10px] text-slate-400 uppercase tracking-wide">{r.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-3 px-5 text-right">
                                                <span className="text-[10px] text-slate-400 font-bold bg-slate-100 px-1.5 py-0.5 rounded">
                                                    {new Date(r.created_at).toLocaleDateString()}
                                                </span>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="2" className="py-12 text-center text-slate-400 text-xs italic">No agents onboarded yet.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* My Leads */}
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <div className="flex items-center gap-2">
                                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">My Leads</h3>
                                <span className="px-2 py-0.5 bg-slate-200 text-slate-600 text-[10px] font-bold rounded-full">{leads.length}</span>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => setIsAddLeadModalOpen(true)} className="p-2 hover:bg-slate-200 text-slate-400 rounded-lg transition-colors text-[10px] font-bold uppercase tracking-wide flex items-center gap-1"><FiPlus size={12}/> Add</button>
                            </div>
                        </div>
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-100">
                                    {['Client Name', 'Interest', 'Status', 'Actions'].map((h, i) => (
                                        <th key={h} className={`py-3 px-5 text-[10px] font-bold text-slate-500 uppercase tracking-wider ${i === 3 ? 'text-right' : ''}`}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="text-slate-600 text-xs font-medium">
                                {leads.length > 0 ? leads.slice(0, 5).map((r, i) => (
                                    <tr key={r.id || i} className="border-b border-slate-50 hover:bg-slate-50/80 transition-colors last:border-0 group">
                                        <td className="py-3.5 px-5">
                                            <p className="font-bold text-slate-900">{r.name || 'Unknown'}</p>
                                            <p className="text-[10px] text-slate-400 font-mono mt-0.5">{r.phone || 'No Phone'}</p>
                                        </td>
                                        <td className="py-3.5 px-5 font-bold text-slate-700">{r.service_type || 'General Inquiry'}</td>
                                        <td className="py-3.5 px-5">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border ${r.status === 'Converted' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                                r.status === 'Interested' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                                    'bg-amber-50 text-amber-700 border-amber-100'
                                                }`}>{r.status || 'New'}</span>
                                        </td>
                                        <td className="py-3.5 px-5 text-right">
                                            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="p-1.5 bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 transition-colors"><FiPhone size={12} /></button>
                                                <button className="p-1.5 bg-emerald-50 text-emerald-600 rounded-md hover:bg-emerald-100 transition-colors"><FiMessageCircle size={12} /></button>
                                                <button onClick={() => setIsUploadModalOpen(true)} className="p-1.5 bg-slate-100 text-slate-600 rounded-md hover:bg-slate-200 transition-colors"><FiUploadCloud size={12} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="4" className="py-12 text-center text-slate-400 text-xs italic">No leads yet. Start by onboarding owners!</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* My Properties */}
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <div className="flex items-center gap-2">
                                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">My Properties</h3>
                                <span className="px-2 py-0.5 bg-slate-200 text-slate-600 text-[10px] font-bold rounded-full">{listings.length}</span>
                            </div>
                            <button onClick={() => setIsUploadModalOpen(true)} className="text-[10px] font-bold text-blue-600 uppercase tracking-wide hover:underline flex items-center gap-1">
                                <FiPlus size={12} /> Add New
                            </button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-100">
                                        {['Property', 'Price & Payment', 'Status', 'Actions'].map((h, i) => (
                                            <th key={h} className={`py-3 px-5 text-[10px] font-bold text-slate-500 uppercase tracking-wider ${i === 3 ? 'text-right' : ''} ${i === 0 ? 'w-[40%]' : ''}`}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="text-slate-600 text-xs font-medium">
                                    {listings.length > 0 ? listings.map(l => {
                                        const sr = srMap[l.id] ?? null;
                                        const hasIssue = (l.status === 'Active' && l.payment_status === 'Unpaid') ||
                                            (l.payment_status === 'Waived' && !sr?.verified_by_id);
                                        return (
                                            <tr key={l.id} className={`border-b border-slate-50 hover:bg-slate-50/80 transition-colors last:border-0 ${hasIssue ? 'bg-rose-50/30' : ''}`}>
                                                <td className="py-3.5 px-5">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 bg-slate-200 rounded-lg overflow-hidden shrink-0">
                                                            <img src={l.image || l.image_url} alt="" className="w-full h-full object-cover" onError={e => e.currentTarget.style.display = 'none'} />
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center gap-1">
                                                                <Link to={`/product/${l.id}`} className="font-bold text-slate-900 truncate max-w-[130px] hover:text-blue-600 hover:underline">{l.title}</Link>
                                                                {hasIssue && <span title="Payment integrity issue" className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />}
                                                            </div>
                                                            <p className="text-[10px] text-slate-400 mt-0.5">{l.location || l.city || 'No location'}</p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="py-3.5 px-5">
                                                    <ListingPaymentCell listing={l} serviceRequestMap={srMap} />
                                                </td>

                                                <td className="py-3.5 px-5">
                                                    <div className="relative">
                                                        <select
                                                            disabled={updatingId === l.id}
                                                            value={l.status}
                                                            onChange={e => handleStatusChange(l.id, e.target.value)}
                                                            className={`appearance-none pl-3 pr-6 py-1 rounded text-[10px] font-bold uppercase tracking-wide border cursor-pointer focus:outline-none focus:ring-1 focus:ring-slate-400 ${getStatusColor(l.status)} ${updatingId === l.id ? 'opacity-50' : ''}`}
                                                        >
                                                            <option value="Active">Active</option>
                                                            <option value="Sold">Sold</option>
                                                            <option value="Rented">Rented</option>
                                                            <option value="Inactive">Inactive</option>
                                                        </select>
                                                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-1 text-slate-500">
                                                            <svg className="fill-current h-3 w-3" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.586 5.757 6.343 4.343 7.757z" /></svg>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="py-3.5 px-5 text-right">
                                                    <div className="flex justify-end items-center gap-2">
                                                        {(l.status === 'Sold' || l.status === 'Rented') && (
                                                            <span className="text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded text-[10px]">Paid</span>
                                                        )}
                                                        <button
                                                            onClick={() => { setSelectedProperty(l); setIsPropertyDetailsOpen(true); }}
                                                            className="text-slate-400 hover:text-blue-600 transition-colors"
                                                            title={hasIssue ? 'View Details — Payment Issue Detected' : 'View Details'}
                                                        >
                                                            <FiExternalLink size={14} className={hasIssue ? 'text-rose-400' : ''} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    }) : (
                                        <tr><td colSpan="4" className="py-12 text-center text-slate-400 text-xs italic">No properties uploaded yet.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Right Column */}
                <div className="space-y-8">
                    {/* Earnings Card */}
                    <div className="bg-slate-900 rounded-2xl shadow-xl p-6 text-white relative overflow-hidden group">
                        <div className="absolute -right-6 -top-6 w-32 h-32 bg-indigo-500/20 rounded-full blur-3xl" />
                        <div className="absolute top-0 right-0 p-6 opacity-10"><FiDollarSign size={80} /></div>
                        <div className="relative z-10">
                            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Earnings</h3>
                            <div className="flex items-baseline gap-1 mb-6">
                                <span className="text-lg font-medium text-slate-300">RWF</span>
                                <span className="text-4xl font-black tracking-tighter">
                                    {commissions.filter(c => c.status === 'Paid').reduce((a, c) => a + (c.amount || 0), 0).toLocaleString()}
                                </span>
                            </div>
                            <div className="space-y-3">
                                {[
                                    { label: 'Paid Out', filter: 'Paid', icon: FiCheckCircle, color: 'emerald' },
                                    { label: 'Pending', filter: 'Pending', icon: FiClock, color: 'amber' },
                                ].map(({ label, filter, icon: Icon, color }) => (
                                    <div key={label} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10">
                                        <div className="flex items-center gap-2">
                                            <div className={`p-1.5 bg-${color}-500/20 rounded-lg text-${color}-400`}><Icon size={14} /></div>
                                            <span className="text-xs font-bold text-slate-300">{label}</span>
                                        </div>
                                        <span className="text-sm font-bold text-white">
                                            {commissions.filter(c => c.status === filter).reduce((a, c) => a + (c.amount || 0), 0).toLocaleString()}
                                        </span>
                                    </div>
                                ))}
                            </div>
                            <Link to="/dashboard/trainer/events" className="w-full mt-6 block text-center py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors shadow-lg shadow-indigo-900/40">
                                View Full Statement
                            </Link>
                        </div>
                    </div>
                    {/* Tasks */}
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Priority Tasks</h3>
                            <button onClick={() => setIsAddTaskModalOpen(true)} className="text-slate-400 hover:text-slate-600"><FiPlus size={16} /></button>
                        </div>
                        <div className="space-y-3">
                            {tasks.length > 0 ? tasks.slice(0, 5).map((task, i) => (
                                <div key={task.id || i} className="flex gap-3 p-3 rounded-xl border border-slate-100 hover:border-slate-300 hover:bg-slate-50 transition-all cursor-pointer group">
                                    <div className={`w-1 rounded-full shrink-0 ${task.is_urgent ? 'bg-rose-500' : 'bg-blue-500'}`} />
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start">
                                            <p className="text-xs font-bold text-slate-800">{task.title}</p>
                                            <span className="text-[9px] font-bold text-slate-400 uppercase bg-slate-100 px-1.5 py-0.5 rounded">
                                                {task.due_date ? new Date(task.due_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'ASAP'}
                                            </span>
                                        </div>
                                        <p className="text-[10px] text-slate-500 mt-1 line-clamp-1">{task.description || 'No description'}</p>
                                    </div>
                                </div>
                            )) : (
                                <div className="py-8 text-center text-slate-400 text-[10px] font-bold uppercase tracking-widest italic">No pending tasks</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <CreateListingModal
                isOpen={isUploadModalOpen}
                onClose={() => setIsUploadModalOpen(false)}
                onSuccess={fetchData}
            />
            {/* Onboard Owner Modal */}
            <CreateUserModal
                isOpen={isUserModalOpen}
                onClose={() => setIsUserModalOpen(false)}
                onSuccess={fetchData}
                initialRole="seller"
            />
            {/* Onboard Agent Modal */}
            <CreateUserModal
                isOpen={isOnboardAgentOpen}
                onClose={() => setIsOnboardAgentOpen(false)}
                onSuccess={fetchData}
                initialRole="agent"
                trainerId={user?.id}
            />
            <AddLeadModal
                isOpen={isAddLeadModalOpen}
                onClose={() => setIsAddLeadModalOpen(false)}
                onSuccess={fetchData}
            />
            <AddTaskModal
                isOpen={isAddTaskModalOpen}
                onClose={() => setIsAddTaskModalOpen(false)}
                onSuccess={fetchData}
            />
            <PropertyDetailsModal
                isOpen={isPropertyDetailsOpen}
                onClose={() => { setIsPropertyDetailsOpen(false); setSelectedProperty(null); }}
                property={selectedProperty}
                onStatusChange={handleStatusChange}
            />
        </div>
    );
}
