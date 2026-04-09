import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { supabase } from './supabase';
import {
  LogOut, AlertTriangle, CheckCircle2, Clock, TrendingUp, TrendingDown,
  ChevronRight, ChevronDown, Camera, FileText, MessageSquare, Bell,
  DollarSign, Calendar, Users, Zap, Download, Send, X, CheckCheck,
  Construction, Building2, Hammer, Layers, BarChart3, MapPin, Phone, Mail,
  AlertCircle, CircleDot, ArrowUpRight, Filter, RefreshCw, ExternalLink,
  Home, Shield, Wrench
} from 'lucide-react';

/* ─── TYPE DEFINITIONS ────────────────────────────────────────────────────── */
type Project = {
  id: string; name: string; location: string; description: string;
  phase: string; percent_complete: number; start_date: string;
  estimated_completion: string; status: 'On Track' | 'Delayed' | 'At Risk';
  contract_value: number; amount_spent: number;
};
type Milestone = {
  id: string; title: string; description: string; phase: string;
  status: 'completed' | 'in_progress' | 'upcoming'; due_date: string;
  completed_date: string | null; sort_order: number;
};
type ChangeOrder = {
  id: string; title: string; description: string; cost_impact: number;
  timeline_impact_days: number; status: 'pending' | 'approved' | 'rejected';
  submitted_date: string;
};
type Update = {
  id: string; title: string; body: string; work_completed: string;
  work_planned: string; issues: string; author: string; created_at: string;
};
type Photo = { id: string; url: string; caption: string; phase: string; taken_at: string; };
type Document = { id: string; title: string; category: string; version: string; size_kb: number; };
type Issue = {
  id: string; title: string; description: string; severity: string;
  category: string; status: string; action_required: boolean; created_at: string;
};
type Decision = { id: string; title: string; description: string; deadline: string; delay_impact: string; status: string; };
type Invoice = { id: string; invoice_number: string; title: string; amount: number; due_date: string; paid_date: string | null; status: string; };
type Contact = { id: string; name: string; role: string; email: string; phone: string; };
type Message = { id: string; sender_name: string; sender_role: string; body: string; is_from_client: boolean; created_at: string; };
type Profile = { id: string; full_name: string; email: string; };

/* ─── HELPER UTILS ────────────────────────────────────────────────────────── */
const fmt = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
const fmtTime = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const kb = (n: number) => n >= 1024 ? `${(n / 1024).toFixed(1)} MB` : `${n} KB`;

const STATUS_CONFIG = {
  'On Track': { bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/30', dot: 'bg-emerald-400', icon: CheckCircle2 },
  'Delayed':  { bg: 'bg-amber-500/15',   text: 'text-amber-400',   border: 'border-amber-500/30',   dot: 'bg-amber-400',   icon: Clock         },
  'At Risk':  { bg: 'bg-red-500/15',     text: 'text-red-400',     border: 'border-red-500/30',     dot: 'bg-red-400',     icon: AlertTriangle  },
};

const SEVERITY_CONFIG = {
  critical: { bg: 'bg-red-500/15', text: 'text-red-400', border: 'border-red-500/30', label: 'Critical' },
  high:     { bg: 'bg-orange-500/15', text: 'text-orange-400', border: 'border-orange-500/30', label: 'High' },
  medium:   { bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/30', label: 'Medium' },
  low:      { bg: 'bg-blue-500/15', text: 'text-blue-400', border: 'border-blue-500/30', label: 'Low' },
};

const DOC_ICONS: Record<string, { icon: React.ElementType; color: string }> = {
  Contract:   { icon: Shield,   color: 'text-blue-400' },
  Permit:     { icon: CheckCheck, color: 'text-emerald-400' },
  Blueprint:  { icon: Layers,   color: 'text-purple-400' },
  Invoice:    { icon: DollarSign, color: 'text-green-400' },
  Inspection: { icon: CheckCircle2, color: 'text-amber-400' },
  General:    { icon: FileText, color: 'text-gray-400' },
};

const PHASE_COLORS: Record<string, string> = {
  'Pre-Construction': '#6366f1',
  'Foundation': '#8b5cf6',
  'Structural Framing': '#f97316',
  'MEP': '#06b6d4',
  'Envelope': '#10b981',
  'Interior': '#f59e0b',
  'Finishing': '#ec4899',
  'Closeout': '#22c55e',
};

/* ─── NAV ITEMS ─────────────────────────────────────────────────────────────*/
const NAV_ITEMS = [
  { id: 'overview',    label: 'Overview',     icon: Home },
  { id: 'timeline',   label: 'Timeline',      icon: Calendar },
  { id: 'budget',     label: 'Budget',        icon: DollarSign },
  { id: 'updates',    label: 'Updates',       icon: Bell },
  { id: 'photos',     label: 'Photos',        icon: Camera },
  { id: 'documents',  label: 'Documents',     icon: FileText },
  { id: 'issues',     label: 'Issues',        icon: AlertTriangle },
  { id: 'decisions',  label: 'Decisions',     icon: Zap },
  { id: 'invoices',   label: 'Invoices',      icon: BarChart3 },
  { id: 'team',       label: 'Team',          icon: Users },
  { id: 'messages',   label: 'Messages',      icon: MessageSquare },
];

/* ─── COMPONENT ─────────────────────────────────────────────────────────────*/
export default function Dashboard() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [changeOrders, setChangeOrders] = useState<ChangeOrder[]>([]);
  const [updates, setUpdates] = useState<Update[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [expandedUpdate, setExpandedUpdate] = useState<string | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<Photo | null>(null);
  const [loadingData, setLoadingData] = useState(true);

  /* ── Load data ─────────────────────────────────────────────────────────── */
  const loadData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { navigate('/login'); return; }

    const { data: prof } = await supabase.from('client_profiles').select('*').eq('user_id', user.id).single();
    if (!prof) { navigate('/login'); return; }
    setProfile(prof);

    const { data: proj } = await supabase.from('projects').select('*').eq('client_profile_id', prof.id).single();
    if (!proj) { setLoadingData(false); return; }
    setProject(proj);

    const pid = proj.id;
    const [ms, co, upd, ph, docs, iss, dec, inv, ct, msg] = await Promise.all([
      supabase.from('milestones').select('*').eq('project_id', pid).order('sort_order'),
      supabase.from('change_orders').select('*').eq('project_id', pid).order('submitted_date', { ascending: false }),
      supabase.from('project_updates').select('*').eq('project_id', pid).order('created_at', { ascending: false }),
      supabase.from('project_photos').select('*').eq('project_id', pid).order('taken_at', { ascending: false }),
      supabase.from('project_documents').select('*').eq('project_id', pid).order('created_at'),
      supabase.from('project_issues').select('*').eq('project_id', pid).order('created_at', { ascending: false }),
      supabase.from('client_decisions').select('*').eq('project_id', pid).order('deadline'),
      supabase.from('invoices').select('*').eq('project_id', pid).order('due_date'),
      supabase.from('team_contacts').select('*').eq('project_id', pid),
      supabase.from('messages').select('*').eq('project_id', pid).order('created_at'),
    ]);

    setMilestones(ms.data ?? []);
    setChangeOrders(co.data ?? []);
    setUpdates(upd.data ?? []);
    setPhotos(ph.data ?? []);
    setDocuments(docs.data ?? []);
    setIssues(iss.data ?? []);
    setDecisions(dec.data ?? []);
    setInvoices(inv.data ?? []);
    setContacts(ct.data ?? []);
    setMessages(msg.data ?? []);
    setLoadingData(false);
  }, [navigate]);

  useEffect(() => { loadData(); }, [loadData]);

  /* ── Handlers ──────────────────────────────────────────────────────────── */
  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const handleChangeOrderAction = async (id: string, status: 'approved' | 'rejected') => {
    await supabase.from('change_orders').update({ status }).eq('id', id);
    setChangeOrders(prev => prev.map(c => c.id === id ? { ...c, status } : c));
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !project || !profile) return;
    setSendingMsg(true);
    const { data } = await supabase.from('messages').insert({
      project_id: project.id,
      sender_name: profile.full_name,
      sender_role: 'Client',
      body: newMessage.trim(),
      is_from_client: true,
    }).select().single();
    if (data) setMessages(prev => [...prev, data]);
    setNewMessage('');
    setSendingMsg(false);
  };

  /* ── Loading ───────────────────────────────────────────────────────────── */
  if (loadingData) {
    return (
      <div className="min-h-screen bg-[#0f1420] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-brand-orange border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400 font-display text-sm uppercase tracking-widest">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  /* ── Computed values ───────────────────────────────────────────────────── */
  const actionRequired = issues.filter(i => i.action_required && i.status === 'open').length
    + decisions.filter(d => d.status === 'pending').length
    + changeOrders.filter(c => c.status === 'pending').length;

  const remaining = project ? project.contract_value - project.amount_spent : 0;
  const spentPct = project ? (project.amount_spent / project.contract_value) * 100 : 0;
  const paidInvoices = invoices.filter(i => i.status === 'paid');
  const outstandingInvoices = invoices.filter(i => i.status === 'outstanding');
  const sc = project ? STATUS_CONFIG[project.status] : STATUS_CONFIG['On Track'];

  return (
    <div className="min-h-screen bg-[#0f1420] text-white flex overflow-hidden font-sans">
      {/* ── SIDEBAR ────────────────────────────────────────────────────────── */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-16'} flex-shrink-0 bg-[#0a0e1a] border-r border-white/5 flex flex-col transition-all duration-300 fixed top-0 left-0 h-full z-30`}>
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-white/5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 bg-brand-orange flex items-center justify-center flex-shrink-0" style={{ borderRadius: '2px' }}>
              <Building2 size={16} className="text-white" />
            </div>
            {sidebarOpen && (
              <div className="min-w-0">
                <p className="font-display font-bold text-white text-sm uppercase tracking-wide truncate">Apex Horizon</p>
                <p className="text-gray-500 text-xs">Client Portal</p>
              </div>
            )}
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 overflow-y-auto scrollbar-hidden">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-all duration-200 group relative ${
                  isActive ? 'bg-brand-orange/10 text-brand-orange border-r-2 border-brand-orange' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon size={18} className="flex-shrink-0" />
                {sidebarOpen && <span className="font-medium truncate">{item.label}</span>}
                {!sidebarOpen && (
                  <div className="absolute left-full ml-2 bg-brand-slate text-white text-xs px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap" style={{ borderRadius: '2px' }}>
                    {item.label}
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="border-t border-white/5 p-4">
          {sidebarOpen && profile && (
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-brand-orange/20 flex items-center justify-center flex-shrink-0 text-brand-orange font-bold text-sm" style={{ borderRadius: '2px' }}>
                {profile.full_name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-white text-sm font-medium truncate">{profile.full_name}</p>
                <p className="text-gray-500 text-xs truncate">{profile.email}</p>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 text-gray-500 hover:text-red-400 transition-colors text-sm py-2"
          >
            <LogOut size={16} />
            {sidebarOpen && <span>Sign Out</span>}
          </button>
        </div>

        {/* Toggle */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute -right-3 top-20 w-6 h-6 bg-[#0a0e1a] border border-white/10 flex items-center justify-center hover:border-brand-orange/50 transition-colors"
          style={{ borderRadius: '50%' }}
        >
          <ChevronRight size={12} className={`text-gray-400 transition-transform ${sidebarOpen ? 'rotate-180' : ''}`} />
        </button>
      </aside>

      {/* ── MAIN CONTENT ───────────────────────────────────────────────────── */}
      <main className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        {/* Top Bar */}
        <header className="h-16 bg-[#0a0e1a]/80 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-6 sticky top-0 z-20">
          <div>
            <h2 className="font-display font-bold text-white text-base uppercase tracking-wide">
              {NAV_ITEMS.find(n => n.id === activeSection)?.label}
            </h2>
            {project && <p className="text-gray-500 text-xs truncate max-w-xs">{project.name}</p>}
          </div>
          <div className="flex items-center gap-3">
            {actionRequired > 0 && (
              <button
                onClick={() => setActiveSection('issues')}
                className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 px-3 py-1.5 text-xs font-display font-semibold uppercase tracking-wider hover:bg-red-500/20 transition-colors"
                style={{ borderRadius: '2px' }}
              >
                <AlertCircle size={13} />
                {actionRequired} Action{actionRequired !== 1 ? 's' : ''} Required
              </button>
            )}
            <button
              onClick={loadData}
              className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-white transition-colors"
            >
              <RefreshCw size={15} />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 p-6 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >

              {/* ═══════════════════════════════════════════════════════════════
                  OVERVIEW
              ════════════════════════════════════════════════════════════════ */}
              {activeSection === 'overview' && project && (
                <div className="space-y-6">
                  {/* Project Snapshot Hero */}
                  <div className="bg-gradient-to-br from-[#131929] to-[#0d1526] border border-white/8 overflow-hidden relative" style={{ borderRadius: '4px' }}>
                    <div className="absolute inset-0 bg-gradient-to-r from-brand-orange/5 to-transparent" />
                    <div className="relative p-6 md:p-8">
                      <div className="flex flex-col md:flex-row md:items-start gap-6">
                        <div className="flex-1">
                          <div className={`inline-flex items-center gap-2 px-3 py-1 text-xs font-display font-semibold uppercase tracking-wider border mb-4 ${sc.bg} ${sc.text} ${sc.border}`} style={{ borderRadius: '2px' }}>
                            <span className={`w-1.5 h-1.5 rounded-full ${sc.dot} animate-pulse`} />
                            {project.status}
                          </div>
                          <h1 className="text-2xl md:text-3xl font-display font-bold text-white mb-2">{project.name}</h1>
                          <div className="flex items-center gap-2 text-gray-400 text-sm mb-4">
                            <MapPin size={14} />
                            <span>{project.location}</span>
                          </div>
                          <p className="text-gray-400 text-sm leading-relaxed max-w-xl">{project.description}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-3 md:min-w-[280px]">
                          <div className="bg-white/5 border border-white/8 p-4" style={{ borderRadius: '4px' }}>
                            <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">Phase</p>
                            <p className="text-white font-semibold text-sm">{project.phase}</p>
                          </div>
                          <div className="bg-white/5 border border-white/8 p-4" style={{ borderRadius: '4px' }}>
                            <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">Complete</p>
                            <p className="text-brand-orange font-bold text-xl">{project.percent_complete}%</p>
                          </div>
                          <div className="bg-white/5 border border-white/8 p-4" style={{ borderRadius: '4px' }}>
                            <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">Start Date</p>
                            <p className="text-white font-medium text-sm">{fmtDate(project.start_date)}</p>
                          </div>
                          <div className="bg-white/5 border border-white/8 p-4" style={{ borderRadius: '4px' }}>
                            <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">Est. Completion</p>
                            <p className="text-white font-medium text-sm">{fmtDate(project.estimated_completion)}</p>
                          </div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mt-6">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-gray-400 text-xs uppercase tracking-wide font-semibold">Overall Progress</span>
                          <span className="text-brand-orange font-bold text-sm">{project.percent_complete}%</span>
                        </div>
                        <div className="h-2.5 bg-white/5 overflow-hidden" style={{ borderRadius: '2px' }}>
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${project.percent_complete}%` }}
                            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
                            className="h-full bg-gradient-to-r from-brand-orange to-amber-400"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Stats Row */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: 'Contract Value', value: fmt(project.contract_value), icon: DollarSign, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
                      { label: 'Amount Spent', value: fmt(project.amount_spent), icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
                      { label: 'Remaining', value: fmt(remaining), icon: BarChart3, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
                      { label: 'Pending CO\'s', value: changeOrders.filter(c => c.status === 'pending').length.toString(), icon: Wrench, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
                    ].map((stat, i) => (
                      <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                        className={`bg-[#131929] border ${stat.border} p-5`}
                        style={{ borderRadius: '4px' }}
                      >
                        <div className={`w-9 h-9 ${stat.bg} flex items-center justify-center mb-3`} style={{ borderRadius: '4px' }}>
                          <stat.icon size={17} className={stat.color} />
                        </div>
                        <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">{stat.label}</p>
                        <p className={`font-display font-bold text-lg ${stat.color}`}>{stat.value}</p>
                      </motion.div>
                    ))}
                  </div>

                  {/* Two-column: Latest Update + Active Issues */}
                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Latest Update */}
                    {updates[0] && (
                      <div className="bg-[#131929] border border-white/8 p-6" style={{ borderRadius: '4px' }}>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-display font-bold text-white text-sm uppercase tracking-wide flex items-center gap-2">
                            <Bell size={15} className="text-brand-orange" /> Latest Update
                          </h3>
                          <button onClick={() => setActiveSection('updates')} className="text-gray-500 hover:text-brand-orange text-xs flex items-center gap-1 transition-colors">
                            All <ExternalLink size={11} />
                          </button>
                        </div>
                        <div className="text-xs text-gray-500 mb-2">{fmtDate(updates[0].created_at)} · {updates[0].author}</div>
                        <p className="font-medium text-white text-sm mb-2">{updates[0].title}</p>
                        <p className="text-gray-400 text-sm leading-relaxed line-clamp-3">{updates[0].body}</p>
                      </div>
                    )}

                    {/* Active Issues */}
                    <div className="bg-[#131929] border border-white/8 p-6" style={{ borderRadius: '4px' }}>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-display font-bold text-white text-sm uppercase tracking-wide flex items-center gap-2">
                          <AlertTriangle size={15} className="text-red-400" /> Active Alerts
                        </h3>
                        <button onClick={() => setActiveSection('issues')} className="text-gray-500 hover:text-brand-orange text-xs flex items-center gap-1 transition-colors">
                          All <ExternalLink size={11} />
                        </button>
                      </div>
                      {issues.filter(i => i.status === 'open').slice(0, 3).map(issue => {
                        const sev = SEVERITY_CONFIG[issue.severity as keyof typeof SEVERITY_CONFIG] ?? SEVERITY_CONFIG.medium;
                        return (
                          <div key={issue.id} className={`flex items-start gap-3 p-3 mb-2 border ${sev.border} ${sev.bg}`} style={{ borderRadius: '4px' }}>
                            {issue.action_required && (
                              <span className="text-xs bg-red-500 text-white px-1.5 py-0.5 font-bold flex-shrink-0 mt-0.5" style={{ borderRadius: '2px' }}>
                                ACTION
                              </span>
                            )}
                            <p className={`text-sm ${sev.text} leading-snug`}>{issue.title}</p>
                          </div>
                        );
                      })}
                      {issues.filter(i => i.status === 'open').length === 0 && (
                        <p className="text-gray-500 text-sm flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-400" /> No active issues</p>
                      )}
                    </div>
                  </div>

                  {/* Quick nav cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { id: 'timeline', label: 'Progress Timeline', desc: `${milestones.filter(m => m.status === 'completed').length}/${milestones.length} milestones`, icon: Calendar, color: 'text-purple-400' },
                      { id: 'decisions', label: 'Pending Decisions', desc: `${decisions.filter(d => d.status === 'pending').length} awaiting your input`, icon: Zap, color: 'text-amber-400' },
                      { id: 'photos', label: 'Photo Gallery', desc: `${photos.length} photos`, icon: Camera, color: 'text-blue-400' },
                      { id: 'messages', label: 'Messages', desc: `${messages.length} messages`, icon: MessageSquare, color: 'text-emerald-400' },
                    ].map(card => (
                      <button
                        key={card.id}
                        onClick={() => setActiveSection(card.id)}
                        className="bg-[#131929] border border-white/8 p-4 text-left hover:border-brand-orange/30 hover:bg-[#1a2235] transition-all group"
                        style={{ borderRadius: '4px' }}
                      >
                        <card.icon size={20} className={`${card.color} mb-2 group-hover:scale-110 transition-transform`} />
                        <p className="font-display font-semibold text-white text-sm">{card.label}</p>
                        <p className="text-gray-500 text-xs mt-0.5">{card.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════════
                  TIMELINE
              ════════════════════════════════════════════════════════════════ */}
              {activeSection === 'timeline' && (
                <div>
                  <div className="mb-6 flex items-center gap-4">
                    {['completed', 'in_progress', 'upcoming'].map(s => (
                      <div key={s} className="flex items-center gap-2 text-xs text-gray-400">
                        <span className={`w-3 h-3 rounded-full ${s === 'completed' ? 'bg-emerald-400' : s === 'in_progress' ? 'bg-brand-orange' : 'bg-gray-600'}`} />
                        {s === 'in_progress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1)}
                      </div>
                    ))}
                  </div>
                  <div className="space-y-0">
                    {milestones.map((m, i) => {
                      const isLast = i === milestones.length - 1;
                      const dotColor = m.status === 'completed' ? 'bg-emerald-400 border-emerald-400' : m.status === 'in_progress' ? 'bg-brand-orange border-brand-orange' : 'bg-transparent border-gray-600';
                      const phaseColor = PHASE_COLORS[m.phase] ?? '#6b7280';
                      return (
                        <div key={m.id} className="flex gap-4">
                          {/* Timeline spine */}
                          <div className="flex flex-col items-center w-6 flex-shrink-0">
                            <div className={`w-4 h-4 rounded-full border-2 ${dotColor} flex-shrink-0 z-10 mt-5 transition-all`}>
                              {m.status === 'completed' && <CheckCircle2 size={10} className="text-white m-auto mt-0.5" />}
                              {m.status === 'in_progress' && <CircleDot size={10} className="text-white m-auto mt-0.5 animate-pulse" />}
                            </div>
                            {!isLast && <div className={`w-0.5 flex-1 mt-1 ${m.status === 'completed' ? 'bg-emerald-400/40' : 'bg-gray-700'}`} />}
                          </div>
                          {/* Card */}
                          <div className={`flex-1 mb-3 p-5 border ${m.status === 'in_progress' ? 'border-brand-orange/30 bg-brand-orange/5' : m.status === 'completed' ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-white/6 bg-[#131929]'}`} style={{ borderRadius: '4px' }}>
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                  <span className="text-xs font-semibold px-2 py-0.5 text-white/70" style={{ background: phaseColor + '30', borderRadius: '2px', color: phaseColor }}>
                                    {m.phase}
                                  </span>
                                  {m.status === 'in_progress' && (
                                    <span className="text-xs bg-brand-orange/20 text-brand-orange px-2 py-0.5 font-semibold border border-brand-orange/30 flex items-center gap-1" style={{ borderRadius: '2px' }}>
                                      <CircleDot size={10} className="animate-pulse" /> In Progress
                                    </span>
                                  )}
                                </div>
                                <h3 className={`font-display font-semibold text-sm ${m.status === 'completed' ? 'text-gray-300 line-through' : 'text-white'}`}>
                                  {m.title}
                                </h3>
                                {m.description && <p className="text-gray-500 text-xs mt-1 leading-relaxed">{m.description}</p>}
                              </div>
                              <div className="text-right flex-shrink-0">
                                {m.status === 'completed' && (
                                  <p className="text-emerald-400 text-xs font-semibold">✓ {fmtDate(m.completed_date)}</p>
                                )}
                                {m.status !== 'completed' && (
                                  <p className="text-gray-500 text-xs">Due {fmtDate(m.due_date)}</p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════════
                  BUDGET
              ════════════════════════════════════════════════════════════════ */}
              {activeSection === 'budget' && project && (
                <div className="space-y-6">
                  {/* Budget overview */}
                  <div className="bg-[#131929] border border-white/8 p-6 md:p-8" style={{ borderRadius: '4px' }}>
                    <h3 className="font-display font-bold text-white uppercase tracking-wide mb-6 flex items-center gap-2">
                      <DollarSign size={16} className="text-emerald-400" /> Budget Overview
                    </h3>
                    <div className="grid md:grid-cols-3 gap-6 mb-8">
                      {[
                        { label: 'Contract Value', value: fmt(project.contract_value), sub: 'Total agreed amount', color: 'text-white' },
                        { label: 'Amount Spent', value: fmt(project.amount_spent), sub: `${spentPct.toFixed(1)}% of contract`, color: 'text-emerald-400' },
                        { label: 'Remaining', value: fmt(remaining), sub: 'Left in budget', color: 'text-amber-400' },
                      ].map(item => (
                        <div key={item.label} className="bg-white/4 border border-white/6 p-5" style={{ borderRadius: '4px' }}>
                          <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">{item.label}</p>
                          <p className={`font-display font-bold text-2xl ${item.color} mb-1`}>{item.value}</p>
                          <p className="text-gray-500 text-xs">{item.sub}</p>
                        </div>
                      ))}
                    </div>
                    {/* Budget bar */}
                    <div>
                      <div className="flex justify-between text-xs text-gray-500 mb-2">
                        <span>Budget Utilization</span>
                        <span>{spentPct.toFixed(1)}% used</span>
                      </div>
                      <div className="h-4 bg-white/5 relative overflow-hidden" style={{ borderRadius: '2px' }}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(spentPct, 100)}%` }}
                          transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
                          className={`h-full ${spentPct > 90 ? 'bg-gradient-to-r from-red-500 to-red-400' : spentPct > 75 ? 'bg-gradient-to-r from-amber-500 to-amber-400' : 'bg-gradient-to-r from-emerald-500 to-emerald-400'}`}
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-xs font-bold text-white mix-blend-overlay">{spentPct.toFixed(0)}%</span>
                        </div>
                      </div>
                      <div className="flex text-xs text-gray-500 mt-2 justify-between">
                        <span>$0</span>
                        <span>{fmt(project.contract_value)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Change Orders */}
                  <div className="bg-[#131929] border border-white/8 p-6" style={{ borderRadius: '4px' }}>
                    <h3 className="font-display font-bold text-white uppercase tracking-wide mb-4 flex items-center gap-2">
                      <Wrench size={16} className="text-amber-400" /> Change Orders
                    </h3>
                    <div className="space-y-3">
                      {changeOrders.map(co => (
                        <div
                          key={co.id}
                          className={`p-5 border ${co.status === 'approved' ? 'border-emerald-500/25 bg-emerald-500/5' : co.status === 'rejected' ? 'border-gray-600/30 bg-gray-800/20 opacity-60' : 'border-amber-500/25 bg-amber-500/5'}`}
                          style={{ borderRadius: '4px' }}
                        >
                          <div className="flex flex-col md:flex-row md:items-center gap-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className={`text-xs font-bold px-2 py-0.5 uppercase tracking-wide ${co.status === 'approved' ? 'bg-emerald-500/20 text-emerald-400' : co.status === 'rejected' ? 'bg-gray-600/30 text-gray-500' : 'bg-amber-500/20 text-amber-400'}`} style={{ borderRadius: '2px' }}>
                                  {co.status}
                                </span>
                                <span className="text-gray-500 text-xs">{fmtDate(co.submitted_date)}</span>
                              </div>
                              <p className="text-white font-medium text-sm">{co.title}</p>
                              <p className="text-gray-400 text-xs mt-1">{co.description}</p>
                              <div className="flex items-center gap-4 mt-2">
                                <span className="text-xs text-amber-400 font-semibold flex items-center gap-1">
                                  <DollarSign size={11} /> {fmt(co.cost_impact)}
                                </span>
                                <span className="text-xs text-gray-500 flex items-center gap-1">
                                  <Calendar size={11} /> +{co.timeline_impact_days} days
                                </span>
                              </div>
                            </div>
                            {co.status === 'pending' && (
                              <div className="flex gap-2 flex-shrink-0">
                                <button
                                  onClick={() => handleChangeOrderAction(co.id, 'approved')}
                                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-display font-bold uppercase tracking-wide transition-colors"
                                  style={{ borderRadius: '2px' }}
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleChangeOrderAction(co.id, 'rejected')}
                                  className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 text-xs font-display font-bold uppercase tracking-wide border border-red-500/30 transition-colors"
                                  style={{ borderRadius: '2px' }}
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════════
                  UPDATES
              ════════════════════════════════════════════════════════════════ */}
              {activeSection === 'updates' && (
                <div className="space-y-4">
                  {updates.map((u) => (
                    <div key={u.id} className="bg-[#131929] border border-white/8" style={{ borderRadius: '4px' }}>
                      <button
                        className="w-full flex items-center justify-between p-6 text-left"
                        onClick={() => setExpandedUpdate(expandedUpdate === u.id ? null : u.id)}
                      >
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-brand-orange" />
                            <span className="text-gray-500 text-xs">{fmtDate(u.created_at)} · {u.author}</span>
                          </div>
                          <p className="text-white font-display font-semibold">{u.title}</p>
                        </div>
                        <ChevronDown size={18} className={`text-gray-400 flex-shrink-0 transition-transform ${expandedUpdate === u.id ? 'rotate-180' : ''}`} />
                      </button>
                      <AnimatePresence>
                        {expandedUpdate === u.id && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="overflow-hidden"
                          >
                            <div className="px-6 pb-6 space-y-4 border-t border-white/5 pt-4">
                              <p className="text-gray-300 text-sm leading-relaxed">{u.body}</p>
                              <div className="grid md:grid-cols-3 gap-4">
                                {[
                                  { label: '✅ Work Completed', value: u.work_completed, color: 'border-emerald-500/25 bg-emerald-500/5' },
                                  { label: '📋 Work Planned', value: u.work_planned, color: 'border-blue-500/25 bg-blue-500/5' },
                                  { label: '⚠️ Issues / Notes', value: u.issues, color: 'border-amber-500/25 bg-amber-500/5' },
                                ].map(block => (
                                  block.value && (
                                    <div key={block.label} className={`p-4 border ${block.color}`} style={{ borderRadius: '4px' }}>
                                      <p className="text-gray-400 text-xs font-semibold mb-2">{block.label}</p>
                                      <p className="text-gray-300 text-sm leading-relaxed">{block.value}</p>
                                    </div>
                                  )
                                ))}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════════
                  PHOTOS
              ════════════════════════════════════════════════════════════════ */}
              {activeSection === 'photos' && (
                <div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {photos.map((photo) => (
                      <motion.button
                        key={photo.id}
                        whileHover={{ scale: 1.02 }}
                        onClick={() => setLightboxPhoto(photo)}
                        className="relative aspect-video overflow-hidden border border-white/6 group"
                        style={{ borderRadius: '4px' }}
                      >
                        <img src={photo.url} alt={photo.caption} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="absolute bottom-3 left-3 right-3">
                            <p className="text-white text-xs font-medium truncate">{photo.caption}</p>
                            <p className="text-gray-300 text-xs">{photo.phase} · {fmtDate(photo.taken_at)}</p>
                          </div>
                        </div>
                        <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-1.5 py-0.5" style={{ borderRadius: '2px' }}>
                          {photo.phase}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════════
                  DOCUMENTS
              ════════════════════════════════════════════════════════════════ */}
              {activeSection === 'documents' && (
                <div className="space-y-2">
                  {(['Contract', 'Permit', 'Blueprint', 'Invoice', 'Inspection'] as const).map(cat => {
                    const catDocs = documents.filter(d => d.category === cat);
                    if (!catDocs.length) return null;
                    const docConfig = DOC_ICONS[cat];
                    return (
                      <div key={cat} className="bg-[#131929] border border-white/8 overflow-hidden" style={{ borderRadius: '4px' }}>
                        <div className={`flex items-center gap-3 px-6 py-3 border-b border-white/5`}>
                          <docConfig.icon size={15} className={docConfig.color} />
                          <span className="font-display font-semibold text-white text-sm uppercase tracking-wide">{cat}s</span>
                          <span className="text-gray-500 text-xs ml-auto">{catDocs.length} file{catDocs.length !== 1 ? 's' : ''}</span>
                        </div>
                        {catDocs.map(doc => (
                          <div key={doc.id} className="flex items-center gap-4 px-6 py-4 border-b border-white/4 last:border-0 hover:bg-white/3 transition-colors group">
                            <docConfig.icon size={16} className={`${docConfig.color} flex-shrink-0`} />
                            <div className="flex-1 min-w-0">
                              <p className="text-white text-sm font-medium truncate">{doc.title}</p>
                              <p className="text-gray-500 text-xs">{doc.version} · {kb(doc.size_kb)}</p>
                            </div>
                            <button className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 text-xs text-gray-400 hover:text-brand-orange">
                              <Download size={13} /> Download
                            </button>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════════
                  ISSUES
              ════════════════════════════════════════════════════════════════ */}
              {activeSection === 'issues' && (
                <div className="space-y-3">
                  {issues.length === 0 && (
                    <div className="text-center py-16 text-gray-500">
                      <CheckCircle2 size={40} className="text-emerald-400 mx-auto mb-3" />
                      <p className="font-display font-semibold text-white mb-1">All Clear</p>
                      <p className="text-sm">No active issues on this project.</p>
                    </div>
                  )}
                  {issues.map(issue => {
                    const sev = SEVERITY_CONFIG[issue.severity as keyof typeof SEVERITY_CONFIG] ?? SEVERITY_CONFIG.medium;
                    return (
                      <div key={issue.id} className={`p-5 border ${sev.border} ${sev.bg}`} style={{ borderRadius: '4px' }}>
                        <div className="flex items-start gap-3">
                          <div className={`px-2 py-0.5 text-xs font-bold uppercase tracking-wide ${sev.bg} ${sev.text} border ${sev.border} flex-shrink-0`} style={{ borderRadius: '2px' }}>
                            {sev.label}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <h4 className={`font-display font-semibold text-sm ${sev.text}`}>{issue.title}</h4>
                              {issue.action_required && (
                                <span className="text-xs bg-red-500 text-white px-2 py-0.5 font-bold animate-pulse" style={{ borderRadius: '2px' }}>ACTION REQUIRED</span>
                              )}
                            </div>
                            <p className="text-gray-400 text-sm leading-relaxed">{issue.description}</p>
                            <div className="flex items-center gap-3 mt-2">
                              <span className="text-xs text-gray-500">{issue.category}</span>
                              <span className="text-xs text-gray-600">·</span>
                              <span className="text-xs text-gray-500">{fmtTime(issue.created_at)}</span>
                              <span className={`text-xs font-semibold ml-auto ${issue.status === 'open' ? 'text-red-400' : 'text-gray-500'}`}>
                                {issue.status === 'open' ? '● Open' : '✓ Resolved'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════════
                  DECISIONS
              ════════════════════════════════════════════════════════════════ */}
              {activeSection === 'decisions' && (
                <div className="space-y-4">
                  <p className="text-gray-400 text-sm">Items below require your input to keep the project on schedule.</p>
                  {decisions.filter(d => d.status === 'pending').map(dec => {
                    const deadline = new Date(dec.deadline);
                    const daysLeft = Math.ceil((deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                    const urgent = daysLeft <= 7;
                    return (
                      <div key={dec.id} className={`p-6 border ${urgent ? 'border-red-500/30 bg-red-500/5' : 'border-amber-500/25 bg-amber-500/5'}`} style={{ borderRadius: '4px' }}>
                        <div className="flex items-start gap-3">
                          <Zap size={18} className={urgent ? 'text-red-400 flex-shrink-0 mt-0.5' : 'text-amber-400 flex-shrink-0 mt-0.5'} />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                              <h4 className="text-white font-display font-semibold">{dec.title}</h4>
                              <span className={`text-xs font-bold px-2 py-0.5 ${urgent ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'}`} style={{ borderRadius: '2px' }}>
                                {daysLeft > 0 ? `${daysLeft} days left` : 'OVERDUE'}
                              </span>
                            </div>
                            <p className="text-gray-400 text-sm leading-relaxed mb-3">{dec.description}</p>
                            <div className="flex items-start gap-2 bg-white/4 border border-white/6 p-3" style={{ borderRadius: '4px' }}>
                              <AlertTriangle size={13} className="text-amber-400 flex-shrink-0 mt-0.5" />
                              <p className="text-gray-400 text-xs"><strong className="text-amber-400">If delayed:</strong> {dec.delay_impact}</p>
                            </div>
                            <div className="flex items-center gap-3 mt-3">
                              <span className="text-gray-500 text-xs flex items-center gap-1">
                                <Calendar size={11} /> Deadline: {fmtDate(dec.deadline)}
                              </span>
                              <a href={`mailto:marcus.rivera@apexhorizon.com?subject=Decision: ${dec.title}`} className="ml-auto text-xs flex items-center gap-1.5 bg-brand-orange/15 hover:bg-brand-orange/25 text-brand-orange border border-brand-orange/30 px-3 py-1.5 transition-colors font-semibold" style={{ borderRadius: '2px' }}>
                                <Mail size={12} /> Contact Project Manager
                              </a>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {decisions.filter(d => d.status === 'pending').length === 0 && (
                    <div className="text-center py-16 text-gray-500">
                      <CheckCircle2 size={40} className="text-emerald-400 mx-auto mb-3" />
                      <p className="font-display font-semibold text-white mb-1">No Pending Decisions</p>
                      <p className="text-sm">You're all caught up. Great job!</p>
                    </div>
                  )}
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════════
                  INVOICES
              ════════════════════════════════════════════════════════════════ */}
              {activeSection === 'invoices' && (
                <div className="space-y-4">
                  {/* Summary */}
                  <div className="grid md:grid-cols-3 gap-4">
                    {[
                      { label: 'Total Paid', value: fmt(paidInvoices.reduce((s, i) => s + i.amount, 0)), color: 'text-emerald-400', border: 'border-emerald-500/25', bg: 'bg-emerald-500/5' },
                      { label: 'Outstanding', value: fmt(outstandingInvoices.reduce((s, i) => s + i.amount, 0)), color: 'text-amber-400', border: 'border-amber-500/25', bg: 'bg-amber-500/5' },
                      { label: 'Upcoming', value: fmt(invoices.filter(i => i.status === 'upcoming').reduce((s, i) => s + i.amount, 0)), color: 'text-gray-300', border: 'border-white/10', bg: 'bg-white/3' },
                    ].map(s => (
                      <div key={s.label} className={`p-5 border ${s.border} ${s.bg}`} style={{ borderRadius: '4px' }}>
                        <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">{s.label}</p>
                        <p className={`font-display font-bold text-2xl ${s.color}`}>{s.value}</p>
                      </div>
                    ))}
                  </div>
                  {/* Invoice list */}
                  <div className="bg-[#131929] border border-white/8 overflow-hidden" style={{ borderRadius: '4px' }}>
                    {invoices.map((inv, i) => (
                      <div key={inv.id} className={`flex items-center gap-4 px-6 py-4 ${i !== invoices.length - 1 ? 'border-b border-white/5' : ''} hover:bg-white/3 transition-colors`}>
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${inv.status === 'paid' ? 'bg-emerald-400' : inv.status === 'outstanding' ? 'bg-amber-400' : 'bg-gray-600'}`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium text-sm truncate">{inv.title}</p>
                          <p className="text-gray-500 text-xs">{inv.invoice_number} · Due {fmtDate(inv.due_date)}</p>
                        </div>
                        <p className={`font-display font-bold text-sm flex-shrink-0 ${inv.status === 'paid' ? 'text-emerald-400' : inv.status === 'outstanding' ? 'text-amber-400' : 'text-gray-400'}`}>
                          {fmt(inv.amount)}
                        </p>
                        <span className={`text-xs font-semibold px-2 py-0.5 flex-shrink-0 ${inv.status === 'paid' ? 'bg-emerald-500/20 text-emerald-400' : inv.status === 'outstanding' ? 'bg-amber-500/20 text-amber-400' : 'bg-gray-700 text-gray-400'}`} style={{ borderRadius: '2px' }}>
                          {inv.status === 'paid' ? '✓ Paid' : inv.status === 'outstanding' ? 'Outstanding' : 'Upcoming'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════════
                  TEAM
              ════════════════════════════════════════════════════════════════ */}
              {activeSection === 'team' && (
                <div className="grid md:grid-cols-2 gap-4">
                  {contacts.map(contact => (
                    <div key={contact.id} className="bg-[#131929] border border-white/8 p-6 hover:border-brand-orange/25 transition-colors group" style={{ borderRadius: '4px' }}>
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-brand-orange/30 to-amber-600/30 flex items-center justify-center font-display font-bold text-brand-orange text-lg flex-shrink-0 border border-brand-orange/20" style={{ borderRadius: '4px' }}>
                          {contact.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-display font-bold text-white">{contact.name}</h4>
                          <p className="text-brand-orange text-sm font-medium mb-3">{contact.role}</p>
                          <div className="space-y-1.5">
                            {contact.email && (
                              <a href={`mailto:${contact.email}`} className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition-colors">
                                <Mail size={13} /> {contact.email}
                              </a>
                            )}
                            {contact.phone && (
                              <a href={`tel:${contact.phone}`} className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition-colors">
                                <Phone size={13} /> {contact.phone}
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════════
                  MESSAGES
              ════════════════════════════════════════════════════════════════ */}
              {activeSection === 'messages' && (
                <div className="flex flex-col h-[calc(100vh-12rem)]">
                  <div className="flex-1 overflow-y-auto space-y-3 pb-4 pr-1">
                    {messages.length === 0 && (
                      <div className="text-center py-16 text-gray-500">
                        <MessageSquare size={40} className="text-gray-600 mx-auto mb-3" />
                        <p className="font-display font-semibold text-white mb-1">No Messages Yet</p>
                        <p className="text-sm">Start a conversation with your project team.</p>
                      </div>
                    )}
                    {messages.map(msg => (
                      <div key={msg.id} className={`flex ${msg.is_from_client ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[75%] ${msg.is_from_client ? 'bg-brand-orange/15 border border-brand-orange/25' : 'bg-[#131929] border border-white/8'} p-4`} style={{ borderRadius: '4px' }}>
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-xs font-semibold ${msg.is_from_client ? 'text-brand-orange' : 'text-blue-400'}`}>{msg.sender_name}</span>
                            <span className="text-gray-600 text-xs">{msg.sender_role} · {fmtTime(msg.created_at)}</span>
                          </div>
                          <p className="text-gray-200 text-sm leading-relaxed">{msg.body}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  {/* Message input */}
                  <div className="flex gap-3 pt-4 border-t border-white/8">
                    <input
                      value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
                      placeholder="Type a message to your project team..."
                      className="flex-1 bg-[#131929] border border-white/10 text-white px-4 py-3 text-sm focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange/30 transition-all placeholder-gray-600"
                      style={{ borderRadius: '4px' }}
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim() || sendingMsg}
                      className="bg-brand-orange hover:bg-orange-500 text-white px-5 py-3 flex items-center gap-2 font-display font-bold text-sm uppercase tracking-wide transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{ borderRadius: '4px' }}
                    >
                      <Send size={15} /> Send
                    </button>
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* ── PHOTO LIGHTBOX ──────────────────────────────────────────────────── */}
      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
            onClick={() => setLightboxPhoto(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={e => e.stopPropagation()}
              className="max-w-4xl w-full"
            >
              <img src={lightboxPhoto.url} alt={lightboxPhoto.caption} className="w-full max-h-[75vh] object-contain" style={{ borderRadius: '4px' }} />
              <div className="flex items-center justify-between mt-3 px-1">
                <div>
                  <p className="text-white font-medium">{lightboxPhoto.caption}</p>
                  <p className="text-gray-400 text-sm">{lightboxPhoto.phase} · {fmtDate(lightboxPhoto.taken_at)}</p>
                </div>
                <button onClick={() => setLightboxPhoto(null)} className="text-gray-400 hover:text-white p-2 transition-colors">
                  <X size={22} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
