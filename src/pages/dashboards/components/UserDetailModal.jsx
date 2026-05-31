import React, { useState, useEffect } from 'react';
import { Modal } from './DashboardComponents';
import { 
    FiMail, FiPhone, FiMapPin, FiCalendar, 
    FiShield, FiUser, FiSend, FiEdit2, 
    FiShieldOff, FiTrash2, FiUserCheck,
    FiHome, FiBriefcase, FiUserPlus, FiUsers
} from 'react-icons/fi';
import { supabase } from '../../../lib/supabase';
import CreateUserModal from './CreateUserModal';

export default function UserDetailModal({ 
    isOpen, 
    onClose, 
    user, 
    onResendInvite, 
    onEdit, 
    onToggleSuspension, 
    onDelete 
}) {
    const [managedData, setManagedData] = useState({
        listingsCount: 0,
        ownersCount: 0,
        trainees: [],
        loading: false
    });
    const [isOnboardModalOpen, setIsOnboardModalOpen] = useState(false);

    useEffect(() => {
        if (isOpen && user && user.role === 'trainer') {
            fetchTrainerData();
        }
    }, [isOpen, user?.id]);

    async function fetchTrainerData() {
        try {
            setManagedData(prev => ({ ...prev, loading: true }));
            
            // 1. Fetch Listings Count
            const { count: listingsCount, error: listingsError } = await supabase
                .from('listings')
                .select('*', { count: 'exact', head: true })
                .or(`agent_id.eq.${user.id},created_by_id.eq.${user.id}`);
            
            if (listingsError) throw listingsError;

            // 2. Fetch Owners Count (created by this trainer)
            const { count: ownersCount, error: ownersError } = await supabase
                .from('profiles')
                .select('*', { count: 'exact', head: true })
                .eq('created_by_id', user.id)
                .eq('role', 'seller');
            
            if (ownersError) throw ownersError;

            // 3. Fetch Trainees
            const { data: trainees, error: traineesError } = await supabase
                .from('profiles')
                .select('*')
                .eq('trainer_id', user.id);
            
            if (traineesError) throw traineesError;

            setManagedData({
                listingsCount: listingsCount || 0,
                ownersCount: ownersCount || 0,
                trainees: trainees || [],
                loading: false
            });
        } catch (err) {
            console.error('Error fetching trainer data:', err);
            setManagedData(prev => ({ ...prev, loading: false }));
        }
    }

    if (!user) return null;

    const isSuspended = user.status === 'suspended';

    return (
        <Modal 
            isOpen={isOpen} 
            onClose={onClose} 
            title="User Profile Detail"
            size="md"
        >
            <div className="p-6">
                {/* Header Profile Section */}
                <div className="flex items-center gap-5 mb-8">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-slate-600 font-black text-3xl shadow-sm border-2 border-white overflow-hidden shrink-0">
                        {user.avatar_url ? (
                            <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                            (user.full_name || user.email || 'U').charAt(0).toUpperCase()
                        )}
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-xl font-black text-slate-900 tracking-tight">
                                {user.full_name || 'Unknown User'}
                            </h2>
                            {isSuspended && (
                                <span className="bg-rose-100 text-rose-600 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter shadow-sm border border-rose-200/50">
                                    Suspended
                                </span>
                            )}
                        </div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
                            {user.role || 'Standard User'}
                        </p>
                    </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-1 gap-4 bg-slate-50/50 rounded-2xl border border-slate-100 p-5 mb-8">
                    <div className="flex items-center gap-4">
                        <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 shadow-sm">
                            <FiMail size={16} />
                        </div>
                        <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Email Address</p>
                            <p className="text-sm font-bold text-slate-700">{user.email}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 shadow-sm">
                            <FiPhone size={16} />
                        </div>
                        <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Phone Number</p>
                            <p className="text-sm font-bold text-slate-700">{user.phone || 'Not provided'}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 shadow-sm">
                            <FiMapPin size={16} />
                        </div>
                        <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Location</p>
                            <p className="text-sm font-bold text-slate-700">{user.location || 'Not provided'}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 shadow-sm">
                            <FiCalendar size={16} />
                        </div>
                        <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Joined On</p>
                            <p className="text-sm font-bold text-slate-700">
                                {user.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { 
                                    month: 'long', 
                                    day: 'numeric', 
                                    year: 'numeric' 
                                }) : 'N/A'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Trainer Specific Sections */}
                {user.role === 'trainer' && (
                    <div className="mt-8 space-y-6 animate-fade-in">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Trainer Performance</h3>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                        <FiHome size={14} />
                                    </div>
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-tight">Managed Properties</span>
                                </div>
                                <p className="text-xl font-black text-slate-900">{managedData.listingsCount}</p>
                            </div>
                            <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="p-2 bg-orange-50 text-orange-600 rounded-lg">
                                        <FiBriefcase size={14} />
                                    </div>
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-tight">Registered Owners</span>
                                </div>
                                <p className="text-xl font-black text-slate-900">{managedData.ownersCount}</p>
                            </div>
                        </div>

                        {/* Trainees List */}
                        <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 shadow-xl overflow-hidden relative">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500 blur-[80px] opacity-10"></div>
                            <div className="relative z-10">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2">
                                        <FiUsers className="text-blue-400" size={16} />
                                        <h4 className="text-[11px] font-black text-white uppercase tracking-wider">My Trainees ({managedData.trainees.length})</h4>
                                    </div>
                                    <button 
                                        onClick={() => setIsOnboardModalOpen(true)}
                                        className="text-[9px] font-black text-blue-400 hover:text-blue-300 uppercase tracking-widest flex items-center gap-1 transition-colors"
                                    >
                                        <FiUserPlus size={12} /> Onboard New
                                    </button>
                                </div>

                                <div className="space-y-2 max-h-[150px] overflow-y-auto pr-2 custom-scrollbar">
                                    {managedData.trainees.length > 0 ? managedData.trainees.map((t, i) => (
                                        <div key={i} className="flex items-center justify-between p-2.5 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-colors">
                                            <div className="flex items-center gap-2">
                                                <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-[10px] font-black text-slate-400 border border-white/5">
                                                    {(t.full_name || t.email).charAt(0).toUpperCase()}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-[11px] font-bold text-white truncate">{t.full_name || 'New Trainee'}</p>
                                                    <p className="text-[9px] text-slate-500 truncate">{t.email}</p>
                                                </div>
                                            </div>
                                            <span className="px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-400 text-[8px] font-bold uppercase tracking-tight border border-blue-500/20">Agent</span>
                                        </div>
                                    )) : (
                                        <div className="py-6 text-center">
                                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">No trainees assigned</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Actions Section */}
                <div className="mt-8">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Administrative Actions</h3>
                    <div className="grid grid-cols-2 gap-3">
                        <button 
                            onClick={() => { onResendInvite(user); onClose(); }}
                            className="flex items-center justify-center gap-2 p-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl border border-indigo-100 transition-all group"
                        >
                            <FiSend size={14} className="group-hover:translate-x-0.5 transition-transform" />
                            <span className="text-[11px] font-black uppercase tracking-tight">Resend Invite</span>
                        </button>
                        
                        <button 
                            onClick={() => { onEdit(user); onClose(); }}
                            className="flex items-center justify-center gap-2 p-3 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl border border-slate-200/60 transition-all"
                        >
                            <FiEdit2 size={14} />
                            <span className="text-[11px] font-black uppercase tracking-tight">Edit Profile</span>
                        </button>

                        <button 
                            onClick={() => { onToggleSuspension(user); onClose(); }}
                            className={`flex items-center justify-center gap-2 p-3 rounded-xl border transition-all ${
                                isSuspended 
                                ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-100' 
                                : 'bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-100'
                            }`}
                        >
                            {isSuspended ? <FiUserCheck size={14} /> : <FiShieldOff size={14} />}
                            <span className="text-[11px] font-black uppercase tracking-tight">
                                {isSuspended ? 'Restore' : 'Revoke'} Access
                            </span>
                        </button>

                        {user.role === 'trainer' ? (
                            <button 
                                onClick={() => setIsOnboardModalOpen(true)}
                                className="flex items-center justify-center gap-2 p-3 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl border border-blue-100 transition-all"
                            >
                                <FiUserPlus size={14} />
                                <span className="text-[11px] font-black uppercase tracking-tight">Onboard Agent</span>
                            </button>
                        ) : (
                            <button 
                                onClick={() => { onDelete(user); onClose(); }}
                                className="flex items-center justify-center gap-2 p-3 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl border border-rose-100 transition-all"
                            >
                                <FiTrash2 size={14} />
                                <span className="text-[11px] font-black uppercase tracking-tight">Delete User</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>
            
            <CreateUserModal 
                isOpen={isOnboardModalOpen}
                onClose={() => setIsOnboardModalOpen(false)}
                onSuccess={() => {
                    fetchTrainerData();
                }}
                initialRole="agent"
                trainerId={user.id}
            />
        </Modal>
    );
}
