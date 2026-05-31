import React from 'react';
import { FiFileText, FiVideo, FiDownload, FiUploadCloud } from 'react-icons/fi';

const TrainerMaterials = () => {
    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Training Materials</h1>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Upload and manage course content</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm transition-all active:scale-95">
                    <FiUploadCloud size={14} />
                    Upload New
                </button>
            </div>

            {/* Materials Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { title: "Module 1: Intro to Real Estate", type: "PDF Guide", size: "2.4 MB", icon: FiFileText, color: "text-blue-600 bg-blue-50" },
                    { title: "Module 2: Closing Deals", type: "Video Lecture", size: "145 MB", icon: FiVideo, color: "text-rose-600 bg-rose-50" },
                    { title: "Module 3: Legal Framework", type: "PDF Guide", size: "1.1 MB", icon: FiFileText, color: "text-emerald-600 bg-emerald-50" },
                ].map((item, i) => (
                    <div key={i} className="group bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between h-full">
                        <div className="flex items-start justify-between mb-4">
                            <div className={`p-3 rounded-lg ${item.color} transition-transform group-hover:scale-110`}>
                                <item.icon size={24} />
                            </div>
                            <button className="text-slate-300 hover:text-blue-600 transition-colors">
                                <FiDownload size={18} />
                            </button>
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900 leading-tight mb-1 group-hover:text-blue-700 transition-colors">{item.title}</h3>
                            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                                <span>{item.type}</span>
                                <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                <span>{item.size}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TrainerMaterials;
