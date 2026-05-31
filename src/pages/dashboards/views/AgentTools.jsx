import React from 'react';
import { FiActivity, FiFileText, FiMap, FiVideo, FiDownload, FiArrowRight } from 'react-icons/fi';

const AgentTools = () => {
    const tools = [
        { name: "Mortgage Calculator", desc: "Calculate monthly payments for clients.", icon: FiActivity, color: "text-blue-600 bg-blue-50", hover: "hover:border-blue-200" },
        { name: "Contract Templates", desc: "Download standard rental/sale agreements.", icon: FiFileText, color: "text-emerald-600 bg-emerald-50", hover: "hover:border-emerald-200" },
        { name: "Area Guides", desc: "Access comprehensive data on neighborhoods.", icon: FiMap, color: "text-orange-600 bg-orange-50", hover: "hover:border-orange-200" },
        { name: "Create Video Tour", desc: "Tips and tools for shooting property videos.", icon: FiVideo, color: "text-purple-600 bg-purple-50", hover: "hover:border-purple-200" },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-2 pb-6 border-b border-slate-200">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">Agent Toolkit</h1>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Resources to help you close deals faster</p>
            </div>

            {/* Tools Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tools.map((tool, i) => (
                    <div key={i} className={`group bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col items-start ${tool.hover}`}>
                        <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-5 transition-transform group-hover:scale-110 ${tool.color}`}>
                            <tool.icon size={28} />
                        </div>
                        <h3 className="font-black text-slate-900 text-lg mb-2 group-hover:text-slate-700 transition-colors">{tool.name}</h3>
                        <p className="text-sm text-slate-500 mb-6 font-medium leading-relaxed">{tool.desc}</p>
                        <div className="mt-auto w-full pt-4 border-t border-slate-50">
                            <button className="w-full flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wide group-hover:text-slate-900 transition-colors">
                                Launch Tool
                                <span className="bg-slate-50 p-1.5 rounded-full group-hover:bg-slate-900 group-hover:text-white transition-colors">
                                    <FiArrowRight />
                                </span>
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AgentTools;
