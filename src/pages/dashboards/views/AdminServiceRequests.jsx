import React, { useState, useEffect } from 'react';
import { 
    FiCheckCircle, 
    FiFileText, 
    FiXCircle, 
    FiEye, 
    FiClock, 
    FiUploadCloud, 
    FiLoader,
    FiActivity,
    FiMapPin,
    FiUser,
    FiSearch,
    FiFilter,
    FiArrowRight
} from 'react-icons/fi';
import { supabase } from '../../../lib/supabase';
import { useUser } from '../../../context/UserContext';
import { uploadImageToCloudinary } from '../../../services/cloudinaryService';

export default function AdminServiceRequests() {
    const [serviceRequests, setServiceRequests] = useState([]);
    const [services, setServices] = useState([]);
    const [profiles, setProfiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useUser();
    const [filter, setFilter] = useState('Pending'); // 'Pending', 'Approved', 'Rejected', 'All'
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [newProofUrl, setNewProofUrl] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchVerificationData();
    }, []);

    async function fetchVerificationData() {
        try {
            setLoading(true);
            const [requestsRes, servicesRes, profilesRes] = await Promise.all([
                supabase.from('service_requests').select('*').order('created_at', { ascending: false }),
                supabase.from('services').select('*'),
                supabase.from('profiles').select('*')
            ]);

            if (requestsRes.error) throw requestsRes.error;
            if (servicesRes.error) throw servicesRes.error;
            if (profilesRes.error) throw profilesRes.error;

            setServiceRequests(requestsRes.data || []);
            setServices(servicesRes.data || []);
            setProfiles(profilesRes.data || []);
        } catch (err) {
            console.error('Error fetching verification data:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    const filteredRequests = (serviceRequests || []).filter(r => {
        const matchesFilter = filter === 'All' ? true : r.status === filter;
        const matchesSearch = searchTerm === '' || 
            String(r.id).toLowerCase().includes(searchTerm.toLowerCase()) ||
            getServiceName(r.service_id).toLowerCase().includes(searchTerm.toLowerCase()) ||
            getUserName(r.user_id).toLowerCase().includes(searchTerm.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const handleVerifyValue = async (id, status) => {
        try {
            const proofMeta = newProofUrl ? {
                url: newProofUrl,
                verified_at: new Date().toISOString(),
                verified_by: user?.full_name || user?.email,
                overridden: !!selectedRequest?.payment_proof_meta
            } : selectedRequest?.payment_proof_meta;

            const { error } = await supabase
                .from('service_requests')
                .update({
                    status,
                    verified_by_id: user?.id,
                    payment_proof_meta: proofMeta,
                    verified_at: new Date().toISOString()
                })
                .eq('id', id);

            if (error) throw error;

            setServiceRequests(prev => prev.map(r => r.id === id ? { ...r, status, payment_proof_meta: proofMeta } : r));
            setSelectedRequest(null);
            setNewProofUrl(null);
        } catch (error) {
            console.error("Verification failed", error);
            alert("Verification failed: " + error.message);
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        try {
            const url = await uploadImageToCloudinary(file);
            setNewProofUrl(url);
        } catch (err) {
            alert("Upload failed: " + err.message);
        } finally {
            setUploading(false);
        }
    };

    const getServiceName = (id) => services.find(s => s.id === id)?.name || "Unknown Service";
    const getUserName = (id) => profiles.find(p => p.id === id)?.full_name || profiles.find(p => p.id === id)?.email || "Unknown User";

    const getStatusStyles = (status) => {
        const styles = {
            Approved: "bg-emerald-50 text-emerald-700 border-emerald-100",
            Pending: "bg-amber-50 text-amber-700 border-amber-100",
            Rejected: "bg-rose-50 text-rose-700 border-rose-100",
            default: "bg-slate-50 text-slate-700 border-slate-100"
        };
        return styles[status] || styles.default;
    };

    return (
        <div className="space-y-6 sm:space-y-8">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h1 className="text-2xl font-black text-slate-950 tracking-tight">Service Requests</h1>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Lifecycle Management & Payment Oversight</p>
                </div>

                <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-2xl">
                    {['Pending', 'Approved', 'Rejected', 'All'].map(s => (
                        <button
                            key={s}
                            onClick={() => setFilter(s)}
                            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filter === s ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            {/* Metrics Quick View */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: "Pending Signals", value: (serviceRequests || []).filter(r => r.status === 'Pending').length, icon: FiClock, color: "text-amber-500", bg: "bg-amber-50" },
                    { label: "Approved Entry", value: (serviceRequests || []).filter(r => r.status === 'Approved').length, icon: FiCheckCircle, color: "text-emerald-500", bg: "bg-emerald-50" },
                    { label: "Total Requests", value: serviceRequests.length, icon: FiActivity, color: "text-slate-400", bg: "bg-slate-50" },
                    { label: "Search Index", value: filteredRequests.length, icon: FiFilter, color: "text-indigo-400", bg: "bg-indigo-50" },
                ].map((m, i) => (
                    <div key={i} className="bg-white border border-slate-200/60 p-5 rounded-[1.5rem] shadow-sm flex items-center gap-4 group hover:border-slate-300 transition-all">
                        <div className={`w-12 h-12 rounded-2xl ${m.bg} ${m.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                            <m.icon size={20} />
                        </div>
                        <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{m.label}</p>
                            <p className="text-xl font-black text-slate-900 tracking-tight">{m.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input 
                        type="text" 
                        placeholder="SEARCH REGISTRY (ID, SERVICE, USER)..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-slate-900/5 transition-all shadow-sm"
                    />
                </div>
            </div>

            {/* Registry Table */}
            <div className="bg-white border border-slate-200 rounded-[2rem] shadow-[0_4px_30px_rgba(0,0,0,0.03)] overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[900px]">
                        <thead>
                            <tr className="bg-slate-950 text-white">
                                <th className="py-2 px-3 text-[10px] font-black uppercase tracking-[0.2em]">Request ID</th>
                                <th className="py-2 px-3 text-[10px] font-black uppercase tracking-[0.2em]">Domain Service</th>
                                <th className="py-2 px-3 text-[10px] font-black uppercase tracking-[0.2em]">Subject Profile</th>
                                <th className="py-2 px-3 text-[10px] font-black uppercase tracking-[0.2em]">Signal</th>
                                <th className="py-2 px-3 text-[10px] font-black uppercase tracking-[0.2em]">Timestamp</th>
                                <th className="py-2 px-3 text-right text-[10px] font-black uppercase tracking-[0.2em] w-10">Execution</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="py-20 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <FiLoader className="animate-spin text-slate-400" size={24} />
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Compiling Registry Data...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredRequests.length > 0 ? filteredRequests.map((item, index) => (
                                <tr key={index} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="py-3 px-3">
                                        <span className="font-mono font-black text-slate-400 text-[11px]">#{String(item.id).slice(0, 8)}</span>
                                    </td>
                                    <td className="py-3 px-3">
                                        <div className="flex flex-col">
                                            <span className="text-slate-900 font-black tracking-tight text-sm">{getServiceName(item.service_id)}</span>
                                            {item.listing_id && (
                                                <span className="text-[9px] font-bold text-slate-400 uppercase mt-0.5 tracking-wider">Object Ref: {String(item.listing_id).slice(0, 8)}</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="py-3 px-3">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 font-black text-xs shrink-0">
                                                {getUserName(item.user_id).charAt(0).toUpperCase()}
                                            </div>
                                            <span className="text-slate-700 font-bold text-xs truncate max-w-[120px]">{getUserName(item.user_id)}</span>
                                        </div>
                                    </td>
                                    <td className="py-3 px-3">
                                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest border ${getStatusStyles(item.status)}`}>
                                            <div className={`w-1.5 h-1.5 rounded-full ${item.status === 'Approved' ? 'bg-emerald-500' : item.status === 'Pending' ? 'bg-amber-500' : 'bg-rose-500'}`} />
                                            {item.status}
                                        </span>
                                    </td>
                                    <td className="py-3 px-3">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                                            {item.created_at ? new Date(item.created_at).toLocaleDateString() : 'N/A'}
                                        </span>
                                    </td>
                                    <td className="py-3 px-3 text-right">
                                        <button 
                                            onClick={() => setSelectedRequest(item)}
                                            className="px-3 py-1.5 bg-slate-50 text-slate-600 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all active:scale-95 group/btn"
                                        >
                                            Inspect <FiArrowRight className="inline-block ml-0.5 group-hover/btn:translate-x-0.5 transition-transform" />
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="6" className="py-20 text-center">
                                        <FiActivity className="mx-auto text-slate-200 mb-4" size={40} />
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Zero Signal Match in Current Frame</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Review Modal */}
            {selectedRequest && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-[2.5rem] w-full max-w-lg shadow-[0_30px_100px_rgba(0,0,0,0.25)] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="px-8 py-6 bg-slate-950 text-white flex justify-between items-center border-b border-white/5">
                            <div>
                                <h2 className="text-xs font-black uppercase tracking-[0.2em]">Registry Inspection</h2>
                                <p className="text-[9px] font-bold text-white/40 uppercase tracking-widest mt-1">Authorized Access Only</p>
                            </div>
                            <button 
                                onClick={() => { setSelectedRequest(null); setNewProofUrl(null); }}
                                className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
                            >
                                <FiXCircle size={20} />
                            </button>
                        </div>
                        
                        <div className="p-8 space-y-8">
                            {/* Entity Info */}
                            <div className="flex items-start gap-5">
                                <div className="p-4 bg-slate-50 text-slate-900 rounded-2xl">
                                    <FiFileText size={24} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-slate-900 tracking-tight">{getServiceName(selectedRequest.service_id)}</h3>
                                    <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mt-1">Operational ID: #{String(selectedRequest.id).slice(0, 8)}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Origin Subject</p>
                                    <p className="text-xs font-black text-slate-900 truncate">{getUserName(selectedRequest.user_id)}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Entry Signal</p>
                                    <p className="text-xs font-black text-slate-900">{selectedRequest.status} ACTIVE</p>
                                </div>
                            </div>

                            {/* Proof Handling */}
                            <div className="space-y-4">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Financial Evidence Protocol</p>
                                
                                <div className="relative group">
                                    <input 
                                        type="file" 
                                        onChange={handleFileUpload} 
                                        className="hidden" 
                                        id="admin-proof-upload"
                                        accept="image/*,.pdf"
                                    />
                                    <label 
                                        htmlFor="admin-proof-upload"
                                        className={`flex flex-col items-center justify-center gap-3 p-10 rounded-3xl border-2 border-dashed transition-all cursor-pointer bg-slate-50/50
                                            ${newProofUrl ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200 hover:border-slate-900 hover:bg-slate-50'}`}
                                    >
                                        {uploading ? (
                                            <FiLoader className="animate-spin text-slate-900" size={32} />
                                        ) : newProofUrl ? (
                                            <>
                                                <FiCheckCircle className="text-emerald-500" size={32} />
                                                <p className="text-[10px] font-black text-emerald-800 uppercase tracking-widest">Signal Verified</p>
                                                <img src={newProofUrl} className="w-full h-24 object-contain rounded-xl mt-2 border border-emerald-100" />
                                            </>
                                        ) : (
                                            <>
                                                <FiUploadCloud className="text-slate-300 group-hover:text-slate-900" size={32} />
                                                <div className="text-center">
                                                    <p className="text-[10px] font-black text-slate-500 group-hover:text-slate-900 uppercase tracking-widest">Upload Digital Receipt</p>
                                                    <p className="text-[8px] text-slate-400 mt-1 uppercase">Valid Assets: JPG, PNG, PDF</p>
                                                </div>
                                            </>
                                        )}
                                    </label>
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4 border-t border-slate-100">
                                <button
                                    onClick={() => handleVerifyValue(selectedRequest.id, 'Rejected')}
                                    className="flex-1 py-4 bg-white border border-rose-200 text-rose-600 text-[10px] font-black uppercase tracking-widest rounded-2xl hover:bg-rose-50 transition-all active:scale-95"
                                >
                                    Void Signal
                                </button>
                                <button
                                    onClick={() => handleVerifyValue(selectedRequest.id, 'Approved')}
                                    className="flex-1 py-4 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl hover:bg-slate-800 transition-all shadow-xl shadow-slate-950/20 active:scale-95 disabled:opacity-50"
                                    disabled={uploading}
                                >
                                    Authorize Entry
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
