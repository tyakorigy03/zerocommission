import React from 'react';
import Navbar from '../components/navbar';
import Footer from '../components/Footer';
import ProfileSidebar from '../components/ProfileSidebar';
import ProductCard from '../components/ProductCard';

export default function Favorites() {
    // Mock data for favorites (would typically come from API)
    const favorites = [
        { id: 1, title: "Luxury Apartment in Kilimani", location: "Kilimani, Nairobi", price: "KES 18,000,000", image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?q=80&w=800&auto=format&fit=crop", type: "Sale", category: "Apartment", beds: 3, baths: 3, sqft: "1,800" },
        { id: 3, title: "Modern 4BR Townhouse", location: "Lavington, Nairobi", price: "KES 45,000,000", image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=800&auto=format&fit=crop", type: "Sale", category: "House", beds: 4, baths: 5, sqft: "3,200" },
    ];

    return (
        <div className="min-h-screen flex flex-col font-sans">
            <Navbar />

            <main className="flex-grow py-8 px-4 md:px-6 max-w-[1400px] mx-auto w-full">
                <h1 className="text-2xl font-bold text-blue-900 mb-8">My Favorites</h1>

                <div className="flex flex-col lg:flex-row gap-8 items-start">
                    <div className="w-full lg:w-72 flex-shrink-0">
                        <ProfileSidebar />
                    </div>

                    <div className="flex-1 w-full">
                        {favorites.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {favorites.map(item => (
                                    <ProductCard key={item.id} item={item} />
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white p-12 rounded-xl text-center border border-gray-100">
                                <p className="text-gray-500">No favorite properties yet.</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
