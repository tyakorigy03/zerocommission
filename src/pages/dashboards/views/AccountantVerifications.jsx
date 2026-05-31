import React, { useState, useEffect } from 'react';
import { FiCheckCircle, FiFileText, FiDownload, FiXCircle, FiEye, FiClock, FiUploadCloud, FiLoader } from 'react-icons/fi';
import { supabase } from '../../../lib/supabase';
import { useUser } from '../../../context/UserContext';
import { uploadImageToCloudinary } from '../../../services/cloudinaryService';

const AccountantVerifications = () => {
    const [serviceRequests, setServiceRequests] = useState([]);
    const [services, setServices] = useState([]);
    const [profiles, setProfiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useUser();
    const [filter, setFilter] = useState('Pending');
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [newProofUrl, setNewProofUrl] = useState(null);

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

    // Filter requests
    const filteredRequests = (serviceRequests || []).filter(r =>
        filter === 'All' ? true : r.status === filter
    );

    const [successMsg, setSuccessMsg] = useState('');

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
            setSuccessMsg(`Request #${String(id).slice(0, 8)} has been ${status.toLowerCase()} successfully.`);
            setSelectedRequest(null);
            setNewProofUrl(null);

            // Auto hide message
            setTimeout(() => setSuccessMsg(''), 4000);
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

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight text-center sm:text-left">Payment Verifications</h1>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider text-center sm:text-left">Verify manual payments and transaction proofs</p>
                </div>

                <div className="flex bg-slate-100 p-1 rounded-xl self-center">
                    {['Pending', 'Approved', 'Rejected', 'All'].map(s => (
                        <button
                            key={s}
                            onClick={() => setFilter(s)}
                            className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all ${filter === s ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            {/* Success Message */}
            {successMsg && (
                <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex items-center gap-3 animate-in slide-in-from-top-4 duration-300">
                    <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                        <FiCheckCircle size={16} />
                    </div>
                    <p className="text-sm font-bold text-emerald-800 tracking-tight">{successMsg}</p>
                    <button onClick={() => setSuccessMsg('')} className="ml-auto text-emerald-400 hover:text-emerald-600 transition-colors">
                        <FiXCircle size={18} />
                    </button>
                </div>
            )}

            {/* Table */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-[0_0_25px_rgba(0,0,0,0.04)] overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[800px]">
                        <thead>
                            <tr className="bg-slate-950 text-white border-b border-slate-800">
                                <th className="py-4 px-6 text-[10px] font-black uppercase tracking-[0.16em]">Request ID</th>
                                <th className="py-4 px-4 text-[10px] font-black uppercase tracking-[0.16em]">Service Type</th>
                                <th className="py-4 px-4 text-[10px] font-black uppercase tracking-[0.16em]">User</th>
                                <th className="py-4 px-4 text-[10px] font-black uppercase tracking-[0.16em]">Status</th>
                                <th className="py-4 px-4 text-[10px] font-black uppercase tracking-[0.16em]">Date</th>
                                <th className="py-4 px-6 text-[10px] font-black uppercase tracking-[0.16em] text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-slate-600 text-xs font-medium divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="py-12 text-center text-slate-400 font-bold uppercase tracking-widest text-[10px]">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <div className="w-6 h-6 border-2 border-slate-200 border-t-slate-900 rounded-full animate-spin"></div>
                                            <span>Loading requests...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan="6" className="py-12 text-center text-rose-500 font-bold uppercase tracking-widest text-[10px]">Error: {error}</td>
                                </tr>
                            ) : filteredRequests.length > 0 ? filteredRequests.map((item, index) => (
                                <tr key={index} className="hover:bg-slate-50 transition-colors group">
                                    <td className="py-4 px-6 font-mono font-bold text-slate-400">#{String(item.id).slice(0, 8)}</td>
                                    <td className="py-4 px-4">
                                        <div className="flex flex-col">
                                            <span className="text-slate-900 font-black tracking-tight">{getServiceName(item.service_id)}</span>
                                            {item.listing_id && <span className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">Listing ID: {String(item.listing_id).slice(0, 8)}</span>}
                                        </div>
                                    </td>
                                    <td className="py-4 px-4">
                                        <p className="font-bold text-slate-900">{getUserName(item.user_id)}</p>
                                    </td>
                                    <td className="py-4 px-4">
                                        <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider border ${item.status === 'Approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                            item.status === 'Pending' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                                'bg-rose-50 text-rose-700 border-rose-100'
                                            }`}>
                                            {item.status === 'Approved' ? <FiCheckCircle size={10} /> : item.status === 'Pending' ? <FiClock size={10} /> : <FiXCircle size={10} />}
                                            {item.status}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4 text-slate-400 font-bold">
                                        {item.created_at ? new Date(item.created_at).toLocaleDateString() : 'N/A'}
                                    </td>
                                    <td className="py-4 px-6 text-right">
                                        <button
                                            onClick={() => setSelectedRequest(item)}
                                            className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-slate-500 hover:text-slate-900 transition-colors bg-slate-100/50 hover:bg-slate-100 px-3 py-1.5 rounded-lg"
                                        >
                                            Review <FiEye size={12} />
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="6" className="py-12 text-center text-slate-400 font-bold uppercase tracking-widest text-[10px]">No verification requests found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Review */}
            {selectedRequest && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
                    <div className="bg-white max-h-[80vh] flex flex-col  rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="px-6 py-5 bg-slate-950 text-white flex justify-between items-center">
                            <h2 className="text-sm font-black uppercase tracking-widest">Review Verification</h2>
                            <button onClick={() => { setSelectedRequest(null); setNewProofUrl(null); }}><FiXCircle size={20} /></button>
                        </div>
                        <div className="p-6 flex-1 overflow-y-auto space-y-4 text-center">
                            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400 mb-2">
                                <FiFileText size={32} />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-slate-900 tracking-tight">{getServiceName(selectedRequest.service_id)}</h3>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Review & Upload Proof</p>
                            </div>

                            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 text-left space-y-4">
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">User Details</p>
                                    <p className="text-sm font-bold text-slate-900">{getUserName(selectedRequest.user_id)}</p>
                                </div>

                                {/* Existing Proof if any */}
                                {selectedRequest.payment_proof_meta && (
                                    <div className="pt-4 border-t border-slate-200">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                                            Original Proof Reference
                                        </p>

                                        <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2">
                                            {typeof selectedRequest.payment_proof_meta === "object" ? (
                                                Object.entries(selectedRequest.payment_proof_meta).map(([key, value]) => (
                                                    <div
                                                        key={key}
                                                        className="flex items-center justify-between text-xs"
                                                    >
                                                        <span className="font-semibold text-slate-500 capitalize">
                                                            {key.replace(/_/g, " ")}
                                                        </span>

                                                        <span className="font-bold text-slate-700 flex items-center gap-1">
                                                            {typeof value === "boolean" ? (
                                                                value ? (
                                                                    <span className="text-green-600 flex items-center gap-1">
                                                                        ✓ <span>True</span>
                                                                    </span>
                                                                ) : (
                                                                    <span className="text-red-500">False</span>
                                                                )
                                                            ) : (
                                                                value?.toString()
                                                            )}
                                                        </span>
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-xs font-mono text-slate-600 break-all">
                                                    {selectedRequest.payment_proof_meta}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}


                                {/* Accountant Upload Section */}
                                <div className="pt-2 border-t border-slate-200">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Accountant Verification Proof</p>
                                    <div className="relative group">
                                        <input
                                            type="file"
                                            onChange={handleFileUpload}
                                            className="hidden"
                                            id="accountant-proof-upload"
                                            accept="image/*,.pdf"
                                        />
                                        <label
                                            htmlFor="accountant-proof-upload"
                                            className={`flex flex-col items-center justify-center gap-2 p-6 rounded-2xl border-2 border-dashed transition-all cursor-pointer bg-white
                                                ${newProofUrl ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'}`}
                                        >
                                            {uploading ? (
                                                <FiLoader className="animate-spin text-indigo-500" size={24} />
                                            ) : newProofUrl ? (
                                                <>
                                                    <FiCheckCircle className="text-emerald-500" size={24} />
                                                    <p className="text-[10px] font-black text-emerald-700 uppercase tracking-[0.14em]">Proof Uploaded Successfully</p>
                                                    <img src={newProofUrl} alt="New Proof" className="w-full h-32 object-contain rounded-xl mt-2" />
                                                </>
                                            ) : (
                                                <>
                                                    <FiUploadCloud className="text-slate-400 group-hover:text-indigo-500" size={24} />
                                                    <p className="text-[10px] font-black text-slate-500 group-hover:text-indigo-700 uppercase tracking-[0.14em]">Upload Final Receipt/Proof</p>
                                                    <p className="text-[9px] text-slate-400">PDF, PNG or JPG supported</p>
                                                </>
                                            )}
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="px-6 py-5 bg-slate-50 flex gap-3">
                            <button
                                onClick={() => handleVerifyValue(selectedRequest.id, 'Rejected')}
                                className="flex-1 py-3 bg-white border border-rose-200 text-rose-600 text-[10px] font-black uppercase tracking-wider rounded-xl hover:bg-rose-50 transition-all active:scale-95"
                            >
                                Reject Payment
                            </button>
                            <button
                                onClick={() => handleVerifyValue(selectedRequest.id, 'Approved')}
                                className="flex-1 py-3 bg-slate-900 text-white text-[10px] font-black uppercase tracking-wider rounded-xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={uploading}
                            >
                                Verify & Approve
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AccountantVerifications;


