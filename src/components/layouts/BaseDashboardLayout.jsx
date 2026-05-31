import React, { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { FiMenu,  FiBell,  FiLogOut, FiArrowLeft } from 'react-icons/fi';
import { useUser } from '../../context/UserContext';
import EmailVerificationBanner from '../EmailVerificationBanner';

const ROLE_THEMES = {
    admin: {
        sidebar: 'bg-[#0F172A]',
        gradient: 'from-[#0F172A] via-[#1E293B] to-[#0F172A]',
        accent: 'bg-indigo-500',
        text: 'text-indigo-400',
        glow: 'shadow-[0_0_20px_rgba(99,102,241,0.15)]',
        innerShadow: 'shadow-[inset_-1px_0_0_rgba(255,255,255,0.05),inset_0_1px_0_rgba(255,255,255,0.05)]',
        border: 'border-white/10'
    },
    trainer: {
        sidebar: 'bg-[#1C1917]',
        gradient: 'from-[#1C1917] via-[#292524] to-[#1C1917]',
        accent: 'bg-orange-600',
        text: 'text-orange-400',
        glow: 'shadow-[0_0_20px_rgba(249,115,22,0.15)]',
        innerShadow: 'shadow-[inset_-1px_0_0_rgba(255,255,255,0.05),inset_0_1px_0_rgba(255,255,255,0.05)]',
        border: 'border-orange-500/20'
    },
    agent: {
        sidebar: 'bg-[#080B14]',
        gradient: 'from-[#080B14] via-[#0F172A] to-[#080B14]',
        accent: 'bg-blue-600',
        text: 'text-blue-400',
        glow: 'shadow-[0_0_20px_rgba(37,99,235,0.15)]',
        innerShadow: 'shadow-[inset_-1px_0_0_rgba(255,255,255,0.05),inset_0_1px_0_rgba(255,255,255,0.05)]',
        border: 'border-blue-500/20'
    },
    accountant: {
        sidebar: 'bg-[#061611]',
        gradient: 'from-[#061611] via-[#064E3B] to-[#061611]',
        accent: 'bg-emerald-600',
        text: 'text-emerald-400',
        glow: 'shadow-[0_0_20px_rgba(16,185,129,0.15)]',
        innerShadow: 'shadow-[inset_-1px_0_0_rgba(255,255,255,0.05),inset_0_1px_0_rgba(255,255,255,0.05)]',
        border: 'border-emerald-500/20'
    },
    seller: {
        sidebar: 'bg-[#0F172A]',
        gradient: 'from-[#1E293B] to-[#0F172A]',
        accent: 'bg-indigo-500',
        text: 'text-slate-400',
        glow: 'shadow-[0_0_15px_rgba(0,0,0,0.3)]',
        innerShadow: 'shadow-[inset_-1px_0_0_rgba(255,255,255,0.05)]',
        border: 'border-slate-800'
    }
};

const BaseDashboardLayout = ({ sidebar: Sidebar }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const { user, logout } = useUser();
    const theme = ROLE_THEMES[user?.role] || ROLE_THEMES.seller;

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex font-sans overflow-hidden">
            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/80 backdrop-blur-md z-40 lg:hidden transition-all duration-500"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar Navigation */}
            <aside className={`
                fixed inset-y-0 left-0 z-50 w-64 transform transition-all duration-300 ease-in-out lg:relative lg:translate-x-0
                ${isSidebarOpen ? 'translate-x-0 overflow-visible' : '-translate-x-full'}
                ${theme.sidebar} ${theme.innerShadow} border-r ${theme.border}
            `}>
                {/* Background Gradient Layer */}
                <div className={`absolute inset-0 bg-gradient-to-b ${theme.gradient} opacity-50`} />

                {/* Visual Accent Glow */}
                <div className={`absolute -right-20 top-1/4 w-40 h-80 ${theme.accent} blur-[120px] opacity-10 rounded-full animate-pulse`} />

                <div className="h-full flex flex-col relative z-20">
                    {/* Sidebar Header - Premium Branding */}
                    <div className="p-5 pt-8">
                        <Link to="/" className="flex flex-col gap-1 group">
                            <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-lg ${theme.accent} flex items-center justify-center shadow-md transform group-hover:rotate-12 transition-transform`}>
                                    <FiArrowLeft className="text-white text-xs" />
                                </div>
                                <span className="text-white font-bold text-xl tracking-tighter uppercase italic leading-none">ZERO<span className={theme.text.replace('text-', 'text-')}> COMMISSION</span></span>
                            </div>
                            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-2 ml-1">Staff Authority Panel</p>
                        </Link>
                    </div>

                    {/* Actual Sidebar Content (Role-Specific) */}
                    <div className="flex-1 overflow-y-auto px-4 py-2 scrollbar-hide space-y-6">
                        <div>
                            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-[0.15em] mb-4 ml-2 opacity-50">Main Navigation</p>
                            <Sidebar theme={theme} />
                        </div>
                    </div>

                    {/* User Profile Summary - Premium Footer */}
                    <div className="p-4">
                        <div className={`p-3 rounded-lg bg-white/5 border border-white/5 backdrop-blur-xl ${theme.glow}`}>
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-lg ${theme.accent} flex items-center justify-center text-white font-bold shadow-md relative group cursor-pointer text-sm`}>
                                    {user?.full_name?.charAt(0) || user?.email?.charAt(0)}
                                    <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-[#1E293B]" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-[13px] font-bold text-white truncate tracking-tight">{user?.full_name || 'Staff Member'}</p>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                        <div className={`w-1.5 h-1.5 rounded-full ${theme.accent.replace('bg-', 'bg-')}`} />
                                        <p className={`text-[8px] font-bold ${theme.text} uppercase tracking-widest`}>{user?.role}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={logout}
                                    className="p-2 rounded-lg bg-white/5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-500 transition-all border border-white/5"
                                >
                                    <FiLogOut size={14} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col h-screen overflow-hidden">
                <EmailVerificationBanner />
                {/* Dashboard Top Header */}
                <header className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-30">
                    <div className="flex items-center gap-4">
                        <button
                            className="lg:hidden p-2 text-slate-600 hover:bg-slate-50 rounded-lg"
                            onClick={() => setIsSidebarOpen(true)}
                        >
                            <FiMenu size={20} />
                        </button>
                        <div className="hidden md:block">
                            <h2 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Dashboard Console</h2>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="w-px h-6 bg-slate-200"></div>
                        <button
                            onClick={logout}
                            className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-xl text-sm font-bold transition-all"
                        >
                            <FiLogOut />
                            <span className="hidden sm:inline">Logout</span>
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <div className="flex-1 overflow-y-auto p-4 md:p-6 scrollbar-hide">
                    <div className="max-w-6xl mx-auto pb-12">
                        <Outlet />
                    </div>
                </div>
            </main>
        </div>
    );
};

export default BaseDashboardLayout;
