import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
    FiMapPin, FiShare2, FiHeart, FiPhone, FiMessageCircle,
    FiArrowLeft, FiCheck, FiChevronLeft, FiChevronRight,
    FiUser, FiCalendar, FiTag, FiShield, FiX, FiLoader, FiAlertCircle
} from 'react-icons/fi';
import {
    IoBedOutline, IoWaterOutline, IoCarSportOutline,
    IoBusinessOutline, IoHomeOutline, IoConstructOutline,
    IoResizeOutline, IoPricetagOutline
} from 'react-icons/io5';

import Navbar from '../components/navbar';
import Footer from '../components/Footer';
import { supabase } from '../lib/supabase';

// ─────────────────────────────────────────────────────────────────
// PRODUCT DETAILS PAGE
//
// Only shows listings that are:
//   - status = 'Active' (publicly visible, admin approved)
//   - payment_status IN ('Verified', 'Waived') (listing fee confirmed)
//
// If a listing doesn't meet these criteria, shows "Not Available" message.
// ─────────────────────────────────────────────────────────────────

export default function ProductDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [isFullScreen, setIsFullScreen] = useState(false);

    useEffect(() => {
        const fetchProduct = async () => {
            setLoading(true);
            setNotFound(false);
            try {
                const { data, error } = await supabase
                    .from('listings')
                    .select('*')
                    .eq('id', id)
                    .eq('status', 'Active')  // Only publicly visible
                    .in('payment_status', ['Verified', 'Waived'])  // Only fee-confirmed
                    .maybeSingle();

                if (error) throw error;
                
                if (!data) {
                    setNotFound(true);
                } else {
                    setProduct(data);
                }
            } catch (err) {
                console.error('ProductDetails fetch error:', err);
                setNotFound(true);
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    // ── Loading state ────────────────────────────────────────────
    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
                <Navbar />
                <div className="flex-grow flex items-center justify-center py-32">
                    <div className="text-center">
                        <FiLoader className="animate-spin text-4xl text-blue-500 mx-auto mb-4" />
                        <p className="text-gray-500 font-semibold">Loading property details…</p>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    // ── Not found / Not available ────────────────────────────────
    if (notFound || !product) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
                <Navbar />
                <div className="flex-grow flex flex-col items-center justify-center py-32 px-4">
                    <div className="max-w-md text-center">
                        <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <FiAlertCircle className="text-4xl text-rose-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-3">
                            Property Not Available
                        </h2>
                        <p className="text-gray-600 mb-8 leading-relaxed">
                            This property is either not available, pending approval, or has been removed. 
                            Only active, payment-verified listings are shown to the public.
                        </p>
                        <button
                            onClick={() => navigate('/products')}
                            className="px-8 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition shadow-lg shadow-blue-500/30"
                        >
                            Browse Available Properties
                        </button>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    // ── Image handling ───────────────────────────────────────────
    const images = [
        product.image,
        product.image_url,
        ...(Array.isArray(product.photos) ? product.photos : [])
    ].filter(Boolean);

    if (images.length === 0) {
        images.push("https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?q=80&w=400&auto=format&fit=crop");
    }

    const nextImage = (e) => {
        e?.stopPropagation();
        setCurrentImageIndex((prev) => (prev + 1) % images.length);
    };

    const prevImage = (e) => {
        e?.stopPropagation();
        setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    // ── Detail icon helper ───────────────────────────────────────
    const getDetailIcon = (key) => {
        const k = key.toLowerCase();
        if (k.includes('bed')) return <IoBedOutline className="text-xl text-blue-500" />;
        if (k.includes('bath')) return <IoWaterOutline className="text-xl text-blue-500" />;
        if (k.includes('sqft') || k.includes('size')) return <IoResizeOutline className="text-xl text-blue-500" />;
        if (k.includes('year')) return <FiCalendar className="text-xl text-blue-500" />;
        return <FiTag className="text-xl text-blue-500" />;
    };

    // ── Reusable Title/Price Card ────────────────────────────────
    const TitleCard = ({ className }) => (
        <div className={`bg-white rounded-xl shadow-sm border border-gray-100 p-6 ${className}`}>
            <div className="flex gap-2 mb-4 flex-wrap">
                <span
                    className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wide ${
                        product.listing_type === 'Sale'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-blue-100 text-blue-700'
                    }`}
                >
                    For {product.listing_type || 'Sale'}
                </span>
                <span className="px-2.5 py-1 bg-gray-100 text-gray-600 text-[10px] font-bold rounded uppercase tracking-wide">
                    {product.created_at
                        ? new Date(product.created_at).toLocaleDateString()
                        : 'Recently Added'}
                </span>
                {product.additional_categories &&
                    product.additional_categories.map((cat, i) => (
                        <span
                            key={i}
                            className="px-2.5 py-1 bg-purple-50 text-purple-600 text-[10px] font-bold rounded uppercase tracking-wide border border-purple-100"
                        >
                            {cat}
                        </span>
                    ))}
            </div>

            <h1 className="text-2xl font-bold text-gray-900 mb-2 leading-tight">
                {product.title}
            </h1>
            <div className="flex flex-col gap-1 text-gray-500 text-sm mb-6">
                <div className="flex items-center gap-1">
                    <FiMapPin /> {product.location || 'Location N/A'}
                </div>
                {(product.address || product.city) && (
                    <div className="text-xs text-gray-400 pl-5">
                        {product.address ? `${product.address}, ` : ''}
                        {product.city}
                    </div>
                )}
            </div>

            <div className="border-t border-gray-100 pt-6">
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">
                    Price
                </p>
                <div className="flex items-baseline gap-1">
                    <p className="text-3xl font-extrabold text-blue-600">
                        {product.price}
                    </p>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-800">
            <Navbar />

            {/* Full Screen Image Modal */}
            {isFullScreen && (
                <div
                    className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 backdrop-blur-sm"
                    onClick={() => setIsFullScreen(false)}
                >
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsFullScreen(false);
                        }}
                        className="absolute top-6 right-6 p-2 bg-white/10 rounded-full text-white hover:bg-white/20 transition-colors z-50"
                    >
                        <FiX className="text-2xl" />
                    </button>

                    <button
                        onClick={prevImage}
                        className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 p-3 bg-white/10 rounded-full text-white hover:bg-white/20 transition-colors z-50"
                    >
                        <FiChevronLeft className="text-3xl" />
                    </button>

                    <div
                        className="relative max-h-[90vh] max-w-[90vw]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <img
                            src={images[currentImageIndex]}
                            alt="Full View"
                            className="max-h-[85vh] w-auto object-contain rounded-lg shadow-2xl"
                        />
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 px-4 py-1.5 rounded-full text-white text-sm font-medium backdrop-blur-md">
                            {currentImageIndex + 1} / {images.length}
                        </div>
                    </div>

                    <button
                        onClick={nextImage}
                        className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 p-3 bg-white/10 rounded-full text-white hover:bg-white/20 transition-colors z-50"
                    >
                        <FiChevronRight className="text-3xl" />
                    </button>
                </div>
            )}

            <main className="flex-grow py-6 px-4 md:px-6 max-w-[1280px] mx-auto w-full">
                {/* Breadcrumbs */}
                <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6 font-medium overflow-x-auto whitespace-nowrap pb-2 scrollbar-none">
                    <Link to="/" className="hover:text-blue-600">
                        Home
                    </Link>{' '}
                    /
                    <Link to="/products" className="hover:text-blue-600">
                        Products
                    </Link>{' '}
                    /
                    <span className="text-gray-800 font-semibold">{product.title}</span>
                </nav>

                {/* Mobile Title Card */}
                <TitleCard className="block lg:hidden mb-6" />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Visuals & Details */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Image Carousel */}
                        <div className="space-y-4">
                            <div
                                onClick={() => setIsFullScreen(true)}
                                className="relative rounded-xl overflow-hidden shadow-sm border border-gray-100 bg-white group h-[300px] md:h-[480px] cursor-zoom-in"
                            >
                                <img
                                    src={images[currentImageIndex]}
                                    alt={product.title}
                                    className="w-full h-full object-cover transition-all duration-500 hover:scale-[1.02]"
                                />

                                {/* Desktop Arrows */}
                                <button
                                    onClick={prevImage}
                                    className="hidden md:block absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/80 backdrop-blur rounded-full shadow-md text-gray-700 hover:bg-white hover:text-blue-600 transition opacity-0 group-hover:opacity-100"
                                >
                                    <FiChevronLeft className="text-xl" />
                                </button>
                                <button
                                    onClick={nextImage}
                                    className="hidden md:block absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/80 backdrop-blur rounded-full shadow-md text-gray-700 hover:bg-white hover:text-blue-600 transition opacity-0 group-hover:opacity-100"
                                >
                                    <FiChevronRight className="text-xl" />
                                </button>

                                {/* Mobile Arrows */}
                                <button
                                    onClick={prevImage}
                                    className="md:hidden absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-white/60 backdrop-blur rounded-full shadow-sm text-gray-800"
                                >
                                    <FiChevronLeft className="text-lg" />
                                </button>
                                <button
                                    onClick={nextImage}
                                    className="md:hidden absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-white/60 backdrop-blur rounded-full shadow-sm text-gray-800"
                                >
                                    <FiChevronRight className="text-lg" />
                                </button>

                                {/* Top Actions */}
                                <div
                                    onClick={(e) => e.stopPropagation()}
                                    className="absolute top-4 right-4 flex gap-2"
                                >
                                    <button className="p-2.5 bg-white/90 backdrop-blur rounded-full text-gray-600 hover:text-red-500 transition shadow-sm">
                                        <FiHeart className="text-lg" />
                                    </button>
                                    <button className="p-2.5 bg-white/90 backdrop-blur rounded-full text-gray-600 hover:text-blue-500 transition shadow-sm">
                                        <FiShare2 className="text-lg" />
                                    </button>
                                </div>

                                <div className="absolute bottom-4 right-4 bg-black/50 px-3 py-1 rounded-full text-white text-xs font-medium backdrop-blur-sm pointer-events-none">
                                    Click to view full screen
                                </div>
                            </div>

                            {/* Thumbnails */}
                            <div className="grid grid-cols-5 gap-2 md:gap-3 overflow-x-auto pb-2 scrollbar-hide">
                                {images.map((img, i) => (
                                    <div
                                        key={i}
                                        onClick={() => setCurrentImageIndex(i)}
                                        className={`rounded-lg overflow-hidden cursor-pointer h-16 md:h-20 border-2 transition-all flex-shrink-0 w-full ${
                                            currentImageIndex === i
                                                ? 'border-blue-600 opacity-100 ring-2 ring-blue-100'
                                                : 'border-transparent opacity-60 hover:opacity-100'
                                        }`}
                                    >
                                        <img
                                            src={img}
                                            className="w-full h-full object-cover"
                                            alt={`view ${i}`}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Overview Section */}
                        <div className="bg-white rounded-xl p-6 md:p-8 shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900 mb-6">Overview</h2>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {/* Static Details */}
                                <div className="flex items-center gap-3 p-3 rounded-lg border border-gray-50 bg-gray-50/50">
                                    <div className="p-2 bg-white rounded shadow-sm text-blue-500">
                                        <IoPricetagOutline />
                                    </div>
                                    <div>
                                        <p className="text-[10px] md:text-xs text-gray-500 font-medium uppercase tracking-wide">
                                            Type
                                        </p>
                                        <p className="text-sm font-bold text-gray-800 capitalize">
                                            {product.category}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 rounded-lg border border-gray-50 bg-gray-50/50">
                                    <div className="p-2 bg-white rounded shadow-sm text-blue-500">
                                        <FiMapPin />
                                    </div>
                                    <div>
                                        <p className="text-[10px] md:text-xs text-gray-500 font-medium uppercase tracking-wide">
                                            Location
                                        </p>
                                        <p className="text-sm font-bold text-gray-800 truncate max-w-[80px]">
                                            {product.location || 'N/A'}
                                        </p>
                                    </div>
                                </div>

                                {/* Dynamic Details */}
                                {product.details &&
                                    Object.entries(product.details)
                                        .filter(([key]) => key !== 'description')
                                        .map(([key, value]) => (
                                            <div
                                                key={key}
                                                className="flex items-center gap-3 p-3 rounded-lg border border-gray-50 bg-gray-50/50"
                                            >
                                                <div className="p-2 bg-white rounded shadow-sm">
                                                    {getDetailIcon(key)}
                                                </div>
                                                <div>
                                                    <p className="text-[10px] md:text-xs text-gray-500 font-medium capitalize uppercase tracking-wide">
                                                        {key.replace('_', ' ')}
                                                    </p>
                                                    <p className="text-sm font-bold text-gray-800">
                                                        {value}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                            </div>
                        </div>

                        {/* Description */}
                        <div className="bg-white rounded-xl p-6 md:p-8 shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900 mb-4">Description</h2>
                            <div className="text-gray-600 leading-relaxed mb-6 text-sm md:text-base whitespace-pre-wrap">
                                {product.details?.description ||
                                    product.description ||
                                    'No description provided.'}
                            </div>

                            <div className="mt-4">
                                <h3 className="font-bold text-gray-900 mb-3 text-sm uppercase tracking-wide">
                                    Highlights
                                </h3>
                                <ul className="grid grid-cols-1 md:grid-cols-2 gap-y-2 gap-x-4">
                                    {[
                                        'No commission fees',
                                        'Direct seller contact',
                                        'Verified Listing',
                                    ].map((feature) => (
                                        <li
                                            key={feature}
                                            className="flex items-center gap-2 text-sm text-gray-600"
                                        >
                                            <FiCheck className="text-green-500 flex-shrink-0" />{' '}
                                            {feature}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        <div className="mt-8 hidden md:block bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h2 className="text-lg font-bold text-gray-900 mb-4">
                                Reviews & Comments
                            </h2>
                            <p className="text-sm text-gray-400 italic">No reviews yet.</p>
                        </div>
                    </div>

                    {/* Right Column: Key Info & Seller Card */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Desktop Title Card */}
                        <TitleCard className="hidden lg:block" />

                        {/* Seller / Contact Card */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-24">
                            <h3 className="font-bold text-gray-900 mb-4">Contact the Owner</h3>

                            {/* Seller Profile */}
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-14 h-14 rounded-full bg-gray-200 overflow-hidden border-2 border-white shadow-sm flex-shrink-0">
                                    <img
                                        src="https://i.pravatar.cc/150?u=seller"
                                        alt="Seller"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-900 text-sm">
                                        {product.seller_name ||
                                            (product.userEmail
                                                ? product.userEmail.split('@')[0]
                                                : 'Verified Seller')}
                                    </h4>
                                    <p className="text-xs text-green-600 flex items-center gap-1 font-medium">
                                        <FiShield className="text-[10px]" /> Identity Verified
                                    </p>
                                    <p className="text-xs text-gray-400 mt-0.5">
                                        {product.seller_contact ||
                                            product.phone ||
                                            'Contact hidden'}
                                    </p>
                                </div>
                            </div>

                            {/* Contact Actions */}
                            <div className="space-y-3">
                                {product.whatsapp ? (
                                    <a
                                        href={`https://wa.me/${product.whatsapp.replace(
                                            /\D/g,
                                            ''
                                        )}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="w-full flex items-center justify-center gap-3 py-3.5 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition shadow-sm text-sm active:scale-[0.98]"
                                    >
                                        <FiMessageCircle className="text-lg" /> WhatsApp
                                    </a>
                                ) : (
                                    <button
                                        disabled
                                        className="w-full flex items-center justify-center gap-3 py-3.5 bg-green-100 text-green-800 font-bold rounded-lg cursor-not-allowed opacity-70 text-sm"
                                    >
                                        <FiMessageCircle className="text-lg" /> WhatsApp N/A
                                    </button>
                                )}

                                {product.phone ? (
                                    <a
                                        href={`tel:${product.phone}`}
                                        className="w-full flex items-center justify-center gap-3 py-3.5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition shadow-sm text-sm active:scale-[0.98]"
                                    >
                                        <FiPhone className="text-lg" /> Call Mobile
                                    </a>
                                ) : (
                                    <button
                                        disabled
                                        className="w-full flex items-center justify-center gap-3 py-3.5 bg-blue-100 text-blue-800 font-bold rounded-lg cursor-not-allowed opacity-70 text-sm"
                                    >
                                        <FiPhone className="text-lg" /> Call N/A
                                    </button>
                                )}
                            </div>

                            <p className="text-[10px] text-gray-400 text-center mt-4">
                                Ref ID: {product.id} • Please mention zeropercentcommision when
                                calling.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Reviews Section - Mobile */}
                <div className="mt-8 bg-white rounded-xl md:hidden shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-4">
                        Reviews & Comments
                    </h2>
                    <p className="text-sm text-gray-400 italic">No reviews yet.</p>
                </div>
            </main>

            <Footer />
        </div>
    );
}