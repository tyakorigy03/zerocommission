import React, { useState } from 'react';
import { FiAlertCircle, FiRefreshCw, FiCheckCircle, FiX } from 'react-icons/fi';
import { useUser } from '../context/UserContext';

export default function EmailVerificationBanner() {
    const { user, resendVerification } = useUser();
    const [status, setStatus] = useState('idle'); // idle, loading, success, error
    const [errorMsg, setErrorMsg] = useState('');
    const [dismissed, setDismissed] = useState(false);

    // Only show if user is logged in but email not confirmed
    if (!user || user.email_confirmed_at || dismissed) return null;

    const handleResend = async () => {
        setStatus('loading');
        try {
            await resendVerification(user.email);
            setStatus('success');
            setTimeout(() => setStatus('idle'), 5000);
        } catch (err) {
            setStatus('error');
            setErrorMsg(err.message || 'Failed to resend email');
            setTimeout(() => setStatus('idle'), 5000);
        }
    };

    return (
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-lg relative overflow-hidden transition-all duration-500 animate-in slide-in-from-top fill-mode-both">
            {/* Visual Flair */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-400/10 rounded-full blur-2xl -ml-12 -mb-12"></div>

            <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 lg:px-8 relative z-10">
                <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="w-0 flex-1 flex items-center">
                        <span className="flex p-2 rounded-lg bg-blue-800 shadow-inner">
                            <FiAlertCircle className="h-5 w-5 text-blue-100" aria-hidden="true" />
                        </span>
                        <p className="ml-3 font-bold text-sm truncate">
                            <span className="md:hidden">Please verify your email address.</span>
                            <span className="hidden md:inline">Your email address is not verified. Please check your inbox to activate all features.</span>
                        </p>
                    </div>

                    <div className="order-3 mt-0 flex-shrink-0 w-full sm:order-2 sm:mt-0 sm:w-auto flex items-center gap-2">
                        <button
                            onClick={handleResend}
                            disabled={status === 'loading'}
                            className={`flex items-center justify-center px-4 py-2 border border-transparent rounded-xl shadow-sm text-xs font-black uppercase tracking-wider transition-all active:scale-95
                                ${status === 'success' 
                                    ? 'bg-emerald-500 text-white' 
                                    : status === 'error'
                                        ? 'bg-rose-500 text-white'
                                        : 'bg-white text-blue-700 hover:bg-blue-50'
                                }`}
                        >
                            {status === 'loading' ? (
                                <FiRefreshCw className="animate-spin mr-2" />
                            ) : status === 'success' ? (
                                <FiCheckCircle className="mr-2" />
                            ) : status === 'error' ? (
                                <FiAlertCircle className="mr-2" />
                            ) : null}
                            
                            {status === 'loading' ? 'Sending...' : status === 'success' ? 'Email Sent!' : status === 'error' ? 'Failed' : 'Resend Link'}
                        </button>
                        
                        <button
                            onClick={() => setDismissed(true)}
                            className="p-2 rounded-xl text-blue-100 hover:bg-white/10 transition-colors"
                        >
                            <FiX size={18} />
                        </button>
                    </div>
                </div>
            </div>
            
            {status === 'error' && (
                <div className="bg-rose-600 text-white text-[10px] font-bold text-center py-1 uppercase tracking-widest animate-in fade-in">
                    {errorMsg}
                </div>
            )}
        </div>
    );
}
