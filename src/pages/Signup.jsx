import React, { useState } from 'react';
import { FiMail, FiLock, FiUser, FiPhone, FiBriefcase, FiArrowLeft, FiCheckCircle, FiEye, FiEyeOff } from 'react-icons/fi';
import { useUser } from '../context/UserContext';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useEffect } from 'react';

export default function Signup() {
    const { signup } = useUser();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const [role, setRole] = useState('seller');

    useEffect(() => {
        const typeParam = searchParams.get('type');
        const roleParam = searchParams.get('role');
        const finalRole = typeParam || roleParam;

        if (finalRole && ['seller', 'agent', 'buyer'].includes(finalRole.toLowerCase())) {
            setRole(finalRole.toLowerCase());
        }
    }, [searchParams]);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [phone, setPhone] = useState('');
    const [company, setCompany] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setSubmitting(true);
        try {
            await signup(email, password, {
                full_name: `${firstName} ${lastName}`,
                role: role,
                company_name: company,
                phone: phone
            });
            navigate(`/verify-email?email=${encodeURIComponent(email)}`);
        } catch (err) {
            setError(err.message || "An error occurred during signup.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-white flex flex-col md:flex-row overflow-hidden font-sans">
            {/* Left Side: Gradient & Branding */}
            <div className="hidden md:flex md:w-1/3 bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 text-white flex-col justify-between p-12 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-32 -mt-32"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl -ml-48 -mb-48"></div>

                <Link to="/" className="flex items-center gap-2 text-white/80 hover:text-white transition-colors relative z-10 w-fit">
                    <FiArrowLeft /> <span>Home</span>
                </Link>

                <div className="relative z-10 flex flex-col items-center text-center">
                    <img src="/logo.png" alt="Logo" className="w-20 h-20 object-contain shadow-2xl rounded-3xl p-4 bg-white/10 backdrop-blur-md border border-white/20 mb-6" />
                    <h1 className="text-3xl font-black tracking-tighter uppercase mb-4">
                        zeropercent<span className="text-blue-300">commision</span>
                    </h1>
                    <p className="text-blue-100/60 text-xs max-w-xs leading-relaxed font-medium uppercase tracking-[0.2em]">
                        Your journey to zeropercentcommision starts here.
                    </p>
                </div>

                <div className="relative z-10 space-y-4">
                    <div className="flex items-center gap-3 text-sm font-bold text-blue-100/80">
                        <FiCheckCircle className="text-blue-300" />
                        <span>Instant Property Listing</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm font-bold text-blue-100/80">
                        <FiCheckCircle className="text-blue-300" />
                        <span>Direct Buyer-Seller Chat</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm font-bold text-blue-100/80">
                        <FiCheckCircle className="text-blue-300" />
                        <span>No Hidden Commissions</span>
                    </div>
                </div>

                <div className="relative z-10 flex border-t border-white/20 pt-8 mt-12 justify-between text-[10px] font-bold uppercase tracking-widest text-blue-200/50">
                    <a href="https://tyakorigy.pages.dev" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">By Yakin Nsanzumuhire</a>
                    <span>|</span>
                    <span>CREATOR CORE</span>
                </div>
            </div>

            {/* Right Side: Signup Form */}
            <div className="w-full md:w-2/3 flex items-center justify-center p-6 md:p-12 bg-white relative overflow-y-auto">
                <div className="max-w-2xl w-full animate-in fade-in slide-in-from-right-8 duration-700 py-8">
                    <div className="mb-8">
                        <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-2">Create Account</h2>
                        <p className="text-slate-500 font-medium italic">Join our community today.</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-600 text-xs font-bold flex items-center gap-3">
                            <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse shrink-0"></div>
                            {error}
                        </div>
                    )}

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {/* Role Selection */}
                        <div className="p-4 bg-slate-50 rounded-2xl border-2 border-transparent focus-within:border-blue-100 transition-all">
                            <label className="block text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 mb-4 ml-1">Identify Yourself</label>
                            <div className="flex flex-wrap gap-4">
                                {['seller', 'agent', 'buyer'].map((r) => (
                                    <button
                                        key={r}
                                        type="button"
                                        onClick={() => setRole(r)}
                                        className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${role === r ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'bg-white text-slate-400 border border-slate-200'}`}
                                    >
                                        {r}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Personal Info */}
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 mb-2 ml-1">First Name</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600">
                                            <FiUser size={16} />
                                        </div>
                                        <input required type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First Name" className="w-full pl-11 pr-4 py-3 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-blue-600 focus:bg-white outline-none transition-all text-sm font-bold text-slate-900" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 mb-2 ml-1">Last Name</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600">
                                            <FiUser size={16} />
                                        </div>
                                        <input required type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Last Name" className="w-full pl-11 pr-4 py-3 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-blue-600 focus:bg-white outline-none transition-all text-sm font-bold text-slate-900" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 mb-2 ml-1">Email</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600">
                                            <FiMail size={16} />
                                        </div>
                                        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" className="w-full pl-11 pr-4 py-3 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-blue-600 focus:bg-white outline-none transition-all text-sm font-bold text-slate-900" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 mb-2 ml-1">Phone Number</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600">
                                            <FiPhone size={16} />
                                        </div>
                                        <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+250..." className="w-full pl-11 pr-4 py-3 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-blue-600 focus:bg-white outline-none transition-all text-sm font-bold text-slate-900" />
                                    </div>
                                </div>
                            </div>

                            {/* Security & Org */}
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 mb-2 ml-1">Company (Optional)</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600">
                                            <FiBriefcase size={16} />
                                        </div>
                                        <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company Name" className="w-full pl-11 pr-4 py-3 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-blue-600 focus:bg-white outline-none transition-all text-sm font-bold text-slate-900" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 mb-2 ml-1">Password</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600">
                                            <FiLock size={16} />
                                        </div>
                                        <input
                                            required
                                            type={showPassword ? "text" : "password"}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full pl-11 pr-11 py-3 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-blue-600 focus:bg-white outline-none transition-all text-sm font-bold text-slate-900"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-blue-600 transition-colors"
                                        >
                                            {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 mb-2 ml-1">Confirm Password</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600">
                                            <FiLock size={16} />
                                        </div>
                                        <input
                                            required
                                            type={showConfirmPassword ? "text" : "password"}
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full pl-11 pr-11 py-3 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-blue-600 focus:bg-white outline-none transition-all text-sm font-bold text-slate-900"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-blue-600 transition-colors"
                                        >
                                            {showConfirmPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 flex flex-col items-center gap-6">
                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full max-w-sm bg-blue-700 hover:bg-blue-800 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-700/20 active:scale-95 transition-all disabled:opacity-50"
                            >
                                {submitting ? 'Creating Account...' : 'Get Started Now'}
                            </button>
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">
                                Already have an account? <Link to="/login" className="text-blue-600 hover:text-blue-700 transition-colors">Sign In</Link>
                            </p>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

