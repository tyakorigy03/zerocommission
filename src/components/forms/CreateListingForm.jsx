import React, { useState } from 'react';
import { FiUploadCloud, FiImage, FiX, FiCheck, FiLoader, FiPlus, FiEdit3 } from 'react-icons/fi';
import { useUser } from '../../context/UserContext';
import { supabase } from '../../lib/supabase';
import { uploadImageToCloudinary } from '../../services/cloudinaryService';

export default function CreateListingForm({ onSuccess, onCancel, isModal = false, onLoadingChange }) {
    const { user } = useUser();
    const [profiles, setProfiles] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    React.useEffect(() => {
        if (onLoadingChange) onLoadingChange(isSubmitting);
    }, [isSubmitting, onLoadingChange]);

    React.useEffect(() => {
        fetchProfiles();
    }, []);

    async function fetchProfiles() {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*');
            if (error) throw error;
            setProfiles(data || []);
        } catch (err) {
            console.error('Error fetching profiles:', err);
        }
    }

    // Basic Info State
    const [title, setTitle] = useState('');
    const [price, setPrice] = useState('');
    const [currency, setCurrency] = useState('RWF');
    const [category, setCategory] = useState('');
    const [additionalCategories, setAdditionalCategories] = useState([]);
    const [location, setLocation] = useState('');
    const [address, setAddress] = useState('');
    const [city, setCity] = useState('');
    const [listingType, setListingType] = useState('Sale');

    // Contact Info
    const [phone, setPhone] = useState('');
    const [whatsapp, setWhatsapp] = useState('');

    // Dynamic Details
    const [specs, setSpecs] = useState({});

    // Seller Info (for Agents)
    const [sellerName, setSellerName] = useState('');
    const [sellerContact, setSellerContact] = useState('');
    const [ownerId, setOwnerId] = useState(null);
    const [isNewOwner, setIsNewOwner] = useState(false);
    const [newOwnerData, setNewOwnerData] = useState({
        name: '',
        phone: '',
        email: ''
    });

    // Photos
    const [primaryPhoto, setPrimaryPhoto] = useState('');
    const [galleryPhotos, setGalleryPhotos] = useState([]);
    const [isPrimaryUploading, setIsPrimaryUploading] = useState(false);
    const [isGalleryUploading, setIsGalleryUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    // Determine if listing will be auto-approved
    const isApproved = user?.role === 'admin' || user?.role === 'superadmin';

    const handleSpecChange = (key, value) => {
        setSpecs(prev => ({ ...prev, [key]: value }));
    };

    const handleAddCategory = (e) => {
        if (e.key === 'Enter' && e.target.value) {
            e.preventDefault();
            if (!additionalCategories.includes(e.target.value)) {
                setAdditionalCategories([...additionalCategories, e.target.value]);
            }
            e.target.value = '';
        }
    };

    const removeCategory = (cat) => {
        setAdditionalCategories(additionalCategories.filter(c => c !== cat));
    };

    const handleImageUpload = async (e, isPrimary = false) => {
        const file = e.target.files[0];
        if (!file) return;

        if (isPrimary) {
            setIsPrimaryUploading(true);
        } else {
            setIsGalleryUploading(true);
        }
        setUploadProgress(0);

        try {
            const url = await uploadImageToCloudinary(file, (progress) => {
                setUploadProgress(progress);
            });

            if (isPrimary) {
                setPrimaryPhoto(url);
            } else {
                setGalleryPhotos(prev => [...prev, url]);
            }
        } catch (error) {
            alert("Upload failed: " + error.message);
        } finally {
            if (isPrimary) {
                setIsPrimaryUploading(false);
            } else {
                setIsGalleryUploading(false);
            }
            setUploadProgress(0);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Determine Status based on Role
        const newStatus = isApproved ? 'Active' : 'Pending';

        // Format price correctly (remove any commas and combine with currency)
        const cleanPrice = price.replace(/,/g, '');
        const formattedPrice = `${currency} ${cleanPrice}`;

        // Create a copy of specs without description for details field
        const { description, ...detailsWithoutDescription } = specs;

        try {
            setIsSubmitting(true);

            let finalOwnerId = ownerId;
            let finalSellerName = sellerName;
            let finalSellerContact = sellerContact;

            // Step 1: Handle New Owner Creation
            if (isNewOwner) {
                console.log("Registering new owner:", newOwnerData);
                const generatedOwnerId = crypto.randomUUID();
                const { data: userData, error: userError } = await supabase
                    .from('profiles')
                    .insert([{
                        id: generatedOwnerId,
                        full_name: newOwnerData.name,
                        phone: newOwnerData.phone,
                        email: newOwnerData.email,
                        role: 'seller',
                        created_by_id: user?.id,
                        status: 'active'
                    }])
                    .select()
                    .single();

                if (userError) throw new Error(`Failed to register owner: ${userError.message}`);
                
                finalOwnerId = generatedOwnerId;
                finalSellerName = newOwnerData.name;
                finalSellerContact = newOwnerData.phone || newOwnerData.email;
            }

            // Prepare the listing object matching database schema
            const newListing = {
                title: title || 'New Listing',
                description: specs.description || null,
                category: category || 'house',
                price: formattedPrice,
                location: location || address || city || 'Kigali',
                status: newStatus,
                image_url: primaryPhoto || null,
                created_by_id: user?.id || null,
                seller_id: finalOwnerId || user?.id || null,
                seller_name: finalSellerName || user?.name || user?.email?.split('@')[0] || null,
                seller_contact: finalSellerContact || user?.email || null,
                details: Object.keys(detailsWithoutDescription).length > 0 ? detailsWithoutDescription : {},
                views: 0,
                created_at: new Date().toISOString(),
                owner_id: finalOwnerId || null,
                agent_id: user?.role === 'agent' || user?.role === 'trainer' ? user.id : null,
                image: primaryPhoto || null,
                listing_type: listingType,
                additional_categories: additionalCategories,
                payment_status: 'Unpaid',
                address: address || null,
                city: city || null,
                currency: currency,
                phone: phone || null,
                whatsapp: whatsapp || null,
                photos: galleryPhotos.length > 0 ? galleryPhotos : null,
                userEmail: user?.email || null
            };

            const { data, error } = await supabase
                .from('listings')
                .insert([newListing])
                .select();

            if (error) throw error;

            if (onSuccess) {
                onSuccess({ isApproved });
            } else {
                if (isApproved) {
                    alert("Listing Published Successfully!");
                } else {
                    alert("Listing Submitted for Approval! Waiting for Admin verification.");
                }
            }
        } catch (error) {
            console.error("Save listing error:", error);
            alert("Failed to save listing: " + (error.message || "Unknown error"));
        } finally {
            setIsSubmitting(false);
        }
    };

    // Tactical Input Styles
    const inputClass = "w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-all hover:bg-white hover:border-slate-300";
    const labelClass = "block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1";
    const sectionTitleClass = "text-sm font-black text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2 mb-4";

    return (
        <form id="create-listing-form" onSubmit={handleSubmit} className={`space-y-8 text-left ${isModal ? 'p-6' : 'bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200'}`}>

            {/* Section 1: Basic Info */}
            <div className="animate-fade-in-up">
                <h2 className={sectionTitleClass}>Basic Details</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                    <div className="md:col-span-2">
                        <label className={labelClass}>Listing Title <span className="text-rose-500">*</span></label>
                        <input
                            type="text"
                            className={inputClass}
                            placeholder="e.g. Luxury 4BR Apartment in Kilimani"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>

                    <div className="md:col-span-2">
                        <label className={labelClass}>Listing Type</label>
                        <div className="flex gap-2 p-1 bg-slate-100 rounded-xl w-fit">
                            <button
                                type="button"
                                onClick={() => setListingType('Sale')}
                                className={`px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${listingType === 'Sale' ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                For Sale
                            </button>
                            <button
                                type="button"
                                onClick={() => setListingType('Rent')}
                                className={`px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${listingType === 'Rent' ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                For Rent
                            </button>
                        </div>
                    </div>

                    {/* Seller Info for Agents and Admins/Trainers */}
                    {(user?.role === 'agent' || user?.role === 'admin' || user?.role === 'trainer' || user?.role === 'accountant' || user?.role === 'superadmin') && (
                        <div className="md:col-span-2 p-5 bg-slate-50 border border-slate-200 rounded-2xl">
                            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
                                <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Property Owner</h3>
                                <button
                                    type="button"
                                    onClick={() => setIsNewOwner(!isNewOwner)}
                                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all border ${isNewOwner 
                                        ? 'bg-orange-50 text-orange-600 border-orange-100' 
                                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'}`}
                                >
                                    {isNewOwner ? '← Select Existing' : '+ Register New Owner'}
                                </button>
                            </div>

                            {!isNewOwner ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label className={labelClass}>Select Owner</label>
                                        <select
                                            className={inputClass}
                                            onChange={(e) => {
                                                const selectedOwner = profiles?.find(p => p.id === e.target.value);
                                                if (selectedOwner) {
                                                    setOwnerId(selectedOwner.id);
                                                    setSellerName(selectedOwner.name || selectedOwner.full_name || 'Unknown');
                                                    setSellerContact(selectedOwner.phone || selectedOwner.email);
                                                } else {
                                                    setOwnerId(null);
                                                    setSellerName('');
                                                    setSellerContact('');
                                                }
                                            }}
                                        >
                                            <option value="">-- Select Registered Owner --</option>
                                            {profiles?.filter(p => {
                                                const isSeller = p.role === 'seller' || p.role === 'user';
                                                if (!isSeller) return false;
                                                // Admins/Superadmins see everyone
                                                if (user?.role === 'admin' || user?.role === 'superadmin') return true;
                                                // Others see what they created or what is assigned to their ID
                                                return p.created_by_id === user?.id || p.agent_id === user?.id || p.verified_by_id === user?.id;
                                            }).map(p => (
                                                <option key={p.id} value={p.id}>{p.name || p.full_name} ({p.phone || p.email})</option>
                                            ))}
                                        </select>
                                        <p className="text-[10px] text-slate-400 mt-2 font-medium">Search for an existing owner or toggle to register a new one.</p>
                                    </div>
                                    <div className="grid grid-cols-1 gap-4">
                                        <div>
                                            <label className={labelClass}>Owner Details (Auto)</label>
                                            <div className="px-4 py-3 bg-white border border-slate-200 rounded-xl">
                                                <p className="text-xs font-black text-slate-900">{sellerName || 'No owner selected'}</p>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5 tracking-wide">{sellerContact || '-'}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-in">
                                    <div>
                                        <label className={labelClass}>Owner Full Name <span className="text-rose-500">*</span></label>
                                        <input
                                            type="text"
                                            className={inputClass}
                                            placeholder="Enter full name"
                                            value={newOwnerData.name}
                                            onChange={(e) => setNewOwnerData(prev => ({ ...prev, name: e.target.value }))}
                                            required={isNewOwner}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Phone Number</label>
                                        <input
                                            type="text"
                                            className={inputClass}
                                            placeholder="e.g. +250..."
                                            value={newOwnerData.phone}
                                            onChange={(e) => setNewOwnerData(prev => ({ ...prev, phone: e.target.value }))}
                                            required={isNewOwner && !newOwnerData.email}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Email Address</label>
                                        <input
                                            type="email"
                                            className={inputClass}
                                            placeholder="owner@example.com"
                                            value={newOwnerData.email}
                                            onChange={(e) => setNewOwnerData(prev => ({ ...prev, email: e.target.value }))}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <div>
                        <label className={labelClass}>Category <span className="text-rose-500">*</span></label>
                        <select
                            className={inputClass}
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            required
                        >
                            <option value="">Select Category...</option>
                            <option value="house">Real Estate (House/Apartment)</option>
                            <option value="land">Land & Plots</option>
                            <option value="car">Vehicles (Cars/Trucks)</option>
                            <option value="commercial">Commercial Property</option>
                        </select>
                    </div>

                    <div>
                        <label className={labelClass}>Tags / Keywords</label>
                        <input
                            type="text"
                            className={inputClass}
                            placeholder="Type & Press Enter"
                            onKeyDown={handleAddCategory}
                        />
                        <div className="flex flex-wrap gap-2 mt-2">
                            {additionalCategories.map((cat, idx) => (
                                <span key={idx} className="bg-slate-100 text-slate-700 px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 border border-slate-200">
                                    {cat} <button type="button" onClick={() => removeCategory(cat)} className="hover:text-rose-500"><FiX /></button>
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <div className="w-1/3">
                            <label className={labelClass}>Currency</label>
                            <select
                                className={inputClass}
                                value={currency}
                                onChange={(e) => setCurrency(e.target.value)}
                            >
                                <option value="RWF">RWF</option>
                                <option value="USD">USD</option>
                                <option value="EUR">EUR</option>
                            </select>
                        </div>
                        <div className="w-2/3">
                            <label className={labelClass}>Price <span className="text-rose-500">*</span></label>
                            <input
                                type="text"
                                className={inputClass}
                                placeholder="e.g. 15000000"
                                value={price}
                                onChange={(e) => {
                                    // Allow only numbers and commas
                                    const value = e.target.value.replace(/[^\d,]/g, '');
                                    setPrice(value);
                                }}
                                required
                            />
                        </div>
                    </div>

                    {/* Location Details */}
                    <div>
                        <label className={labelClass}>City <span className="text-rose-500">*</span></label>
                        <input
                            type="text"
                            className={inputClass}
                            placeholder="e.g. Kigali"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            required
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Exact Address</label>
                        <input
                            type="text"
                            className={inputClass}
                            placeholder="e.g. KG 123 St, Gikondo"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                        />
                    </div>

                    <div className="md:col-span-2">
                        <label className={labelClass}>Display Location (Public)</label>
                        <input
                            type="text"
                            className={inputClass}
                            placeholder="e.g. Gikondo from Kigali"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Section 2: Contact Info */}
            <div className="animate-fade-in-up delay-100">
                <h2 className={sectionTitleClass}>Contact Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <label className={labelClass}>Phone (+250...)</label>
                        <input
                            type="text"
                            className={inputClass}
                            placeholder="e.g. +250 788 123 456"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className={labelClass}>WhatsApp (+250...)</label>
                        <input
                            type="text"
                            className={inputClass}
                            placeholder="e.g. +250 788 123 456"
                            value={whatsapp}
                            onChange={(e) => setWhatsapp(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Section 3: Dynamic Details */}
            {category && (
                <div className="animate-fade-in-up delay-200">
                    <h2 className={sectionTitleClass}>Specifications</h2>

                    {/* Real Estate Fields */}
                    {category === 'house' && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            <div>
                                <label className={labelClass}>Bedrooms</label>
                                <input
                                    type="number"
                                    className={inputClass}
                                    placeholder="e.g. 3"
                                    onChange={(e) => handleSpecChange('bedrooms', e.target.value)}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Bathrooms</label>
                                <input
                                    type="number"
                                    className={inputClass}
                                    placeholder="e.g. 2"
                                    onChange={(e) => handleSpecChange('bathrooms', e.target.value)}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Size (Sqft/M²)</label>
                                <input
                                    type="text"
                                    className={inputClass}
                                    placeholder="e.g. 2500 sqft"
                                    onChange={(e) => handleSpecChange('sqft', e.target.value)}
                                />
                            </div>
                            <div className="md:col-span-3">
                                <label className={labelClass}>Amenities</label>
                                <input
                                    type="text"
                                    className={inputClass}
                                    placeholder="Swimming Pool, Gym, Backup Generator (Comma Separated)"
                                    onChange={(e) => handleSpecChange('amenities', e.target.value)}
                                />
                            </div>
                            <div className="md:col-span-3">
                                <label className={labelClass}>Description</label>
                                <textarea
                                    className={`${inputClass} min-h-[100px]`}
                                    placeholder="Describe the property's key features, history, and surroundings..."
                                    onChange={(e) => handleSpecChange('description', e.target.value)}
                                />
                            </div>
                        </div>
                    )}

                    {/* Land Fields */}
                    {category === 'land' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className={labelClass}>Plot Size</label>
                                <input
                                    type="text"
                                    className={inputClass}
                                    placeholder="e.g. 50x100 or 1 Acre"
                                    onChange={(e) => handleSpecChange('plot_size', e.target.value)}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Zoning Type</label>
                                <select
                                    className={inputClass}
                                    onChange={(e) => handleSpecChange('zoning', e.target.value)}
                                >
                                    <option value="">Select...</option>
                                    <option value="Residential">Residential</option>
                                    <option value="Commercial">Commercial</option>
                                    <option value="Agricultural">Agricultural</option>
                                    <option value="Industrial">Industrial</option>
                                </select>
                            </div>
                            <div className="md:col-span-2">
                                <label className={labelClass}>Description</label>
                                <textarea
                                    className={`${inputClass} min-h-[100px]`}
                                    placeholder="Describe the land, location advantages, and potential uses..."
                                    onChange={(e) => handleSpecChange('description', e.target.value)}
                                />
                            </div>
                        </div>
                    )}

                    {/* Vehicle Fields */}
                    {category === 'car' && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            <div>
                                <label className={labelClass}>Make</label>
                                <input
                                    type="text"
                                    className={inputClass}
                                    placeholder="e.g. Toyota"
                                    onChange={(e) => handleSpecChange('make', e.target.value)}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Model</label>
                                <input
                                    type="text"
                                    className={inputClass}
                                    placeholder="e.g. Prado"
                                    onChange={(e) => handleSpecChange('model', e.target.value)}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Year</label>
                                <input
                                    type="number"
                                    className={inputClass}
                                    placeholder="e.g. 2018"
                                    onChange={(e) => handleSpecChange('year', e.target.value)}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Mileage (km)</label>
                                <input
                                    type="text"
                                    className={inputClass}
                                    placeholder="e.g. 45,000"
                                    onChange={(e) => handleSpecChange('mileage', e.target.value)}
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className={labelClass}>Transmission</label>
                                <select
                                    className={inputClass}
                                    onChange={(e) => handleSpecChange('transmission', e.target.value)}
                                >
                                    <option value="">Select...</option>
                                    <option value="Automatic">Automatic</option>
                                    <option value="Manual">Manual</option>
                                </select>
                            </div>
                            <div className="md:col-span-3">
                                <label className={labelClass}>Description</label>
                                <textarea
                                    className={`${inputClass} min-h-[100px]`}
                                    placeholder="Describe the vehicle condition, features, and history..."
                                    onChange={(e) => handleSpecChange('description', e.target.value)}
                                />
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Section 4: Media Upload */}
            <div className="animate-fade-in-up delay-300">
                <h2 className={sectionTitleClass}>Photos & Media</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Primary Photo */}
                    <div>
                        <label className={labelClass}>Primary Cover Photo <span className="text-rose-500">*</span></label>
                        <div
                            className={`border-2 border-dashed ${isPrimaryUploading ? 'border-slate-400 bg-slate-50' : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300'} rounded-xl p-6 flex flex-col items-center justify-center transition-all cursor-pointer min-h-[220px] relative overflow-hidden group`}
                            onClick={() => !isPrimaryUploading && document.getElementById('primary-upload').click()}
                        >
                            <input
                                type="file"
                                id="primary-upload"
                                className="hidden"
                                accept="image/*"
                                onChange={(e) => handleImageUpload(e, true)}
                            />

                            {isPrimaryUploading && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 z-20 backdrop-blur-sm">
                                    <FiLoader className="animate-spin text-3xl text-slate-900 mb-2" />
                                    <p className="text-[10px] font-bold text-slate-900 uppercase tracking-wide">Uploading... {uploadProgress}%</p>
                                </div>
                            )}

                            {primaryPhoto ? (
                                <div className="absolute inset-0 w-full h-full">
                                    <img src={primaryPhoto} alt="Primary" className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                                        <span className="text-white text-xs font-bold flex items-center gap-2 px-4 py-2 bg-slate-900/50 rounded-full border border-white/20"><FiEdit3 /> Change Cover</span>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="p-4 bg-white rounded-full shadow-sm mb-3 group-hover:scale-110 transition-transform duration-300">
                                        <FiUploadCloud className="text-2xl text-slate-400 group-hover:text-slate-600" />
                                    </div>
                                    <span className="text-xs font-bold text-slate-600">Click to upload cover</span>
                                    <span className="text-[10px] text-slate-400 mt-1 uppercase tracking-wide">JPG, PNG, WEBP</span>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Gallery Photos */}
                    <div>
                        <label className={labelClass}>Gallery Photos</label>
                        <div
                            className={`border-2 border-dashed ${isGalleryUploading ? 'border-slate-400' : 'border-slate-200'} rounded-xl p-4 bg-slate-50 hover:bg-white hover:border-slate-300 transition-all cursor-pointer min-h-[220px] flex flex-col`}
                        >
                            <input
                                type="file"
                                id="gallery-upload"
                                className="hidden"
                                accept="image/*"
                                onChange={(e) => handleImageUpload(e, false)}
                            />

                            <div className="flex-1 grid grid-cols-3 gap-2 content-start">
                                {galleryPhotos.map((photo, i) => (
                                    <div key={i} className="relative group aspect-square rounded-lg overflow-hidden border border-slate-200 shadow-sm">
                                        <img src={photo} alt={`Gallery ${i}`} className="w-full h-full object-cover" />
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setGalleryPhotos(galleryPhotos.filter((_, idx) => idx !== i));
                                            }}
                                            className="absolute top-1 right-1 bg-rose-500 text-white p-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-600 shadow-sm"
                                        >
                                            <FiX size={12} />
                                        </button>
                                    </div>
                                ))}
                                <div
                                    onClick={() => !isGalleryUploading && document.getElementById('gallery-upload').click()}
                                    className="aspect-square flex flex-col items-center justify-center bg-white border border-slate-200 rounded-lg text-slate-400 hover:text-slate-600 hover:border-slate-300 transition-all hover:shadow-sm"
                                >
                                    <FiPlus size={24} />
                                    <span className="text-[9px] font-bold mt-1 uppercase">Add</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Submit Actions (Only shown if NOT in modal) */}
            {!isModal && (
                <div className="pt-6 flex items-center justify-end gap-3 border-t border-slate-100">
                    <button type="button" onClick={onCancel} className="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-slate-50 transition-colors">
                        Cancel
                    </button>
                    <button type="submit" disabled={isSubmitting} className="px-6 py-2.5 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20 disabled:opacity-50">
                        {isSubmitting ? 'Processing...' : (isApproved ? 'Publish Listing' : 'Submit for Review')}
                    </button>
                </div>
            )}
        </form>
    );
}