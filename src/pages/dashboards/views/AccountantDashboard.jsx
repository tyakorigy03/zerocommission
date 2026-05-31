import React, { useState, useEffect } from "react";
import {
    FiDollarSign,
    FiActivity,
    FiArrowRight,
    FiCheckCircle,
    FiClock,
    FiAlertTriangle,
    FiLoader,
    FiCreditCard,
    FiUsers,
    FiTrendingUp,
    FiPlus,
    FiHome
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../../lib/supabase";
import CreateListingModal from "../components/CreateListingModal";

export default function AccountantDashboard() {
    const navigate = useNavigate();

    const [listings, setListings] = useState([]);
    const [profiles, setProfiles] = useState([]);
    const [commissions, setCommissions] = useState([]);
    const [serviceReqs, setServiceReqs] = useState([]);
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

    useEffect(() => {
        const fetchFinancials = async () => {
            setLoading(true);
            setError(null);
            try {
                const [listingsRes, profilesRes, commissionsRes, srRes] = await Promise.all([
                    supabase
                        .from("listings")
                        .select("id, title, status, payment_status, created_at, price")
                        .order("created_at", { ascending: false }),
                    supabase
                        .from("profiles")
                        .select("id, full_name, email, role"),
                    supabase
                        .from("commissions")
                        .select("*")
                        .order("created_at", { ascending: false }),
                    supabase
                        .from("service_requests")
                        .select("*")
                        .eq("status", "Pending")
                        .order("created_at", { ascending: false }),
                ]);

                if (listingsRes.error) throw listingsRes.error;
                if (profilesRes.error) throw profilesRes.error;
                if (commissionsRes.error) throw commissionsRes.error;
                if (srRes.error) throw srRes.error;

                setListings(listingsRes.data || []);
                setProfiles(profilesRes.data || []);
                setCommissions(commissionsRes.data || []);
                setServiceReqs(srRes.data || []);

                // Calculate Revenue from confirmed publishing fees
                const revenue = (commissionsRes.data || [])
                    .filter(c => c.type === "publishing_fee" && (c.status === "Approved" || c.status === "Paid"))
                    .reduce((sum, c) => sum + (c.amount || 0), 0);
                setTotalRevenue(revenue);

            } catch (err) {
                console.error("AccountantDashboard fetch error:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchFinancials();
    }, []);

    // ── Derived Counts ─────────────────────────────────────────────
    const pendingPayouts = commissions.filter(c => c.status === "Pending").length;
    const pendingPayoutAmount = commissions.filter(c => c.status === "Pending").reduce((a, c) => a + (c.amount || 0), 0);
    const pendingVerifications = serviceReqs.length;

    // Integrity Issues: Active listings with Unpaid fees
    const integrityIssues = listings.filter(
        (l) => l.status === "Active" && l.payment_status === "Unpaid"
    ).length;

    const stats = [
        {
            label: "Listing Fee Income",
            value: `RWF ${totalRevenue.toLocaleString()}`,
            sub: "Confirmed publishing fees",
            icon: FiTrendingUp,
            accent: "from-emerald-500 to-teal-500",
            bg: "bg-emerald-50 text-emerald-700 border-emerald-200/60",
        },
        {
            label: "Pending Payouts",
            value: `RWF ${pendingPayoutAmount.toLocaleString()}`,
            sub: `${pendingPayouts} requests awaiting approval`,
            icon: FiCreditCard,
            accent: "from-blue-500 to-indigo-500",
            bg: "bg-blue-50 text-blue-700 border-blue-200/60",
        },
        {
            label: "Awaiting Verification",
            value: pendingVerifications,
            sub: "Payment proofs to review",
            icon: FiActivity,
            accent: "from-amber-500 to-orange-500",
            bg: "bg-amber-50 text-amber-800 border-amber-200/60",
            urgent: pendingVerifications > 0,
        },
        {
            label: "System Users",
            value: profiles.length,
            sub: "Total platform members",
            icon: FiUsers,
            accent: "from-slate-500 to-slate-700",
            bg: "bg-slate-50 text-slate-700 border-slate-200/60",
        },
    ];

    // ── Combine recent activity ───────────────────────────────────
    const recentActivity = [
        ...commissions.slice(0, 5).map(c => ({
            id: c.id,
            title: `Commission: ${c.type}`,
            subtitle: profiles.find(p => p.id === c.recipient_id)?.full_name || "Agent",
            amount: c.amount,
            status: c.status,
            type: 'payout',
            date: c.created_at
        })),
        ...serviceReqs.slice(0, 5).map(sr => ({
            id: sr.id,
            title: "Fee Verification",
            subtitle: `Listing #${sr.listing_id ? String(sr.listing_id).slice(0, 8) : 'N/A'}`,
            amount: 5000,
            status: sr.status,
            type: 'verif',
            date: sr.created_at
        }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8);

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
                <FiLoader className="animate-spin text-3xl text-slate-400 mx-auto mb-3" />
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.18em]">
                    Loading Financial Data…
                </p>
            </div>
        </div>
    );

    if (error) return (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center">
            <p className="text-rose-700 font-black mb-1">Failed to load financial records</p>
            <p className="text-xs text-rose-500 mb-4">{error}</p>
            <button onClick={() => window.location.reload()} className="px-4 py-2 bg-rose-600 text-white text-xs font-black rounded-xl">Retry</button>
        </div>
    );

    return (
        <div className="space-y-7">
            {/* ── HEADER ─────────────────────────────────────────────── */}
            <div className="flex flex-col gap-3 pb-5 border-b border-slate-200/70">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Financial Ledger</h1>
                    <p className="text-[11px] text-slate-500 mt-1 font-bold uppercase tracking-[0.18em]">
                        Revenue, Payouts & Transaction Verifications
                    </p>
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
                            {integrityIssues} active listing{integrityIssues > 1 ? "s" : ""} unpaid
                        </p>
                        <p className="text-[10px] text-rose-600 mt-0.5 leading-relaxed font-bold uppercase tracking-wider">
                            Verify listing fees to maintain financial integrity.
                        </p>
                    </div>
                </div>
            )}

            {/* ── STATS GRID ─────────────────────────────────────────── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, i) => (
                    <div key={i} className="relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_0_25px_rgba(0,0,0,0.04)] group">
                        <div className={`absolute -top-10 -right-10 w-40 h-40 bg-gradient-to-br ${stat.accent} blur-[90px] opacity-15`} />
                        <div className="relative z-10 p-4">
                            <div className={`w-11 h-11 flex items-center justify-center rounded-2xl border ${stat.bg} shadow-sm mb-4`}>
                                <stat.icon size={17} strokeWidth={2.5} />
                            </div>
                            <h3 className="text-xl font-black text-slate-950 tracking-tight">{stat.value}</h3>
                            <p className="mt-0.5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{stat.label}</p>
                            <p className="mt-1 text-[9px] text-slate-400 font-semibold">{stat.sub}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* ── RECENT TRANSACTIONS ────────────────────────────────── */}
                <div className="lg:col-span-2 overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_0_25px_rgba(0,0,0,0.04)]">
                    <div className="px-5 py-4 bg-slate-950 flex items-center justify-between">
                        <h3 className="text-xs font-black text-white uppercase tracking-widest">Recent Activity</h3>
                        <button
                            onClick={() => navigate("/dashboard/accountant/verifications")}
                            className="text-[10px] font-black text-indigo-300 uppercase tracking-widest hover:text-white transition-colors"
                        >
                            System Verifications <FiArrowRight className="inline ml-1" />
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50/50">
                                    <th className="px-5 py-3 text-left text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Transaction</th>
                                    <th className="px-5 py-3 text-left text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Amount</th>
                                    <th className="px-5 py-3 text-right text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {recentActivity.map((act, i) => (
                                    <tr key={i} className="hover:bg-slate-50/80 transition-colors cursor-pointer group">
                                        <td className="px-5 py-3">
                                            <p className="text-[12px] font-black text-slate-900 tracking-tight">{act.title}</p>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">{act.subtitle}</p>
                                        </td>
                                        <td className="px-5 py-3">
                                            <p className={`text-[12px] font-mono font-black ${act.type === 'payout' ? 'text-rose-500' : 'text-emerald-500'}`}>
                                                {act.type === 'payout' ? '-' : '+'} RWF {act.amount?.toLocaleString()}
                                            </p>
                                        </td>
                                        <td className="px-5 py-3 text-right">
                                            <span className={`inline-flex px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest border ${act.status === 'Paid' || act.status === 'Approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                                act.status === 'Pending' ? 'bg-amber-50 text-amber-700 border-amber-100' : 'bg-slate-50 text-slate-500 border-slate-100'
                                                }`}>
                                                {act.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* ── SIDEBAR ACTIONS ────────────────────────────────────── */}
                <div className="space-y-5">
                    <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-[0_0_25px_rgba(0,0,0,0.04)]">
                        <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-4">Accountant Actions</h3>
                        <div className="space-y-3">
                            <button
                                onClick={() => navigate("/dashboard/accountant/verifications")}
                                className="w-full flex items-center justify-between p-4 rounded-2xl border border-indigo-100 bg-indigo-50/30 hover:bg-indigo-50 transition-all group"
                            >
                                <div className="text-left">
                                    <p className="text-xs font-black text-indigo-900">Payment Verifications</p>
                                    <p className="text-[9px] text-indigo-500 font-bold uppercase mt-0.5">{pendingVerifications} Task{pendingVerifications !== 1 ? 's' : ''}</p>
                                </div>
                                <FiCheckCircle size={18} className="text-indigo-400 group-hover:scale-110 transition-transform" />
                            </button>

                            <button
                                onClick={() => navigate("/dashboard/accountant/payouts")}
                                className="w-full flex items-center justify-between p-4 rounded-2xl border border-emerald-100 bg-emerald-50/30 hover:bg-emerald-50 transition-all group"
                            >
                                <div className="text-left">
                                    <p className="text-xs font-black text-emerald-900">Commission Payouts</p>
                                    <p className="text-[9px] text-emerald-50">{pendingPayouts} Pending Review</p>
                                </div>
                                <FiCreditCard size={18} className="text-emerald-400 group-hover:scale-110 transition-transform" />
                            </button>

                            <button
                                onClick={() => setIsUploadModalOpen(true)}
                                className="w-full flex items-center justify-between p-4 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 transition-all group"
                            >
                                <div className="text-left">
                                    <p className="text-xs font-black text-slate-900">Upload New Property</p>
                                    <p className="text-[9px] text-slate-500 font-bold uppercase mt-0.5">Quick Listing Ad</p>
                                </div>
                                <FiPlus size={18} className="text-slate-400 group-hover:scale-110 transition-transform" />
                            </button>
                        </div>
                    </div>

                    <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 p-5 shadow-xl text-white">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Financial Health</p>
                        <div className="space-y-4">
                            <div>
                                <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Total Verified Revenue</p>
                                <p className="text-lg font-black text-emerald-400 tracking-tight">RWF {totalRevenue.toLocaleString()}</p>
                            </div>
                            <div className="pt-4 border-t border-white/5">
                                <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Pending Liability</p>
                                <p className="text-lg font-black text-amber-400 tracking-tight">RWF {pendingPayoutAmount.toLocaleString()}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <CreateListingModal
                isOpen={isUploadModalOpen}
                onClose={() => setIsUploadModalOpen(false)}
                onSuccess={() => window.location.reload()} // Refresh to update stats
            />
        </div>
    );
}
