import React, { useState } from 'react';
import { FiMail, FiCheckCircle, FiArrowRight, FiRefreshCw, FiArrowLeft } from 'react-icons/fi';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';

export default function VerifyEmail() {
    const [searchParams] = useSearchParams();
    const email = searchParams.get('email') || '';
    const { resendVerification } = useUser();
    const [resending, setResending] = useState(false);
    const [resent, setResent] = useState(false);
    const [error, setError] = useState(null);

    const handleResend = async () => {
        if (!email) {
            setError("Email address not found. Please try signing up again.");
            return;
        }
        setResending(true);
        setError(null);
        try {
            await resendVerification(email);
            setResent(true);
            setTimeout(() => setResent(false), 5000);
        } catch (err) {
            setError(err.message || "Failed to resend verification email.");
        } finally {
            setResending(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
            <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/5 p-8 md:p-12 text-center border border-slate-100 animate-in fade-in zoom-in-95 duration-700">
                
                {/* Icon Header */}
                <div className="relative mx-auto w-24 h-24 mb-8">
                    <div className="absolute inset-0 bg-blue-600/10 rounded-full animate-pulse"></div>
                    <div className="relative flex items-center justify-center w-full h-full bg-blue-600 rounded-full shadow-lg shadow-blue-600/20 text-white">
                        <FiMail size={40} />
                    </div>
                    <div className="absolute -bottom-1 -right-1 bg-white p-1.5 rounded-full shadow-md">
                        <div className="bg-emerald-500 rounded-full p-1 text-white">
                            <FiCheckCircle size={14} />
                        </div>
                    </div>
                </div>

                <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-4">Check Your Inbox</h1>
                <p className="text-slate-500 font-medium leading-relaxed mb-8">
                    We've sent a verification link to <br/>
                    <span className="text-slate-900 font-black decoration-blue-500/30 underline decoration-4 underline-offset-4">{email || 'your email address'}</span>. 
                    Please click the link to confirm your account.
                </p>

                {error && (
                    <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-600 text-xs font-bold text-left flex items-center gap-3">
                        <div className="w-2 h-2 bg-rose-500 rounded-full shrink-0"></div>
                        {error}
                    </div>
                )}

                <div className="space-y-4">
                    <Link
                        to="/login"
                        className="w-full bg-blue-700 hover:bg-blue-800 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-700/20 active:scale-95 transition-all flex items-center justify-center gap-3 group"
                    >
                        Go to Login <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                    </Link>

                    <button
                        onClick={handleResend}
                        disabled={resending || !email}
                        className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-3 border-2 
                            ${resent 
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-600' 
                                : 'bg-white border-slate-100 text-slate-400 hover:border-blue-600 hover:text-blue-600 hover:bg-blue-50/50'
                            }`}
                    >
                        {resending ? (
                            <><FiRefreshCw size={16} className="animate-spin" /> Sending...</>
                        ) : resent ? (
                            <><FiCheckCircle size={16} /> Link Resent!</>
                        ) : (
                            <><FiRefreshCw size={16} /> Resend Verification Link</>
                        )}
                    </button>
                </div>

                <div className="mt-12 pt-8 border-t border-slate-50">
                    <Link to="/signup" className="inline-flex items-center gap-2 text-xs font-black text-slate-400 hover:text-blue-600 uppercase tracking-widest transition-colors">
                        <FiArrowLeft /> Back to Signup
                    </Link>
                </div>
            </div>
        </div>
    );
}
