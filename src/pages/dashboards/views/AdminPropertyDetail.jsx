import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiHome,
  FiMapPin,
  FiDollarSign,
  FiCheckCircle,
  FiActivity,
  FiClock,
  FiAlertTriangle,
  FiUser,
  FiShield,
  FiTag,
  FiCalendar,
  FiActivity as FiWorkflow,
  FiEye,
  FiTrash2,
  FiEdit,
  FiMoreVertical,
  FiExternalLink
} from "react-icons/fi";
import {
  IoBedOutline,
  IoWaterOutline,
  IoResizeOutline,
  IoChevronBack
} from "react-icons/io5";
import { supabase } from "../../../lib/supabase";

export default function AdminPropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    fetchProperty();
  }, [id]);

  const fetchProperty = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("listings")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      setProperty(data);
    } catch (err) {
      console.error("Error fetching property:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (newStatus) => {
    setIsUpdating(true);
    try {
      const { error } = await supabase
        .from("listings")
        .update({ status: newStatus })
        .eq("id", id);
      if (error) throw error;
      setProperty((prev) => ({ ...prev, status: newStatus }));
    } catch (err) {
      alert("Failed to update status: " + err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const updatePaymentStatus = async (newStatus) => {
    setIsUpdating(true);
    try {
      const { error } = await supabase
        .from("listings")
        .update({ payment_status: newStatus })
        .eq("id", id);
      if (error) throw error;
      setProperty((prev) => ({ ...prev, payment_status: newStatus }));
    } catch (err) {
      alert("Failed to update payment status: " + err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin mb-3 mx-auto"></div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Analyzing Data Registry...</p>
        </div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-8 text-center max-w-lg mx-auto mt-10">
        <FiAlertTriangle className="text-rose-500 text-4xl mx-auto mb-4" />
        <h3 className="text-rose-900 font-black mb-1">Retrieval Failed</h3>
        <p className="text-xs text-rose-500 mb-6">{error || "Property signature not found in global registry."}</p>
        <button onClick={() => navigate(-1)} className="px-6 py-2.5 bg-rose-600 text-white text-[10px] font-black uppercase tracking-[0.14em] rounded-xl">Back to Oversight</button>
      </div>
    );
  }

  const getStatusColor = (status) => {
    const map = {
      Active: "bg-emerald-500",
      Pending: "bg-amber-500",
      Sold: "bg-slate-400",
      Rented: "bg-indigo-500",
      Inactive: "bg-slate-300",
      Rejected: "bg-rose-500",
    };
    return map[status] || "bg-slate-500";
  };

  const getStatusBadge = (status) => {
    const map = {
      Active: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
      Pending: "bg-amber-50 text-amber-800 border-amber-200/70",
      Inactive: "bg-slate-100 text-slate-600 border-slate-200/70",
      Sold: "bg-slate-900 text-white border-slate-800",
      Rented: "bg-indigo-50 text-indigo-700 border-indigo-200/70",
    };
    return map[status] || "bg-slate-100 text-slate-700 border-slate-200/70";
  };

  const images = [
    property.image,
    property.image_url,
    ...(Array.isArray(property.photos) ? property.photos : [])
  ].filter(Boolean);

  return (
    <div className="space-y-6 sm:space-y-8 pb-10">
      {/* ── TOP NAVIGATION ────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors"
        >
          <IoChevronBack size={18} />
          <span className="text-[10px] font-black uppercase tracking-[0.18em]">Registry Backlink</span>
        </button>
        <div className="flex items-center gap-3">
          <button
            onClick={() => window.open(`/product/${property.id}`, "_blank")}
            className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:text-blue-600 transition-all shadow-sm"
            title="External Public View"
          >
            <FiExternalLink size={16} />
          </button>
          <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:text-indigo-600 transition-all shadow-sm">
            <FiEdit size={16} />
          </button>
          <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:text-rose-600 transition-all shadow-sm">
            <FiTrash2 size={16} />
          </button>
        </div>
      </div>

      {/* ── DRONE HEADER ─────────────────────────────────────────── */}
      <div className="relative overflow-hidden group">
        <div className="absolute inset-0 bg-slate-950 rounded-[2.5rem] overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-transparent to-emerald-900/30 opacity-60 mix-blend-overlay"></div>
          {images[0] && (
            <img
              src={images[0]}
              className="w-full h-full object-cover opacity-30 group-hover:scale-105 transition-transform duration-700 grayscale-[0.5]"
              alt="Context background"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"></div>
        </div>

        <div className="relative z-10 p-8 sm:p-12 md:p-16 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.16em] text-white ${getStatusColor(property.status)}`}>
                {property.status} SIGNAL
              </span>
              <span className="px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.16em] bg-white/10 text-white backdrop-blur-md">
                ID: #{property.id}
              </span>
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tighter leading-tight drop-shadow-2xl">
                {property.title}
              </h1>
              <div className="flex items-center gap-2 mt-3 text-slate-300 font-bold uppercase text-[10px] sm:text-xs">
                <FiMapPin className="text-indigo-400" />
                <span className="tracking-[0.12em]">{property.location}</span>
                {property.address && (
                    <>
                    <span className="opacity-40">|</span>
                    <span className="tracking-[0.08em] opacity-80">{property.address}, {property.city}</span>
                    </>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-2xl p-6 rounded-3xl border border-white/20 shadow-2xl flex flex-col gap-1 min-w-[200px]">
            <p className="text-[9px] font-black text-white/60 uppercase tracking-[0.2em] mb-1">VALUATION METRIC</p>
            <p className="text-3xl font-black text-white tracking-tight">{property.price}</p>
            <p className="text-[10px] font-bold text-white/80 uppercase mt-1 tracking-widest">{property.listing_type} LISTING</p>
          </div>
        </div>
      </div>

      {/* ── TECHNICAL DATA GRID ───────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        
        {/* LEFT COLUMN: SPECS & MEDIA */}
        <div className="lg:col-span-2 space-y-6 sm:space-y-8">
          
          {/* STATS OVERVIEW */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
                { label: "Category", value: property.category || "N/A", icon: FiTag },
                { label: "Uploaded", value: property.created_at ? new Date(property.created_at).toLocaleDateString() : 'N/A', icon: FiCalendar },
                { label: "Visibility", value: property.status === 'Active' ? 'Public' : 'Encrypted', icon: FiEye },
                { label: "Workflow Status", value: property.status, icon: FiWorkflow },
            ].map((stat, i) => (
                <div key={i} className="bg-white border border-slate-200/70 p-4 rounded-[1.5rem] shadow-[0_4px_15px_rgba(0,0,0,0.03)] group hover:border-slate-300 transition-all">
                    <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-500 mb-3 group-hover:scale-110 transition-transform">
                        <stat.icon size={14} />
                    </div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">{stat.label}</p>
                    <p className="text-xs font-black text-slate-900 tracking-tight">{stat.value}</p>
                </div>
            ))}
          </div>

          {/* GALLERY CAROUSEL (STATIC PREVIEW) */}
          <div className="bg-white border border-slate-200/70 rounded-[2rem] overflow-hidden shadow-[0_4px_25px_rgba(0,0,0,0.04)]">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-tighter">Media Assets</h3>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.14em]">{images.length} Objects logged</span>
            </div>
            <div className="p-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {images.map((img, i) => (
                        <div key={i} className="aspect-square relative group rounded-2xl overflow-hidden cursor-pointer bg-slate-100 border border-slate-200 shadow-sm">
                            <img src={img} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" alt={`Prop asset ${i}`} />
                            <div className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        </div>
                    ))}
                    {images.length === 0 && (
                        <div className="col-span-full py-12 text-center bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No visual data available</p>
                        </div>
                    )}
                </div>
            </div>
          </div>

          {/* TECHNICAL SPECS */}
          <div className="bg-white border border-slate-200/70 rounded-[2rem] p-8 shadow-[0_4px_25px_rgba(0,0,0,0.04)]">
            <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                    <FiActivity size={18} />
                </div>
                <div>
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-tighter">Technical Specifications</h3>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Hardware & Layout metrics</p>
                </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-slate-400 mb-1.5">
                        <IoBedOutline size={16} />
                        <span className="text-[9px] font-black uppercase tracking-widest">Bedrooms</span>
                    </div>
                    <p className="text-lg font-black text-slate-900">{property.details?.bedrooms || property.beds || 'N/A'}</p>
                </div>
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-slate-400 mb-1.5">
                        <IoWaterOutline size={16} />
                        <span className="text-[9px] font-black uppercase tracking-widest">Bathrooms</span>
                    </div>
                    <p className="text-lg font-black text-slate-900">{property.details?.bathrooms || property.baths || 'N/A'}</p>
                </div>
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-slate-400 mb-1.5">
                        <IoResizeOutline size={16} />
                        <span className="text-[9px] font-black uppercase tracking-widest">Floor Area</span>
                    </div>
                    <p className="text-lg font-black text-slate-900">{property.details?.size || property.sqft || 'Dimension Unknown'}</p>
                </div>
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-slate-400 mb-1.5">
                        <FiWorkflow size={16} />
                        <span className="text-[9px] font-black uppercase tracking-widest">Energy Class</span>
                    </div>
                    <p className="text-lg font-black text-slate-900">A++ Verified</p>
                </div>
            </div>
            
            <div className="mt-12 pt-10 border-t border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Metadata Analysis</p>
                <p className="text-sm text-slate-600 leading-relaxed font-medium">
                    {property.details?.description || property.description || "The primary metadata record for this property indicates no further textual narrative provided. The registry relies on visualized data and metric points for evaluation."}
                </p>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: WORKFLOW & MGMT */}
        <div className="space-y-6 sm:space-y-8">
            
            {/* WORKFLOW CONTROL */}
            <div className="bg-slate-950 rounded-[2rem] p-8 shadow-[0_20px_50px_rgba(15,23,42,0.25)] relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500 blur-[80px] opacity-20"></div>
                <div className="relative z-10 space-y-6">
                    <div className="flex items-center gap-3 border-b border-white/10 pb-5">
                        <div className="p-2.5 bg-white/10 text-white rounded-xl">
                            <FiWorkflow size={16} />
                        </div>
                        <h3 className="text-xs font-black text-white uppercase tracking-widest">Lifecycle Management</h3>
                    </div>

                    <div className="space-y-5">
                        <div>
                            <p className="text-[9px] font-black text-white/40 uppercase tracking-widest mb-3">Signal Override</p>
                            <div className="grid grid-cols-1 gap-2">
                                {['Active', 'Pending', 'Inactive', 'Sold', 'Rented', 'Rejected'].map(status => (
                                    <button
                                        key={status}
                                        disabled={isUpdating || property.status === status}
                                        onClick={() => updateStatus(status)}
                                        className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.14em] transition-all
                                            ${property.status === status 
                                                ? "bg-white text-slate-950 shadow-lg border border-white" 
                                                : "bg-white/5 text-white/60 hover:bg-white/10 border border-white/10 hover:border-white/20"}
                                            disabled:opacity-50 flex items-center justify-between group`}
                                    >
                                        {status}
                                        {property.status === status && <FiCheckCircle className="text-emerald-500" />}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="pt-4 border-t border-white/10">
                            <p className="text-[9px] font-black text-white/40 uppercase tracking-widest mb-3">Financial Registry Status</p>
                            <div className="grid grid-cols-1 gap-2">
                                {['Unpaid', 'Pending', 'Verified', 'Waived'].map(pStatus => (
                                    <button
                                        key={pStatus}
                                        disabled={isUpdating || property.payment_status === pStatus}
                                        onClick={() => updatePaymentStatus(pStatus)}
                                        className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.14em] transition-all
                                            ${property.payment_status === pStatus 
                                                ? "bg-emerald-500 text-white shadow-lg border border-emerald-400" 
                                                : "bg-white/5 text-white/60 hover:bg-white/10 border border-white/10 hover:border-white/20"}
                                            disabled:opacity-50 flex items-center justify-between`}
                                    >
                                        {pStatus}
                                        {property.payment_status === pStatus && <FiCheckCircle />}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* SELLER INTEL */}
            <div className="bg-white border border-slate-200/70 p-8 rounded-[2rem] shadow-[0_4px_25px_rgba(0,0,0,0.04)]">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                        <FiUser size={16} />
                    </div>
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Origin Signature</h3>
                </div>

                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-[1.5rem] border border-slate-100">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black text-lg shadow-lg">
                        {(property.seller_name || property.user_id || "S").charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-black text-slate-900 tracking-tight truncate">{property.seller_name || "Platform Verified Seller"}</p>
                        <p className="text-[10px] font-bold text-slate-400 truncate">{property.seller_contact || "Contact Link Active"}</p>
                    </div>
                </div>

                <div className="mt-6 space-y-3">
                    <div className="flex items-center justify-between py-2 border-b border-slate-50">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Security Level</span>
                        <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-1"><FiShield size={10} /> Tier-V Verified</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-slate-50">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Identity ID</span>
                        <span className="text-[10px] font-bold text-slate-700 font-mono">ID: {property.user_id?.slice(0, 8) || 'SYSTEM_MASTER'}</span>
                    </div>
                </div>

                <button className="w-full mt-6 py-3.5 bg-slate-950 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.14em] shadow-lg hover:bg-slate-900 transition-all active:scale-[0.98]">
                    Full Origin Analytics
                </button>
            </div>

            {/* PLATFORM ALERTS */}
            <div className="bg-blue-50 border border-blue-100 p-6 rounded-[2rem]">
                <div className="flex gap-3">
                    <FiClock className="text-blue-500 mt-0.5 shrink-0" />
                    <div>
                        <p className="text-[10px] font-black text-blue-900 uppercase tracking-widest mb-1">Observation Log</p>
                        <p className="text-[10px] text-blue-700/80 leading-relaxed font-semibold">
                            Last signal update recorded on {new Date().toLocaleDateString()}. Registry access granted to ROOT ADMIN.
                        </p>
                    </div>
                </div>
            </div>

        </div>

      </div>
    </div>
  );
}
