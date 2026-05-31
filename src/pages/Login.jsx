import React, { useState } from 'react';
import { FiMail, FiLock, FiArrowLeft, FiEye, FiEyeOff } from 'react-icons/fi';
import { useUser } from '../context/UserContext';
import { useNavigate, Link } from 'react-router-dom';

export default function Login() {
    const { login } = useUser();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const [loginSuccess, setLoginSuccess] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSubmitting(true);
        try {
            await login(email, password);
            setLoginSuccess(true);
        } catch (err) {
            setError(err.message || 'Failed to sign in. Please check your credentials.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-white flex flex-col md:flex-row overflow-hidden font-sans">
            {/* Left Side: Gradient & Branding */}
            <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 text-white flex-col justify-between p-12 relative overflow-hidden">
                {/* Abstract Shapes/Waves for Aesthetic */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-32 -mt-32"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl -ml-48 -mb-48"></div>

                <Link to="/" className="flex items-center gap-2 text-white/80 hover:text-white transition-colors relative z-10 w-fit">
                    <FiArrowLeft /> <span>Back to Home</span>
                </Link>

                <div className="relative z-10 text-center flex flex-col items-center">
                    <p className="text-xl font-medium text-blue-100/80 mb-6 italic tracking-wider">Welcome to</p>
                    <div className="flex flex-col items-center gap-4">
                        <img src="/logo.png" alt="Logo" className="w-24 h-24 object-contain shadow-2xl rounded-3xl p-4 bg-white/10 backdrop-blur-md border border-white/20" />
                        <h1 className="text-4xl font-black tracking-tighter uppercase">
                            zeropercent<span className="text-blue-300">commision</span>
                        </h1>
                    </div>
                    <p className="mt-12 text-blue-100/70 text-sm max-w-sm leading-relaxed">
                        Join Rwanda's premier real estate community. Experience the power of zero fees and direct connections.
                    </p>
                </div>

                <div className="relative z-10 flex justify-between text-[10px] font-bold uppercase tracking-widest text-blue-200/50">
                    <a href="https://tyakorigy.pages.dev" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">By Yakin Nsanzumuhire</a>
                    <span>|</span>
                    <span>CREATOR CORE</span>
                </div>
            </div>

            {/* Right Side: Login Form or Success Choice */}
            <div className="w-full md:w-1/2 flex items-center justify-center p-8 md:p-16 bg-white relative">
                {loginSuccess ? (
                    <div className="max-w-md w-full animate-in zoom-in-95 fade-in duration-500 text-center">
                        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
                            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/30">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                        </div>
                        <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-4">You're In!</h2>
                        <p className="text-slate-500 font-medium italic mb-10">Choose your next destination on the ZPC network.</p>

                        <div className="flex flex-col gap-4">
                            <button
                                onClick={() => navigate('/dashboard')}
                                className="w-full bg-blue-700 hover:bg-blue-800 text-white py-5 rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-blue-700/20 active:scale-95 transition-all flex items-center justify-center gap-3"
                            >
                                Go to Dashboard
                            </button>
                            <button
                                onClick={() => navigate('/')}
                                className="w-full bg-slate-900 hover:bg-black text-white py-5 rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all flex items-center justify-center gap-3"
                            >
                                Continue Browsing
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="max-w-md w-full animate-in fade-in slide-in-from-right-8 duration-700">
                        <div className="mb-10 text-center md:text-left">
                            <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-3">Sign In</h2>
                            <p className="text-slate-500 font-medium italic">Welcome back! Please enter your details.</p>
                        </div>

                        {error && (
                            <div className="mb-8 p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-600 text-xs font-bold flex items-center gap-3">
                                <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse shrink-0"></div>
                                {error}
                            </div>
                        )}

                        <form className="space-y-6" onSubmit={handleSubmit}>
                            {/* ... existing email field ... */}
                            <div>
                                <label className="block text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 mb-2 ml-1">Email Address</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors">
                                        <FiMail size={18} />
                                    </div>
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Enter your email"
                                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-blue-600 focus:bg-white outline-none transition-all text-sm font-bold text-slate-900 placeholder:text-slate-400 placeholder:font-medium"
                                    />
                                </div>
                            </div>

                            {/* ... existing password field ... */}
                            <div>
                                <div className="flex justify-between items-center mb-2 px-1">
                                    <label className="block text-[10px] uppercase font-black tracking-[0.2em] text-slate-400">Password</label>
                                    <a href="#" className="text-[10px] uppercase font-black tracking-[0.2em] text-blue-600 hover:text-blue-700 transition-colors">Forgot PWD?</a>
                                </div>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors">
                                        <FiLock size={18} />
                                    </div>
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full pl-12 pr-12 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-blue-600 focus:bg-white outline-none transition-all text-sm font-bold text-slate-900 placeholder:text-slate-400 placeholder:font-medium"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-blue-600 transition-colors"
                                    >
                                        {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 px-1">
                                <input
                                    id="remember"
                                    type="checkbox"
                                    className="w-5 h-5 rounded-lg border-2 border-slate-200 text-blue-600 focus:ring-4 focus:ring-blue-100 transition-all cursor-pointer"
                                />
                                <label htmlFor="remember" className="text-sm font-bold text-slate-500 cursor-pointer">Stay signed in for 30 days</label>
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-4">
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="col-span-1 bg-blue-700 hover:bg-blue-800 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-700/20 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center"
                                >
                                    {submitting ? 'Authenticating...' : 'Sign In'}
                                </button>
                                <Link
                                    to="/signup"
                                    className="col-span-1 border-2 border-slate-100 hover:border-slate-200 text-slate-900 py-4 rounded-2xl font-black text-xs uppercase tracking-widest text-center active:scale-95 transition-all"
                                >
                                    Sign Up
                                </Link>
                            </div>
                        </form>

                        <div className="mt-12 pt-8 border-t border-slate-50 text-center">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                © {new Date().getFullYear()} ZPC NETWORK
                            </p>
                            <a
                                href="https://tyakorigy.pages.dev"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-2 block text-[9px] font-black text-blue-600/40 hover:text-blue-600 uppercase tracking-[0.2em] transition-all"
                            >
                                website created by yakin nsanzumuhire
                            </a>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

