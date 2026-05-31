import React from 'react';
import { createPortal } from 'react-dom';
import { FiX, FiCheck, FiAlertCircle, FiInfo } from 'react-icons/fi';
import { FiEdit3, FiEye } from 'react-icons/fi';

export const Card = ({ children, className = "" }) => (
    <div className={`bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 ${className}`}>
        {children}
    </div>
);

export const Badge = ({ children, variant = "default" }) => {
    const variants = {
        default: "bg-slate-100 text-slate-700 border-slate-200",
        success: "bg-emerald-50 text-emerald-700 border-emerald-200 ring-1 ring-emerald-600/20",
        warning: "bg-amber-50 text-amber-700 border-amber-200 ring-1 ring-amber-600/20",
        danger: "bg-rose-50 text-rose-700 border-rose-200 ring-1 ring-rose-600/20",
        info: "bg-blue-50 text-blue-700 border-blue-200 ring-1 ring-blue-600/20",
    };
    return (
        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${variants[variant]}`}>
            {children}
        </span>
    );
};

export const Header = ({ title, subtitle, actions }) => (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{title}</h1>
            <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
        </div>
        {actions && <div className="flex gap-3">{actions}</div>}
    </div>
);

export const StatsGrid = ({ stats }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, i) => (
            <div key={i} className={`bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all duration-300 group`}>
                <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-lg ${stat.bg || 'bg-slate-50 text-slate-500'} group-hover:scale-110 transition-transform duration-300`}>
                        <stat.icon size={20} />
                    </div>
                    {stat.change && (
                        <div className={`px-2 py-1 rounded-md text-[10px] font-bold ${stat.positive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                            {stat.positive ? '+' : ''}{stat.change}
                        </div>
                    )}
                </div>
                <div>
                    <h3 className="text-2xl font-bold text-slate-900 tracking-tight mb-1">{stat.value}</h3>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{stat.label}</p>
                </div>
            </div>
        ))}
    </div>
);

export const DataTable = ({ columns, data = [], emptyMessage = "No records found", onRowClick }) => (
    <div className="overflow-hidden bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-200">
                        {columns.map((col, i) => (
                            <th key={i} className={`px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider ${col.align === 'right' ? 'text-right' : ''}`}>
                                {col.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {data.length > 0 ? data.map((row, i) => (
                        <tr
                            key={i}
                            className={`hover:bg-slate-50/80 transition-colors duration-150 ${onRowClick ? 'cursor-pointer' : ''}`}
                            onClick={() => onRowClick && onRowClick(row)}
                        >
                            {columns.map((col, j) => (
                                <td key={j} className={`px-6 py-4 text-sm text-slate-600 ${col.align === 'right' ? 'text-right' : ''}`}>
                                    {col.render ? col.render(row) : row[col.accessor]}
                                </td>
                            ))}
                        </tr>
                    )) : (
                        <tr>
                            <td colSpan={columns.length} className="px-6 py-12 text-center text-sm text-slate-400 italic">
                                {emptyMessage}
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    </div>
);

export const Modal = ({ isOpen, onClose, title, children, footer, size = "md" }) => {
    if (!isOpen) return null;

    const sizeClasses = {
        sm: "max-w-sm",
        md: "max-w-md",
        lg: "max-w-lg",
        xl: "max-w-xl",
        "2xl": "max-w-2xl",
        "3xl": "max-w-3xl",
        "4xl": "max-w-4xl",
        "5xl": "max-w-5xl",
        "full": "max-w-full m-4",
    };

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-200">
            <div className={`bg-white w-full max-h-[90vh] flex flex-col rounded-2xl shadow-[0_20px_60px_rgba(15,23,42,0.5)] overflow-hidden animate-in zoom-in-95 duration-200 ${sizeClasses[size] || sizeClasses.md} border border-slate-200/50`}>
                <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white z-10 shrink-0">
                    <div>
                        <h3 className="text-lg font-black text-slate-900 tracking-tight">{title}</h3>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 -mr-2 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-900 rounded-full transition-all duration-200"
                    >
                        <FiX size={18} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                    {children}
                </div>

                {footer && (
                    <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3 shrink-0">
                        {footer}
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
};
