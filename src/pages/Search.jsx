import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiInbox, FiGrid, FiList, FiLoader } from 'react-icons/fi';
import Navbar from '../components/navbar';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import { useLanguage } from '../context/LanguageContext';
import { supabase } from '../lib/supabase';

// ─────────────────────────────────────────────────────────────────
// SEARCH PAGE
//
// Shows only listings that are:
//   - status = 'Active' (publicly visible, admin approved)
//   - payment_status IN ('Verified', 'Waived') (listing fee confirmed)
//
// Searches across: title, location, category, description
// ─────────────────────────────────────────────────────────────────

export default function Search() {
    const { t } = useLanguage();
    const [searchParams, setSearchParams] = useSearchParams();
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
    const [viewMode, setViewMode] = useState('grid');

    // Handle Mobile View Default
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 768) {
                setViewMode('list');
            } else {
                setViewMode('grid');
            }
        };
        handleResize();
    }, []);

    // Fetch all Active + payment-verified listings on mount
    useEffect(() => {
        const fetchListings = async () => {
            setLoading(true);
            try {
                const { data, error } = await supabase
                    .from('listings')
                    .select('*')
                    .eq('status', 'Active')  // Only publicly visible
                    .in('payment_status', ['Verified', 'Waived'])  // Only fee-confirmed
                    .order('created_at', { ascending: false });

                if (error) throw error;
                setListings(data || []);
            } catch (err) {
                console.error('Search fetch error:', err);
                setListings([]);
            } finally {
                setLoading(false);
            }
        };

        fetchListings();
    }, []);

    // Client-side filtering for search query
    const filteredProducts = listings.filter(item => {
        if (!searchQuery) return true;

        const query = searchQuery.toLowerCase();
        return (
            (item.title && item.title.toLowerCase().includes(query)) ||
            (item.location && item.location.toLowerCase().includes(query)) ||
            (item.category && item.category.toLowerCase().includes(query)) ||
            (item.description && item.description.toLowerCase().includes(query)) ||
            (item.details?.description && item.details.description.toLowerCase().includes(query))
        );
    });

    const handleSearch = (e) => {
        const query = e.target.value;
        setSearchQuery(query);
        setSearchParams(query ? { q: query } : {});
    };

    return (
        <div className="min-h-screen flex flex-col font-sans">
            <Navbar />

            <main className="flex-grow pt-8 pb-16 px-4 md:px-6 max-w-[1440px] mx-auto w-full">
                {/* Search Header */}
                <div className="flex flex-col items-center mb-12">
                    <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
                        {t("search_title")}
                    </h1>
                    <div className="relative w-full max-w-2xl px-4">
                        <div className="relative flex items-center">
                            <FiSearch className="absolute left-6 top-1/2 -translate-y-1/2 text-blue-500 text-xl" />
                            <input
                                type="text"
                                placeholder={t("search_placeholder")}
                                value={searchQuery}
                                onChange={handleSearch}
                                className="w-full pl-14 pr-6 py-4 bg-white border-2 border-blue-100 rounded-2xl text-lg shadow-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                                autoFocus
                            />
                        </div>
                    </div>
                </div>

                {/* Loading State */}
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-32">
                        <FiLoader className="animate-spin text-4xl text-blue-500 mb-4" />
                        <p className="text-gray-500 font-semibold">{t("search_loading")}</p>
                    </div>
                ) : (
                    <>
                        {/* Results Section */}
                        <div className="flex flex-col gap-6">
                            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">
                                        {searchQuery
                                            ? t("search_results_for").replace("{query}", searchQuery)
                                            : t("search_all_listings")}
                                    </h2>
                                    <p className="text-gray-500 text-sm font-medium">
                                        {t("search_found_count")
                                            .replace("{count}", filteredProducts.length)
                                            .replace("{plural}", filteredProducts.length !== 1 ? 's' : '')}
                                    </p>
                                </div>

                                {/* View Switcher */}
                                <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
                                    <button
                                        onClick={() => setViewMode('grid')}
                                        className={`p-2 rounded-lg transition-all ${viewMode === 'grid'
                                            ? 'bg-blue-600 text-white shadow-md'
                                            : 'text-gray-400 hover:text-blue-600'
                                            }`}
                                        title="Grid View"
                                    >
                                        <FiGrid className="text-lg" />
                                    </button>
                                    <button
                                        onClick={() => setViewMode('list')}
                                        className={`p-2 rounded-lg transition-all ${viewMode === 'list'
                                            ? 'bg-blue-600 text-white shadow-md'
                                            : 'text-gray-400 hover:text-blue-600'
                                            }`}
                                        title="List View"
                                    >
                                        <FiList className="text-lg" />
                                    </button>
                                </div>
                            </div>

                            {/* Results Grid/List */}
                            {filteredProducts.length > 0 ? (
                                <div
                                    className={
                                        viewMode === 'grid'
                                            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-6'
                                            : 'flex flex-col gap-4'
                                    }
                                >
                                    {filteredProducts.map((product) => (
                                        <ProductCard
                                            key={product.id}
                                            item={product}
                                            variant={viewMode === 'grid' ? 'card' : 'list'}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-32 bg-white rounded-3xl border border-dashed border-gray-200 shadow-sm">
                                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                                        <FiInbox className="text-gray-300 text-4xl" />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                                        {t("search_no_results_title")}
                                    </h3>
                                    <p className="text-gray-500 text-center max-w-md px-6">
                                        {t("search_no_results_desc")}
                                    </p>
                                    <button
                                        onClick={() => {
                                            setSearchQuery('');
                                            setSearchParams({});
                                        }}
                                        className="mt-8 bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/30"
                                    >
                                        {t("search_btn_clear")}
                                    </button>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </main>

            <Footer />
        </div>
    );
}