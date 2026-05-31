import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    FiUsers, FiHome, FiDollarSign, FiActivity,
    FiCheckCircle, FiClock, FiAlertTriangle, FiLoader,
    FiChevronDown, FiChevronUp, FiPhone, FiMail,
    FiTrendingUp, FiList, FiTarget, FiSearch
} from 'react-icons/fi';
import { supabase } from '../../../lib/supabase';

export default function AdminAgentMonitor() {
    const [agents, setAgents] = useState([]);
    const [leads, setLeads] = useState([]);
    const [listings, setListings] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [commissions, setCommissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedAgent, setExpandedAgent] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchAll();
    }, []);

    async function fetchAll() {
        setLoading(true);
        try {
            const [agentsRes, leadsRes, listingsRes, tasksRes, commissionsRes] = await Promise.all([
                supabase.from('profiles').select('*').eq('role', 'agent').order('created_at', { ascending: false }),
                supabase.from('leads').select('*'),
                supabase.from('listings').select('id,title,status,price,agent_id,created_at,location,payment_status,image'),
                supabase.from('tasks').select('*'),
                supabase.from('commissions').select('*'),
            ]);

            if (agentsRes.error) throw agentsRes.error;
            setAgents(agentsRes.data || []);
            setLeads(leadsRes.data || []);
            setListings(listingsRes.data || []);
            setTasks(tasksRes.data || []);
            setCommissions(commissionsRes.data || []);
        } catch (err) {
            console.error('Agent monitor fetch error:', err);
        } finally {
            setLoading(false);
        }
    }

    // ── Per-agent computed stats ─────────────────────────────────
    const getAgentStats = (agentId) => {
        const agentLeads    = leads.filter(l => l.agent_id === agentId);
        const agentListings = listings.filter(l => l.agent_id === agentId);
        const agentTasks    = tasks.filter(t => t.agent_id === agentId);
        const agentComms    = commissions.filter(c => c.recipient_id === agentId);

        return {
            leads: {
                total: agentLeads.length,
                active: agentLeads.filter(l => l.status === 'active' || l.status === 'new').length,
                converted: agentLeads.filter(l => l.status === 'converted').length,
            },
            listings: {
                total: agentListings.length,
                active: agentListings.filter(l => l.status === 'Active').length,
                pending: agentListings.filter(l => l.status === 'Pending').length,
                sold: agentListings.filter(l => l.status === 'Sold').length,
            },
            tasks: {
                total: agentTasks.length,
                completed: agentTasks.filter(t => t.status === 'completed' || t.completed).length,
                pending: agentTasks.filter(t => t.status !== 'completed' && !t.completed).length,
            },
            commissions: {
                total: agentComms.length,
                totalAmount: agentComms.reduce((sum, c) => sum + (parseFloat(c.amount) || 0), 0),
            },
            recentListings: agentListings.slice(0, 5),
            recentLeads: agentLeads.slice(0, 5),
        };
    };

    const getActivityScore = (stats) => {
        return (
            stats.leads.total * 2 +
            stats.listings.active * 3 +
            stats.tasks.completed * 1 +
            stats.commissions.total * 4
        );
    };

    const filteredAgents = agents.filter(a =>
        searchTerm === '' ||
        (a.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (a.email || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin mx-auto mb-3"></div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Compiling Agent Registry...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 sm:space-y-8 pb-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-slate-200 pb-6">
                <div>
                    <h1 className="text-2xl font-black text-slate-950 tracking-tight">Agent Monitor</h1>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
                        {agents.length} Agent{agents.length !== 1 ? 's' : ''} Registered · Live Pipeline Insight
                    </p>
                </div>
                <div className="relative max-w-xs w-full">
                    <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                    <input
                        type="text"
                        placeholder="Search agent..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/5 shadow-sm"
                    />
                </div>
            </div>

            {/* Fleet Overview Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                    { label: 'Total Agents', value: agents.length,          icon: FiUsers,       color: 'text-slate-500', bg: 'bg-slate-50'    },
                    { label: 'Total Leads',   value: leads.length,           icon: FiTarget,      color: 'text-indigo-500', bg: 'bg-indigo-50' },
                    { label: 'Live Listings', value: listings.filter(l => l.status === 'Active').length, icon: FiHome, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                    { label: 'Tasks Active',  value: tasks.filter(t => !t.completed && t.status !== 'completed').length, icon: FiList, color: 'text-amber-500', bg: 'bg-amber-50' },
                ].map((m, i) => (
                    <div key={i} className="bg-white border border-slate-200/70 p-5 rounded-[1.5rem] shadow-sm flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl ${m.bg} ${m.color} flex items-center justify-center`}>
                            <m.icon size={20} />
                        </div>
                        <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{m.label}</p>
                            <p className="text-xl font-black text-slate-900">{m.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Agent Cards */}
            {filteredAgents.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-[2rem] border border-slate-200">
                    <FiUsers className="mx-auto text-slate-200 mb-4" size={40} />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No agents found</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredAgents.map(agent => {
                        const stats = getAgentStats(agent.id);
                        const score = getActivityScore(stats);
                        const isExpanded = expandedAgent === agent.id;

                        return (
                            <div key={agent.id} className="bg-white border border-slate-200/70 rounded-[2rem] overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.04)] transition-all">
                                
                                {/* Agent Row Header */}
                                <div
                                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 cursor-pointer hover:bg-slate-50/50 transition-colors"
                                    onClick={() => setExpandedAgent(isExpanded ? null : agent.id)}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white flex items-center justify-center text-lg font-black shadow-lg shadow-indigo-500/20 shrink-0">
                                            {(agent.full_name || agent.email || 'A').charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-black text-slate-900 text-sm tracking-tight">{agent.full_name || 'Unknown Agent'}</p>
                                            <p className="text-[10px] font-bold text-slate-400 flex items-center gap-2 mt-0.5">
                                                <FiMail size={9} /> {agent.email}
                                                {agent.phone && <><FiPhone size={9} /> {agent.phone}</>}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Quick Stats Row */}
                                    <div className="flex flex-wrap items-center gap-6 ml-auto">
                                        <div className="text-center">
                                            <p className="text-lg font-black text-slate-900">{stats.leads.total}</p>
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Leads</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-lg font-black text-slate-900">{stats.listings.total}</p>
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Listings</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-lg font-black text-slate-900">{stats.tasks.completed}/{stats.tasks.total}</p>
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Tasks Done</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-lg font-black text-emerald-600">${stats.commissions.totalAmount.toLocaleString()}</p>
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Commission</p>
                                        </div>
                                        
                                        {/* Activity Score Badge */}
                                        <div className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                                            score >= 20 ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                                            score >= 10 ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                                                         'bg-slate-100 text-slate-600 border border-slate-200'
                                        }`}>
                                            {score >= 20 ? '🟢 Active' : score >= 10 ? '🟡 Moderate' : '⚪ Low'}
                                        </div>

                                        <div className="text-slate-400">
                                            {isExpanded ? <FiChevronUp size={18} /> : <FiChevronDown size={18} />}
                                        </div>
                                    </div>
                                </div>

                                {/* Expanded Detail Panel */}
                                {isExpanded && (
                                    <div className="border-t border-slate-100 bg-slate-50/30 p-6 space-y-6 animate-in slide-in-from-top-2 duration-200">
                                        
                                        {/* Breakdown Grid */}
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            {[
                                                { label: 'Active Leads', value: stats.leads.active, sub: `${stats.leads.converted} converted`, icon: FiTarget, color: 'indigo' },
                                                { label: 'Active Listings', value: stats.listings.active, sub: `${stats.listings.pending} pending · ${stats.listings.sold} sold`, icon: FiHome, color: 'emerald' },
                                                { label: 'Tasks Pending', value: stats.tasks.pending, sub: `${stats.tasks.completed} completed`, icon: FiList, color: 'amber' },
                                                { label: 'Activity Score', value: score, sub: 'weighted index', icon: FiTrendingUp, color: 'blue' },
                                            ].map((item, i) => (
                                                <div key={i} className={`bg-white p-4 rounded-2xl border border-slate-200/70 shadow-sm`}>
                                                    <div className={`w-8 h-8 rounded-xl bg-${item.color}-50 text-${item.color}-500 flex items-center justify-center mb-3`}>
                                                        <item.icon size={15} />
                                                    </div>
                                                    <p className="text-xl font-black text-slate-900">{item.value}</p>
                                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">{item.label}</p>
                                                    <p className="text-[9px] text-slate-400 mt-0.5">{item.sub}</p>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            {/* Recent Listings */}
                                            <div>
                                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Recent Listings</h4>
                                                {stats.recentListings.length === 0 ? (
                                                    <p className="text-[10px] text-slate-400 italic">No listings yet</p>
                                                ) : (
                                                    <div className="space-y-2">
                                                        {stats.recentListings.map(l => (
                                                            <div
                                                                key={l.id}
                                                                onClick={() => navigate(`/dashboard/admin/properties/${l.id}`)}
                                                                className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/30 cursor-pointer transition-all group"
                                                            >
                                                                {/* Property Thumbnail */}
                                                                    {l.image ? (
                                                                        <img 
                                                                            src={l.image} 
                                                                            alt="" 
                                                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                                                                            onError={(e) => {
                                                                                e.target.style.display = 'none';
                                                                                e.target.parentElement.innerHTML = '<svg stroke="currentColor" fill="none" stroke-width="1.5" viewBox="0 0 24 24" aria-hidden="true" height="14" width="14" xmlns="http://www.w3.org/2000/svg" class="text-slate-300"><path stroke-linecap="round" stroke-linejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"></path></svg>';
                                                                            }}
                                                                        />
                                                                    ) : (
                                                                        <FiHome size={14} />
                                                                    )}

                                                                <div className="flex-1 min-w-0">
                                                                    <p className="text-xs font-bold text-slate-900 truncate group-hover:text-indigo-700">{l.title}</p>
                                                                    <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5 truncate">{l.location}</p>
                                                                </div>
                                                                <span className={`ml-2 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest shrink-0 ${
                                                                    l.status === 'Active'  ? 'bg-emerald-50 text-emerald-700' :
                                                                    l.status === 'Pending' ? 'bg-amber-50 text-amber-700' :
                                                                    l.status === 'Sold'    ? 'bg-slate-200 text-slate-600' :
                                                                    'bg-slate-100 text-slate-500'
                                                                }`}>{l.status}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Recent Leads */}
                                            <div>
                                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Recent Leads</h4>
                                                {stats.recentLeads.length === 0 ? (
                                                    <p className="text-[10px] text-slate-400 italic">No leads yet</p>
                                                ) : (
                                                    <div className="space-y-2">
                                                        {stats.recentLeads.map((lead, i) => (
                                                            <div key={i} className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-100">
                                                                <div>
                                                                    <p className="text-xs font-bold text-slate-900">{lead.name || lead.full_name || 'Lead #' + String(lead.id).slice(0, 6)}</p>
                                                                    <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">{lead.phone || lead.email || 'No contact'}</p>
                                                                </div>
                                                                <span className={`ml-3 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest shrink-0 ${
                                                                    lead.status === 'converted' ? 'bg-emerald-50 text-emerald-700' :
                                                                    lead.status === 'new'       ? 'bg-blue-50 text-blue-600' :
                                                                    'bg-slate-100 text-slate-500'
                                                                }`}>{lead.status || 'open'}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
