import React, { useState, useEffect } from 'react';
import { supabase, supabaseAdmin } from '../../../lib/supabase';
import { sendInvitationEmail, generateTempPassword } from '../../../services/emailService';
import CreateUserModal from '../components/CreateUserModal';
import UserDetailModal from '../components/UserDetailModal';
import {
    FiUsers,
    FiUserCheck,
    FiBriefcase,
    FiUserPlus,
    FiSearch,
    FiFilter,
    FiMoreHorizontal,
    FiMail,
    FiMapPin,
    FiPhone,
    FiEdit2,
    FiTrash2,
    FiShieldOff,
    FiUserX,
    FiSend,
    FiUserCheck as FiUserRestore
} from 'react-icons/fi';

export default function AdminUsers() {
    const [profiles, setProfiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeMenu, setActiveMenu] = useState(null);
    const [userToEdit, setUserToEdit] = useState(null);
    const [selectedDetailUser, setSelectedDetailUser] = useState(null);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

    useEffect(() => {
        fetchProfiles();
    }, []);

    async function fetchProfiles() {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setProfiles(data || []);
        } catch (err) {
            console.error('Error fetching profiles:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    const handleEdit = (user) => {
        setUserToEdit(user);
        setIsModalOpen(true);
        setActiveMenu(null);
    };

    const handleDelete = async (user) => {
        if (!window.confirm(`Are you sure you want to delete ${user.full_name || user.email}? This action is irreversible.`)) return;

        try {
            if (!supabaseAdmin) throw new Error("Admin Client not initialized.");

            // 1. Delete from Auth
            const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(user.id);
            if (authError) throw authError;

            // 2. Delete from Profiles (Supabase often cascades, but let's be explicit if not)
            const { error: profileError } = await supabase
                .from('profiles')
                .delete()
                .eq('id', user.id);

            if (profileError) throw profileError;

            alert("User deleted successfully!");
            fetchProfiles();
        } catch (err) {
            alert("Delete failed: " + err.message);
        } finally {
            setActiveMenu(null);
        }
    };

    const handleToggleSuspension = async (user) => {
        const isSuspended = user.status === 'suspended';
        const action = isSuspended ? 'restore' : 'suspend';

        if (!window.confirm(`Are you sure you want to ${action} ${user.full_name}?`)) return;

        try {
            if (!supabaseAdmin) throw new Error("Admin Client not initialized.");

            // Update profile status
            const newStatus = isSuspended ? 'active' : 'suspended';
            const { error: profileError } = await supabase
                .from('profiles')
                .update({ status: newStatus })
                .eq('id', user.id);

            if (profileError) throw profileError;

            // Update auth metadata for enforcement if needed
            const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(
                user.id,
                { user_metadata: { is_suspended: !isSuspended } }
            );

            if (authError) throw authError;

            alert(`User ${action}d successfully!`);
            fetchProfiles();
        } catch (err) {
            alert("Action failed: " + err.message);
        } finally {
            setActiveMenu(null);
        }
    };

    const handleResendInvite = async (user) => {
        if (!window.confirm(`Send a new invitation email to ${user.full_name || user.email}?`)) return;
        try {
            if (!supabaseAdmin) throw new Error("Admin Client not initialized.");

            // Generate a fresh password and reset it
            const newPassword = generateTempPassword();
            const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(
                user.id,
                { password: newPassword }
            );
            if (authError) throw authError;

            // Re-send the invitation email with the new credentials
            await sendInvitationEmail({
                toEmail: user.email,
                toName: user.full_name,
                role: user.role || 'User',
                tempPassword: newPassword,
                invitedBy: 'Platform Admin',
            });

            alert(`Invitation re-sent to ${user.email} with a new password.`);
        } catch (err) {
            alert('Resend failed: ' + err.message);
        } finally {
            setActiveMenu(null);
        }
    };

    // Stats
    const totalUsers = profiles?.length || 0;
    const agents = profiles?.filter(p => p.role === 'agent').length || 0;
    const trainers = profiles?.filter(p => p.role === 'trainer').length || 0;
    const sellers = profiles?.filter(p => p.role === 'seller' || !p.role).length || 0;

    const stats = [
        {
            label: "Total Users",
            value: totalUsers,
            icon: FiUsers,
            accent: "from-slate-500 to-slate-700",
            bg: "bg-white text-slate-700 border-slate-200/70"
        },
        {
            label: "Agents",
            value: agents,
            icon: FiBriefcase,
            accent: "from-blue-500 to-indigo-500",
            bg: "bg-blue-50 text-blue-700 border-blue-200/60"
        },
        {
            label: "Trainers",
            value: trainers,
            icon: FiUserCheck,
            accent: "from-orange-500 to-amber-500",
            bg: "bg-orange-50 text-orange-700 border-orange-200/60"
        },
        {
            label: "Sellers",
            value: sellers,
            icon: FiUserPlus,
            accent: "from-emerald-500 to-teal-500",
            bg: "bg-emerald-50 text-emerald-700 border-emerald-200/60"
        },
    ];

    return (
        <div className="space-y-5 sm:space-y-7">
            {/* HEADER */}
            <div className="flex flex-col gap-3 sm:gap-4 pb-4 sm:pb-5 border-b border-slate-200/70">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                    <div>
                        <h1 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
                            User Management
                        </h1>
                        <p className="text-[10px] sm:text-[11px] text-slate-500 mt-1 font-bold uppercase tracking-[0.18em]">
                            Manage platform users, roles and permissions
                        </p>
                    </div>

                    <button
                        onClick={() => {
                            setUserToEdit(null);
                            setIsModalOpen(true);
                        }}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-950 text-white text-[10px] sm:text-[11px] font-black uppercase tracking-[0.14em] shadow-[0_8px_25px_rgba(15,23,42,0.35)] hover:bg-slate-900 hover:shadow-[0_12px_30px_rgba(15,23,42,0.45)] active:scale-[0.98] transition-all duration-300 w-full sm:w-auto"
                    >
                        <FiUserPlus size={15} strokeWidth={2.5} />
                        Add User
                    </button>
                </div>
            </div>

            <CreateUserModal
                isOpen={isModalOpen}
                userToEdit={userToEdit}
                onClose={() => {
                    setIsModalOpen(false);
                    setUserToEdit(null);
                }}
                onSuccess={fetchProfiles}
            />

            {/* STATS GRID */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {stats.map((stat, i) => (
                    <div
                        key={i}
                        className="relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-3 sm:p-4 shadow-[0_0_25px_rgba(0,0,0,0.04)] hover:shadow-[0_0_40px_rgba(0,0,0,0.08)] transition-all duration-300 group"
                    >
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

            {/* MAIN TABLE */}
            <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_0_25px_rgba(0,0,0,0.04)]">
                <div className="px-4 sm:px-5 py-4 bg-slate-950 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h3 className="text-[12px] sm:text-sm font-black text-white tracking-tight uppercase">
                            Registered Users
                        </h3>
                        <p className="text-[9px] sm:text-[10px] text-slate-400 mt-1 font-bold uppercase tracking-[0.18em]">
                            Directory of all platform members
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="relative group">
                            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-slate-300 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search users..."
                                className="pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-bold text-white placeholder:text-slate-600 focus:outline-none focus:border-slate-700 transition-all w-full sm:w-64"
                            />
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto min-h-[400px]">
                    <table className="w-full sm:min-w-[800px] border-collapse">
                        <thead>
                            <tr className="bg-slate-950 border-b border-slate-800">
                                <th className="px-4 py-3 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap">User</th>
                                <th className="px-4 py-3 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap hidden sm:table-cell">Role</th>
                                <th className="px-4 py-3 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap hidden md:table-cell">Contact</th>
                                <th className="px-4 py-3 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap hidden lg:table-cell">Location</th>
                                <th className="px-4 py-3 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap hidden sm:table-cell">Joined</th>
                                <th className="px-4 py-3 text-right text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap w-10">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {(profiles || []).map((user, i) => (
                                <tr 
                                    key={user.id || i} 
                                    className="hover:bg-slate-50 transition-all duration-200 group cursor-pointer"
                                    onClick={() => {
                                        setSelectedDetailUser(user);
                                        setIsDetailModalOpen(true);
                                    }}
                                >
                                    <td className="px-4 py-4 align-middle">
                                        <div className="flex items-center gap-2 sm:gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-slate-600 font-black text-[10px] sm:text-xs shadow-sm overflow-hidden shrink-0">
                                                {user.avatar_url ? (
                                                    <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    (user.full_name || user.email || 'U').charAt(0).toUpperCase()
                                                )}
                                            </div>
                                            <div className="flex flex-col leading-tight min-w-0">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <p className="text-[11px] sm:text-[13px] font-black text-slate-950 truncate tracking-tight">
                                                        {user.full_name || 'Unknown Name'}
                                                    </p>
                                                    {user.status === 'suspended' && (
                                                        <span className="text-[7px] sm:text-[8px] font-bold bg-rose-100 text-rose-600 px-1 py-0.5 rounded-md uppercase shrink-0">Suspended</span>
                                                    )}
                                                </div>
                                                <p className="mt-0.5 text-[8px] sm:text-[10px] text-slate-400 font-mono tracking-wide truncate">
                                                    {user.email}
                                                </p>
                                                {/* Mobile-only Role Badge */}
                                                <div className="sm:hidden mt-2">
                                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-[0.12em] border shadow-sm ${user.role === 'agent' ? 'bg-blue-50 text-blue-700 border-blue-200/60' :
                                                        user.role === 'trainer' ? 'bg-orange-50 text-orange-700 border-orange-200/60' :
                                                            user.role === 'admin' ? 'bg-purple-50 text-purple-700 border-purple-200/60' :
                                                                'bg-slate-100 text-slate-600 border-slate-200/60'
                                                        }`}>
                                                        {user.role || 'User'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 align-middle hidden sm:table-cell whitespace-nowrap">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-[0.12em] border shadow-sm ${user.role === 'agent' ? 'bg-blue-50 text-blue-700 border-blue-200/60' :
                                            user.role === 'trainer' ? 'bg-orange-50 text-orange-700 border-orange-200/60' :
                                                user.role === 'admin' ? 'bg-purple-50 text-purple-700 border-purple-200/60' :
                                                    'bg-slate-100 text-slate-600 border-slate-200/60'
                                            }`}>
                                            {user.role || 'User'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4 align-middle hidden md:table-cell">
                                        <div className="flex flex-col gap-1">
                                            {user.phone && (
                                                <div className="flex items-center gap-1.5 text-slate-600">
                                                    <FiPhone size={10} />
                                                    <span className="text-[10px] font-bold">{user.phone}</span>
                                                </div>
                                            )}
                                            <div className="flex items-center gap-1.5 text-slate-600">
                                                <FiMail size={10} />
                                                <span className="text-[10px] font-bold truncate max-w-[150px]">{user.email}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 align-middle hidden lg:table-cell">
                                        <div className="flex items-center gap-1.5 text-slate-500">
                                            <FiMapPin size={10} />
                                            <span className="text-[10px] font-bold">{user.location || 'N/A'}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 align-middle hidden sm:table-cell">
                                        <span className="text-[10px] sm:text-[11px] font-bold text-slate-500 whitespace-nowrap">
                                            {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4 text-right align-middle relative">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setActiveMenu(activeMenu === user.id ? null : user.id);
                                            }}
                                            className={`transition-all p-2 rounded-lg ${activeMenu === user.id ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-200'}`}
                                        >
                                            <FiMoreHorizontal size={16} />
                                        </button>

                                        {/* DROPDOWN MENU */}
                                        {activeMenu === user.id && (
                                            <>
                                                <div
                                                    className="fixed inset-0 z-20"
                                                    onClick={() => setActiveMenu(null)}
                                                />
                                                <div className="absolute right-5 mt-2 w-48 bg-white rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.15)] border border-slate-100 z-30 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                                                    <div className="p-1">
                                                        <button
                                                            onClick={() => handleResendInvite(user)}
                                                            className="flex items-center gap-2 w-full px-3 py-2 text-[11px] font-bold text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                                        >
                                                            <FiSend size={14} />
                                                            Resend Invitation
                                                        </button>
                                                        <button
                                                            onClick={() => handleEdit(user)}
                                                            className="flex items-center gap-2 w-full px-3 py-2 text-[11px] font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors"
                                                        >
                                                            <FiEdit2 size={14} className="text-slate-400" />
                                                            Edit Profile
                                                        </button>
                                                        <button
                                                            onClick={() => handleToggleSuspension(user)}
                                                            className={`flex items-center gap-2 w-full px-3 py-2 text-[11px] font-bold rounded-lg transition-colors ${user.status === 'suspended' ? 'text-emerald-600 hover:bg-emerald-50' : 'text-amber-600 hover:bg-amber-50'}`}
                                                        >
                                                            {user.status === 'suspended' ? (
                                                                <>
                                                                    <FiUserRestore size={14} />
                                                                    Restore Access
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <FiShieldOff size={14} />
                                                                    Revoke Access
                                                                </>
                                                            )}
                                                        </button>
                                                        <div className="my-1 border-t border-slate-50" />
                                                        <button
                                                            onClick={() => handleDelete(user)}
                                                            className="flex items-center gap-2 w-full px-3 py-2 text-[11px] font-bold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                                        >
                                                            <FiTrash2 size={14} />
                                                            Delete User
                                                        </button>
                                                    </div>
                                                </div>
                                            </>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center">
                                            <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin mb-3"></div>
                                            <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.14em]">
                                                Loading users...
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-rose-500">
                                        <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.14em]">
                                            Error: {error}
                                        </p>
                                    </td>
                                </tr>
                            ) : profiles.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center">
                                            <FiUsers size={32} className="mb-3 text-slate-200" strokeWidth={1.5} />
                                            <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.14em]">
                                                No users found
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            ) : null}
                        </tbody>
                    </table>
                </div>
            </div>

            <UserDetailModal
                isOpen={isDetailModalOpen}
                user={selectedDetailUser}
                onClose={() => setIsDetailModalOpen(false)}
                onResendInvite={handleResendInvite}
                onEdit={handleEdit}
                onToggleSuspension={handleToggleSuspension}
                onDelete={handleDelete}
            />
        </div>
    );
}
