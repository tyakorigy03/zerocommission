import React, { useState, useEffect } from "react";
import {
  FiUsers,
  FiHome,
  FiDollarSign,
  FiActivity,
  FiArrowRight,
  FiPlus,
  FiCheckCircle,
  FiClock,
  FiAlertTriangle,
  FiLoader,
  FiBarChart2,
  FiMoreVertical,
  FiEye,
  FiEdit3,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../../lib/supabase";
import CreateListingModal from "../components/CreateListingModal";


export default function AdminDashboardView() {
  const navigate = useNavigate();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);

  // ── all data fetched directly — no context ──
  const [listings, setListings] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [pendingSRs, setPendingSRs] = useState([]);  // service requests needing accountant action
  const [revenue, setRevenue] = useState(0);   // listing fee income only
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [listingsRes, profilesRes, srRes, revenueRes] = await Promise.all([
        supabase
          .from("listings")
          .select("id, title, listing_type, price, status, payment_status, created_at, category, image")
          .order("created_at", { ascending: false }),
        supabase
          .from("profiles")
          .select("id, full_name, email, role, created_at")
          .order("created_at", { ascending: false }),
        supabase
          .from("service_requests")
          .select("id, listing_id, status, verified_by_id, created_at")
          .eq("status", "Pending"),
        supabase
          .from("commissions")
          .select("amount")
          .eq("type", "publishing_fee")
          .in("status", ["Approved", "Paid"]),
      ]);

      if (listingsRes.error) throw listingsRes.error;
      if (profilesRes.error) throw profilesRes.error;
      if (srRes.error) throw srRes.error;
      if (revenueRes.error) throw revenueRes.error;

      setListings(listingsRes.data || []);
      setProfiles(profilesRes.data || []);
      setPendingSRs(srRes.data || []);
      setRevenue(
        (revenueRes.data || []).reduce((sum, c) => sum + (c.amount || 0), 0)
      );
    } catch (err) {
      console.error("AdminDashboard fetch error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  // ── derived counts ─────────────────────────────────────────────

  // DIMENSION 1 — Internal workflow status
  const totalListings = listings.length;
  const pendingListings = listings.filter((l) => l.status === "Pending").length;
  // Active = admin approved + fee confirmed → truly available to buyers
  const activeListings = listings.filter((l) => l.status === "Active").length;
  // Sold/Rented = offline deal recorded; NOT a platform revenue event
  const soldOrRented = listings.filter((l) => l.status === "Sold" || l.status === "Rented").length;

  // DIMENSION 2 — Listing fee payment status
  const feesUnpaid = listings.filter((l) => l.payment_status === "Unpaid").length;
  const feesPendingVerif = listings.filter((l) => l.payment_status === "Pending").length;
  const feesConfirmed = listings.filter(
    (l) => l.payment_status === "Verified" || l.payment_status === "Waived"
  ).length;

  // Integrity: Active but fee not confirmed — data bug flagged from previous session
  const integrityIssues = listings.filter(
    (l) => l.status === "Active" && l.payment_status === "Unpaid"
  ).length;

  const pendingSRCount = pendingSRs.length;

  // ── stat cards ────────────────────────────────────────────────
  const stats = [
    {
      label: "Listing Fee Income",
      value: `RWF ${revenue.toLocaleString()}`,
      sub: "Confirmed fees only — not sale prices",
      icon: FiDollarSign,
      accent: "from-emerald-500 to-teal-500",
      bg: "bg-emerald-50 text-emerald-700 border-emerald-200/60",
    },
    {
      label: "Available to Public",
      value: activeListings,
      sub: `${pendingListings} still pending internal approval`,
      icon: FiHome,
      accent: "from-blue-500 to-indigo-500",
      bg: "bg-blue-50 text-blue-700 border-blue-200/60",
    },
    {
      label: "System Users",
      value: profiles.length,
      sub: "All registered roles",
      icon: FiUsers,
      accent: "from-indigo-500 to-purple-500",
      bg: "bg-indigo-50 text-indigo-700 border-indigo-200/60",
    },
    {
      label: "Pending Approvals",
      value: pendingListings,
      sub: `${pendingSRCount} fee${pendingSRCount !== 1 ? "s" : ""} awaiting accountant`,
      icon: FiActivity,
      accent: "from-amber-500 to-orange-500",
      bg: "bg-amber-50 text-amber-800 border-amber-200/60",
      urgent: pendingListings > 0,
    },
  ];

  // ── badge helpers ─────────────────────────────────────────────

  // Workflow status badge — only two clean states matter here:
  // "internal pending" vs "active/public" vs "offline-completed"
  const getWorkflowBadge = (status) => {
    const map = {
      Active: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
      Pending: "bg-amber-50   text-amber-800   border-amber-200/70",
      Sold: "bg-slate-100  text-slate-600   border-slate-200/70",
      Rented: "bg-indigo-50  text-indigo-600  border-indigo-200/70",
      Rejected: "bg-rose-50    text-rose-700    border-rose-200/70",
      Inactive: "bg-slate-100  text-slate-400   border-slate-200/70",
    };
    return map[status] ?? "bg-slate-100 text-slate-700 border-slate-200/70";
  };

  // Fee status badge — accountant's view
  const getFeeBadge = (paymentStatus) => {
    const map = {
      Verified: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
      Waived: "bg-teal-50    text-teal-700    border-teal-200/70",
      Pending: "bg-amber-50   text-amber-700   border-amber-200/70",
      Unpaid: "bg-rose-50    text-rose-700    border-rose-200/70",
    };
    return map[paymentStatus] ?? "bg-slate-100 text-slate-500 border-slate-200/70";
  };

  // ── loading / error ───────────────────────────────────────────
  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <FiLoader className="animate-spin text-3xl text-slate-400 mx-auto mb-3" />
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.18em]">
          Loading dashboard…
        </p>
      </div>
    </div>
  );

  if (error) return (
    <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center">
      <p className="text-rose-700 font-black mb-1">Failed to load dashboard</p>
      <p className="text-xs text-rose-500 mb-4">{error}</p>
      <button
        onClick={() => window.location.reload()}
        className="px-4 py-2 bg-rose-600 text-white text-xs font-black rounded-xl"
      >
        Retry
      </button>
    </div>
  );

  return (
    <div className="space-y-5 sm:space-y-7">

      {/* ── HEADER ─────────────────────────────────────────────── */}
      <div className="flex flex-col gap-3 sm:gap-4 pb-4 sm:pb-5 border-b border-slate-200/70">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div>
            <h1 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
              System Overview
            </h1>
            <p className="text-[10px] sm:text-[11px] text-slate-500 mt-1 font-bold uppercase tracking-[0.18em]">
              Real-time Platform Health & Activity
            </p>
          </div>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl
              bg-slate-950 text-white text-[10px] sm:text-[11px] font-black uppercase tracking-[0.14em]
              shadow-[0_8px_25px_rgba(15,23,42,0.35)]
              hover:bg-slate-900 hover:shadow-[0_12px_30px_rgba(15,23,42,0.45)]
              active:scale-[0.98] transition-all duration-300 w-full sm:w-auto"
          >
            <FiPlus size={15} strokeWidth={2.5} />
            Upload Property
          </button>
        </div>
      </div>

      {/* ── INTEGRITY ALERT ────────────────────────────────────── */}
      {integrityIssues > 0 && (
        <div className="flex items-start gap-3 bg-rose-50 border border-rose-200 rounded-2xl p-4">
          <div className="p-2 bg-rose-100 rounded-xl text-rose-600 shrink-0 mt-0.5">
            <FiAlertTriangle size={15} />
          </div>
          <div>
            <p className="text-xs font-black text-rose-800">
              {integrityIssues} listing{integrityIssues > 1 ? "s are" : " is"} Active with an Unpaid listing fee
            </p>
            <p className="text-[10px] text-rose-600 mt-0.5 leading-relaxed">
              These were published before the fee was collected or formally waived.
              An accountant must verify or waive the fee in Service Requests.
            </p>
          </div>
        </div>
      )}

      {/* ── STATS GRID ─────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((stat, i) => (
          <div
            key={i}
            className="relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white
              shadow-[0_0_25px_rgba(0,0,0,0.04)] hover:shadow-[0_0_40px_rgba(0,0,0,0.08)]
              hover:border-slate-300/70 transition-all duration-300 group"
          >
            <div className={`absolute -top-10 -right-10 w-40 h-40 bg-gradient-to-br ${stat.accent}
              blur-[90px] opacity-15 group-hover:opacity-25 transition-opacity duration-300`}
            />
            <div className="relative z-10 p-3 sm:p-4">
              <div className={`w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-2xl border ${stat.bg}
                shadow-[0_6px_20px_rgba(0,0,0,0.08)] group-hover:scale-110 transition-transform duration-300 mb-3 sm:mb-4`}
              >
                <stat.icon size={17} strokeWidth={2.5} />
              </div>
              <h3 className="text-lg sm:text-2xl font-black text-slate-950 tracking-tight truncate">
                {stat.value}
              </h3>
              <p className="mt-0.5 text-[9px] sm:text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">
                {stat.label}
              </p>
              {stat.sub && (
                <p className="mt-1 text-[9px] text-slate-400 font-semibold leading-snug">
                  {stat.sub}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ── STATUS BREAKDOWN ───────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        {/* Dimension 1: Internal workflow */}
        <div className="rounded-2xl border border-slate-200/70 bg-white p-4 sm:p-5 shadow-[0_0_25px_rgba(0,0,0,0.04)]">
          <p className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] mb-1">
            Internal Workflow Status
          </p>
          <p className="text-[9px] text-slate-400 mb-4 leading-relaxed">
            Tracks where each listing sits in the internal approval process.
            Only <span className="font-black text-emerald-600">Active</span> listings are visible to buyers.
          </p>
          <div className="space-y-2.5">
            {[
              {
                label: "Pending",
                desc: "Awaiting admin approval + fee confirmation",
                count: pendingListings,
                dot: "bg-amber-400",
              },
              {
                label: "Active",
                desc: "Approved + fee confirmed — visible to public",
                count: activeListings,
                dot: "bg-emerald-500",
              },
              {
                label: "Sold / Rented",
                desc: "Deal closed offline — tracking only, no platform revenue",
                count: soldOrRented,
                dot: "bg-slate-400",
              },
            ].map(({ label, desc, count, dot }) => (
              <div key={label} className="flex items-center justify-between gap-3">
                <div className="flex items-start gap-2 min-w-0">
                  <span className={`w-2 h-2 rounded-full ${dot} mt-1 shrink-0`} />
                  <div className="min-w-0">
                    <p className="text-[11px] font-black text-slate-800">{label}</p>
                    <p className="text-[9px] text-slate-400 leading-snug">{desc}</p>
                  </div>
                </div>
                <span className="text-sm font-black text-slate-900 shrink-0">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Dimension 2: Listing fee collection */}
        <div className="rounded-2xl border border-slate-200/70 bg-white p-4 sm:p-5 shadow-[0_0_25px_rgba(0,0,0,0.04)]">
          <p className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] mb-1">
            Listing Fee Collection Status
          </p>
          <p className="text-[9px] text-slate-400 mb-4 leading-relaxed">
            Tracks whether the owner has paid the upload fee.
            Revenue = confirmed fees only. Agent margins are costs, tracked separately.
          </p>
          <div className="space-y-2.5">
            {[
              {
                label: "Unpaid",
                desc: "Owner has not yet paid the listing fee",
                count: feesUnpaid,
                dot: "bg-rose-500",
              },
              {
                label: "Pending Verification",
                desc: "Proof submitted — accountant has not confirmed yet",
                count: feesPendingVerif,
                dot: "bg-amber-400",
              },
              {
                label: "Verified / Waived",
                desc: "Fee confirmed by accountant or formally waived",
                count: feesConfirmed,
                dot: "bg-emerald-500",
              },
            ].map(({ label, desc, count, dot }) => (
              <div key={label} className="flex items-center justify-between gap-3">
                <div className="flex items-start gap-2 min-w-0">
                  <span className={`w-2 h-2 rounded-full ${dot} mt-1 shrink-0`} />
                  <div className="min-w-0">
                    <p className="text-[11px] font-black text-slate-800">{label}</p>
                    <p className="text-[9px] text-slate-400 leading-snug">{desc}</p>
                  </div>
                </div>
                <span className="text-sm font-black text-slate-900 shrink-0">{count}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* ── MAIN GRID ──────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        
        {/* Recent Properties Table */}
        <div className="lg:col-span-2 ">
          <div className="lg:col-span-2 overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_0_25px_rgba(0,0,0,0.04)]">
            <div className="px-4 sm:px-5 py-4 bg-slate-950 border-b border-slate-800 flex flex-row items-center justify-between gap-3">
              <div className="flex-1">
                <h3 className="text-[12px] sm:text-sm font-black text-white tracking-tight uppercase">
                  Recent Properties
                </h3>
                <p className="text-[9px] sm:text-[10px] text-slate-400 mt-1 font-bold uppercase tracking-[0.18em]">
                  Latest additions
                </p>
              </div>
              <button
                onClick={() => navigate("/dashboard/admin/properties")}
                className="group inline-flex items-center justify-center gap-2 px-3 py-2 rounded-2xl
                  text-[10px] font-black uppercase tracking-[0.14em]
                  text-indigo-300 hover:text-white hover:bg-indigo-500/10
                  border border-transparent hover:border-indigo-400/30
                  transition-all duration-300"
              >
                View All
                <FiArrowRight size={13} strokeWidth={2.5} className="group-hover:translate-x-1 transition-transform duration-300" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full md:min-w-[680px] border-collapse">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800">
                    <th className="px-3 py-2 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap">Property</th>
                    <th className="px-3 py-2 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap hidden sm:table-cell">Workflow Status</th>
                    <th className="px-3 py-2 text-left text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap hidden md:table-cell">Fee Status</th>
                    <th className="px-3 py-2 text-right text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap hidden lg:table-cell">Date</th>
                    <th className="px-3 py-2 text-right text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] whitespace-nowrap w-10">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {listings.slice(0, 6).length > 0 ? (
                    listings.slice(0, 6).map((property, i) => (
                      <tr
                        key={i}
                        className="hover:bg-slate-50 transition-all duration-200 cursor-pointer group"
                        onClick={() => navigate(`/dashboard/admin/properties/${property.id}`)}
                      >
                        <td className="px-3 py-2 align-middle">
                          <div className="flex items-center gap-2 min-w-0">
                            {/* Property Thumbnail */}
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-400 shadow-sm overflow-hidden shrink-0 border border-slate-200 group-hover:scale-105 transition-transform duration-300">
                              {property.image ? (
                                <img 
                                  src={property.image} 
                                  alt="" 
                                  className="w-full h-full object-cover" 
                                  onError={(e) => {
                                    e.target.style.display = 'none';
                                    e.target.parentElement.innerHTML = '<svg stroke="currentColor" fill="none" stroke-width="1.5" viewBox="0 0 24 24" aria-hidden="true" height="16" width="16" xmlns="http://www.w3.org/2000/svg" class="text-slate-300"><path stroke-linecap="round" stroke-linejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"></path></svg>';
                                  }}
                                />
                              ) : (
                                <FiHome size={16} strokeWidth={1.5} />
                              )}
                            </div>

                            <div className="flex flex-col leading-tight min-w-0">
                              <p className="text-[11px] sm:text-[13px] font-black text-slate-950 truncate tracking-tight">
                                {property.title}
                              </p>
                              <p className="mt-0.5 text-[8px] sm:text-[9px] font-bold text-slate-400 font-mono uppercase tracking-[0.16em] truncate">
                                #{String(property.id || '').slice(0, 8)} · {property.listing_type || property.category}
                              </p>
                              
                              {/* Mobile only badges */}
                              <div className="flex items-center gap-1.5 mt-1.5 sm:hidden">
                                <span className={`px-1.5 py-0.5 rounded-lg text-[7px] font-black uppercase tracking-[0.1em] border ${getWorkflowBadge(property.status)}`}>
                                  {property.status}
                                </span>
                                <span className={`px-1.5 py-0.5 rounded-lg text-[7px] font-black uppercase tracking-[0.1em] border ${getFeeBadge(property.payment_status)}`}>
                                  {property.payment_status || "Unpaid"}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-2 py-2 align-middle hidden sm:table-cell">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-[0.12em] border ${getWorkflowBadge(property.status)}`}>
                            {property.status}
                          </span>
                        </td>

                        <td className="px-2 py-2 align-middle hidden md:table-cell">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-[0.12em] border ${getFeeBadge(property.payment_status)}`}>
                            {property.payment_status || "Unpaid"}
                          </span>
                        </td>

                        <td className="px-2 py-2 text-right align-middle hidden lg:table-cell">
                          <span className="text-[10px] font-bold text-slate-500 whitespace-nowrap">
                            {property.created_at
                              ? new Date(property.created_at).toLocaleDateString("en-US", {
                                month: "short", day: "numeric",
                              })
                              : "—"}
                          </span>
                        </td>

                        <td className="px-3 py-2 text-right align-middle relative">
                          <button
                              onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveMenu(activeMenu === property.id ? null : property.id);
                              }}
                              className={`transition-all p-2 rounded-lg ${activeMenu === property.id ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-300 hover:text-slate-900 hover:bg-slate-100'}`}
                          >
                              <FiMoreVertical size={16} />
                          </button>

                          {activeMenu === property.id && (
                              <>
                                  <div className="fixed inset-0 z-20" onClick={(e) => { e.stopPropagation(); setActiveMenu(null); }} />
                                  <div className="absolute right-5 mt-2 w-48 bg-white rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.15)] border border-slate-100 z-30 overflow-hidden text-left text-slate-900">
                                      <div className="p-1">
                                          <button 
                                              onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/admin/properties/${property.id}`); }}
                                              className="flex items-center gap-2 w-full px-3 py-2 text-[11px] font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-950 rounded-lg transition-colors"
                                          >
                                              <FiEye size={14} /> View Details
                                          </button>
                                          <button 
                                              onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/admin/properties`); setActiveMenu(null); }}
                                              className="flex items-center gap-2 w-full px-3 py-2 text-[11px] font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-950 rounded-lg transition-colors"
                                          >
                                              <FiEdit3 size={14} /> Full Catalog
                                          </button>
                                      </div>
                                  </div>
                              </>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center">
                        <FiHome size={36} className="mx-auto mb-3 text-slate-200" strokeWidth={1.4} />
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.14em]">
                          No properties uploaded yet
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Column legend */}
            <div className="px-4 sm:px-5 py-2.5 border-t border-slate-100 bg-slate-50/50 flex flex-wrap gap-x-5 gap-y-1">
              <p className="text-[9px] text-slate-400">
                <span className="font-black text-slate-600">Workflow Status</span> — internal admin approval
              </p>
              <p className="text-[9px] text-slate-400">
                <span className="font-black text-slate-600">Fee Status</span> — listing fee collection (accountant)
              </p>
            </div>

            <div className="px-4 sm:px-5 py-2 border-t border-slate-100 text-[10px] text-slate-400 font-bold uppercase tracking-[0.16em] sm:hidden">
              Swipe left to view more →
            </div>
          </div>          
        </div>
        

        {/* Sidebar */}
        <div className="space-y-4 sm:space-y-5">

          {/* Pending Actions */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_0_25px_rgba(0,0,0,0.04)]">
            <div className="px-4 sm:px-5 py-4 bg-slate-950 border-b border-slate-800">
              <h3 className="text-[12px] sm:text-sm font-black text-white tracking-tight uppercase">
                Pending Actions
              </h3>
              <p className="text-[9px] sm:text-[10px] text-slate-400 mt-1 font-bold uppercase tracking-[0.18em]">
                Items requiring attention
              </p>
            </div>

            <div className="p-3 sm:p-4 space-y-3">

              {/* Listings waiting for admin to approve (internal workflow) */}
              {pendingListings > 0 ? (
                <div className="relative overflow-hidden flex flex-col gap-3 p-4 rounded-2xl border border-amber-200/60 bg-amber-50/60 hover:bg-amber-50 transition-all duration-300">
                  <div className="absolute -bottom-12 -right-12 w-44 h-44 bg-amber-300 blur-[100px] opacity-20" />
                  <div className="relative z-10 flex items-start gap-3">
                    <div className="w-10 h-10 bg-white rounded-2xl shadow-sm flex items-center justify-center text-amber-600">
                      <FiActivity size={18} strokeWidth={2.5} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-black text-amber-900 tracking-tight">
                        {pendingListings} listing{pendingListings !== 1 ? "s" : ""} awaiting admin approval
                      </p>
                      <p className="mt-0.5 text-[9px] font-bold text-amber-700/80 uppercase tracking-[0.16em]">
                        Not yet visible to buyers
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate("/dashboard/admin/approvals")}
                    className="relative z-10 w-full px-3 py-2 rounded-2xl bg-white text-amber-700
                      border border-amber-200/60 shadow-sm hover:bg-amber-100
                      text-[10px] font-black uppercase tracking-[0.14em] transition-all duration-300"
                  >
                    Review Listings
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3 p-4 rounded-2xl border border-emerald-200/50 bg-emerald-50/40">
                  <div className="w-10 h-10 bg-white rounded-2xl shadow-sm flex items-center justify-center text-emerald-600">
                    <FiCheckCircle size={18} strokeWidth={2.5} />
                  </div>
                  <p className="text-sm font-black text-emerald-700 tracking-tight">
                    All listings reviewed.
                  </p>
                </div>
              )}

              {/* Listing fees waiting for accountant to verify proof */}
              {pendingSRCount > 0 && (
                <div className="relative overflow-hidden flex flex-col gap-3 p-4 rounded-2xl border border-blue-200/60 bg-blue-50/60 hover:bg-blue-50 transition-all duration-300">
                  <div className="absolute -bottom-12 -right-12 w-44 h-44 bg-blue-300 blur-[100px] opacity-20" />
                  <div className="relative z-10 flex items-start gap-3">
                    <div className="w-10 h-10 bg-white rounded-2xl shadow-sm flex items-center justify-center text-blue-600">
                      <FiClock size={18} strokeWidth={2.5} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-black text-blue-900 tracking-tight">
                        {pendingSRCount} listing fee{pendingSRCount !== 1 ? "s" : ""} need accountant verification
                      </p>
                      <p className="mt-0.5 text-[9px] font-bold text-blue-700/80 uppercase tracking-[0.16em]">
                        Payment proof submitted, not confirmed
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate("/dashboard/admin/service-requests")}
                    className="relative z-10 w-full px-3 py-2 rounded-2xl bg-white text-blue-700
                      border border-blue-200/60 shadow-sm hover:bg-blue-100
                      text-[10px] font-black uppercase tracking-[0.14em] transition-all duration-300"
                  >
                    View Service Requests
                  </button>
                </div>
              )}

              {/* Agent Monitoring Quick Access */}
              <div className="relative overflow-hidden flex flex-col gap-3 p-4 rounded-2xl border border-indigo-200/60 bg-indigo-50/60 hover:bg-indigo-50 transition-all duration-300 shadow-sm">
                <div className="absolute -bottom-12 -right-12 w-44 h-44 bg-indigo-300 blur-[100px] opacity-20" />
                <div className="relative z-10 flex items-start gap-3">
                  <div className="w-10 h-10 bg-white rounded-2xl shadow-sm flex items-center justify-center text-indigo-600">
                    <FiBarChart2 size={18} strokeWidth={2.5} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-black text-indigo-900 tracking-tight">
                      Agent Performance Monitoring
                    </p>
                    <p className="mt-0.5 text-[9px] font-bold text-indigo-700/80 uppercase tracking-[0.16em]">
                      Monitor leads, listings, and tasks
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => navigate("/dashboard/admin/agent-monitor")}
                  className="relative z-10 w-full px-3 py-2 rounded-2xl bg-white text-indigo-700
                    border border-indigo-200/60 shadow-sm hover:bg-indigo-100
                    text-[10px] font-black uppercase tracking-[0.14em] transition-all duration-300"
                >
                  Open Monitor
                </button>
              </div>
            </div>
          </div>

          {/* Latest Registrations */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_0_25px_rgba(0,0,0,0.04)]">
            <div className="px-4 sm:px-5 py-4 bg-slate-950 border-b border-slate-800">
              <h3 className="text-[12px] sm:text-sm font-black text-white tracking-tight uppercase">
                Latest Registrations
              </h3>
              <p className="text-[9px] sm:text-[10px] text-slate-400 mt-1 font-bold uppercase tracking-[0.18em]">
                Newest platform users
              </p>
            </div>
            <div className="p-3 sm:p-4 space-y-2">
              {profiles.slice(0, 4).map((profile, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 transition-all duration-300 cursor-pointer group"
                  onClick={() => navigate(`/dashboard/admin/users/${profile.id}`)}
                >
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black shadow-[0_10px_25px_rgba(99,102,241,0.3)] group-hover:scale-105 transition-transform duration-300 shrink-0">
                    {(profile.full_name || profile.email || "U").charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-black text-slate-950 truncate tracking-tight">
                      {profile.full_name || "User"}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">{profile.email}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl text-[9px] font-black uppercase tracking-[0.14em] border bg-slate-100 text-slate-700 border-slate-200/70 shadow-sm shrink-0">
                    {profile.role || "user"}
                  </span>
                </div>
              ))}
              {profiles.length === 0 && (
                <div className="flex flex-col items-center justify-center py-10 text-slate-400">
                  <FiUsers size={32} className="mb-3 text-slate-200" strokeWidth={1.5} />
                  <p className="text-[10px] font-black uppercase tracking-[0.16em]">No users yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Platform Summary */}
          <div className="rounded-2xl border border-slate-200/70 bg-gradient-to-br from-slate-950 to-slate-900 p-4 sm:p-5 shadow-[0_10px_35px_rgba(0,0,0,0.25)]">
            <p className="text-[9px] sm:text-[10px] text-slate-400 font-bold uppercase tracking-[0.18em]">
              Platform Summary
            </p>
            <h4 className="mt-2 text-base sm:text-lg font-black text-white tracking-tight">
              {totalListings} Total Listings
            </h4>
            <div className="mt-2 space-y-1.5 text-[10px] sm:text-[11px] text-slate-300 font-semibold">
              <p>
                Public (Active):{" "}
                <span className="font-black text-emerald-300">{activeListings}</span>
              </p>
              <p>
                Internal (Pending):{" "}
                <span className="font-black text-amber-300">{pendingListings}</span>
                <span className="text-slate-500"> — not visible to buyers</span>
              </p>
              <p>
                Offline deals:{" "}
                <span className="font-black text-slate-300">{soldOrRented}</span>
                <span className="text-slate-500"> (Sold/Rented — external)</span>
              </p>
              <p className="pt-2 border-t border-slate-800">
                Fee income:{" "}
                <span className="font-black text-emerald-300">RWF {revenue.toLocaleString()}</span>
              </p>
            </div>
          </div>

        </div>
      </div>

      <CreateListingModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={fetchAll}
      />
    </div>
  );
}