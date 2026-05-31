import React, { useState } from 'react';
import { FiDollarSign, FiSettings, FiCheck, FiX, FiInfo, FiSearch, FiAlertTriangle, FiActivity, FiUser, FiGlobe } from 'react-icons/fi';

export default function AdminSettings() {
    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-2 pb-6 border-b border-slate-200">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">System Configuration</h1>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Global platform rules, pricing and authority settings</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Pricing Strategy Card */}
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden p-6 flex flex-col h-full">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                            <FiDollarSign size={20} />
                        </div>
                        <div>
                            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">Pricing Strategy</h3>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Base fees & commissions</p>
                        </div>
                    </div>

                    <div className="space-y-1">
                        {[
                            { label: "Upload Fee (Sale)", value: "RWF 15,000" },
                            { label: "Upload Fee (Rent)", value: "RWF 10,000" },
                            { label: "Agent Referral Margin", value: "RWF 5,000" },
                            { label: "Trainer Commission", value: "2.5%" },
                        ].map((item, i) => (
                            <div key={i} className="flex items-center justify-between py-4 border-b border-slate-50 last:border-0 hover:bg-slate-50 px-2 rounded-lg transition-colors group">
                                <span className="text-xs font-bold text-slate-600 group-hover:text-slate-900">{item.label}</span>
                                <div className="flex items-center gap-4">
                                    <span className="text-xs font-mono font-bold text-slate-900 bg-slate-100 px-2 py-1 rounded">{item.value}</span>
                                    <button className="text-[10px] font-bold text-blue-600 uppercase hover:text-blue-700 tracking-wide opacity-0 group-hover:opacity-100 transition-opacity">Edit</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Platform Rules Card */}
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden p-6 flex flex-col h-full">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                            <FiSettings size={20} />
                        </div>
                        <div>
                            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">Platform Rules</h3>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Toggles & Feature Flags</p>
                        </div>
                    </div>

                    <div className="space-y-1">
                        {[
                            { label: "Mandatory Fee Verification", status: true },
                            { label: "Automatic Agent Payouts", status: false },
                            { label: "Public Property Previews", status: true },
                            { label: "Global Maintenance Mode", status: false },
                        ].map((item, i) => (
                            <div key={i} className="flex items-center justify-between py-4 border-b border-slate-50 last:border-0 hover:bg-slate-50 px-2 rounded-lg transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className={`w-2 h-2 rounded-full ${item.status ? 'bg-emerald-500' : 'bg-slate-300'}`}></div>
                                    <span className="text-xs font-bold text-slate-600">{item.label}</span>
                                </div>
                                <button className={`relative w-11 h-6 rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${item.status ? 'bg-slate-900' : 'bg-slate-200'}`}>
                                    <span className="sr-only">Toggle {item.label}</span>
                                    <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition duration-200 ease-in-out mt-1 ${item.status ? 'translate-x-6' : 'translate-x-1'}`} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export const AdminLogsView = () => {
    // Mock Logs Data
    const logs = [
        { id: "LOG-9281", action: "User Login", user: "Admin (You)", ip: "192.168.1.1", time: "Just now", status: "Success" },
        { id: "LOG-9280", action: "Property Approved", user: "Admin (You)", ip: "192.168.1.1", time: "2 mins ago", status: "Success" },
        { id: "LOG-9279", action: "Failed Login Attempt", user: "Unknown", ip: "105.23.12.4", time: "15 mins ago", status: "Warning" },
        { id: "LOG-9278", action: "System Config Update", user: "Super Admin", ip: "192.168.1.5", time: "1 hr ago", status: "Success" },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-2 pb-6 border-b border-slate-200">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">Master Audit</h1>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Real-time log of every authority action across the platform</p>
            </div>

            {/* Logs Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">System Activity Log</h3>
                    <div className="relative">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search logs..."
                            className="pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-slate-500 transition-colors w-64"
                        />
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-950 text-white border-b border-slate-200">
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider">Log ID</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider">Action</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider">User</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider">IP Address</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider">Time</th>
                                <th className="py-4 px-4 text-[10px] font-bold uppercase tracking-wider text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="text-slate-600 text-xs font-medium">
                            {logs.map((log, index) => (
                                <tr key={index} className="border-b border-slate-100 hover:bg-slate-50 transition-colors group">
                                    <td className="py-3 px-4 font-mono text-slate-500">{log.id}</td>
                                    <td className="py-3 px-4">
                                        <div className="flex items-center gap-2">
                                            <FiActivity className="text-slate-400" />
                                            <span className="font-bold text-slate-900">{log.action}</span>
                                        </div>
                                    </td>
                                    <td className="py-3 px-4">
                                        <div className="flex items-center gap-2">
                                            <FiUser className="text-slate-400" />
                                            <span>{log.user}</span>
                                        </div>
                                    </td>
                                    <td className="py-3 px-4">
                                        <div className="flex items-center gap-2">
                                            <FiGlobe className="text-slate-400" />
                                            <span className="font-mono">{log.ip}</span>
                                        </div>
                                    </td>
                                    <td className="py-3 px-4">{log.time}</td>
                                    <td className="py-3 px-4 text-right">
                                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${log.status === 'Success' ? 'bg-emerald-100 text-emerald-700' :
                                                log.status === 'Warning' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'
                                            }`}>
                                            {log.status === 'Success' ? <FiCheck size={10} /> : <FiAlertTriangle size={10} />}
                                            {log.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
