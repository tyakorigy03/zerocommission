import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiFilter, FiGrid, FiList, FiChevronDown, FiX } from 'react-icons/fi';
import Navbar from '../components/navbar';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import FilterSidebar from '../components/FilterSidebar';
import { useLanguage } from '../context/LanguageContext';
import { Modal } from './dashboards/components/DashboardComponents';

import { supabase } from '../lib/supabase';

export default function Products() {
    const { t } = useLanguage();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchParams, setSearchParams] = useSearchParams();

    useEffect(() => {
        fetchActiveListings();
    }, []);

    async function fetchActiveListings() {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('listings')
                .select('*')
                .eq('status', 'Active')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setListings(data || []);
        } catch (err) {
            console.error('Error fetching marketplace listings:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    const [filters, setFilters] = useState({
        categories: {
            apartments: false,
            houses: false,
            land: false,
            commercial: false,
            vehicles: false,
            properties: false,
            electronics: false
        },
        priceRange: 1000000000,
        bedrooms: 'any',
        search: ''
    });

    // Sync URL params to State on Mount / URL Change
    useEffect(() => {
        const categoryParam = searchParams.get('category');
        const locationParam = searchParams.get('location');
        const typeParam = searchParams.get('type');
        const priceParam = searchParams.get('price');

        setFilters(prev => {
            const newFilters = { ...prev };

            if (categoryParam) {
                newFilters.categories = {
                    ...prev.categories,
                    [categoryParam.toLowerCase()]: true
                };
            }

            if (locationParam) {
                newFilters.search = locationParam;
            }

            if (typeParam) {
                // If type is specified, also check it in categories or as a search term
                if (newFilters.categories[typeParam.toLowerCase()] !== undefined) {
                    newFilters.categories[typeParam.toLowerCase()] = true;
                } else {
                    newFilters.search = (newFilters.search ? newFilters.search + ' ' : '') + typeParam;
                }
            }

            if (priceParam) {
                if (priceParam.includes('+')) {
                    newFilters.priceRange = 10000000000; // Large number for 500M+
                } else if (priceParam.includes('-')) {
                    const parts = priceParam.split('-');
                    newFilters.priceRange = parseInt(parts[1]) || 1000000000;
                }
            }

            return newFilters;
        });
    }, [searchParams]);

    if (loading) return (
        <div className="min-h-screen flex flex-col font-sans">
            <Navbar />
            <div className="flex-grow min-h-[calc(100vh-100px)] flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
            </div>
            <Footer />
        </div>
    );

    // Filtering Logic
    const filteredProducts = (listings || []).filter(item => {

        // 2. Category Check
        const activeCategories = Object.entries(filters.categories)
            .filter(([_, isActive]) => isActive)
            .map(([key]) => key.toLowerCase());

        // If no categories selected, show all (or if generic 'properties' selected, show real estate)
        if (activeCategories.length > 0) {
            // Mapping UI categories to Data categories logic
            const itemCategory = item.category?.toLowerCase() || '';
            const itemType = item.type?.toLowerCase() || '';

            const matches = activeCategories.some(cat => {
                // Simple mapping for demo: 
                // 'vehicles' matches 'Vehicle', 'apartments' matches 'Apartment', etc.
                // 'properties' could be a catch-all for real estate
                if (cat === 'properties') return ['apartment', 'house', 'land'].includes(itemCategory.toLowerCase());
                if (cat === 'vehicles') return itemCategory === 'vehicle';
                return itemCategory.includes(cat) || cat.includes(itemCategory);
            });

            if (!matches) return false;
        }

        // 3. Price Check
        // Clean price string (e.g., "RWF 50,000,000") to number
        const priceVal = parseInt(item.price.replace(/[^0-9]/g, '')) || 0;
        if (priceVal > filters.priceRange) return false;

        // 4. Search Query
        if (filters.search) {
            const query = filters.search.toLowerCase();
            return (
                item.title.toLowerCase().includes(query) ||
                item.location.toLowerCase().includes(query)
            );
        }

        return true;
    });

    return (
        <div className="min-h-screen flex flex-col font-sans">
            <Navbar />

            <main className="flex-grow min-h-screen pt-8 pb-16 px-4 md:px-6 max-w-[1440px] mx-auto w-full">
                {/* Page Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{t("market_title")}</h1>
                        <p className="text-gray-500 text-sm mt-1">{t("market_subtitle").replace("{count}", filteredProducts.length)}</p>
                    </div>
                    <div className="flex items-center gap-2 md:gap-3 w-full md:w-auto mt-2 md:mt-0">
                        <button
                            className="flex items-center gap-2 px-3 md:px-4 h-10 md:h-[42px] bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 lg:hidden transition-all active:scale-95"
                            onClick={() => setIsSidebarOpen(true)}
                        >
                            <FiFilter className="text-gray-500" /> {t("market_filters")}
                        </button>

                        {/* Mobile Search Trigger */}
                        <div className="md:hidden max-w-[100px] md:max-w-full md:flex-1 group">
                            <button
                                onClick={() => setIsSearchModalOpen(true)}
                                className="w-full flex items-center gap-3 pl-3.5 pr-4 h-10 border border-gray-200 rounded-xl text-sm bg-white shadow-sm hover:border-blue-500/50 hover:bg-slate-50/50 transition-all text-gray-400"
                            >
                                <FiSearch size={20} className="text-gray-400 group-hover:text-blue-500 transition-colors" />
                                <span className="truncate">{filters.search || t("market_search_placeholder")}</span>
                            </button>
                        </div>

                        {/* Desktop Search Input */}
                        <div className="hidden md:block relative md:w-72 group">
                            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                            <input
                                type="text"
                                placeholder={t("market_search_placeholder")}
                                value={filters.search}
                                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                                className="w-full pl-10 pr-4 h-10 md:h-[42px] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white shadow-sm transition-all"
                            />
                        </div>

                        <div className="relative min-w-[130px] md:min-w-[150px]">
                            <select className="w-full appearance-none px-4 pr-10 h-10 md:h-[42px] border border-gray-200 rounded-xl text-sm font-medium text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm cursor-pointer transition-all">
                                <option>{t("market_sort_newest")}</option>
                                <option>{t("market_sort_price_low")}</option>
                                <option>{t("market_sort_price_high")}</option>
                            </select>
                            <FiChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                        </div>
                    </div>
                </div>

                <div className="flex gap-8 items-start">
                    {/* Sidebar Filters */}
                    <FilterSidebar
                        isOpen={isSidebarOpen}
                        onClose={() => setIsSidebarOpen(false)}
                        filters={filters}
                        setFilters={setFilters}
                    />

                    {/* Product Grid */}
                    <div className="flex-1 w-full">
                        {filteredProducts.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                                {filteredProducts.map(product => (
                                    <ProductCard key={product.id} item={product} />
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-dashed border-gray-200">
                                <p className="text-gray-500 font-medium">{t("market_no_results")}</p>
                                <button
                                    onClick={() => setFilters(prev => ({ ...prev, categories: {}, search: '' }))}
                                    className="mt-4 text-blue-600 hover:underline text-sm font-bold"
                                >
                                    {t("market_clear_filters")}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <Footer />

            {/* Mobile Search Modal */}
            <Modal
                isOpen={isSearchModalOpen}
                onClose={() => setIsSearchModalOpen(false)}
                title={t("market_search_placeholder")}
                size="md"
            >
                <div className="p-6">
                    <div className="relative mb-6">
                        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500 text-lg" />
                        <input
                            autoFocus
                            type="text"
                            placeholder={t("market_search_placeholder")}
                            value={filters.search}
                            onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                            onKeyDown={(e) => e.key === 'Enter' && setIsSearchModalOpen(false)}
                            className="w-full pl-12 pr-12 py-3.5 bg-slate-100/50 border border-slate-200 focus:bg-white rounded-2xl text-base font-medium transition-all focus:outline-none focus:ring-2 focus:ring-slate-200"
                        />
                        {filters.search && (
                            <button 
                                onClick={() => setFilters(prev => ({ ...prev, search: '' }))}
                                className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 bg-slate-200 text-slate-500 rounded-full hover:bg-slate-300 transition-colors"
                            >
                                <FiX size={14} />
                            </button>
                        )}
                    </div>
                    
                    <button
                        onClick={() => setIsSearchModalOpen(false)}
                        className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-sm uppercase tracking-wider shadow-[0_10px_20px_rgba(37,99,235,0.3)] hover:bg-blue-700 transition-all active:scale-[0.98]"
                    >
                        {t("hero_search_btn")}
                    </button>

                    <div className="mt-8">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{t("market_filters")}</h4>
                        <div className="grid grid-cols-2 gap-3">
                            {Object.entries(filters.categories).slice(0, 4).map(([cat, isActive]) => (
                                <button
                                    key={cat}
                                    onClick={() => setFilters(prev => ({
                                        ...prev,
                                        categories: { ...prev.categories, [cat]: !isActive }
                                    }))}
                                    className={`px-4 py-3 rounded-xl text-xs font-bold transition-all border ${
                                        isActive 
                                        ? "bg-blue-50 border-blue-200 text-blue-700 shadow-sm" 
                                        : "bg-white border-slate-100 text-slate-600 hover:border-slate-300"
                                    }`}
                                >
                                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
