import React from 'react';
import { FiArrowRight } from 'react-icons/fi';
import ProductCard from './ProductCard';
import { supabase } from '../lib/supabase';



export default function ProductList() {
    const [listings, setListings] = React.useState([]);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        fetchListings();
    }, []);

    async function fetchListings() {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('listings')
                .select('*')
                .eq('status', 'Active')  
                .in('payment_status', ['Verified', 'Waived'])  
                .order('created_at', { ascending: false })
                .limit(20);
            if (error) throw error;
            setListings(data || []);
        } catch (error) {
            console.error('Error fetching listings:', error);
            setListings([]);
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return (
            <section className="py-12">
                <div className="max-w-[1400px] mx-auto px-4 md:px-6">
                    <div className="h-64 flex items-center justify-center">
                        <p className="text-gray-400 text-sm font-semibold uppercase tracking-wider">
                            Loading properties…
                        </p>
                    </div>
                </div>
            </section>
        );
    }

    if (!listings.length) return null;

    return (
        <section className="py-12">
            <div className="max-w-[1400px] mx-auto px-4 md:px-6">
                {/* Section Header */}
                <div className="text-center mb-10">
                    <h2 className="text-3xl md:text-3xl font-bold text-gray-900 leading-tight">
                        Available <span className="text-blue-600">Apartments, Land,</span>
                        <br /> and more
                    </h2>
                </div>

                {/* Grid Layout - 4 Columns on Desktop */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {listings.map((item) => (
                        <ProductCard key={item.id} item={item} />
                    ))}
                </div>

                {/* Mobile View All Button */}
                <div className="mt-8 md:hidden flex justify-center">
                    <a
                        href="/products"
                        className="w-full py-3 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                    >
                        View All Listings <FiArrowRight />
                    </a>
                </div>
            </div>
        </section>
    );
}