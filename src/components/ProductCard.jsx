import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMapPin, FiMaximize, FiHeart, FiArrowRight } from 'react-icons/fi';
import { IoBedOutline, IoWaterOutline, IoCarSportOutline, IoBusinessOutline, IoHomeOutline } from 'react-icons/io5';
import { MdVerified } from 'react-icons/md';
import { GiIsland } from 'react-icons/gi';

export default function ProductCard({ item, variant = 'card' }) {
    const navigate = useNavigate();
    const [imgError, setImgError] = useState(false);

    // Fallback image URL
    const fallbackImage = "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?q=80&w=800&auto=format&fit=crop";

    const getCategoryIcon = (category) => {
        switch (category) {
            case "Car": return <IoCarSportOutline />;
            case "Office": return <IoBusinessOutline />;
            case "Land": return <GiIsland />;
            case "House": return <IoHomeOutline />;
            default: return <IoHomeOutline />;
        }
    };

    const displayImage = imgError || !item.image ? fallbackImage : item.image;

    if (variant === 'list') {
        return (
            <div
                onClick={() => navigate(`/product/${item.id}`)}
                className="bg-[#f0f7ff] rounded-2xl border border-blue-200 overflow-hidden hover:shadow-[0_8px_25px_rgb(59,130,246,0.12)] transition-all duration-300 group cursor-pointer flex flex-row w-full h-44 sm:h-48"
            >
                {/* Image Container */}
                <div className="relative w-48 sm:w-64 h-full overflow-hidden bg-gray-100 flex-shrink-0">
                    <img
                        src={displayImage}
                        alt={item.title}
                        onError={() => setImgError(true)}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />

                    {/* Status Badges */}
                    <div className="absolute top-3 left-3 flex gap-2">
                        <div className={`
                            backdrop-blur-md bg-white/90 text-[10px] font-bold px-2 py-1 rounded-lg shadow-sm flex items-center gap-1.5
                            ${(item.type || '').toLowerCase() === 'sale' ? 'text-emerald-700' : 'text-blue-700'}
                        `}>
                            <div className={`w-1 h-1 rounded-full ${(item.type || '').toLowerCase() === 'sale' ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>
                            {(item.type || 'Rent')}
                        </div>
                    </div>

                    <div className="absolute top-3 right-3 bg-white/90 p-1 rounded-full shadow-sm">
                        <MdVerified className="text-blue-500 text-[10px]" />
                    </div>
                </div>

                {/* Content */}
                <div className="p-4 flex flex-col flex-grow min-w-0">
                    <div className="flex justify-between items-start mb-1">
                        <div className="flex items-center gap-2 text-[10px] text-gray-500 font-medium">
                            <span className="flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                                {getCategoryIcon(item.category)} {item.category}
                            </span>
                            {item.tag && <span className="bg-gray-100 px-2 py-0.5 rounded-md text-gray-600">{item.tag}</span>}
                        </div>
                        <span className="text-lg font-bold text-blue-600 whitespace-nowrap ml-2">
                            {item.price}
                        </span>
                    </div>

                    <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1 group-hover:text-blue-600 transition-colors">
                        {item.title}
                    </h3>

                    <div className="flex items-center text-gray-500 text-xs mb-3">
                        <FiMapPin className="mr-1 text-gray-400 flex-shrink-0" />
                        <span className="truncate">{item.location}</span>
                    </div>

                    {/* Specs / Footer */}
                    <div className="mt-auto pt-3 border-t border-gray-50 flex items-center justify-between text-xs text-gray-600">
                        <div className="flex items-center gap-4">
                            {item.category === 'Land' ? (
                                <div className="flex items-center gap-1.5">
                                    <FiMaximize className="text-gray-400" />
                                    <span className="font-semibold">{item.size}</span>
                                </div>
                            ) : item.category === 'Car' ? (
                                <div className="flex gap-3">
                                    <span className="bg-gray-50 px-2 py-1 rounded">{item.year}</span>
                                    <span className="bg-gray-50 px-2 py-1 rounded">{item.mileage}</span>
                                </div>
                            ) : (
                                <>
                                    {item.beds && (
                                        <div className="flex items-center gap-1.5">
                                            <IoBedOutline className="text-gray-400 text-sm" />
                                            <span className="font-semibold">{item.beds}</span>
                                        </div>
                                    )}
                                    {item.baths && (
                                        <div className="flex items-center gap-1.5">
                                            <IoWaterOutline className="text-gray-400 text-sm" />
                                            <span className="font-semibold">{item.baths}</span>
                                        </div>
                                    )}
                                    {item.sqft && (
                                        <div className="flex items-center gap-1.5">
                                            <FiMaximize className="text-gray-400 text-sm" />
                                            <span>{item.sqft} sqft</span>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                        <button className="flex items-center gap-1 text-blue-600 font-bold hover:underline">
                            View <FiArrowRight className="text-xs" />
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div onClick={() => navigate(`/product/${item.id}`)} className="bg-[#f0f7ff] rounded-2xl border border-blue-200 overflow-hidden hover:shadow-[0_12px_30px_rgb(59,130,246,0.15)] transition-all duration-300 group cursor-pointer flex flex-col h-full">
            {/* Image Container */}
            <div className="relative h-56 overflow-hidden bg-gray-100">
                <img
                    src={displayImage}
                    alt={item.title}
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />

                {/* Status Badges */}
                <div className="absolute top-3 left-3 flex gap-2">
                    <div className={`
                        backdrop-blur-md bg-white/90 text-xs font-bold px-2.5 py-1.5 rounded-lg shadow-sm flex items-center gap-1.5
                        ${(item.type || '').toLowerCase() === 'sale' ? 'text-emerald-700' : 'text-blue-700'}
                    `}>
                        <div className={`w-1.5 h-1.5 rounded-full ${(item.type || '').toLowerCase() === 'sale' ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>
                        {(item.type || 'Rent')}
                    </div>
                </div>

                <div className="absolute top-3 right-3 bg-white/90 p-1.5 rounded-full shadow-sm">
                    <MdVerified className="text-blue-500 text-sm" />
                </div>

                <div className="absolute bottom-3 left-3">
                    <span className="bg-gray-900/80 backdrop-blur-sm text-white px-3 py-1.5 rounded-lg text-sm font-bold shadow-lg">
                        {item.price}
                    </span>
                </div>
            </div>

            {/* Content */}
            <div className="p-4 flex flex-col flex-grow">
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-2 font-medium">
                    <span className="flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                        {getCategoryIcon(item.category)} {item.category}
                    </span>
                    {item.tag && <span className="bg-gray-100 px-2 py-0.5 rounded-md text-gray-600">{item.tag}</span>}
                </div>

                <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-1 group-hover:text-blue-600 transition-colors">
                    {item.title}
                </h3>

                <div className="flex items-center text-gray-500 text-sm mb-4">
                    <FiMapPin className="mr-1 text-gray-400" />
                    <span className="truncate">{item.location}</span>
                </div>

                {/* Specs / Foooter */}
                <div className="mt-auto border-t border-gray-50 pt-3 flex items-center justify-between text-sm text-gray-600">
                    {item.category === 'Land' ? (
                        <div className="flex items-center gap-2">
                            <FiMaximize className="text-gray-400" />
                            <span className="font-semibold">{item.size}</span>
                        </div>
                    ) : item.category === 'Car' ? (
                        <div className="flex gap-4">
                            <span className="bg-gray-50 px-2 py-1 rounded text-xs">{item.year}</span>
                            <span className="bg-gray-50 px-2 py-1 rounded text-xs">{item.mileage}</span>
                        </div>
                    ) : item.category === 'Office' ? (
                        <div className="flex items-center gap-2">
                            <FiMaximize className="text-gray-400" />
                            <span className="font-semibold">{item.size}</span>
                        </div>
                    ) : (
                        <div className="flex items-center gap-4">
                            {item.beds && (
                                <div className="flex items-center gap-1.5">
                                    <IoBedOutline className="text-gray-400" />
                                    <span className="font-semibold">{item.beds}</span>
                                </div>
                            )}
                            {item.baths && (
                                <div className="flex items-center gap-1.5">
                                    <IoWaterOutline className="text-gray-400" />
                                    <span className="font-semibold">{item.baths}</span>
                                </div>
                            )}
                            {item.sqft && (
                                <div className="flex items-center gap-1.5">
                                    <FiMaximize className="text-gray-400" />
                                    <span className="text-xs">{item.sqft} sqft</span>
                                </div>
                            )}
                        </div>
                    )}

                    <span className="text-xs font-semibold text-blue-600 group-hover:underline">Details</span>
                </div>
            </div>
        </div>
    );
}
