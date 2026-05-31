import React, { useState, useEffect } from "react";
import { FiChevronLeft, FiChevronRight, FiMapPin } from "react-icons/fi";
import { MdVerified } from "react-icons/md";
import { IoBedOutline, IoWaterOutline, IoHomeOutline, IoBusinessOutline, IoCarSportOutline } from "react-icons/io5";
import { useNavigate } from 'react-router-dom';
import { supabase } from "../lib/supabase";
export default function FeaturedListings() {
    const navigate = useNavigate();
    const [featuredListings, setFeaturedListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);

    useEffect(() => {
        const handleResize = () => setWindowWidth(window.innerWidth);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const fetchFeaturedListings = async () => {
            setLoading(true);
            try {
                const { data: activeListings, error: listingsError } = await supabase
                    .from('listings')
                    .select('id, title, price, location, category, listing_type, image, image_url, details, status, payment_status, created_at')
                    .eq('status', 'Active')
                    .in('payment_status', ['Verified', 'Waived'])
                    .order('created_at', { ascending: false });

                if (listingsError) throw listingsError;
                if (!activeListings || activeListings.length === 0) {
                    setFeaturedListings([]);
                    return;
                }

                // Step 2: Get "Sponsor Product" service ID
                const { data: sponsorService, error: serviceError } = await supabase
                    .from('services')
                    .select('id')
                    .eq('name', 'Sponsor Product')
                    .maybeSingle();

                if (serviceError) throw serviceError;

                let sponsoredListingIds = [];

                // Step 3: If sponsor service exists, get all approved sponsor service requests
                if (sponsorService) {
                    const { data: sponsorSRs, error: srError } = await supabase
                        .from('service_requests')
                        .select('listing_id')
                        .eq('service_id', sponsorService.id)
                        .eq('status', 'Approved')
                        .not('verified_by_id', 'is', null);  // must have accountant verification

                    if (srError) throw srError;
                    sponsoredListingIds = (sponsorSRs || []).map(sr => sr.listing_id);
                }

                // Step 4: Separate sponsored from regular listings
                const sponsored = activeListings.filter(l => sponsoredListingIds.includes(l.id));
                const regular   = activeListings.filter(l => !sponsoredListingIds.includes(l.id));

                // Step 5: Prioritize sponsored first, then fill with regular
                // Ensure at least 6 total if possible
                const combined = [...sponsored, ...regular].slice(0, Math.max(8, sponsored.length + 6));

                setFeaturedListings(combined);

            } catch (err) {
                console.error('FeaturedListings fetch error:', err);
                setFeaturedListings([]);
            } finally {
                setLoading(false);
            }
        };

        fetchFeaturedListings();
    }, []);

    // ── Property badge helper ────────────────────────────────────
    const getPropertyBadgeInfo = (listing) => {
        const category = listing.category || 'Property';
        const type     = listing.listing_type || 'Sale';

        if (category === "car" || category === "Vehicle") {
            return {
                text: "Car For Sale",
                icon: <IoCarSportOutline className="text-sm" />,
                bgColor: "bg-purple-600",
            };
        }

        if (category === "commercial" || category === "Office") {
            return {
                text: `Office For ${type}`,
                icon: <IoBusinessOutline className="text-sm" />,
                bgColor: "bg-cyan-600",
            };
        }

        const typeLower = (type || '').toLowerCase();

        if (typeLower === "sale" && listing.details?.bedrooms) {
            return {
                text: "House For Sale",
                icon: <IoHomeOutline className="text-sm" />,
                bgColor: "bg-green-600",
            };
        }

        if (typeLower === "rent" && listing.details?.bedrooms) {
            return {
                text: "Apartment For Rent",
                icon: <IoHomeOutline className="text-sm" />,
                bgColor: "bg-blue-600",
            };
        }

        if (typeLower === "sale") {
            return {
                text: "For Sale",
                icon: <IoBusinessOutline className="text-sm" />,
                bgColor: "bg-orange-600",
            };
        }

        if (typeLower === "rent") {
            return {
                text: "For Rent",
                icon: <IoBusinessOutline className="text-sm" />,
                bgColor: "bg-red-600",
            };
        }

        return {
            text: category,
            icon: <IoHomeOutline className="text-sm" />,
            bgColor: "bg-gray-600",
        };
    };

    // ── Carousel navigation ───────────────────────────────────────
    const viewCount = windowWidth < 768 ? 2 : 4;

    const handleNext = () => {
        setCurrentIndex((prev) =>
            prev + viewCount >= featuredListings.length ? 0 : prev + viewCount
        );
    };

    const handlePrev = () => {
        setCurrentIndex((prev) =>
            prev - viewCount < 0
                ? Math.max(0, featuredListings.length - viewCount)
                : prev - viewCount
        );
    };

    const safeIndex       = currentIndex >= featuredListings.length ? 0 : currentIndex;
    const visibleListings = featuredListings.slice(safeIndex, safeIndex + viewCount);
    const nextDisabled    = safeIndex + viewCount >= featuredListings.length;
    const prevDisabled    = safeIndex === 0;

    // ── Early return if no listings ───────────────────────────────
    if (loading) {
        return (
            <section className="py-12">
                <div className="max-w-[1400px] mx-auto px-4 md:px-6">
                    <div className="h-64 flex items-center justify-center">
                        <p className="text-gray-400 text-sm font-semibold uppercase tracking-wider">
                            Loading featured listings…
                        </p>
                    </div>
                </div>
            </section>
        );
    }

    if (featuredListings.length === 0) return null;

    return (
        <section className="py-12">
            <div className="max-w-[1400px] mx-auto px-4 md:px-6">
                <div className="flex items-end justify-between mb-8">
                    <div>
                        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                            Featured Listings
                        </h2>
                        <p className="text-gray-500 text-sm md:text-base">
                            Premium properties — sponsored listings shown first.
                        </p>
                    </div>

                    {/* Navigation Controls */}
                    <div className="flex gap-2">
                        <button
                            onClick={handlePrev}
                            disabled={prevDisabled}
                            className={`p-2 rounded-full border border-gray-200 transition-all ${
                                prevDisabled
                                    ? "text-gray-300 cursor-not-allowed"
                                    : "text-gray-700 hover:bg-gray-50 hover:border-blue-500 hover:text-blue-600 shadow-sm"
                            }`}
                        >
                            <FiChevronLeft className="text-xl" />
                        </button>
                        <button
                            onClick={handleNext}
                            disabled={nextDisabled}
                            className={`p-2 rounded-full border border-gray-200 transition-all ${
                                nextDisabled
                                    ? "text-gray-300 cursor-not-allowed"
                                    : "text-gray-700 hover:bg-gray-50 hover:border-blue-500 hover:text-blue-600 shadow-sm"
                            }`}
                        >
                            <FiChevronRight className="text-xl" />
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                    {visibleListings.map((listing) => {
                        const badgeInfo    = getPropertyBadgeInfo(listing);
                        const displayImage = listing.image || listing.image_url || "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?q=80&w=800&auto=format&fit=crop";

                        return (
                            <div
                                key={listing.id}
                                onClick={() => navigate(`/product/${listing.id}`)}
                                className="bg-[#f0f7ff] border border-blue-200 rounded-xl overflow-hidden hover:shadow-[0_8px_30px_rgb(59,130,246,0.12)] transition-all duration-300 group cursor-pointer"
                            >
                                {/* Image Container */}
                                <div className="relative h-48 overflow-hidden bg-gray-100">
                                    <img
                                        src={displayImage}
                                        alt={listing.title}
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                    />

                                    {/* Property Type Badge */}
                                    <div
                                        className={`absolute top-3 left-3 ${badgeInfo.bgColor} backdrop-blur-sm px-2 py-1.5 rounded-md text-[9px] font-bold uppercase tracking-wide text-white flex items-center gap-1.5 shadow-md`}
                                    >
                                        {badgeInfo.icon}
                                        <span className="whitespace-nowrap">{badgeInfo.text}</span>
                                    </div>

                                    {/* Verified Badge */}
                                    <div className="absolute top-3 right-3 bg-white/90 p-1.5 rounded-full shadow-sm">
                                        <MdVerified className="text-blue-500 text-sm" />
                                    </div>

                                    {/* Price Tag */}
                                    <div className="absolute bottom-3 left-3 bg-blue-600 text-white px-3 py-1 rounded-lg text-sm font-bold shadow-lg">
                                        {listing.price}
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-4">
                                    <h3 className="font-bold text-gray-900 truncate pr-2 group-hover:text-blue-600 transition-colors mb-2">
                                        {listing.title}
                                    </h3>

                                    <div className="flex items-center text-gray-500 text-xs mb-3 gap-1">
                                        <FiMapPin /> {listing.location || 'Location N/A'}
                                    </div>

                                    {/* Features Row */}
                                    {listing.details?.bedrooms || listing.details?.bathrooms ? (
                                        <div className="flex items-center gap-4 text-sm text-gray-600 border-t border-gray-50 pt-3">
                                            {listing.details.bedrooms && (
                                                <div className="flex items-center gap-1.5">
                                                    <IoBedOutline className="text-gray-400 text-lg" />
                                                    <span className="font-semibold">{listing.details.bedrooms}</span>{" "}
                                                    <span className="text-xs text-gray-500">Beds</span>
                                                </div>
                                            )}
                                            {listing.details.bathrooms && (
                                                <div className="flex items-center gap-1.5">
                                                    <IoWaterOutline className="text-gray-400 text-lg" />
                                                    <span className="font-semibold">{listing.details.bathrooms}</span>{" "}
                                                    <span className="text-xs text-gray-500">Baths</span>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="border-t border-gray-50 pt-3 text-sm text-gray-500 flex justify-between items-center">
                                            <span className="capitalize">{listing.category}</span>
                                            <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600 font-medium capitalize">
                                                {listing.listing_type}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}