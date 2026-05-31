import React from 'react';
import { FiStar } from 'react-icons/fi'; // Using Star for rating display
import Navbar from '../components/navbar';
import Footer from '../components/Footer';
import ProfileSidebar from '../components/ProfileSidebar';

export default function Reviews() {
    const reviews = [
        { id: 1, user: "John Doe", rating: 5, comment: "Excellent property! The agent was very professional and the viewing was seamless.", date: "2 days ago", property: "Luxury Apartment in Kilimani" },
        { id: 2, user: "Jane Smith", rating: 4, comment: "Nice environment, but the road network needs improvement. House is perfect though.", date: "1 week ago", property: "Prime 50x100 Plot" },
    ];

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            <Navbar />

            <main className="flex-grow py-8 px-4 md:px-6 max-w-[1400px] mx-auto w-full">
                <h1 className="text-2xl font-bold text-blue-900 mb-8">My Reviews</h1>

                <div className="flex flex-col lg:flex-row gap-8 items-start">
                    <div className="w-full lg:w-72 flex-shrink-0">
                        <ProfileSidebar />
                    </div>

                    <div className="flex-1 w-full bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <div className="space-y-6">
                            {reviews.map((review) => (
                                <div key={review.id} className="border-b border-gray-100 pb-6 last:border-0 last:pb-0">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h4 className="font-bold text-gray-900">{review.user}</h4>
                                            <p className="text-xs text-blue-600 font-medium">{review.property}</p>
                                        </div>
                                        <span className="text-xs text-gray-400">{review.date}</span>
                                    </div>
                                    <div className="flex items-center gap-1 mb-2 text-yellow-500">
                                        {[...Array(5)].map((_, i) => (
                                            <FiStar key={i} className={i < review.rating ? "fill-current" : "text-gray-300"} />
                                        ))}
                                    </div>
                                    <p className="text-gray-600 text-sm">
                                        "{review.comment}"
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
