import React from 'react';
import { FiGrid, FiDollarSign, FiFileText, FiTrendingUp, FiCreditCard, FiCheckCircle, FiArrowLeft, FiUsers, FiHome } from 'react-icons/fi';
import { NavLink } from 'react-router-dom';

const AccountantSidebar = ({ theme }) => {
    const menuItems = [
        {
            group: 'Financial Ledger', items: [
                { name: "Treasury Hub", icon: <FiGrid />, path: '/dashboard/accountant' },
                { name: "Upload Fees", icon: <FiDollarSign />, path: '/dashboard/accountant/upload-fees' },
                { name: "Rent & Sales", icon: <FiCreditCard />, path: '/dashboard/accountant/transactions' },
                { name: "Agent Payouts", icon: <FiCheckCircle />, path: '/dashboard/accountant/payouts' },
            ]
        },
        {
            group: 'Operations', items: [
                { name: 'Fee Verifications', icon: <FiCheckCircle />, path: '/dashboard/accountant/verifications' },
                { name: 'My Properties', icon: <FiHome />, path: '/dashboard/accountant/properties' },
                { name: 'My Sellers', icon: <FiUsers />, path: '/dashboard/accountant/sellers' },
                // { name: 'Expense Matrix', icon: <FiFileText />, path: '/dashboard/accountant/expenses' },
                // { name: 'Budget Control', icon: <FiTrendingUp />, path: '/dashboard/accountant/pricing' },
            ]
        }
    ];

    return (
        <div className="space-y-8">
            {menuItems.map((group, idx) => (
                <div key={idx} className="space-y-0.5">
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-[0.1em] mb-2 ml-4 opacity-50">{group.group}</p>
                    {group.items.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end
                            className={({ isActive }) => `
                                flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-300 relative group
                                ${isActive
                                    ? 'bg-white/10 text-white shadow-md'
                                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                                }
                            `}
                        >
                            {({ isActive }) => (
                                <>
                                    <div className="flex items-center gap-2.5 relative z-10">
                                        <div className={`w-1 h-1 rounded-full transition-all duration-500 ${isActive ? `${theme.accent} scale-100` : 'bg-transparent scale-0 group-hover:bg-slate-700 group-hover:scale-100'}`} />
                                        <span className={`text-base transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:translate-x-1'}`}>
                                            {item.icon}
                                        </span>
                                        <span className="tracking-tight">{item.name}</span>
                                    </div>

                                    {isActive && (
                                        <div className={`absolute inset-0 rounded-lg border border-white/10 ${theme.glow} transition-all duration-500`} />
                                    )}

                                    <FiArrowLeft className={`text-[10px] transition-all duration-300 rotate-180 ${isActive ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2 group-hover:opacity-50 group-hover:translate-x-0'}`} />
                                </>
                            )}
                        </NavLink>
                    ))}
                </div>
            ))}
        </div>
    );
};

export default AccountantSidebar;
