import React, { useState, useEffect } from 'react';
import { Modal, Badge } from './DashboardComponents';
import {
    FiCheckCircle, FiClock, FiAlertCircle, FiAlertTriangle,
    FiInfo, FiFlag, FiLoader, FiX, FiImage, FiEye, FiMapPin,
    FiPhone, FiMessageCircle, FiUser, FiThumbsUp, FiThumbsDown
} from 'react-icons/fi';
import { supabase } from '../../../lib/supabase';
import { useUser } from '../../../context/UserContext';

// ─────────────────────────────────────────────────────────────────
// PaymentStatusBadge
// Single source of truth for every payment badge in the system.
// Cross-checks verified_by_id before showing green for Waived.
// ─────────────────────────────────────────────────────────────────
export function PaymentStatusBadge({ listing, serviceRequest, size = 'default' }) {
    const paymentStatus = listing?.payment_status;
    const listingStatus  = listing?.status;
    const srVerifiedBy   = serviceRequest?.verified_by_id;
    const hasFlag        = listing?.details?.payment_integrity_flag === 'ACTIVE_WITHOUT_PAYMENT';

    const base = size === 'sm'
        ? 'inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border'
        : 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide border';

    // BUG-1 pattern: listing went live without payment
    if ((listingStatus === 'Active' && paymentStatus === 'Unpaid') || hasFlag) {
        return (
            <span className={`${base} bg-rose-100 text-rose-700 border-rose-300`}>
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                Unpaid ⚠
            </span>
        );
    }

    // BUG-2 pattern: Waived was written without an accountant signing off
    if (paymentStatus === 'Waived' && !srVerifiedBy) {
        return (
            <span className={`${base} bg-amber-100 text-amber-700 border-amber-300`}>
                <FiAlertTriangle size={10} />
                Waived (unconfirmed)
            </span>
        );
    }

    // Normal cases — only reaches Waived/Verified here if verified_by_id is set
    const styles = {
        Verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        Waived:   'bg-teal-50   text-teal-700   border-teal-200',
        Pending:  'bg-amber-50  text-amber-700  border-amber-200',
        Unpaid:   'bg-rose-50   text-rose-700   border-rose-200',
    };
    return (
        <span className={`${base} ${styles[paymentStatus] ?? 'bg-slate-100 text-slate-500 border-slate-200'}`}>
            {paymentStatus || 'Unpaid'}
        </span>
    );
}

// ─────────────────────────────────────────────────────────────────
// IntegrityBanner  — shown at top of modal when data is corrupt
// ─────────────────────────────────────────────────────────────────
function IntegrityBanner({ listing, serviceRequest, user }) {
    const isPrivileged = ['admin', 'superadmin', 'accountant'].includes(user?.role);
    const warnings = [];

    if (listing?.status === 'Active' && listing?.payment_status === 'Unpaid') {
        warnings.push({
            title: 'Published Without Payment',
            body: `Listing #${listing.id} is live but the publishing fee was never collected or waived.`,
            action: isPrivileged
                ? 'Go to Service Requests and formally verify or waive the fee.'
                : 'Ask your accountant or admin to resolve this payment discrepancy.',
        });
    }

    if (listing?.payment_status === 'Waived' && !serviceRequest?.verified_by_id) {
        warnings.push({
            title: 'Waiver Has No Approver on Record',
            body: 'The fee was marked "Waived" but no admin confirmed it in the service request.',
            action: isPrivileged
                ? 'Open the service request and save yourself as the verifier.'
                : 'Ask an accountant or admin to formally confirm this waiver.',
        });
    }

    if (!warnings.length) return null;

    return (
        <div className="space-y-2">
            {warnings.map((w, i) => (
                <div key={i} className="flex gap-3 items-start bg-rose-50 border border-rose-200 rounded-xl p-4">
                    <div className="p-2 bg-rose-100 rounded-lg text-rose-600 shrink-0 mt-0.5">
                        <FiAlertTriangle size={16} />
                    </div>
                    <div>
                        <p className="text-xs font-black text-rose-800 mb-0.5">{w.title}</p>
                        <p className="text-xs text-rose-700 leading-relaxed">{w.body}</p>
                        <p className="text-[10px] font-bold text-rose-600 mt-1 uppercase tracking-wide">{w.action}</p>
                    </div>
                </div>
            ))}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────
export default function PropertyDetailsModal({ isOpen, onClose, property, onStatusChange }) {
    const { user } = useUser();
    const [loading, setLoading]           = useState(false);
    const [sendingReminder, setSending]   = useState(false);
    const [selectedImage, setSelectedImg] = useState(null);
    const [serviceRequest, setSR]         = useState(null);
    const [commission, setCommission]     = useState(null);
    const [leadInfo, setLeadInfo]         = useState(null);
    const [taskCount, setTaskCount]       = useState(0);

    // Reset state when property changes
    useEffect(() => {
        setSR(null);
        setCommission(null);
        setLeadInfo(null);
        setTaskCount(0);
    }, [property?.id]);

    useEffect(() => {
        if (!property?.id || !isOpen) return;

        const load = async () => {
            setLoading(true);
            try {
                const [srRes, commRes] = await Promise.all([
                    supabase.from('service_requests').select('*, services(*)').eq('listing_id', property.id).maybeSingle(),
                    supabase.from('commissions').select('*').eq('listing_id', property.id).maybeSingle(),
                ]);
                if (srRes.data)   setSR(srRes.data);
                if (commRes.data) setCommission(commRes.data);

                const leadId = property.seller_id || property.owner_id;
                if (leadId) {
                    const { data } = await supabase.from('leads').select('*').eq('id', leadId).maybeSingle();
                    if (data) setLeadInfo(data);
                }
                const { count } = await supabase
                    .from('tasks').select('*', { count: 'exact', head: true }).eq('listing_id', property.id);
                if (count) setTaskCount(count);
            } catch (e) {
                console.error('PropertyDetailsModal fetch error:', e);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [property?.id, isOpen]);

    if (!property) return null;

    // ── helpers ──────────────────────────────────────────────────
    const parsePrice = (s) => {
        if (!s) return { currency: 'RWF', amount: 0 };
        const [cur, ...rest] = s.split(' ');
        return { currency: cur || 'RWF', amount: parseFloat((rest.join('') || '0').replace(/,/g, '')) || 0 };
    };
    const { currency, amount } = parsePrice(property.price);

    const publishingFee = () => {
        if (amount <= 10_000_000)  return 10_000;
        if (amount <= 50_000_000)  return 25_000;
        if (amount <= 100_000_000) return 50_000;
        return 100_000;
    };

    // ── FIXED getStatusInfo ───────────────────────────────────────
    // Checks verified_by_id BEFORE treating Waived/Verified as success
    const getStatusInfo = () => {
        const s  = property.status;
        const ps = property.payment_status;
        const vb = serviceRequest?.verified_by_id;

        // BUG-1: published without payment
        if (s === 'Active' && ps === 'Unpaid') return {
            type: 'warning',
            icon: <FiAlertTriangle size={24} />,
            message: '⚠ Listing is live but payment was never collected',
        };
        // BUG-2: Waived with no accountant on record
        if (ps === 'Waived' && !vb) return {
            type: 'warning',
            icon: <FiAlertTriangle size={24} />,
            message: '⚠ Payment marked Waived but no admin confirmed this',
        };

        if (s === 'Active')                     return { type: 'success', icon: <FiCheckCircle size={24} />, message: 'Listing is live and visible to the public' };
        if (s === 'Sold' || s === 'Rented')     return { type: 'info',    icon: <FiInfo size={24} />,        message: `Property has been ${s.toLowerCase()}` };
        if (s === 'Rejected')                   return { type: 'error',   icon: <FiThumbsDown size={24} />,  message: 'This listing has been rejected' };
        if (s === 'Inactive')                   return { type: 'default', icon: <FiFlag size={24} />,        message: 'Listing is inactive / hidden' };
        if (s === 'Pending') {
            if (ps === 'Unpaid')   return { type: 'warning', icon: <FiClock size={24} />, message: 'Payment required before listing can be reviewed' };
            if (ps === 'Pending')  return { type: 'warning', icon: <FiClock size={24} />, message: 'Payment submitted — awaiting accountant verification' };
            if (ps === 'Verified' || (ps === 'Waived' && vb))
                                   return { type: 'info',    icon: <FiInfo size={24} />,  message: 'Payment confirmed — awaiting admin review' };
        }
        return { type: 'default', icon: <FiFlag size={24} />, message: 'Status unknown' };
    };

    // ── FIXED getActionableHints ──────────────────────────────────
    // Adds integrity-specific hints that were completely absent before
    const getActionableHints = () => {
        const hints = [];
        const ps = property.payment_status;
        const s  = property.status;
        const vb = serviceRequest?.verified_by_id;
        const isPrivileged = ['admin', 'superadmin', 'accountant'].includes(user?.role);
        const fee = publishingFee();

        // ── integrity warnings (new) ──
        if (s === 'Active' && ps === 'Unpaid') {
            hints.push({ type: 'error', title: 'Payment Never Collected',
                message: 'This listing is public but the publishing fee was never paid or formally waived.',
                action: isPrivileged
                    ? 'Go to Service Requests → verify or waive the fee to close this discrepancy.'
                    : 'Contact your accountant or admin — this listing has a payment integrity issue.',
            });
        }
        if (ps === 'Waived' && !vb) {
            hints.push({ type: 'warning', title: 'Unconfirmed Waiver',
                message: 'The fee was set to "Waived" but no admin ID was recorded as the approver.',
                action: isPrivileged
                    ? 'Open the service request and assign yourself as verifier to close the audit gap.'
                    : 'Ask an accountant or admin to formally confirm this waiver.',
            });
        }

        // ── normal hints ──
        if (ps === 'Unpaid' && s !== 'Active') {
            hints.push({ type: 'warning', title: 'Payment Required',
                message: `Publishing fee: ${currency} ${fee.toLocaleString()}`,
                action: 'Complete payment to proceed with listing review',
            });
        }
        if (ps === 'Pending') {
            hints.push({ type: 'info', title: 'Payment Verification Pending',
                message: serviceRequest ? `Service request #${serviceRequest.id} is awaiting verification` : 'Verification in progress',
                action: 'Allow 24–48 hours for accountant verification',
            });
        }
        if (s === 'Pending' && (ps === 'Verified' || (ps === 'Waived' && vb))) {
            hints.push({ type: 'info', title: 'Awaiting Admin Review',
                message: 'Payment confirmed — admin needs to approve the listing',
                action: 'Check back soon',
            });
        }
        if (s === 'Rejected') {
            hints.push({ type: 'error', title: 'Listing Rejected',
                message: property.details?.rejection_reason || 'No reason provided',
                action: 'Contact admin for more information',
            });
        }
        if (s === 'Active' && ps !== 'Unpaid') {
            hints.push({ type: 'success', title: 'Listing Published',
                message: `${property.views || 0} views so far`,
                action: 'Share on social media to increase visibility',
            });
        }
        if (s === 'Sold' || s === 'Rented') {
            hints.push({ type: 'success', title: `Property ${s}`,
                message: commission ? `Commission: ${currency} ${commission.amount?.toLocaleString()}` : 'Commission will be processed',
                action: 'Check the commissions page for payout status',
            });
        }
        return hints;
    };

    const getRoleHints = () => {
        if (!user) return [];
        const isAgent    = ['agent', 'trainer'].includes(user.role);
        const isAdmin    = ['admin', 'superadmin'].includes(user.role);

        if (isAgent) {
            const h = [
                `Managing for: ${property.seller_name || 'Owner'}`,
                `Owner contact: ${property.seller_contact || property.userEmail || 'Not provided'}`,
            ];
            if (leadInfo) h.push(`Lead status: ${leadInfo.status || 'Active'}`);
            if (property.status === 'Sold' || property.status === 'Rented')
                h.push(`Commission: ${commission ? 'Processing' : 'Pending calculation'}`);
            return h;
        }
        if (isAdmin) {
            return [
                `Created by: ${property.created_by_id?.slice(0, 8) || 'System'}`,
                `Owner ID: ${property.owner_id || 'Not linked'}`,
                `Agent assigned: ${property.agent_id ? 'Yes' : 'No'}`,
                taskCount > 0 ? `${taskCount} related task(s)` : 'No related tasks',
                serviceRequest
                    ? `SR #${serviceRequest.id}: ${serviceRequest.status}${serviceRequest.verified_by_id ? '' : ' ⚠ no verifier'}`
                    : 'No service request',
            ];
        }
        return [];
    };

    const handleSendReminder = async () => {
        setSending(true);
        try {
            const { error } = await supabase.from('notifications').insert([{
                user_id: 'admin', type: 'payment_reminder',
                title: 'Payment Reminder',
                message: `Payment reminder for listing: ${property.title}`,
                data: { listing_id: property.id, agent_id: user?.id },
            }]);
            if (error) throw error;
            alert('Reminder sent!');
        } catch (e) { alert('Failed: ' + e.message); }
        finally { setSending(false); }
    };

    // ── derived values ────────────────────────────────────────────
    const statusInfo     = getStatusInfo();
    const hints          = getActionableHints();
    const roleHints      = getRoleHints();
    const allPhotos      = [property.image, property.image_url, ...(Array.isArray(property.photos) ? property.photos : [])].filter(Boolean);
    const isAdmin        = ['admin', 'superadmin'].includes(user?.role);
    const paymentGood    = (property.payment_status === 'Verified') ||
                           (property.payment_status === 'Waived' && !!serviceRequest?.verified_by_id);

    const statusColors = {
        success: { card: 'bg-emerald-50 border-emerald-200', icon: 'bg-emerald-100 text-emerald-700' },
        warning: { card: 'bg-amber-50  border-amber-200',  icon: 'bg-amber-100  text-amber-700'  },
        error:   { card: 'bg-rose-50   border-rose-200',   icon: 'bg-rose-100   text-rose-700'   },
        info:    { card: 'bg-blue-50   border-blue-200',   icon: 'bg-blue-100   text-blue-700'   },
        default: { card: 'bg-slate-50  border-slate-200',  icon: 'bg-slate-100  text-slate-700'  },
    };
    const sc = statusColors[statusInfo.type] ?? statusColors.default;

    const hintColors = {
        success: 'bg-emerald-50 border-emerald-200',
        warning: 'bg-amber-50  border-amber-200',
        error:   'bg-rose-50   border-rose-200',
        info:    'bg-blue-50   border-blue-200',
    };
    const hintIconColors = {
        success: 'text-emerald-600', warning: 'text-amber-600',
        error:   'text-rose-600',    info:    'text-blue-600',
    };
    const HintIcons = { success: FiCheckCircle, warning: FiAlertCircle, error: FiAlertTriangle, info: FiInfo };

    if (loading) return (
        <Modal isOpen={isOpen} onClose={onClose} title="Property Details" size="4xl">
            <div className="p-12 flex flex-col items-center justify-center">
                <FiLoader className="animate-spin text-3xl text-slate-900 mb-4" />
                <p className="text-xs font-bold text-slate-500">Loading property details...</p>
            </div>
        </Modal>
    );

    if (!isOpen) return null;

    return (
        <>
            <Modal isOpen={isOpen} onClose={onClose} title="Property Details" size="4xl">
                <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">

                    {/* ── Integrity Warning Banner ── */}
                    <IntegrityBanner listing={property} serviceRequest={serviceRequest} user={user} />

                    {/* ── Quick Stats Row ── */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {[
                            { label: 'Views',      value: <span className="text-xl font-black text-slate-900 flex items-center gap-1"><FiEye size={14} className="text-slate-400" />{property.views || 0}</span> },
                            { label: 'Created',    value: <span className="text-xs font-bold text-slate-900">{property.created_at ? new Date(property.created_at).toLocaleDateString() : 'N/A'}</span> },
                            { label: 'Listing ID', value: <span className="text-xs font-mono font-bold text-slate-900">#{property.id}</span> },
                            { label: 'Payment',    value: <PaymentStatusBadge listing={property} serviceRequest={serviceRequest} /> },
                        ].map(({ label, value }) => (
                            <div key={label} className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                                <div className="text-[10px] font-bold text-slate-500 uppercase mb-1.5">{label}</div>
                                {value}
                            </div>
                        ))}
                    </div>

                    {/* ── Status Card ── */}
                    <div className={`rounded-xl p-5 border ${sc.card}`}>
                        <div className="flex items-start gap-4">
                            <div className={`p-3 rounded-xl shrink-0 ${sc.icon}`}>{statusInfo.icon}</div>
                            <div className="flex-1">
                                <h3 className="text-sm font-black mb-1">Current Status</h3>
                                <p className="text-sm mb-3">{statusInfo.message}</p>
                                <div className="flex flex-wrap gap-2">
                                    <Badge variant={
                                        property.status === 'Active'   ? 'success' :
                                        property.status === 'Pending'  ? 'warning' :
                                        property.status === 'Rejected' ? 'danger'  :
                                        property.status === 'Sold'     ? 'info'    : 'default'
                                    }>Listing: {property.status}</Badge>
                                    {/* FIXED: no raw Badge here — uses PaymentStatusBadge */}
                                    <PaymentStatusBadge listing={property} serviceRequest={serviceRequest} size="sm" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ── Service Request Card ── */}
                    {serviceRequest && (
                        <div className={`border rounded-xl p-4 ${serviceRequest.verified_by_id ? 'bg-blue-50 border-blue-200' : 'bg-amber-50 border-amber-200'}`}>
                            <div className="flex items-start gap-3">
                                {serviceRequest.verified_by_id
                                    ? <FiInfo className="text-blue-600 shrink-0 mt-0.5" size={16} />
                                    : <FiAlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={16} />
                                }
                                <div className="flex-1">
                                    <h4 className={`text-xs font-black uppercase tracking-wider mb-2 ${serviceRequest.verified_by_id ? 'text-blue-900' : 'text-amber-900'}`}>
                                        Service Request #{serviceRequest.id}
                                        {!serviceRequest.verified_by_id && ' — No Verifier on Record'}
                                    </h4>
                                    <div className="grid grid-cols-3 gap-3 text-xs">
                                        {[
                                            { label: 'Status',      value: serviceRequest.status },
                                            { label: 'Service',     value: serviceRequest.services?.name || 'Publishing Fee' },
                                            { label: 'Verified By', value: serviceRequest.verified_by_id
                                                ? serviceRequest.verified_by_id.slice(0, 10) + '…'
                                                : '⚠ Not recorded' },
                                        ].map(({ label, value }) => (
                                            <div key={label}>
                                                <span className={`text-[9px] font-bold uppercase block mb-0.5 ${serviceRequest.verified_by_id ? 'text-blue-500' : 'text-amber-500'}`}>{label}</span>
                                                <span className={`font-bold ${serviceRequest.verified_by_id ? 'text-blue-900' : label === 'Verified By' ? 'text-amber-700 italic' : 'text-amber-900'}`}>{value}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── Actionable Hints ── */}
                    {hints.length > 0 && (
                        <div className="space-y-2">
                            <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">What Needs Attention</h3>
                            {hints.map((h, i) => {
                                const Icon = HintIcons[h.type] || FiInfo;
                                return (
                                    <div key={i} className={`rounded-xl p-4 flex items-start gap-3 border ${hintColors[h.type] ?? 'bg-blue-50 border-blue-200'}`}>
                                        <Icon className={`shrink-0 mt-0.5 ${hintIconColors[h.type] ?? 'text-blue-600'}`} size={16} />
                                        <div>
                                            <p className="text-xs font-bold mb-0.5">{h.title}</p>
                                            <p className="text-xs mb-1">{h.message}</p>
                                            <p className="text-[10px] font-bold opacity-70 uppercase tracking-wide">{h.action}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* ── Role-Specific Info ── */}
                    {roleHints.length > 0 && (
                        <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
                            <h4 className="text-xs font-black text-purple-900 uppercase tracking-wider mb-2 flex items-center gap-1.5"><FiUser size={12} /> Information</h4>
                            <ul className="space-y-1">
                                {roleHints.map((h, i) => (
                                    <li key={i} className={`text-xs flex items-start gap-2 ${h.includes('⚠') ? 'text-rose-700 font-bold' : 'text-purple-800'}`}>
                                        {h.includes('⚠') ? <FiAlertTriangle size={11} className="text-rose-500 shrink-0 mt-0.5" /> : <FiInfo size={11} className="text-purple-400 shrink-0 mt-0.5" />}
                                        {h}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* ── Photos ── */}
                    {allPhotos.length > 0 && (
                        <div>
                            <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2"><FiImage size={12} /> Photos ({allPhotos.length})</h3>
                            <div className="grid grid-cols-4 gap-2">
                                {allPhotos.map((p, i) => (
                                    <div key={i} onClick={() => setSelectedImg(p)} className="aspect-square rounded-lg overflow-hidden bg-slate-100 cursor-pointer hover:ring-2 hover:ring-blue-500 transition-all group">
                                        <img src={p} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* ── Property Info Grid ── */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                            <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Basic Information</h3>
                            {[
                                { label: 'Title',    value: property.title,    cls: 'font-bold text-slate-900' },
                                { label: 'Price',    value: property.price,    cls: 'font-black text-slate-900 font-mono text-base' },
                                { label: 'Location', value: property.location || property.address || property.city || 'Not specified' },
                                { label: 'Category', value: property.category, cls: 'capitalize' },
                            ].map(({ label, value, cls }) => (
                                <div key={label}>
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-0.5">{label}</span>
                                    <span className={`text-sm text-slate-700 ${cls || ''}`}>{value}</span>
                                </div>
                            ))}
                            <div>
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-0.5">Type</span>
                                <Badge variant={property.listing_type === 'Sale' ? 'info' : 'warning'}>For {property.listing_type}</Badge>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Specifications</h3>
                            {property.details && Object.keys(property.details).length > 0 ? (
                                Object.entries(property.details).map(([k, v]) => {
                                    if (['description', 'rejection_reason', 'payment_integrity_flag'].includes(k)) return null;
                                    return (
                                        <div key={k} className="flex justify-between items-center py-1.5 border-b border-slate-100 last:border-0">
                                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{k.replace(/_/g, ' ')}</span>
                                            <span className="text-xs font-bold text-slate-900">{v}</span>
                                        </div>
                                    );
                                })
                            ) : <p className="text-xs text-slate-400 italic">No specifications provided</p>}
                        </div>
                    </div>

                    {/* ── Description ── */}
                    {(property.description || property.details?.description) && (
                        <div>
                            <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2">Description</h3>
                            <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-lg border border-slate-200">
                                {property.description || property.details?.description}
                            </p>
                        </div>
                    )}

                    {/* ── Contact ── */}
                    <div className="grid grid-cols-2 gap-4">
                        {[['Phone', property.phone], ['WhatsApp', property.whatsapp], ['Email', property.userEmail]].filter(([, v]) => v).map(([label, val]) => (
                            <div key={label} className="flex justify-between items-center py-1.5 border-b border-slate-100">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</span>
                                <span className="text-xs font-mono text-slate-900">{val}</span>
                            </div>
                        ))}
                    </div>

                    {/* ── Actions ── */}
                    {['agent', 'trainer', 'admin', 'superadmin'].includes(user?.role) && (
                        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                            <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-3">Actions</h4>
                            <div className="flex flex-wrap gap-2">
                                {property.phone && (
                                    <a href={`tel:${property.phone}`} className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1.5 transition-colors">
                                        <FiPhone size={12} /> Call
                                    </a>
                                )}
                                {property.whatsapp && (
                                    <a href={`https://wa.me/${property.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer"
                                        className="px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-bold text-emerald-700 hover:bg-emerald-100 inline-flex items-center gap-1.5 transition-colors">
                                        <FiMessageCircle size={12} /> WhatsApp
                                    </a>
                                )}
                                {property.payment_status === 'Pending' && (
                                    <button onClick={handleSendReminder} disabled={sendingReminder}
                                        className="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg disabled:opacity-50 transition-colors">
                                        {sendingReminder ? 'Sending…' : 'Remind Admin'}
                                    </button>
                                )}
                                {isAdmin && property.status === 'Pending' && (
                                    <>
                                        {paymentGood ? (
                                            <button onClick={() => onStatusChange(property.id, 'Active')}
                                                className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5 transition-colors">
                                                <FiThumbsUp size={12} /> Approve
                                            </button>
                                        ) : (
                                            <span title="Payment must be verified before approving"
                                                className="px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-xs font-bold text-slate-400 cursor-not-allowed inline-flex items-center gap-1.5">
                                                <FiAlertTriangle size={12} /> Approve (payment unverified)
                                            </span>
                                        )}
                                        <button onClick={() => onStatusChange(property.id, 'Rejected')}
                                            className="px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5 transition-colors">
                                            <FiThumbsDown size={12} /> Reject
                                        </button>
                                    </>
                                )}
                                {isAdmin && property.status === 'Active' && (
                                    <button onClick={() => onStatusChange(property.id, 'Inactive')}
                                        className="px-3 py-2 bg-slate-600 hover:bg-slate-700 text-white text-xs font-bold rounded-lg transition-colors">
                                        Mark Inactive
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </Modal>

            {/* Lightbox */}
            {selectedImage && (
                <div className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center p-4" onClick={() => setSelectedImg(null)}>
                    <button onClick={() => setSelectedImg(null)} className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full">
                        <FiX size={22} />
                    </button>
                    <img src={selectedImage} alt="Property" className="max-w-full max-h-full object-contain" onClick={e => e.stopPropagation()} />
                </div>
            )}
        </>
    );
}