import React, { useState, useEffect } from 'react';
import { Modal } from './DashboardComponents';
import { supabase, supabaseAdmin } from '../../../lib/supabase';
import { useUser } from '../../../context/UserContext';
import { FiCamera, FiLoader, FiX } from 'react-icons/fi';
import { uploadImageToCloudinary } from '../../../services/cloudinaryService';
import { sendInvitationEmail, generateTempPassword } from '../../../services/emailService';

export default function CreateUserModal({ isOpen, onClose, onSuccess, initialRole = 'user', userToEdit = null, trainerId = null }) {
    const { user: currentUser } = useUser();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role: initialRole,
        phone: '',
        password: ''
    });
    const [generatedPassword, setGeneratedPassword] = useState('');
    const [profilePic, setProfilePic] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (userToEdit) {
            setFormData({
                name: userToEdit.full_name || '',
                email: userToEdit.email || '',
                role: userToEdit.role || initialRole,
                phone: userToEdit.phone || '',
                password: ''
            });
            setProfilePic(userToEdit.avatar_url || '');
        } else {
            const pwd = generateTempPassword();
            setGeneratedPassword(pwd);
            setFormData({
                name: '',
                email: '',
                role: initialRole,
                phone: '',
                password: pwd
            });
            setProfilePic('');
        }
    }, [userToEdit, initialRole, isOpen]);

    const isAgentCreator = currentUser?.role === 'agent';
    const isTrainerCreator = currentUser?.role === 'trainer' || currentUser?.role === 'admin' || currentUser?.role === 'superadmin';
    const isEditMode = !!userToEdit;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setIsUploading(true);
        try {
            const url = await uploadImageToCloudinary(file);
            setProfilePic(url);
        } catch (error) {
            alert("Upload failed: " + error.message);
        } finally {
            setIsUploading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (!supabaseAdmin) {
                throw new Error("Admin Client not initialized. Check VITE_SUPABASE_SERVICE_ROLE_KEY.");
            }

            let profileId = userToEdit?.id;

            if (isEditMode) {
                // Update existing user
                const updateData = {
                    email: formData.email,
                    user_metadata: { full_name: formData.name }
                };
                if (formData.password) {
                    updateData.password = formData.password;
                }

                const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(
                    profileId,
                    updateData
                );
                if (authError) throw authError;

                const { error: profileError } = await supabase
                    .from('profiles')
                    .update({
                        full_name: formData.name,
                        email: formData.email,
                        role: isAgentCreator ? 'seller' : formData.role,
                        avatar_url: profilePic || null,
                        phone: formData.phone
                    })
                    .eq('id', profileId);

                if (profileError) throw profileError;
            } else {
                // Create new user
                const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
                    email: formData.email,
                    password: generatedPassword,
                    email_confirm: true,
                    user_metadata: { full_name: formData.name }
                });

                if (authError) throw authError;
                profileId = authData.user.id;

                const profileData = {
                    id: profileId,
                    email: formData.email,
                    full_name: formData.name,
                    role: isAgentCreator ? 'seller' : formData.role,
                    avatar_url: profilePic || null,
                    phone: formData.phone,
                    referred_by_agent_id: isAgentCreator ? currentUser?.id : null,
                    // Link to trainer if onboarding an agent
                    trainer_id: (formData.role === 'agent' && (currentUser?.role === 'trainer' || trainerId)) 
                        ? (trainerId || currentUser?.id) 
                        : null
                };

                const { error: profileError } = await supabase
                    .from('profiles')
                    .upsert([profileData]);

                if (profileError) throw profileError;

                // Send invitation email to newly created user
                try {
                    await sendInvitationEmail({
                        toEmail: formData.email,
                        toName: formData.name,
                        role: profileData.role,
                        tempPassword: generatedPassword,
                        invitedBy: currentUser?.full_name || currentUser?.email || 'Platform Admin',
                    });
                } catch (emailErr) {
                    console.warn('Invitation email failed to send:', emailErr);
                }
            }

            alert(`${formData.role === 'seller' ? 'Seller' : (formData.role === 'agent' ? 'Agent' : 'User')} ${isEditMode ? 'updated' : 'registered'} successfully!`);
            if (onSuccess) onSuccess();
            onClose();
        } catch (error) {
            alert(`Failed to ${isEditMode ? 'update' : 'register'}: ` + error.message);
        } finally {
            setLoading(false);
        }
    };

    const footer = (
        <>
            <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors uppercase tracking-wider"
            >
                Cancel
            </button>
            <button
                type="submit"
                form="create-user-form"
                disabled={loading}
                className="px-6 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-lg shadow-slate-900/20 transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider"
            >
                {loading ? 'Processing...' : (isEditMode ? 'Save Changes' : (isAgentCreator ? 'Register Seller' : 'Register User'))}
            </button>
        </>
    );

    // Tactical Input Styles
    const inputClass = "w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-all hover:bg-white hover:border-slate-300";
    const labelClass = "block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1";

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEditMode ? "Edit User Profile" : (isAgentCreator ? "Onboard Property Owner" : (formData.role === 'agent' ? "Onboard New Agent" : "Register New User"))}
            size="md"
            footer={footer}
        >
            <form id="create-user-form" onSubmit={handleSubmit} className="space-y-5 p-6 text-left">
                {/* Profile Pic Upload */}
                <div className="flex flex-col items-center justify-center pb-2">
                    <div className="relative group">
                        <div className={`w-24 h-24 rounded-full border-4 border-slate-100 overflow-hidden bg-slate-50 flex items-center justify-center transition-all ${isUploading ? 'opacity-50' : ''}`}>
                            {profilePic ? (
                                <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <FiCamera className="text-slate-300 text-3xl" />
                            )}

                            {isUploading && (
                                <div className="absolute inset-0 flex items-center justify-center bg-white/50">
                                    <FiLoader className="animate-spin text-slate-900" />
                                </div>
                            )}
                        </div>

                        {!isUploading && (
                            <button
                                type="button"
                                onClick={() => document.getElementById('profile-pic-upload').click()}
                                className="absolute bottom-0 right-0 bg-slate-900 text-white p-2 rounded-full shadow-lg hover:scale-110 transition-transform"
                            >
                                <FiCamera size={14} />
                            </button>
                        )}

                        {profilePic && !isUploading && (
                            <button
                                type="button"
                                onClick={() => setProfilePic('')}
                                className="absolute -top-1 -right-1 bg-rose-500 text-white p-1 rounded-full shadow-md hover:bg-rose-600 transition-colors"
                            >
                                <FiX size={10} />
                            </button>
                        )}
                    </div>
                    <p className={labelClass + " mt-2 text-center"}>Profile Picture</p>
                    <input
                        type="file"
                        id="profile-pic-upload"
                        className="hidden"
                        accept="image/*"
                        onChange={handleImageUpload}
                    />
                </div>

                <div>
                    <label className={labelClass}>Full Name</label>
                    <input
                        type="text"
                        name="name"
                        required
                        className={inputClass}
                        placeholder="e.g. John Doe"
                        value={formData.name}
                        onChange={handleChange}
                    />
                </div>
                <div>
                    <label className={labelClass}>Email Address</label>
                    <input
                        type="email"
                        name="email"
                        required
                        className={inputClass}
                        placeholder="e.g. john@example.com"
                        value={formData.email}
                        onChange={handleChange}
                    />
                </div>
                <div>
                    <label className={labelClass}>Role</label>
                    <div className="relative">
                        <select
                            name="role"
                            className={`${inputClass} ${(isAgentCreator || (formData.role === 'agent' && isTrainerCreator && !isEditMode)) ? 'bg-slate-100 cursor-not-allowed opacity-75' : ''}`}
                            value={isAgentCreator ? 'seller' : formData.role}
                            onChange={handleChange}
                            disabled={isAgentCreator || (formData.role === 'agent' && isTrainerCreator && !isEditMode)}
                        >
                            <option value="user">User / Buyer</option>
                            <option value="seller">Seller</option>
                            {!isAgentCreator && (
                                <>
                                    <option value="agent">Agent</option>
                                    <option value="accountant">Accountant</option>
                                    <option value="trainer">Trainer</option>
                                    <option value="admin">Admin</option>
                                </>
                            )}
                        </select>
                    </div>
                </div>
                <div>
                    <label className={labelClass}>Phone Number</label>
                    <input
                        type="tel"
                        name="phone"
                        className={inputClass}
                        placeholder="e.g. +250 788 123 456"
                        value={formData.phone}
                        onChange={handleChange}
                    />
                </div>
                {isEditMode ? (
                    <div>
                        <label className={labelClass}>New Password <span className="text-slate-400 font-normal normal-case">(leave blank to keep current)</span></label>
                        <input
                            type="text"
                            name="password"
                            className={`${inputClass} font-mono`}
                            placeholder="Enter new password"
                            value={formData.password}
                            onChange={handleChange}
                        />
                    </div>
                ) : (
                    <div>
                        <label className={labelClass}>Auto-Generated Password</label>
                        <div className="flex items-center gap-2">
                            <span className={`${inputClass} font-mono tracking-widest text-blue-700 bg-blue-50 border-blue-100 select-all flex-1`}>{generatedPassword}</span>
                            <button
                                type="button"
                                onClick={() => { const p = generateTempPassword(); setGeneratedPassword(p); setFormData(prev => ({ ...prev, password: p })); }}
                                className="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] font-black uppercase tracking-wider rounded-xl transition-colors whitespace-nowrap"
                            >↻ New</button>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1.5 ml-1">Auto-generated · included in the invitation email</p>
                    </div>
                )}
            </form>
        </Modal>
    );
}
