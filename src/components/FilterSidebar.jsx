import React, { useState } from 'react';
import { FiFilter, FiChevronDown, FiChevronUp, FiX, FiMapPin, FiTag, FiDollarSign } from 'react-icons/fi';
import { useLanguage } from '../context/LanguageContext';

export default function FilterSidebar({ isOpen, onClose, filters, setFilters }) {
    const { t } = useLanguage();

    // Internal state only for UI expansion, not data
    const [expanded, setExpanded] = useState({
        category: true,
        price: true,
        location: true
    });

    const toggleSection = (section) => {
        setExpanded(prev => ({ ...prev, [section]: !prev[section] }));
    };

    const handleCategoryChange = (key) => {
        setFilters(prev => ({
            ...prev,
            categories: { ...prev.categories, [key]: !prev.categories[key] }
        }));
    };

    const locations = [
        { id: 'all', name: t('filter_all_locations'), val: '' },
        { id: 'kigali', name: t('loc_kigali'), val: 'Kigali' },
        { id: 'musanze', name: t('loc_musanze'), val: 'Musanze' },
        { id: 'rubavu', name: t('loc_rubavu'), val: 'Rubavu' },
        { id: 'huye', name: t('loc_huye'), val: 'Huye' },
        { id: 'rwamagana', name: t('loc_rwamagana'), val: 'Rwamagana' },
        { id: 'nyagatare', name: t('loc_nyagatare'), val: 'Nyagatare' },
        { id: 'gisenyi', name: t('loc_gisenyi'), val: 'Gisenyi' },
        { id: 'kibuye', name: t('loc_kibuye'), val: 'Kibuye' },
    ];

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity"
                    onClick={onClose}
                />
            )}

            {/* Sidebar Container */}
            <aside className={`
                fixed inset-y-0 left-0 w-80 bg-white/90 backdrop-blur-xl shadow-2xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:shadow-none lg:w-80 lg:block z-50
                ${isOpen ? 'translate-x-0' : '-translate-x-full'}
            `}>
                <div className="h-full overflow-y-auto p-6 border-r border-gray-100 flex flex-col">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                                <FiFilter className="text-xl" />
                            </div>
                            <h3 className="font-bold text-xl text-gray-900">{t("filter_title")}</h3>
                        </div>
                        <button onClick={onClose} className="lg:hidden p-2 hover:bg-gray-100 rounded-full transition-colors">
                            <FiX className="text-xl" />
                        </button>
                    </div>

                    <div className="space-y-8 flex-1">
                        {/* Category Filter */}
                        <div className="bg-gray-50/50 rounded-2xl p-4 border border-gray-100">
                            <button
                                className="flex items-center justify-between w-full text-left font-bold text-gray-800 mb-4"
                                onClick={() => toggleSection('category')}
                            >
                                <div className="flex items-center gap-2">
                                    <FiTag className="text-blue-500" />
                                    <span>{t("filter_category")}</span>
                                </div>
                                {expanded.category ? <FiChevronUp /> : <FiChevronDown />}
                            </button>

                            {expanded.category && (
                                <div className="space-y-3 pl-1">
                                    {Object.entries(filters.categories).map(([key, checked]) => (
                                        <label key={key} className="flex items-center cursor-pointer group">
                                            <div className="relative flex items-center">
                                                <input
                                                    type="checkbox"
                                                    checked={checked}
                                                    onChange={() => handleCategoryChange(key)}
                                                    className="peer appearance-none w-5 h-5 border-2 border-gray-300 rounded-md checked:bg-blue-600 checked:border-blue-600 transition-all"
                                                />
                                                <svg className="absolute w-3.5 h-3.5 text-white pointer-events-none opacity-0 peer-checked:opacity-100 left-[3px] top-[3px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4">
                                                    <polyline points="20 6 9 17 4 12" />
                                                </svg>
                                            </div>
                                            <span className="ml-3 text-sm font-medium text-gray-600 capitalize group-hover:text-blue-600 transition-colors">{key}</span>
                                        </label>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Price Range */}
                        <div className="bg-gray-50/50 rounded-2xl p-4 border border-gray-100">
                            <button
                                className="flex items-center justify-between w-full text-left font-bold text-gray-800 mb-4"
                                onClick={() => toggleSection('price')}
                            >
                                <div className="flex items-center gap-2">
                                    <FiDollarSign className="text-blue-500" />
                                    <span>{t("filter_price")}</span>
                                </div>
                                {expanded.price ? <FiChevronUp /> : <FiChevronDown />}
                            </button>

                            {expanded.price && (
                                <div className="space-y-5 px-1 pb-2">
                                    <input
                                        type="range"
                                        min="0"
                                        max="1000000000"
                                        step="1000000"
                                        value={filters.priceRange}
                                        onChange={(e) => setFilters(prev => ({ ...prev, priceRange: e.target.value }))}
                                        className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                                    />
                                    <div className="flex flex-col gap-1">
                                        <div className="flex justify-between text-[10px] text-gray-400 uppercase tracking-wider font-bold">
                                            <span>MIN</span>
                                            <span>MAX</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-gray-400">0 RWF</span>
                                            <span className="text-sm font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-md">
                                                {parseInt(filters.priceRange).toLocaleString()} RWF
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Location */}
                        <div className="bg-gray-50/50 rounded-2xl p-4 border border-gray-100">
                            <button
                                className="flex items-center justify-between w-full text-left font-bold text-gray-800 mb-4"
                                onClick={() => toggleSection('location')}
                            >
                                <div className="flex items-center gap-2">
                                    <FiMapPin className="text-blue-500" />
                                    <span>{t("filter_location")}</span>
                                </div>
                                {expanded.location ? <FiChevronUp /> : <FiChevronDown />}
                            </button>

                            {expanded.location && (
                                <div className="relative">
                                    <select
                                        value={locations.find(l => l.val === filters.search)?.val || ''}
                                        onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                                        className="w-full pl-3 pr-10 py-2.5 border-2 border-gray-200 rounded-xl bg-white text-sm font-medium text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none transition-all"
                                    >
                                        {locations.map(loc => (
                                            <option key={loc.id} value={loc.val}>{loc.name}</option>
                                        ))}
                                    </select>
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                        <FiChevronDown />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="pt-6 mt-auto">
                        <button
                            onClick={onClose}
                            className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-black rounded-2xl hover:shadow-lg hover:shadow-blue-500/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                        >
                            {t("filter_apply")}
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
}
