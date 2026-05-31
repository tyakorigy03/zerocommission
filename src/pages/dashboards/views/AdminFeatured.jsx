import React from 'react';
import { FiClock, FiAlertCircle } from 'react-icons/fi';

export default function AdminFeaturedView() {
    return (
        <div className="h-[calc(100vh-80px)] flex flex-col items-center justify-center text-center p-6 bg-slate-50">
            <div className="bg-white p-8 rounded-xl shadow-lg border border-slate-200 max-w-md w-full relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-slate-900"></div>

                <div className="w-16 h-16 bg-slate-100 text-slate-900 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                    <FiClock size={32} />
                </div>

                <h1 className="text-2xl font-black text-slate-900 tracking-tight mb-2 uppercase">Coming Soon</h1>
                <p className="text-xs font-bold text-slate-500 mb-8 uppercase tracking-wider px-4">
                    We're working hard to bring you the best website management experience. Stay tuned for updates!
                </p>

                <div className="flex items-center gap-3 p-3 bg-amber-50 border border-amber-100 rounded-lg text-left mb-6">
                    <FiAlertCircle className="text-amber-600 shrink-0" size={20} />
                    <p className="text-[10px] text-amber-800 font-bold leading-tight">
                        This module is currently under development by the engineering team.
                    </p>
                </div>

                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-slate-900 w-2/3 rounded-full animate-pulse"></div>
                </div>
                <p className="text-[10px] font-mono text-slate-400 mt-4">v.2.0.1 - BUILD PENDING</p>
            </div>
        </div>
    );
}
