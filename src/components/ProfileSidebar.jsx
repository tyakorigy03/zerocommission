
import React, { useState } from 'react';
import { FiGrid, FiUser, FiList, FiHeart, FiMessageSquare, FiLock, FiMenu, FiX, FiCheckCircle, FiTrendingUp } from 'react-icons/fi';
import { useLocation } from 'react-router-dom';
import { useUser } from '../context/UserContext';

export default function ProfileSidebar() {
    const [isOpen, setIsOpen] = useState(false);
    const location = useLocation();
    const currentPath = location.pathname;
    const { user } = useUser();

    const menuItems = [
        { name: 'Dashboard', icon: <FiGrid />, path: '/dashboard' },
        ...(user?.role === 'admin' ? [
            { name: 'Approvals', icon: <FiCheckCircle />, path: '/admin/approvals' }
        ] : []),
        ...(['admin', 'accountant', 'trainer', 'agent'].includes(user?.role) ? [
            { name: 'Management', icon: <FiTrendingUp />, path: '/management' }
        ] : []),
        { name: 'My Listings', icon: <FiList />, path: '/listings' },
        { name: 'Favorites', icon: <FiHeart />, path: '/favorites' },
        { name: 'Reviews', icon: <FiMessageSquare />, path: '/reviews' },
        { name: 'Change Password', icon: <FiLock />, path: '/change-password' },
    ];

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6 lg:mb-0">
            {/* Mobile Header */}
            <div className="lg:hidden p-4 flex items-center justify-between border-b border-gray-100 bg-gray-50">
                <span className="font-bold text-gray-700">Dashboard Menu</span>
                <button onClick={() => setIsOpen(!isOpen)} className="p-2 text-gray-600 hover:bg-gray-200 rounded-lg">
                    {isOpen ? <FiX size={24} /> : <FiMenu size={24} />}
                </button>
            </div>

            {/* Menu Options - Hidden on mobile unless toggled */}
            <div className={`${isOpen ? 'block' : 'hidden'} lg:block py - 2`}>
                {menuItems.map((item) => {
                    const isActive = currentPath === item.path;
                    return (
                        <a
                            key={item.path}
                            href={item.path}
                            className={`
                flex items-center gap-3 px-6 py-4 text-sm font-medium transition-colors border-l-4
                ${isActive
                                    ? 'bg-blue-50 text-blue-600 border-blue-600'
                                    : 'text-gray-600 border-transparent hover:bg-gray-50 hover:text-blue-600'
                                }
`}
                        >
                            <span className="text-lg">{item.icon}</span>
                            {item.name}
                        </a>
                    );
                })}
            </div>
        </div>
    );
}
