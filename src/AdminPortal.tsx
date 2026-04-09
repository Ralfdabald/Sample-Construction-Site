import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { supabase } from './supabase';
import {
  LogOut, LayoutDashboard, FolderOpen, Calendar, DollarSign, GitMerge,
  Bell, Camera, FileText, MessageSquare, AlertTriangle, Zap, Receipt,
  Users, Settings, Plus, Edit2, Trash2, Check, X, ChevronRight,
  ChevronDown, Search, Filter, Upload, Send, Eye, EyeOff, Save,
  Building2, BarChart3, TrendingUp, TrendingDown, Clock, CheckCircle2,
  AlertCircle, Loader2, RefreshCw, MoreVertical, ArrowUpRight, Star,
  Shield, Hash, MapPin, Mail, Phone, Activity, Layers, Package,
  ClipboardList, PieChart, CircleDot, Lock, Unlock, Flag, Link,
  BookOpen, Wrench, Tag, Archive, ChevronUp, Download
} from 'lucide-react';

/* ─── TYPE DEFINITIONS ────────────────────────────────────────────────────── */
type AdminProfile = { id: string; full_name: string; email: string; role: string; };
type Project = {
  id: string; name: string; location: string; description: string;
  phase: string; percent_complete: number; start_date: string;
  estimated_completion: string; status: 'On Track' | 'Delayed' | 'At Risk';
  contract_value: number; amount_spent: number; client_profile_id: string;
};
type ClientProfile = { id: string; full_name: string; email: string; user_id: string; };
type Milestone = {
  id: string; title: string; description: string; phase: string;
  status: 'completed' | 'in_progress' | 'upcoming'; due_date: string;
  completed_date: string | null; sort_order: number; project_id: string;
};
type ChangeOrder = {
  id: string; title: string; description: string; cost_impact: number;
  timeline_impact_days: number; status: 'pending' | 'approved' | 'rejected';
  submitted_date: string; project_id: string;
};
type Update = {
  id: string; title: string; body: string; work_completed: string;
  work_planned: string; issues: string; author: string; created_at: string; project_id: string;
};
type Photo = { id: string; url: string; caption: string; phase: string; taken_at: string; project_id: string; };
type Document = { id: string; title: string; category: string; version: string; size_kb: number; project_id: string; client_visible: boolean; };
type Issue = {
  id: string; title: string; description: string; severity: string;
  category: string; status: string; action_required: boolean; created_at: string; project_id: string;
};
type Decision = { id: string; title: string; description: string; deadline: string; delay_impact: string; status: string; project_id: string; };
type Invoice = { id: string; invoice_number: string; title: string; amount: number; due_date: string; paid_date: string | null; status: string; project_id: string; };
type Message = { id: string; sender_name: string; sender_role: string; body: string; is_from_client: boolean; created_at: string; project_id: string; internal_note?: boolean; };
type ActivityLog = { id: string; action: string; table_name: string; record_id: string; user_name: string; created_at: string; };

/* ─── CONSTANTS ─────────────────────────────────────────────────────────── */
const fmt = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
const fmtTime = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

const STATUS_CONFIG = {
  'On Track': { bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/30', dot: 'bg-emerald-400' },
  'Delayed':  { bg: 'bg-amber-500/15',   text: 'text-amber-400',   border: 'border-amber-500/30',   dot: 'bg-amber-400'   },
  'At Risk':  { bg: 'bg-red-500/15',     text: 'text-red-400',     border: 'border-red-500/30',     dot: 'bg-red-400'     },
};
const SEVERITY_CONFIG = {
  critical: { bg: 'bg-red-500/15', text: 'text-red-400', border: 'border-red-500/30', label: 'Critical' },
  high:     { bg: 'bg-orange-500/15', text: 'text-orange-400', border: 'border-orange-500/30', label: 'High' },
  medium:   { bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/30', label: 'Medium' },
  low:      { bg: 'bg-blue-500/15', text: 'text-blue-400', border: 'border-blue-500/30', label: 'Low' },
};
const PHASE_OPTIONS = ['Pre-Construction', 'Foundation', 'Structural Framing', 'MEP', 'Envelope', 'Interior', 'Finishing', 'Closeout'];
const UPDATE_TEMPLATES = [
  { label: 'Weekly Summary', body: 'This week our team focused on [TASK]. Progress is on schedule with [X]% complete. Next week we will continue with [NEXT TASK].' },
  { label: 'Delay Notice', body: 'We are writing to inform you of a delay in the [PHASE] phase. The delay is due to [REASON]. We expect to resume normal progress by [DATE].' },
  { label: 'Milestone Completed', body: 'We are pleased to announce that the [MILESTONE] milestone has been completed successfully! This brings us to [X]% overall project completion.' },
];

/* ─── NAV ITEMS ─────────────────────────────────────────────────────────── */
const NAV_ITEMS = [
  { id: 'dashboard',     label: 'Dashboard',       icon: LayoutDashboard, section: 'OVERVIEW' },
  { id: 'projects',      label: 'Projects',         icon: FolderOpen,      section: 'MANAGE' },
  { id: 'timeline',      label: 'Timeline',         icon: Calendar,        section: 'MANAGE' },
  { id: 'budget',        label: 'Budget',           icon: DollarSign,      section: 'MANAGE' },
  { id: 'changeorders',  label: 'Change Orders',    icon: GitMerge,        section: 'MANAGE' },
  { id: 'updates',       label: 'Updates',          icon: Bell,            section: 'CONTENT' },
  { id: 'media',         label: 'Media',            icon: Camera,          section: 'CONTENT' },
  { id: 'documents',     label: 'Documents',        icon: FileText,        section: 'CONTENT' },
  { id: 'messages',      label: 'Messages',         icon: MessageSquare,   section: 'COMMS' },
  { id: 'issues',        label: 'Issues',           icon: AlertTriangle,   section: 'COMMS' },
  { id: 'decisions',     label: 'Client Actions',   icon: Zap,             section: 'COMMS' },
  { id: 'invoices',      label: 'Invoices',         icon: Receipt,         section: 'FINANCE' },
  { id: 'users',         label: 'Users',            icon: Users,           section: 'SYSTEM' },
  { id: 'activity',      label: 'Activity Log',     icon: Activity,        section: 'SYSTEM' },
];

/* ─── MODAL WRAPPER ─────────────────────────────────────────────────────── */
function Modal({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 12 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 12 }}
          transition={{ duration: 0.2 }}
          className={`bg-[#0e1623] border border-white/12 shadow-2xl w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} max-h-[90vh] overflow-y-auto`}
          style={{ borderRadius: '4px' }}
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center justify-between p-6 border-b border-white/8">
            <h3 className="font-display font-bold text-white uppercase tracking-wide">{title}</h3>
            <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors p-1">
              <X size={18} />
            </button>
          </div>
          <div className="p-6">{children}</div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ─── FORM FIELD COMPONENTS ─────────────────────────────────────────────── */
function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-display font-semibold text-gray-400 mb-1.5 uppercase tracking-widest">{label}</label>
      {children}
    </div>
  );
}
const inputCls = "w-full bg-white/5 border border-white/10 text-white px-3 py-2.5 text-sm focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange/30 transition-all placeholder-gray-600";
const selectCls = `${inputCls} cursor-pointer`;

/* ─── STAT CARD ─────────────────────────────────────────────────────────── */
function StatCard({ label, value, icon: Icon, color, bg, border, sub }: {
  label: string; value: string; icon: React.ElementType;
  color: string; bg: string; border: string; sub?: string;
}) {
  return (
    <div className={`bg-[#131929] border ${border} p-5`} style={{ borderRadius: '4px' }}>
      <div className={`w-9 h-9 ${bg} flex items-center justify-center mb-3`} style={{ borderRadius: '4px' }}>
        <Icon size={16} className={color} />
      </div>
      <p className="text-gray-500 text-xs uppercase tracking-wide mb-0.5">{label}</p>
      <p className={`font-display font-bold text-xl ${color}`}>{value}</p>
      {sub && <p className="text-gray-600 text-xs mt-0.5">{sub}</p>}
    </div>
  );
}

/* ─── SECTION HEADER ────────────────────────────────────────────────────── */
function SectionHeader({ title, icon: Icon, iconColor, action }: {
  title: string; icon: React.ElementType; iconColor: string; action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between mb-6">
      <h2 className="font-display font-bold text-white text-lg uppercase tracking-wide flex items-center gap-2">
        <Icon size={18} className={iconColor} /> {title}
      </h2>
      {action}
    </div>
  );
}

/* ─── BADGE ─────────────────────────────────────────────────────────────── */
function Badge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG];
  if (!cfg) return <span className="text-xs text-gray-500">{status}</span>;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-bold uppercase tracking-wide border ${cfg.bg} ${cfg.text} ${cfg.border}`} style={{ borderRadius: '2px' }}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} /> {status}
    </span>
  );
}

/* ─── EMPTY STATE ────────────────────────────────────────────────────────── */
function EmptyState({ icon: Icon, title, desc }: { icon: React.ElementType; title: string; desc: string }) {
  return (
    <div className="text-center py-16">
      <Icon size={40} className="text-gray-700 mx-auto mb-3" />
      <p className="font-display font-semibold text-gray-400 mb-1">{title}</p>
      <p className="text-gray-600 text-sm">{desc}</p>
    </div>
  );
}

/* ─── ACTION BUTTON ─────────────────────────────────────────────────────── */
function ActionBtn({ onClick, icon: Icon, label, variant = 'primary' }: {
  onClick: () => void; icon: React.ElementType; label: string; variant?: 'primary' | 'ghost' | 'danger';
}) {
  const cls = {
    primary: 'bg-brand-orange hover:bg-orange-500 text-white',
    ghost: 'bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10',
    danger: 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/25',
  }[variant];
  return (
    <button onClick={onClick} className={`flex items-center gap-2 px-4 py-2 text-xs font-display font-bold uppercase tracking-wide transition-all ${cls}`} style={{ borderRadius: '2px' }}>
      <Icon size={14} /> {label}
    </button>
  );
}

/* ════════════════════════════════════════════════════════════════
   MAIN ADMIN PORTAL COMPONENT
════════════════════════════════════════════════════════════════ */
export default function AdminPortal() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  /* ── Data State ── */
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<ClientProfile[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [changeOrders, setChangeOrders] = useState<ChangeOrder[]>([]);
  const [updates, setUpdates] = useState<Update[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  /* ── Modal State ── */
  const [modal, setModal] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<any>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);

  /* ── UI State ── */
  const [searchQuery, setSearchQuery] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  /* ── Selected Project ── */
  const selectedProject = projects.find(p => p.id === selectedProjectId) ?? projects[0] ?? null;
  const pid = selectedProject?.id;

  /* ── Filtered data by selected project ── */
  const projectMilestones = milestones.filter(m => m.project_id === pid);
  const projectChangeOrders = changeOrders.filter(c => c.project_id === pid);
  const projectUpdates = updates.filter(u => u.project_id === pid);
  const projectPhotos = photos.filter(p => p.project_id === pid);
  const projectDocuments = documents.filter(d => d.project_id === pid);
  const projectIssues = issues.filter(i => i.project_id === pid);
  const projectDecisions = decisions.filter(d => d.project_id === pid);
  const projectInvoices = invoices.filter(i => i.project_id === pid);
  const projectMessages = messages.filter(m => m.project_id === pid);

  /* ─── Load data ─────────────────────────────────────────────────────── */
  const loadData = useCallback(async () => {
    setLoadingData(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { navigate('/login'); return; }

    // Check admin profile
    const { data: prof } = await supabase.from('client_profiles').select('*').eq('user_id', user.id).single();
    if (!prof) { navigate('/login'); return; }

    // Check admin role - look for admin email or metadata
    const isAdmin = prof.email?.includes('admin') || prof.full_name?.toLowerCase().includes('admin') || prof.role === 'admin';

    setAdminProfile({ ...prof, role: isAdmin ? 'admin' : prof.role ?? 'viewer' });

    // Load all data
    const [projs, cls, ms, co, upd, ph, docs, iss, dec, inv, msg] = await Promise.all([
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('client_profiles').select('*'),
      supabase.from('milestones').select('*').order('sort_order'),
      supabase.from('change_orders').select('*').order('submitted_date', { ascending: false }),
      supabase.from('project_updates').select('*').order('created_at', { ascending: false }),
      supabase.from('project_photos').select('*').order('taken_at', { ascending: false }),
      supabase.from('project_documents').select('*').order('created_at'),
      supabase.from('project_issues').select('*').order('created_at', { ascending: false }),
      supabase.from('client_decisions').select('*').order('deadline'),
      supabase.from('invoices').select('*').order('due_date'),
      supabase.from('messages').select('*').order('created_at'),
    ]);

    setProjects(projs.data ?? []);
    setClients(cls.data ?? []);
    setMilestones(ms.data ?? []);
    setChangeOrders(co.data ?? []);
    setUpdates(upd.data ?? []);
    setPhotos(ph.data ?? []);
    setDocuments(docs.data ?? []);
    setIssues(iss.data ?? []);
    setDecisions(dec.data ?? []);
    setInvoices(inv.data ?? []);
    setMessages(msg.data ?? []);

    if (projs.data && projs.data.length > 0 && !selectedProjectId) {
      setSelectedProjectId(projs.data[0].id);
    }
    setLoadingData(false);
  }, [navigate, selectedProjectId]);

  useEffect(() => { loadData(); }, []);

  /* ─── Handlers ──────────────────────────────────────────────────────── */
  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const openModal = (type: string, target?: any) => {
    setModal(type);
    setEditTarget(target ?? null);
    setFormData(target ?? {});
  };
  const closeModal = () => { setModal(null); setEditTarget(null); setFormData({}); };

  const handleSave = async (table: string, data: Record<string, any>, idField = 'id') => {
    setSaving(true);
    try {
      if (editTarget?.[idField]) {
        await supabase.from(table).update(data).eq(idField, editTarget[idField]);
      } else {
        await supabase.from(table).insert({ ...data, project_id: pid });
      }
      await loadData();
      closeModal();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (table: string, id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    await supabase.from(table).delete().eq('id', id);
    await loadData();
  };

  const handleSendMessage = async (internal = false) => {
    if (!newMessage.trim() || !pid || !adminProfile) return;
    setSendingMsg(true);
    await supabase.from('messages').insert({
      project_id: pid,
      sender_name: adminProfile.full_name,
      sender_role: 'Admin',
      body: newMessage.trim(),
      is_from_client: false,
      internal_note: internal,
    });
    setNewMessage('');
    await loadData();
    setSendingMsg(false);
  };

  const approve = async (table: string, id: string, status: string) => {
    await supabase.from(table).update({ status }).eq('id', id);
    await loadData();
  };

  /* ── Loading ── */
  if (loadingData) {
    return (
      <div className="min-h-screen bg-[#080d18] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-brand-orange border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400 font-display text-sm uppercase tracking-widest">Loading Admin Portal...</p>
        </div>
      </div>
    );
  }

  /* ── Computed Stats ── */
  const totalContractValue = projects.reduce((s, p) => s + p.contract_value, 0);
  const totalSpent = projects.reduce((s, p) => s + p.amount_spent, 0);
  const openIssues = issues.filter(i => i.status === 'open').length;
  const pendingCOs = changeOrders.filter(c => c.status === 'pending').length;
  const overdueInvoices = invoices.filter(i => i.status === 'outstanding').length;
  const pendingDecisions = decisions.filter(d => d.status === 'pending').length;

  const navSections = ['OVERVIEW', 'MANAGE', 'CONTENT', 'COMMS', 'FINANCE', 'SYSTEM'];

  return (
    <div className="min-h-screen bg-[#080d18] text-white flex overflow-hidden font-sans">

      {/* ══════════════════════════════════════════
          SIDEBAR
      ══════════════════════════════════════════ */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-16'} flex-shrink-0 bg-[#060b15] border-r border-white/5 flex flex-col transition-all duration-300 fixed top-0 left-0 h-full z-30`}>

        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-white/5 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 bg-gradient-to-br from-brand-orange to-amber-600 flex items-center justify-center flex-shrink-0 shadow-lg" style={{ borderRadius: '2px' }}>
              <Shield size={15} className="text-white" />
            </div>
            {sidebarOpen && (
              <div className="min-w-0">
                <p className="font-display font-bold text-white text-sm uppercase tracking-wide truncate">Apex Horizon</p>
                <p className="text-brand-orange text-xs font-semibold">Admin Portal</p>
              </div>
            )}
          </div>
        </div>

        {/* Project Selector */}
        {sidebarOpen && projects.length > 0 && (
          <div className="px-3 py-3 border-b border-white/5 shrink-0">
            <p className="text-gray-600 text-xs uppercase tracking-wider mb-1.5 px-1">Active Project</p>
            <select
              value={selectedProjectId ?? ''}
              onChange={e => setSelectedProjectId(e.target.value)}
              className="w-full bg-white/5 border border-white/10 text-white text-xs px-2 py-2 focus:outline-none focus:border-brand-orange transition-all cursor-pointer"
              style={{ borderRadius: '2px' }}
            >
              {projects.map(p => (
                <option key={p.id} value={p.id} className="bg-[#0e1623]">{p.name}</option>
              ))}
            </select>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 py-3 overflow-y-auto scrollbar-hidden">
          {navSections.map(section => {
            const sectionItems = NAV_ITEMS.filter(i => i.section === section);
            if (!sectionItems.length) return null;
            return (
              <div key={section} className="mb-2">
                {sidebarOpen && (
                  <p className="text-gray-600 text-xs uppercase tracking-wider px-4 py-1.5">{section}</p>
                )}
                {sectionItems.map(item => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveSection(item.id)}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-all duration-200 group relative ${
                        isActive ? 'bg-brand-orange/10 text-brand-orange border-r-2 border-brand-orange' : 'text-gray-500 hover:text-white hover:bg-white/4'
                      }`}
                    >
                      <Icon size={16} className="flex-shrink-0" />
                      {sidebarOpen && <span className="font-medium truncate">{item.label}</span>}
                      {!sidebarOpen && (
                        <div className="absolute left-full ml-2 bg-[#0e1623] border border-white/10 text-white text-xs px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50" style={{ borderRadius: '2px' }}>
                          {item.label}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="border-t border-white/5 p-4 shrink-0">
          {sidebarOpen && adminProfile && (
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-gradient-to-br from-brand-orange/30 to-amber-600/20 flex items-center justify-center flex-shrink-0 text-brand-orange font-bold text-sm border border-brand-orange/20" style={{ borderRadius: '2px' }}>
                {adminProfile.full_name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-white text-sm font-medium truncate">{adminProfile.full_name}</p>
                <p className="text-brand-orange text-xs font-semibold uppercase tracking-wider">Admin</p>
              </div>
            </div>
          )}
          <button onClick={handleLogout} className="w-full flex items-center gap-2 text-gray-600 hover:text-red-400 transition-colors text-sm py-1.5">
            <LogOut size={15} />
            {sidebarOpen && <span>Sign Out</span>}
          </button>
        </div>

        {/* Toggle */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute -right-3 top-20 w-6 h-6 bg-[#060b15] border border-white/10 flex items-center justify-center hover:border-brand-orange/50 transition-colors"
          style={{ borderRadius: '50%' }}
        >
          <ChevronRight size={12} className={`text-gray-400 transition-transform ${sidebarOpen ? 'rotate-180' : ''}`} />
        </button>
      </aside>

      {/* ══════════════════════════════════════════
          MAIN CONTENT
      ══════════════════════════════════════════ */}
      <main className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>

        {/* Top Bar */}
        <header className="h-16 bg-[#060b15]/90 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-6 sticky top-0 z-20 shrink-0">
          <div className="flex items-center gap-4">
            <div>
              <h2 className="font-display font-bold text-white text-base uppercase tracking-wide">
                {NAV_ITEMS.find(n => n.id === activeSection)?.label}
              </h2>
              {selectedProject && (
                <p className="text-gray-600 text-xs truncate max-w-xs">{selectedProject.name}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            {pendingCOs > 0 && (
              <button onClick={() => setActiveSection('changeorders')} className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/25 text-amber-400 px-3 py-1.5 text-xs font-display font-semibold uppercase tracking-wider hover:bg-amber-500/20 transition-colors" style={{ borderRadius: '2px' }}>
                <GitMerge size={12} /> {pendingCOs} Pending CO{pendingCOs !== 1 ? 's' : ''}
              </button>
            )}
            {openIssues > 0 && (
              <button onClick={() => setActiveSection('issues')} className="flex items-center gap-1.5 bg-red-500/10 border border-red-500/25 text-red-400 px-3 py-1.5 text-xs font-display font-semibold uppercase tracking-wider hover:bg-red-500/20 transition-colors" style={{ borderRadius: '2px' }}>
                <AlertCircle size={12} /> {openIssues} Issue{openIssues !== 1 ? 's' : ''}
              </button>
            )}
            <button onClick={loadData} className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-white transition-colors">
              <RefreshCw size={15} />
            </button>
            <button onClick={() => navigate('/dashboard')} className="flex items-center gap-1.5 bg-white/5 border border-white/10 text-gray-400 hover:text-white px-3 py-1.5 text-xs font-display font-semibold transition-all" style={{ borderRadius: '2px' }}>
              <Eye size={12} /> Client View
            </button>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 p-6 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >

              {/* ══════════════════════════════════════════
                  DASHBOARD
              ══════════════════════════════════════════ */}
              {activeSection === 'dashboard' && (
                <div className="space-y-6">
                  {/* Headline Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <StatCard label="Total Contracted" value={fmt(totalContractValue)} icon={DollarSign} color="text-blue-400" bg="bg-blue-500/10" border="border-blue-500/20" sub={`${projects.length} active projects`} />
                    <StatCard label="Total Spent" value={fmt(totalSpent)} icon={TrendingUp} color="text-emerald-400" bg="bg-emerald-500/10" border="border-emerald-500/20" sub={`${Math.round((totalSpent/totalContractValue)*100)||0}% of total contract`} />
                    <StatCard label="Open Issues" value={openIssues.toString()} icon={AlertTriangle} color="text-red-400" bg="bg-red-500/10" border="border-red-500/20" sub={`${pendingDecisions} client decisions pending`} />
                    <StatCard label="Outstanding Invoices" value={overdueInvoices.toString()} icon={Receipt} color="text-amber-400" bg="bg-amber-500/10" border="border-amber-500/20" sub={`${fmt(invoices.filter(i=>i.status==='outstanding').reduce((s,i)=>s+i.amount,0))} owed`} />
                  </div>

                  {/* Projects Overview Grid */}
                  <div>
                    <SectionHeader title="All Projects" icon={FolderOpen} iconColor="text-brand-orange"
                      action={<ActionBtn onClick={() => openModal('project')} icon={Plus} label="New Project" />}
                    />
                    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {projects.map(p => {
                        const sc = STATUS_CONFIG[p.status];
                        const client = clients.find(c => c.id === p.client_profile_id);
                        const spent = (p.amount_spent / p.contract_value) * 100;
                        return (
                          <motion.div
                            key={p.id}
                            whileHover={{ y: -1 }}
                            onClick={() => { setSelectedProjectId(p.id); setActiveSection('projects'); }}
                            className="bg-[#0e1623] border border-white/8 p-5 cursor-pointer hover:border-brand-orange/30 transition-all group"
                            style={{ borderRadius: '4px' }}
                          >
                            <div className="flex items-start justify-between mb-3">
                              <Badge status={p.status} />
                              <ArrowUpRight size={14} className="text-gray-600 group-hover:text-brand-orange transition-colors" />
                            </div>
                            <h3 className="font-display font-bold text-white mb-1 truncate">{p.name}</h3>
                            <p className="text-gray-500 text-xs flex items-center gap-1 mb-3">
                              <MapPin size={10} /> {p.location}
                            </p>
                            {client && (
                              <p className="text-xs text-gray-600 mb-3 flex items-center gap-1.5">
                                <Users size={10} className="text-gray-600" /> {client.full_name}
                              </p>
                            )}
                            <div className="space-y-1.5">
                              <div className="flex justify-between text-xs">
                                <span className="text-gray-500">Progress</span>
                                <span className="text-brand-orange font-semibold">{p.percent_complete}%</span>
                              </div>
                              <div className="h-1.5 bg-white/5 overflow-hidden" style={{ borderRadius: '2px' }}>
                                <div className="h-full bg-gradient-to-r from-brand-orange to-amber-400 transition-all" style={{ width: `${p.percent_complete}%` }} />
                              </div>
                              <div className="flex justify-between text-xs text-gray-600 mt-2">
                                <span>{fmt(p.amount_spent)} spent</span>
                                <span>{fmt(p.contract_value)} total</span>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                      {/* Add Project Card */}
                      <button
                        onClick={() => openModal('project')}
                        className="border border-dashed border-white/10 hover:border-brand-orange/40 p-5 flex flex-col items-center justify-center gap-2 text-gray-600 hover:text-brand-orange transition-all group"
                        style={{ borderRadius: '4px', minHeight: '160px' }}
                      >
                        <div className="w-10 h-10 bg-white/3 group-hover:bg-brand-orange/10 flex items-center justify-center transition-colors" style={{ borderRadius: '4px' }}>
                          <Plus size={18} className="group-hover:text-brand-orange transition-colors" />
                        </div>
                        <span className="text-xs font-display font-semibold uppercase tracking-wide">Add Project</span>
                      </button>
                    </div>
                  </div>

                  {/* Bottom Row: Recent Updates + Pending COs */}
                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Recent Updates */}
                    <div className="bg-[#0e1623] border border-white/8 p-5" style={{ borderRadius: '4px' }}>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-display font-bold text-white text-sm uppercase tracking-wide flex items-center gap-2">
                          <Bell size={14} className="text-brand-orange" /> Recent Updates
                        </h3>
                        <button onClick={() => setActiveSection('updates')} className="text-gray-600 hover:text-brand-orange text-xs flex items-center gap-1 transition-colors">
                          All <ArrowUpRight size={11} />
                        </button>
                      </div>
                      {updates.slice(0, 4).map(u => (
                        <div key={u.id} className="flex items-start gap-3 py-2.5 border-b border-white/5 last:border-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-brand-orange mt-1.5 flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="text-white text-sm truncate">{u.title}</p>
                            <p className="text-gray-600 text-xs">{fmtDate(u.created_at)} · {u.author}</p>
                          </div>
                        </div>
                      ))}
                      {updates.length === 0 && <EmptyState icon={Bell} title="No Updates" desc="Post your first project update." />}
                    </div>

                    {/* Pending Change Orders */}
                    <div className="bg-[#0e1623] border border-white/8 p-5" style={{ borderRadius: '4px' }}>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-display font-bold text-white text-sm uppercase tracking-wide flex items-center gap-2">
                          <GitMerge size={14} className="text-amber-400" /> Pending Change Orders
                        </h3>
                        <button onClick={() => setActiveSection('changeorders')} className="text-gray-600 hover:text-brand-orange text-xs flex items-center gap-1 transition-colors">
                          All <ArrowUpRight size={11} />
                        </button>
                      </div>
                      {changeOrders.filter(c => c.status === 'pending').slice(0, 4).map(co => (
                        <div key={co.id} className="flex items-start gap-3 py-2.5 border-b border-white/5 last:border-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 flex-shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="text-white text-sm truncate">{co.title}</p>
                            <p className="text-amber-400 text-xs font-semibold">{fmt(co.cost_impact)}</p>
                          </div>
                        </div>
                      ))}
                      {changeOrders.filter(c => c.status === 'pending').length === 0 && (
                        <EmptyState icon={CheckCircle2} title="No Pending COs" desc="All change orders are resolved." />
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════
                  PROJECTS
              ══════════════════════════════════════════ */}
              {activeSection === 'projects' && (
                <div className="space-y-6">
                  <SectionHeader title="Project Management" icon={FolderOpen} iconColor="text-brand-orange"
                    action={<ActionBtn onClick={() => openModal('project')} icon={Plus} label="New Project" />}
                  />

                  {selectedProject && (
                    <div className="bg-gradient-to-br from-[#131929] to-[#0d1526] border border-white/8 overflow-hidden" style={{ borderRadius: '4px' }}>
                      <div className="h-1 bg-gradient-to-r from-brand-orange via-orange-400 to-amber-500" />
                      <div className="p-6">
                        <div className="flex items-start justify-between gap-4 mb-6">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <Badge status={selectedProject.status} />
                              <span className="text-gray-500 text-xs flex items-center gap-1"><MapPin size={10} /> {selectedProject.location}</span>
                            </div>
                            <h2 className="text-2xl font-display font-bold text-white mb-2">{selectedProject.name}</h2>
                            <p className="text-gray-400 text-sm leading-relaxed max-w-2xl">{selectedProject.description}</p>
                          </div>
                          <div className="flex gap-2 flex-shrink-0">
                            <ActionBtn onClick={() => openModal('project', selectedProject)} icon={Edit2} label="Edit" variant="ghost" />
                            <ActionBtn onClick={() => handleDelete('projects', selectedProject.id)} icon={Trash2} label="Delete" variant="danger" />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                          {[
                            { label: 'Contract Value', value: fmt(selectedProject.contract_value), color: 'text-blue-400' },
                            { label: 'Amount Spent', value: fmt(selectedProject.amount_spent), color: 'text-emerald-400' },
                            { label: 'Remaining', value: fmt(selectedProject.contract_value - selectedProject.amount_spent), color: 'text-amber-400' },
                            { label: 'Complete', value: `${selectedProject.percent_complete}%`, color: 'text-brand-orange' },
                          ].map(s => (
                            <div key={s.label} className="bg-white/4 border border-white/6 p-4" style={{ borderRadius: '4px' }}>
                              <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">{s.label}</p>
                              <p className={`font-display font-bold text-xl ${s.color}`}>{s.value}</p>
                            </div>
                          ))}
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <div className="flex justify-between text-xs text-gray-500 mb-2">
                              <span>Overall Progress</span>
                              <span className="text-brand-orange font-semibold">{selectedProject.percent_complete}%</span>
                            </div>
                            <div className="h-3 bg-white/5 overflow-hidden" style={{ borderRadius: '2px' }}>
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${selectedProject.percent_complete}%` }}
                                transition={{ duration: 1, ease: 'easeOut' }}
                                className="h-full bg-gradient-to-r from-brand-orange to-amber-400"
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-3 text-xs text-gray-500">
                            <div><span className="block text-gray-600 mb-0.5">Start Date</span><span className="text-white">{fmtDate(selectedProject.start_date)}</span></div>
                            <div><span className="block text-gray-600 mb-0.5">Est. Completion</span><span className="text-white">{fmtDate(selectedProject.estimated_completion)}</span></div>
                            <div><span className="block text-gray-600 mb-0.5">Current Phase</span><span className="text-white">{selectedProject.phase}</span></div>
                            <div><span className="block text-gray-600 mb-0.5">Client</span><span className="text-white">{clients.find(c => c.id === selectedProject.client_profile_id)?.full_name ?? '—'}</span></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* All Projects List */}
                  <div className="bg-[#0e1623] border border-white/8 overflow-hidden" style={{ borderRadius: '4px' }}>
                    <div className="px-5 py-3 border-b border-white/5 flex items-center justify-between">
                      <span className="font-display font-semibold text-gray-400 text-sm uppercase tracking-wide">All Projects</span>
                      <span className="text-gray-600 text-xs">{projects.length} projects</span>
                    </div>
                    {projects.map((p, i) => {
                      const client = clients.find(c => c.id === p.client_profile_id);
                      return (
                        <div
                          key={p.id}
                          onClick={() => setSelectedProjectId(p.id)}
                          className={`flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-white/3 transition-colors ${i !== projects.length - 1 ? 'border-b border-white/5' : ''} ${selectedProjectId === p.id ? 'bg-brand-orange/5 border-l-2 border-brand-orange' : ''}`}
                        >
                          <Badge status={p.status} />
                          <div className="flex-1 min-w-0">
                            <p className="text-white font-medium text-sm truncate">{p.name}</p>
                            <p className="text-gray-600 text-xs">{client?.full_name ?? 'No client'} · {p.phase}</p>
                          </div>
                          <p className="text-brand-orange font-display font-bold text-sm flex-shrink-0">{p.percent_complete}%</p>
                          <p className="text-gray-500 text-xs flex-shrink-0 hidden md:block">{fmt(p.contract_value)}</p>
                        </div>
                      );
                    })}
                    {projects.length === 0 && <EmptyState icon={FolderOpen} title="No Projects" desc="Create your first project to get started." />}
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════
                  TIMELINE
              ══════════════════════════════════════════ */}
              {activeSection === 'timeline' && (
                <div className="space-y-5">
                  <SectionHeader title="Timeline & Milestones" icon={Calendar} iconColor="text-purple-400"
                    action={<ActionBtn onClick={() => openModal('milestone')} icon={Plus} label="Add Milestone" />}
                  />

                  {/* Progress Auto-calc */}
                  {selectedProject && (
                    <div className="bg-[#0e1623] border border-white/8 p-5 flex items-center gap-4" style={{ borderRadius: '4px' }}>
                      <div className="flex-1">
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Auto-calculated Progress</p>
                        <p className="text-white font-display font-bold text-2xl">
                          {projectMilestones.length > 0
                            ? `${Math.round((projectMilestones.filter(m => m.status === 'completed').length / projectMilestones.length) * 100)}%`
                            : '0%'}
                        </p>
                        <p className="text-gray-600 text-xs">
                          {projectMilestones.filter(m => m.status === 'completed').length} of {projectMilestones.length} milestones completed
                        </p>
                      </div>
                      <button
                        onClick={async () => {
                          if (!pid) return;
                          const pct = projectMilestones.length > 0
                            ? Math.round((projectMilestones.filter(m => m.status === 'completed').length / projectMilestones.length) * 100)
                            : 0;
                          await supabase.from('projects').update({ percent_complete: pct }).eq('id', pid);
                          await loadData();
                        }}
                        className="flex items-center gap-2 bg-purple-500/10 border border-purple-500/25 text-purple-400 px-4 py-2 text-xs font-display font-bold uppercase tracking-wide hover:bg-purple-500/20 transition-colors"
                        style={{ borderRadius: '2px' }}
                      >
                        <Zap size={13} /> Sync to Project
                      </button>
                    </div>
                  )}

                  {/* Milestones List */}
                  <div className="space-y-0">
                    {projectMilestones.map((m, i) => {
                      const isLast = i === projectMilestones.length - 1;
                      const dotColor = m.status === 'completed' ? 'bg-emerald-400 border-emerald-400' : m.status === 'in_progress' ? 'bg-brand-orange border-brand-orange' : 'bg-transparent border-gray-600';
                      return (
                        <div key={m.id} className="flex gap-4">
                          <div className="flex flex-col items-center w-6 flex-shrink-0">
                            <div className={`w-4 h-4 rounded-full border-2 ${dotColor} flex-shrink-0 z-10 mt-5`}>
                              {m.status === 'completed' && <Check size={8} className="text-white m-auto mt-0.5" />}
                              {m.status === 'in_progress' && <CircleDot size={8} className="text-white m-auto mt-0.5 animate-pulse" />}
                            </div>
                            {!isLast && <div className={`w-0.5 flex-1 mt-1 ${m.status === 'completed' ? 'bg-emerald-400/30' : 'bg-gray-700'}`} />}
                          </div>
                          <div className={`flex-1 mb-3 p-4 border ${m.status === 'in_progress' ? 'border-brand-orange/30 bg-brand-orange/5' : m.status === 'completed' ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-white/6 bg-[#0e1623]'}`} style={{ borderRadius: '4px' }}>
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                  <span className="text-xs px-2 py-0.5 bg-white/8 text-gray-400 border border-white/8" style={{ borderRadius: '2px' }}>{m.phase}</span>
                                </div>
                                <h4 className={`font-display font-semibold text-sm ${m.status === 'completed' ? 'text-gray-400 line-through' : 'text-white'}`}>{m.title}</h4>
                                {m.description && <p className="text-gray-600 text-xs mt-1">{m.description}</p>}
                              </div>
                              <div className="flex items-center gap-2 flex-shrink-0">
                                <select
                                  value={m.status}
                                  onChange={async e => {
                                    const newStatus = e.target.value as Milestone['status'];
                                    const updates: any = { status: newStatus };
                                    if (newStatus === 'completed') updates.completed_date = new Date().toISOString().split('T')[0];
                                    await supabase.from('milestones').update(updates).eq('id', m.id);
                                    await loadData();
                                  }}
                                  className="bg-white/5 border border-white/10 text-white text-xs px-2 py-1 focus:outline-none focus:border-brand-orange cursor-pointer"
                                  style={{ borderRadius: '2px' }}
                                >
                                  <option value="upcoming" className="bg-[#0e1623]">Upcoming</option>
                                  <option value="in_progress" className="bg-[#0e1623]">In Progress</option>
                                  <option value="completed" className="bg-[#0e1623]">Completed</option>
                                </select>
                                <button onClick={() => openModal('milestone', m)} className="text-gray-600 hover:text-white transition-colors p-1">
                                  <Edit2 size={13} />
                                </button>
                                <button onClick={() => handleDelete('milestones', m.id)} className="text-gray-600 hover:text-red-400 transition-colors p-1">
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {projectMilestones.length === 0 && <EmptyState icon={Calendar} title="No Milestones" desc="Add milestones to track project progress." />}
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════
                  BUDGET
              ══════════════════════════════════════════ */}
              {activeSection === 'budget' && selectedProject && (
                <div className="space-y-6">
                  <SectionHeader title="Budget & Financial Controls" icon={DollarSign} iconColor="text-emerald-400"
                    action={
                      <ActionBtn
                        onClick={() => openModal('budget_edit', selectedProject)}
                        icon={Edit2} label="Edit Budget"
                      />
                    }
                  />

                  {/* Budget Overview */}
                  <div className="bg-gradient-to-br from-[#131929] to-[#0d1526] border border-white/8 p-6" style={{ borderRadius: '4px' }}>
                    <div className="grid md:grid-cols-3 gap-6 mb-6">
                      {[
                        { label: 'Contract Value', value: fmt(selectedProject.contract_value), sub: 'Total agreed amount', color: 'text-white' },
                        { label: 'Amount Spent', value: fmt(selectedProject.amount_spent), sub: `${((selectedProject.amount_spent / selectedProject.contract_value) * 100).toFixed(1)}% of contract`, color: 'text-emerald-400' },
                        { label: 'Remaining', value: fmt(selectedProject.contract_value - selectedProject.amount_spent), sub: 'Left in budget', color: 'text-amber-400' },
                      ].map(item => (
                        <div key={item.label} className="bg-white/4 border border-white/6 p-5" style={{ borderRadius: '4px' }}>
                          <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">{item.label}</p>
                          <p className={`font-display font-bold text-2xl ${item.color} mb-1`}>{item.value}</p>
                          <p className="text-gray-600 text-xs">{item.sub}</p>
                        </div>
                      ))}
                    </div>
                    <div>
                      <div className="flex justify-between text-xs text-gray-500 mb-2">
                        <span>Budget Utilization</span>
                        <span>{((selectedProject.amount_spent / selectedProject.contract_value) * 100).toFixed(1)}% used</span>
                      </div>
                      <div className="h-4 bg-white/5 relative overflow-hidden" style={{ borderRadius: '2px' }}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min((selectedProject.amount_spent / selectedProject.contract_value) * 100, 100)}%` }}
                          transition={{ duration: 1.2, ease: 'easeOut' }}
                          className={`h-full ${((selectedProject.amount_spent / selectedProject.contract_value) * 100) > 90 ? 'bg-gradient-to-r from-red-500 to-red-400' : ((selectedProject.amount_spent / selectedProject.contract_value) * 100) > 75 ? 'bg-gradient-to-r from-amber-500 to-amber-400' : 'bg-gradient-to-r from-emerald-500 to-emerald-400'}`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Invoices Summary in Budget */}
                  <div className="bg-[#0e1623] border border-white/8 p-5" style={{ borderRadius: '4px' }}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-display font-bold text-white text-sm uppercase tracking-wide flex items-center gap-2">
                        <Receipt size={14} className="text-blue-400" /> Invoice Summary
                      </h3>
                      <button onClick={() => setActiveSection('invoices')} className="text-gray-600 hover:text-brand-orange text-xs flex items-center gap-1 transition-colors">
                        Manage <ArrowUpRight size={11} />
                      </button>
                    </div>
                    <div className="grid md:grid-cols-3 gap-4">
                      {[
                        { label: 'Paid', inv: projectInvoices.filter(i => i.status === 'paid'), color: 'text-emerald-400' },
                        { label: 'Outstanding', inv: projectInvoices.filter(i => i.status === 'outstanding'), color: 'text-amber-400' },
                        { label: 'Upcoming', inv: projectInvoices.filter(i => i.status === 'upcoming'), color: 'text-gray-400' },
                      ].map(s => (
                        <div key={s.label} className="text-center p-4 bg-white/3 border border-white/5" style={{ borderRadius: '4px' }}>
                          <p className={`font-display font-bold text-xl ${s.color}`}>{fmt(s.inv.reduce((sum, i) => sum + i.amount, 0))}</p>
                          <p className="text-gray-500 text-xs uppercase tracking-wide mt-1">{s.label} ({s.inv.length})</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Change Orders affecting Budget */}
                  <div className="bg-[#0e1623] border border-white/8 p-5" style={{ borderRadius: '4px' }}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-display font-bold text-white text-sm uppercase tracking-wide flex items-center gap-2">
                        <GitMerge size={14} className="text-amber-400" /> Change Order Impact
                      </h3>
                    </div>
                    <div className="flex items-center gap-6 text-sm mb-4">
                      <div>
                        <p className="text-gray-500 text-xs mb-0.5">Approved COs Total</p>
                        <p className="text-emerald-400 font-display font-bold">{fmt(projectChangeOrders.filter(c => c.status === 'approved').reduce((s, c) => s + c.cost_impact, 0))}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs mb-0.5">Pending COs Total</p>
                        <p className="text-amber-400 font-display font-bold">{fmt(projectChangeOrders.filter(c => c.status === 'pending').reduce((s, c) => s + c.cost_impact, 0))}</p>
                      </div>
                    </div>
                    {projectChangeOrders.length === 0 && <EmptyState icon={GitMerge} title="No Change Orders" desc="No change orders have been submitted yet." />}
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════
                  CHANGE ORDERS
              ══════════════════════════════════════════ */}
              {activeSection === 'changeorders' && (
                <div className="space-y-5">
                  <SectionHeader title="Change Order Manager" icon={GitMerge} iconColor="text-amber-400"
                    action={<ActionBtn onClick={() => openModal('changeorder')} icon={Plus} label="New Change Order" />}
                  />

                  {/* Status Tabs */}
                  <div className="flex gap-1 bg-white/3 border border-white/8 p-1" style={{ borderRadius: '4px' }}>
                    {['all', 'pending', 'approved', 'rejected'].map(tab => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex-1 py-2 text-xs font-display font-bold uppercase tracking-wide transition-all ${activeTab === tab ? 'bg-brand-orange text-white shadow' : 'text-gray-500 hover:text-white'}`}
                        style={{ borderRadius: '2px' }}
                      >
                        {tab}
                        <span className="ml-1.5 text-xs opacity-70">
                          ({projectChangeOrders.filter(c => tab === 'all' ? true : c.status === tab).length})
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="space-y-3">
                    {projectChangeOrders
                      .filter(c => activeTab === 'all' ? true : c.status === activeTab)
                      .map(co => (
                        <div
                          key={co.id}
                          className={`p-5 border ${co.status === 'approved' ? 'border-emerald-500/25 bg-emerald-500/5' : co.status === 'rejected' ? 'border-gray-600/25 bg-gray-800/10 opacity-70' : 'border-amber-500/25 bg-amber-500/5'}`}
                          style={{ borderRadius: '4px' }}
                        >
                          <div className="flex items-start gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className={`text-xs font-bold px-2 py-0.5 uppercase tracking-wide ${co.status === 'approved' ? 'bg-emerald-500/20 text-emerald-400' : co.status === 'rejected' ? 'bg-gray-600/30 text-gray-500' : 'bg-amber-500/20 text-amber-400'}`} style={{ borderRadius: '2px' }}>
                                  {co.status}
                                </span>
                                <span className="text-gray-600 text-xs">{fmtDate(co.submitted_date)}</span>
                              </div>
                              <p className="text-white font-display font-semibold mb-1">{co.title}</p>
                              <p className="text-gray-400 text-sm mb-3">{co.description}</p>
                              <div className="flex items-center gap-5 text-xs">
                                <span className="text-amber-400 font-semibold flex items-center gap-1"><DollarSign size={10} /> Cost: {fmt(co.cost_impact)}</span>
                                <span className="text-blue-400 font-semibold flex items-center gap-1"><Calendar size={10} /> +{co.timeline_impact_days} days</span>
                              </div>
                            </div>
                            <div className="flex flex-col gap-2 flex-shrink-0">
                              <button onClick={() => openModal('changeorder', co)} className="text-gray-600 hover:text-white transition-colors p-1.5 bg-white/5 border border-white/8" style={{ borderRadius: '2px' }}>
                                <Edit2 size={13} />
                              </button>
                              {co.status === 'pending' && (
                                <>
                                  <button onClick={() => approve('change_orders', co.id, 'approved')} className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold uppercase transition-colors" style={{ borderRadius: '2px' }}>
                                    Approve
                                  </button>
                                  <button onClick={() => approve('change_orders', co.id, 'rejected')} className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 text-xs font-bold uppercase border border-red-500/25 transition-colors" style={{ borderRadius: '2px' }}>
                                    Reject
                                  </button>
                                </>
                              )}
                              <button onClick={() => handleDelete('change_orders', co.id)} className="text-gray-600 hover:text-red-400 transition-colors p-1.5 bg-white/5 border border-white/8" style={{ borderRadius: '2px' }}>
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    {projectChangeOrders.filter(c => activeTab === 'all' ? true : c.status === activeTab).length === 0 && (
                      <EmptyState icon={GitMerge} title="No Change Orders" desc="Create a new change order to track contract modifications." />
                    )}
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════
                  UPDATES
              ══════════════════════════════════════════ */}
              {activeSection === 'updates' && (
                <div className="space-y-5">
                  <SectionHeader title="Project Updates" icon={Bell} iconColor="text-brand-orange"
                    action={<ActionBtn onClick={() => openModal('update')} icon={Plus} label="Post Update" />}
                  />

                  {/* Templates */}
                  <div className="bg-[#0e1623] border border-white/8 p-4" style={{ borderRadius: '4px' }}>
                    <p className="text-xs text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-1.5"><BookOpen size={11} /> Quick Templates</p>
                    <div className="flex gap-2 flex-wrap">
                      {UPDATE_TEMPLATES.map(t => (
                        <button
                          key={t.label}
                          onClick={() => { openModal('update'); setTimeout(() => setFormData(f => ({ ...f, body: t.body, title: t.label })), 0); }}
                          className="px-3 py-1.5 bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:border-brand-orange/30 text-xs font-medium transition-all"
                          style={{ borderRadius: '2px' }}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    {projectUpdates.map(u => (
                      <div key={u.id} className="bg-[#0e1623] border border-white/8 p-5" style={{ borderRadius: '4px' }}>
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div>
                            <p className="text-white font-display font-semibold">{u.title}</p>
                            <p className="text-gray-600 text-xs mt-0.5">{fmtDate(u.created_at)} · {u.author}</p>
                          </div>
                          <div className="flex gap-1.5 flex-shrink-0">
                            <button onClick={() => openModal('update', u)} className="text-gray-600 hover:text-white transition-colors p-1.5 bg-white/5 border border-white/8" style={{ borderRadius: '2px' }}>
                              <Edit2 size={13} />
                            </button>
                            <button onClick={() => handleDelete('project_updates', u.id)} className="text-gray-600 hover:text-red-400 transition-colors p-1.5 bg-white/5 border border-white/8" style={{ borderRadius: '2px' }}>
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                        <p className="text-gray-400 text-sm leading-relaxed">{u.body}</p>
                        {(u.work_completed || u.work_planned || u.issues) && (
                          <div className="grid md:grid-cols-3 gap-3 mt-4">
                            {u.work_completed && <div className="bg-emerald-500/5 border border-emerald-500/20 p-3" style={{ borderRadius: '4px' }}><p className="text-emerald-400 text-xs font-semibold mb-1">Completed</p><p className="text-gray-400 text-xs">{u.work_completed}</p></div>}
                            {u.work_planned && <div className="bg-blue-500/5 border border-blue-500/20 p-3" style={{ borderRadius: '4px' }}><p className="text-blue-400 text-xs font-semibold mb-1">Planned</p><p className="text-gray-400 text-xs">{u.work_planned}</p></div>}
                            {u.issues && <div className="bg-amber-500/5 border border-amber-500/20 p-3" style={{ borderRadius: '4px' }}><p className="text-amber-400 text-xs font-semibold mb-1">Issues</p><p className="text-gray-400 text-xs">{u.issues}</p></div>}
                          </div>
                        )}
                      </div>
                    ))}
                    {projectUpdates.length === 0 && <EmptyState icon={Bell} title="No Updates" desc="Post your first project update to keep clients informed." />}
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════
                  MEDIA
              ══════════════════════════════════════════ */}
              {activeSection === 'media' && (
                <div className="space-y-5">
                  <SectionHeader title="Media Manager" icon={Camera} iconColor="text-blue-400"
                    action={<ActionBtn onClick={() => openModal('photo')} icon={Upload} label="Add Photo" />}
                  />
                  <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
                    {projectPhotos.map(photo => (
                      <div key={photo.id} className="relative group aspect-video overflow-hidden bg-white/3 border border-white/6 hover:border-brand-orange/30 transition-all" style={{ borderRadius: '4px' }}>
                        <img src={photo.url} alt={photo.caption} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="absolute bottom-2 left-2 right-2">
                            <p className="text-white text-xs font-medium truncate">{photo.caption}</p>
                            <p className="text-gray-300 text-xs">{photo.phase}</p>
                          </div>
                          <div className="absolute top-2 right-2 flex gap-1">
                            <button onClick={() => openModal('photo', photo)} className="p-1.5 bg-white/10 hover:bg-white/20 text-white transition-colors" style={{ borderRadius: '2px' }}>
                              <Edit2 size={11} />
                            </button>
                            <button onClick={() => handleDelete('project_photos', photo.id)} className="p-1.5 bg-red-500/20 hover:bg-red-500/40 text-red-400 transition-colors" style={{ borderRadius: '2px' }}>
                              <Trash2 size={11} />
                            </button>
                          </div>
                        </div>
                        <div className="absolute top-2 left-2">
                          <span className="text-xs bg-black/60 text-white px-1.5 py-0.5 backdrop-blur-sm" style={{ borderRadius: '2px' }}>{photo.phase}</span>
                        </div>
                      </div>
                    ))}
                    {/* Upload card */}
                    <button
                      onClick={() => openModal('photo')}
                      className="aspect-video border border-dashed border-white/15 hover:border-brand-orange/40 flex flex-col items-center justify-center gap-2 text-gray-600 hover:text-brand-orange transition-all group"
                      style={{ borderRadius: '4px' }}
                    >
                      <Upload size={20} className="group-hover:text-brand-orange transition-colors" />
                      <span className="text-xs font-display font-semibold uppercase tracking-wide">Add Photo</span>
                    </button>
                    {projectPhotos.length === 0 && (
                      <div className="col-span-full"><EmptyState icon={Camera} title="No Photos" desc="Add photos to document project progress." /></div>
                    )}
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════
                  DOCUMENTS
              ══════════════════════════════════════════ */}
              {activeSection === 'documents' && (
                <div className="space-y-5">
                  <SectionHeader title="Document Manager" icon={FileText} iconColor="text-purple-400"
                    action={<ActionBtn onClick={() => openModal('document')} icon={Plus} label="Add Document" />}
                  />
                  <div className="bg-[#0e1623] border border-white/8 overflow-hidden" style={{ borderRadius: '4px' }}>
                    {(['Contract', 'Permit', 'Blueprint', 'Invoice', 'Inspection', 'General'] as const).map(cat => {
                      const catDocs = projectDocuments.filter(d => d.category === cat);
                      if (!catDocs.length) return null;
                      return (
                        <div key={cat}>
                          <div className="flex items-center gap-3 px-5 py-3 border-b border-white/5 bg-white/2">
                            <FileText size={13} className="text-gray-500" />
                            <span className="font-display font-semibold text-gray-400 text-sm uppercase tracking-wide">{cat}s</span>
                            <span className="text-gray-600 text-xs ml-auto">{catDocs.length} file{catDocs.length !== 1 ? 's' : ''}</span>
                          </div>
                          {catDocs.map(doc => (
                            <div key={doc.id} className="flex items-center gap-4 px-5 py-3.5 border-b border-white/4 last:border-0 hover:bg-white/3 transition-colors group">
                              <FileText size={15} className="text-gray-500 flex-shrink-0" />
                              <div className="flex-1 min-w-0">
                                <p className="text-white text-sm font-medium truncate">{doc.title}</p>
                                <p className="text-gray-600 text-xs">{doc.version}</p>
                              </div>
                              <div className="flex items-center gap-2 flex-shrink-0">
                                <span className={`text-xs px-2 py-0.5 font-semibold ${doc.client_visible ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25' : 'bg-gray-700/50 text-gray-500 border border-gray-700'}`} style={{ borderRadius: '2px' }}>
                                  {doc.client_visible ? 'Client Visible' : 'Internal'}
                                </span>
                                <button
                                  onClick={async () => {
                                    await supabase.from('project_documents').update({ client_visible: !doc.client_visible }).eq('id', doc.id);
                                    await loadData();
                                  }}
                                  className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-white transition-all p-1"
                                >
                                  {doc.client_visible ? <EyeOff size={13} /> : <Eye size={13} />}
                                </button>
                                <button onClick={() => openModal('document', doc)} className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-white transition-all p-1">
                                  <Edit2 size={13} />
                                </button>
                                <button onClick={() => handleDelete('project_documents', doc.id)} className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-400 transition-all p-1">
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      );
                    })}
                    {projectDocuments.length === 0 && <EmptyState icon={FileText} title="No Documents" desc="Upload contracts, permits, and project files." />}
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════
                  MESSAGES
              ══════════════════════════════════════════ */}
              {activeSection === 'messages' && (
                <div className="space-y-4">
                  <SectionHeader title="Communication Panel" icon={MessageSquare} iconColor="text-emerald-400" />

                  <div className="flex flex-col h-[calc(100vh-16rem)] bg-[#0e1623] border border-white/8 overflow-hidden" style={{ borderRadius: '4px' }}>
                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-5 space-y-3">
                      {projectMessages.length === 0 && <EmptyState icon={MessageSquare} title="No Messages" desc="Start a conversation with the client." />}
                      {projectMessages.map(msg => (
                        <div key={msg.id} className={`flex ${!msg.is_from_client ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[70%] ${msg.internal_note ? 'bg-yellow-500/10 border border-yellow-500/25' : !msg.is_from_client ? 'bg-brand-orange/15 border border-brand-orange/25' : 'bg-white/5 border border-white/8'} p-4`} style={{ borderRadius: '4px' }}>
                            {msg.internal_note && (
                              <p className="text-yellow-400 text-xs font-bold uppercase tracking-wide mb-1 flex items-center gap-1"><Lock size={10} /> Internal Note</p>
                            )}
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`text-xs font-semibold ${!msg.is_from_client ? 'text-brand-orange' : 'text-blue-400'}`}>{msg.sender_name}</span>
                              <span className="text-gray-600 text-xs">· {fmtTime(msg.created_at)}</span>
                            </div>
                            <p className="text-gray-200 text-sm leading-relaxed">{msg.body}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Input */}
                    <div className="border-t border-white/8 p-4 space-y-3">
                      <textarea
                        value={newMessage}
                        onChange={e => setNewMessage(e.target.value)}
                        placeholder="Type a message to the client..."
                        rows={2}
                        className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 text-sm focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange/30 transition-all placeholder-gray-600 resize-none"
                        style={{ borderRadius: '4px' }}
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleSendMessage(false)}
                          disabled={!newMessage.trim() || sendingMsg}
                          className="flex items-center gap-2 bg-brand-orange hover:bg-orange-500 text-white px-4 py-2.5 text-xs font-display font-bold uppercase tracking-wide transition-all disabled:opacity-50"
                          style={{ borderRadius: '2px' }}
                        >
                          <Send size={13} /> Send to Client
                        </button>
                        <button
                          onClick={() => handleSendMessage(true)}
                          disabled={!newMessage.trim() || sendingMsg}
                          className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/25 hover:bg-yellow-500/20 text-yellow-400 px-4 py-2.5 text-xs font-display font-bold uppercase tracking-wide transition-all disabled:opacity-50"
                          style={{ borderRadius: '2px' }}
                        >
                          <Lock size={13} /> Internal Note
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════
                  ISSUES
              ══════════════════════════════════════════ */}
              {activeSection === 'issues' && (
                <div className="space-y-5">
                  <SectionHeader title="Issues & Alerts Manager" icon={AlertTriangle} iconColor="text-red-400"
                    action={<ActionBtn onClick={() => openModal('issue')} icon={Plus} label="Log Issue" />}
                  />
                  <div className="space-y-3">
                    {projectIssues.map(issue => {
                      const sev = SEVERITY_CONFIG[issue.severity as keyof typeof SEVERITY_CONFIG] ?? SEVERITY_CONFIG.medium;
                      return (
                        <div key={issue.id} className={`p-5 border ${sev.border} ${sev.bg}`} style={{ borderRadius: '4px' }}>
                          <div className="flex items-start gap-4">
                            <span className={`px-2 py-0.5 text-xs font-bold uppercase tracking-wide ${sev.bg} ${sev.text} border ${sev.border} flex-shrink-0`} style={{ borderRadius: '2px' }}>
                              {sev.label}
                            </span>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <h4 className={`font-display font-semibold text-sm ${sev.text}`}>{issue.title}</h4>
                                {issue.action_required && (
                                  <span className="text-xs bg-red-500 text-white px-2 py-0.5 font-bold animate-pulse" style={{ borderRadius: '2px' }}>ACTION REQUIRED</span>
                                )}
                                <span className={`text-xs font-semibold ml-auto ${issue.status === 'open' ? 'text-red-400' : 'text-emerald-400'}`}>
                                  {issue.status === 'open' ? '● Open' : '✓ Resolved'}
                                </span>
                              </div>
                              <p className="text-gray-400 text-sm">{issue.description}</p>
                            </div>
                            <div className="flex gap-1.5 flex-shrink-0">
                              {issue.status === 'open' && (
                                <button
                                  onClick={async () => {
                                    await supabase.from('project_issues').update({ status: 'resolved' }).eq('id', issue.id);
                                    await loadData();
                                  }}
                                  className="flex items-center gap-1 px-2 py-1.5 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-bold transition-colors hover:bg-emerald-500/20"
                                  style={{ borderRadius: '2px' }}
                                >
                                  <Check size={11} /> Resolve
                                </button>
                              )}
                              <button onClick={() => openModal('issue', issue)} className="text-gray-600 hover:text-white transition-colors p-1.5 bg-white/5 border border-white/8" style={{ borderRadius: '2px' }}>
                                <Edit2 size={13} />
                              </button>
                              <button onClick={() => handleDelete('project_issues', issue.id)} className="text-gray-600 hover:text-red-400 transition-colors p-1.5 bg-white/5 border border-white/8" style={{ borderRadius: '2px' }}>
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {projectIssues.length === 0 && <EmptyState icon={CheckCircle2} title="All Clear" desc="No issues logged for this project." />}
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════
                  CLIENT ACTIONS / DECISIONS
              ══════════════════════════════════════════ */}
              {activeSection === 'decisions' && (
                <div className="space-y-5">
                  <SectionHeader title="Client Action Requests" icon={Zap} iconColor="text-amber-400"
                    action={<ActionBtn onClick={() => openModal('decision')} icon={Plus} label="New Request" />}
                  />
                  <div className="space-y-3">
                    {projectDecisions.map(dec => {
                      const deadline = new Date(dec.deadline);
                      const daysLeft = Math.ceil((deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                      const urgent = daysLeft <= 7;
                      return (
                        <div key={dec.id} className={`p-5 border ${urgent ? 'border-red-500/30 bg-red-500/5' : 'border-amber-500/25 bg-amber-500/5'}`} style={{ borderRadius: '4px' }}>
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h4 className="text-white font-display font-semibold">{dec.title}</h4>
                                <span className={`text-xs font-bold px-2 py-0.5 ${urgent ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'}`} style={{ borderRadius: '2px' }}>
                                  {daysLeft > 0 ? `${daysLeft} days left` : 'OVERDUE'}
                                </span>
                                <span className={`text-xs font-semibold ml-auto ${dec.status === 'pending' ? 'text-amber-400' : 'text-emerald-400'}`}>
                                  {dec.status}
                                </span>
                              </div>
                              <p className="text-gray-400 text-sm mb-2">{dec.description}</p>
                              <p className="text-gray-600 text-xs flex items-center gap-1"><Calendar size={10} /> Deadline: {fmtDate(dec.deadline)}</p>
                            </div>
                            <div className="flex gap-1.5 flex-shrink-0">
                              <button onClick={() => openModal('decision', dec)} className="text-gray-600 hover:text-white transition-colors p-1.5 bg-white/5 border border-white/8" style={{ borderRadius: '2px' }}>
                                <Edit2 size={13} />
                              </button>
                              <button onClick={() => handleDelete('client_decisions', dec.id)} className="text-gray-600 hover:text-red-400 transition-colors p-1.5 bg-white/5 border border-white/8" style={{ borderRadius: '2px' }}>
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {projectDecisions.length === 0 && <EmptyState icon={Zap} title="No Action Requests" desc="Create action requests for client selections or approvals." />}
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════
                  INVOICES
              ══════════════════════════════════════════ */}
              {activeSection === 'invoices' && (
                <div className="space-y-5">
                  <SectionHeader title="Payments & Invoicing" icon={Receipt} iconColor="text-green-400"
                    action={<ActionBtn onClick={() => openModal('invoice')} icon={Plus} label="New Invoice" />}
                  />

                  {/* Summary */}
                  <div className="grid md:grid-cols-3 gap-4">
                    {[
                      { label: 'Total Paid', inv: projectInvoices.filter(i => i.status === 'paid'), color: 'text-emerald-400', border: 'border-emerald-500/25', bg: 'bg-emerald-500/5' },
                      { label: 'Outstanding', inv: projectInvoices.filter(i => i.status === 'outstanding'), color: 'text-amber-400', border: 'border-amber-500/25', bg: 'bg-amber-500/5' },
                      { label: 'Upcoming', inv: projectInvoices.filter(i => i.status === 'upcoming'), color: 'text-gray-300', border: 'border-white/10', bg: 'bg-white/3' },
                    ].map(s => (
                      <div key={s.label} className={`p-5 border ${s.border} ${s.bg}`} style={{ borderRadius: '4px' }}>
                        <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">{s.label} ({s.inv.length})</p>
                        <p className={`font-display font-bold text-2xl ${s.color}`}>{fmt(s.inv.reduce((sum, i) => sum + i.amount, 0))}</p>
                      </div>
                    ))}
                  </div>

                  {/* Invoice List */}
                  <div className="bg-[#0e1623] border border-white/8 overflow-hidden" style={{ borderRadius: '4px' }}>
                    {projectInvoices.map((inv, i) => (
                      <div key={inv.id} className={`flex items-center gap-4 px-5 py-4 hover:bg-white/3 transition-colors group ${i !== projectInvoices.length - 1 ? 'border-b border-white/5' : ''}`}>
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${inv.status === 'paid' ? 'bg-emerald-400' : inv.status === 'outstanding' ? 'bg-amber-400' : 'bg-gray-600'}`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium text-sm truncate">{inv.title}</p>
                          <p className="text-gray-600 text-xs">{inv.invoice_number} · Due {fmtDate(inv.due_date)}</p>
                        </div>
                        <p className={`font-display font-bold text-sm flex-shrink-0 ${inv.status === 'paid' ? 'text-emerald-400' : inv.status === 'outstanding' ? 'text-amber-400' : 'text-gray-400'}`}>
                          {fmt(inv.amount)}
                        </p>
                        <select
                          value={inv.status}
                          onChange={async e => {
                            const updates: any = { status: e.target.value };
                            if (e.target.value === 'paid') updates.paid_date = new Date().toISOString().split('T')[0];
                            await supabase.from('invoices').update(updates).eq('id', inv.id);
                            await loadData();
                          }}
                          className="bg-white/5 border border-white/10 text-white text-xs px-2 py-1 focus:outline-none focus:border-brand-orange cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                          style={{ borderRadius: '2px' }}
                        >
                          <option value="upcoming" className="bg-[#0e1623]">Upcoming</option>
                          <option value="outstanding" className="bg-[#0e1623]">Outstanding</option>
                          <option value="paid" className="bg-[#0e1623]">Paid</option>
                        </select>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openModal('invoice', inv)} className="text-gray-600 hover:text-white p-1.5 bg-white/5 border border-white/8 transition-colors" style={{ borderRadius: '2px' }}>
                            <Edit2 size={12} />
                          </button>
                          <button onClick={() => handleDelete('invoices', inv.id)} className="text-gray-600 hover:text-red-400 p-1.5 bg-white/5 border border-white/8 transition-colors" style={{ borderRadius: '2px' }}>
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                    {projectInvoices.length === 0 && <EmptyState icon={Receipt} title="No Invoices" desc="Create invoices to track project payments." />}
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════
                  USERS
              ══════════════════════════════════════════ */}
              {activeSection === 'users' && (
                <div className="space-y-5">
                  <SectionHeader title="Users & Permissions" icon={Users} iconColor="text-indigo-400" />

                  <div className="bg-[#0e1623] border border-white/8 p-5" style={{ borderRadius: '4px' }}>
                    <div className="flex items-center gap-2 mb-4 p-3 bg-amber-500/5 border border-amber-500/20" style={{ borderRadius: '4px' }}>
                      <AlertCircle size={14} className="text-amber-400 flex-shrink-0" />
                      <p className="text-amber-400 text-xs">User management requires direct Supabase admin access. Below shows all registered client profiles.</p>
                    </div>

                    <div className="space-y-2">
                      {clients.map(client => {
                        const clientProjects = projects.filter(p => p.client_profile_id === client.id);
                        return (
                          <div key={client.id} className="flex items-center gap-4 p-4 bg-white/3 border border-white/6 hover:border-white/12 transition-colors" style={{ borderRadius: '4px' }}>
                            <div className="w-10 h-10 bg-gradient-to-br from-brand-orange/20 to-amber-600/10 flex items-center justify-center font-display font-bold text-brand-orange text-sm border border-brand-orange/15 flex-shrink-0" style={{ borderRadius: '2px' }}>
                              {client.full_name.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-white font-medium truncate">{client.full_name}</p>
                              <p className="text-gray-500 text-xs">{client.email}</p>
                            </div>
                            <span className="text-xs text-gray-600 flex items-center gap-1 flex-shrink-0">
                              <FolderOpen size={11} /> {clientProjects.length} project{clientProjects.length !== 1 ? 's' : ''}
                            </span>
                            <span className="text-xs px-2 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 flex-shrink-0" style={{ borderRadius: '2px' }}>
                              Client
                            </span>
                          </div>
                        );
                      })}
                      {clients.length === 0 && <EmptyState icon={Users} title="No Users" desc="No client profiles registered yet." />}
                    </div>
                  </div>

                  {/* Role Legend */}
                  <div className="bg-[#0e1623] border border-white/8 p-5" style={{ borderRadius: '4px' }}>
                    <h3 className="font-display font-bold text-white text-sm uppercase tracking-wide mb-4">Role Permissions</h3>
                    <div className="grid md:grid-cols-2 gap-3">
                      {[
                        { role: 'Admin', color: 'text-brand-orange', bg: 'bg-brand-orange/10', border: 'border-brand-orange/25', perms: ['Full portal access', 'Edit all data', 'Manage users', 'All financial controls'] },
                        { role: 'Project Manager', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/25', perms: ['Project data access', 'Timeline editing', 'Update posting', 'Document upload'] },
                        { role: 'Field Staff', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/25', perms: ['Photo upload', 'Issue logging', 'Update posting', 'View only budgets'] },
                        { role: 'Client', color: 'text-gray-400', bg: 'bg-white/5', border: 'border-white/10', perms: ['Read-only dashboard', 'Message sending', 'CO approval/rejection', 'Document download'] },
                      ].map(r => (
                        <div key={r.role} className={`p-4 border ${r.border} ${r.bg}`} style={{ borderRadius: '4px' }}>
                          <p className={`font-display font-bold text-sm ${r.color} mb-2`}>{r.role}</p>
                          <ul className="space-y-1">
                            {r.perms.map(p => (
                              <li key={p} className="text-gray-500 text-xs flex items-center gap-1.5">
                                <CheckCircle2 size={10} className={r.color} /> {p}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════
                  ACTIVITY LOG
              ══════════════════════════════════════════ */}
              {activeSection === 'activity' && (
                <div className="space-y-5">
                  <SectionHeader title="Activity Log" icon={Activity} iconColor="text-cyan-400" />
                  <div className="bg-[#0e1623] border border-white/8 p-5" style={{ borderRadius: '4px' }}>
                    <div className="flex items-center gap-2 mb-4 p-3 bg-blue-500/5 border border-blue-500/20" style={{ borderRadius: '4px' }}>
                      <AlertCircle size={14} className="text-blue-400 flex-shrink-0" />
                      <p className="text-blue-400 text-xs">Activity logs will appear here as changes are made across all sections. For full audit trail, configure database triggers in Supabase.</p>
                    </div>

                    {/* Simulated recent activity from data changes */}
                    <div className="space-y-0">
                      {[...updates.slice(0, 3).map(u => ({ action: `Posted update: "${u.title}"`, user: u.author, time: u.created_at, type: 'update' })),
                        ...changeOrders.slice(0, 3).map(c => ({ action: `Change order ${c.status}: "${c.title}"`, user: 'Admin', time: c.submitted_date, type: 'changeorder' })),
                        ...issues.slice(0, 3).map(i => ({ action: `Issue logged: "${i.title}"`, user: 'Admin', time: i.created_at, type: 'issue' })),
                      ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 20).map((log, idx) => (
                        <div key={idx} className={`flex items-start gap-4 py-3 ${idx !== 0 ? 'border-t border-white/5' : ''}`}>
                          <div className={`w-7 h-7 flex-shrink-0 flex items-center justify-center ${
                            log.type === 'update' ? 'bg-brand-orange/10 text-brand-orange' :
                            log.type === 'changeorder' ? 'bg-amber-500/10 text-amber-400' :
                            'bg-red-500/10 text-red-400'
                          }`} style={{ borderRadius: '4px' }}>
                            {log.type === 'update' ? <Bell size={12} /> : log.type === 'changeorder' ? <GitMerge size={12} /> : <AlertTriangle size={12} />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-white text-sm">{log.action}</p>
                            <p className="text-gray-600 text-xs">{log.user} · {fmtTime(log.time)}</p>
                          </div>
                        </div>
                      ))}
                      {updates.length === 0 && changeOrders.length === 0 && issues.length === 0 && (
                        <EmptyState icon={Activity} title="No Activity" desc="Actions will be logged here as you make changes." />
                      )}
                    </div>
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* ══════════════════════════════════════════
          MODALS
      ══════════════════════════════════════════ */}

      {/* Project Modal */}
      {modal === 'project' && (
        <Modal title={editTarget ? 'Edit Project' : 'New Project'} onClose={closeModal} wide>
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <FormField label="Project Name">
                <input style={{ borderRadius: '2px' }} className={inputCls} value={formData.name ?? ''} onChange={e => setFormData(f => ({ ...f, name: e.target.value }))} placeholder="Riverside Commercial Complex" />
              </FormField>
              <FormField label="Location">
                <input style={{ borderRadius: '2px' }} className={inputCls} value={formData.location ?? ''} onChange={e => setFormData(f => ({ ...f, location: e.target.value }))} placeholder="Austin, TX" />
              </FormField>
            </div>
            <FormField label="Description">
              <textarea style={{ borderRadius: '2px' }} className={`${inputCls} resize-none`} rows={3} value={formData.description ?? ''} onChange={e => setFormData(f => ({ ...f, description: e.target.value }))} placeholder="Project overview..." />
            </FormField>
            <div className="grid md:grid-cols-2 gap-4">
              <FormField label="Status">
                <select style={{ borderRadius: '2px' }} className={selectCls} value={formData.status ?? 'On Track'} onChange={e => setFormData(f => ({ ...f, status: e.target.value }))}>
                  <option className="bg-[#0e1623]">On Track</option>
                  <option className="bg-[#0e1623]">Delayed</option>
                  <option className="bg-[#0e1623]">At Risk</option>
                </select>
              </FormField>
              <FormField label="Current Phase">
                <select style={{ borderRadius: '2px' }} className={selectCls} value={formData.phase ?? ''} onChange={e => setFormData(f => ({ ...f, phase: e.target.value }))}>
                  <option value="">Select phase...</option>
                  {PHASE_OPTIONS.map(p => <option key={p} className="bg-[#0e1623]">{p}</option>)}
                </select>
              </FormField>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <FormField label="Contract Value ($)">
                <input style={{ borderRadius: '2px' }} type="number" className={inputCls} value={formData.contract_value ?? ''} onChange={e => setFormData(f => ({ ...f, contract_value: Number(e.target.value) }))} placeholder="2500000" />
              </FormField>
              <FormField label="Amount Spent ($)">
                <input style={{ borderRadius: '2px' }} type="number" className={inputCls} value={formData.amount_spent ?? ''} onChange={e => setFormData(f => ({ ...f, amount_spent: Number(e.target.value) }))} placeholder="875000" />
              </FormField>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <FormField label="Start Date">
                <input style={{ borderRadius: '2px' }} type="date" className={inputCls} value={formData.start_date ?? ''} onChange={e => setFormData(f => ({ ...f, start_date: e.target.value }))} />
              </FormField>
              <FormField label="Est. Completion">
                <input style={{ borderRadius: '2px' }} type="date" className={inputCls} value={formData.estimated_completion ?? ''} onChange={e => setFormData(f => ({ ...f, estimated_completion: e.target.value }))} />
              </FormField>
            </div>
            <FormField label="% Complete">
              <input style={{ borderRadius: '2px' }} type="number" min="0" max="100" className={inputCls} value={formData.percent_complete ?? ''} onChange={e => setFormData(f => ({ ...f, percent_complete: Number(e.target.value) }))} placeholder="35" />
            </FormField>
            <FormField label="Assign Client">
              <select style={{ borderRadius: '2px' }} className={selectCls} value={formData.client_profile_id ?? ''} onChange={e => setFormData(f => ({ ...f, client_profile_id: e.target.value }))}>
                <option value="" className="bg-[#0e1623]">No client assigned</option>
                {clients.map(c => <option key={c.id} value={c.id} className="bg-[#0e1623]">{c.full_name} ({c.email})</option>)}
              </select>
            </FormField>
            <div className="flex gap-3 pt-2">
              <button onClick={closeModal} className="flex-1 py-2.5 bg-white/5 border border-white/10 text-gray-400 text-sm font-display font-bold uppercase tracking-wide hover:bg-white/10 transition-all" style={{ borderRadius: '2px' }}>Cancel</button>
              <button
                onClick={() => handleSave('projects', { name: formData.name, location: formData.location, description: formData.description, status: formData.status, phase: formData.phase, contract_value: formData.contract_value, amount_spent: formData.amount_spent, start_date: formData.start_date, estimated_completion: formData.estimated_completion, percent_complete: formData.percent_complete, client_profile_id: formData.client_profile_id })}
                disabled={saving}
                className="flex-1 py-2.5 bg-brand-orange hover:bg-orange-500 text-white text-sm font-display font-bold uppercase tracking-wide transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ borderRadius: '2px' }}
              >
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                {editTarget ? 'Save Changes' : 'Create Project'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Budget Edit Modal */}
      {modal === 'budget_edit' && (
        <Modal title="Edit Budget" onClose={closeModal}>
          <div className="space-y-4">
            <FormField label="Contract Value ($)">
              <input style={{ borderRadius: '2px' }} type="number" className={inputCls} value={formData.contract_value ?? ''} onChange={e => setFormData(f => ({ ...f, contract_value: Number(e.target.value) }))} />
            </FormField>
            <FormField label="Amount Spent ($)">
              <input style={{ borderRadius: '2px' }} type="number" className={inputCls} value={formData.amount_spent ?? ''} onChange={e => setFormData(f => ({ ...f, amount_spent: Number(e.target.value) }))} />
            </FormField>
            <div className="flex gap-3 pt-2">
              <button onClick={closeModal} className="flex-1 py-2.5 bg-white/5 border border-white/10 text-gray-400 text-sm font-display font-bold uppercase tracking-wide hover:bg-white/10 transition-all" style={{ borderRadius: '2px' }}>Cancel</button>
              <button
                onClick={async () => {
                  setSaving(true);
                  await supabase.from('projects').update({ contract_value: formData.contract_value, amount_spent: formData.amount_spent }).eq('id', editTarget.id);
                  await loadData();
                  closeModal();
                  setSaving(false);
                }}
                disabled={saving}
                className="flex-1 py-2.5 bg-brand-orange hover:bg-orange-500 text-white text-sm font-display font-bold uppercase tracking-wide transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ borderRadius: '2px' }}
              >
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save Changes
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Milestone Modal */}
      {modal === 'milestone' && (
        <Modal title={editTarget ? 'Edit Milestone' : 'Add Milestone'} onClose={closeModal}>
          <div className="space-y-4">
            <FormField label="Title">
              <input style={{ borderRadius: '2px' }} className={inputCls} value={formData.title ?? ''} onChange={e => setFormData(f => ({ ...f, title: e.target.value }))} placeholder="Foundation Poured" />
            </FormField>
            <FormField label="Description">
              <textarea style={{ borderRadius: '2px' }} className={`${inputCls} resize-none`} rows={2} value={formData.description ?? ''} onChange={e => setFormData(f => ({ ...f, description: e.target.value }))} placeholder="Details about this milestone..." />
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Phase">
                <select style={{ borderRadius: '2px' }} className={selectCls} value={formData.phase ?? ''} onChange={e => setFormData(f => ({ ...f, phase: e.target.value }))}>
                  <option value="">Select...</option>
                  {PHASE_OPTIONS.map(p => <option key={p} className="bg-[#0e1623]">{p}</option>)}
                </select>
              </FormField>
              <FormField label="Status">
                <select style={{ borderRadius: '2px' }} className={selectCls} value={formData.status ?? 'upcoming'} onChange={e => setFormData(f => ({ ...f, status: e.target.value }))}>
                  <option value="upcoming" className="bg-[#0e1623]">Upcoming</option>
                  <option value="in_progress" className="bg-[#0e1623]">In Progress</option>
                  <option value="completed" className="bg-[#0e1623]">Completed</option>
                </select>
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Due Date">
                <input style={{ borderRadius: '2px' }} type="date" className={inputCls} value={formData.due_date ?? ''} onChange={e => setFormData(f => ({ ...f, due_date: e.target.value }))} />
              </FormField>
              <FormField label="Sort Order">
                <input style={{ borderRadius: '2px' }} type="number" className={inputCls} value={formData.sort_order ?? ''} onChange={e => setFormData(f => ({ ...f, sort_order: Number(e.target.value) }))} placeholder="1" />
              </FormField>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={closeModal} className="flex-1 py-2.5 bg-white/5 border border-white/10 text-gray-400 text-sm font-display font-bold uppercase tracking-wide hover:bg-white/10 transition-all" style={{ borderRadius: '2px' }}>Cancel</button>
              <button
                onClick={() => handleSave('milestones', { title: formData.title, description: formData.description, phase: formData.phase, status: formData.status, due_date: formData.due_date, sort_order: formData.sort_order })}
                disabled={saving}
                className="flex-1 py-2.5 bg-brand-orange hover:bg-orange-500 text-white text-sm font-display font-bold uppercase tracking-wide transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ borderRadius: '2px' }}
              >
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                {editTarget ? 'Save Changes' : 'Add Milestone'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Change Order Modal */}
      {modal === 'changeorder' && (
        <Modal title={editTarget ? 'Edit Change Order' : 'New Change Order'} onClose={closeModal}>
          <div className="space-y-4">
            <FormField label="Title">
              <input style={{ borderRadius: '2px' }} className={inputCls} value={formData.title ?? ''} onChange={e => setFormData(f => ({ ...f, title: e.target.value }))} placeholder="Additional Foundation Reinforcement" />
            </FormField>
            <FormField label="Description">
              <textarea style={{ borderRadius: '2px' }} className={`${inputCls} resize-none`} rows={3} value={formData.description ?? ''} onChange={e => setFormData(f => ({ ...f, description: e.target.value }))} placeholder="Detailed explanation of scope change..." />
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Cost Impact ($)">
                <input style={{ borderRadius: '2px' }} type="number" className={inputCls} value={formData.cost_impact ?? ''} onChange={e => setFormData(f => ({ ...f, cost_impact: Number(e.target.value) }))} placeholder="15000" />
              </FormField>
              <FormField label="Timeline Impact (days)">
                <input style={{ borderRadius: '2px' }} type="number" className={inputCls} value={formData.timeline_impact_days ?? ''} onChange={e => setFormData(f => ({ ...f, timeline_impact_days: Number(e.target.value) }))} placeholder="5" />
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Status">
                <select style={{ borderRadius: '2px' }} className={selectCls} value={formData.status ?? 'pending'} onChange={e => setFormData(f => ({ ...f, status: e.target.value }))}>
                  <option value="pending" className="bg-[#0e1623]">Pending</option>
                  <option value="approved" className="bg-[#0e1623]">Approved</option>
                  <option value="rejected" className="bg-[#0e1623]">Rejected</option>
                </select>
              </FormField>
              <FormField label="Submitted Date">
                <input style={{ borderRadius: '2px' }} type="date" className={inputCls} value={formData.submitted_date ?? new Date().toISOString().split('T')[0]} onChange={e => setFormData(f => ({ ...f, submitted_date: e.target.value }))} />
              </FormField>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={closeModal} className="flex-1 py-2.5 bg-white/5 border border-white/10 text-gray-400 text-sm font-display font-bold uppercase tracking-wide hover:bg-white/10 transition-all" style={{ borderRadius: '2px' }}>Cancel</button>
              <button
                onClick={() => handleSave('change_orders', { title: formData.title, description: formData.description, cost_impact: formData.cost_impact, timeline_impact_days: formData.timeline_impact_days, status: formData.status, submitted_date: formData.submitted_date })}
                disabled={saving}
                className="flex-1 py-2.5 bg-brand-orange hover:bg-orange-500 text-white text-sm font-display font-bold uppercase tracking-wide transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ borderRadius: '2px' }}
              >
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                {editTarget ? 'Save Changes' : 'Create Change Order'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Update Modal */}
      {modal === 'update' && (
        <Modal title={editTarget ? 'Edit Update' : 'Post Update'} onClose={closeModal} wide>
          <div className="space-y-4">
            <FormField label="Title">
              <input style={{ borderRadius: '2px' }} className={inputCls} value={formData.title ?? ''} onChange={e => setFormData(f => ({ ...f, title: e.target.value }))} placeholder="Weekly Progress Update" />
            </FormField>
            <FormField label="Author">
              <input style={{ borderRadius: '2px' }} className={inputCls} value={formData.author ?? adminProfile?.full_name ?? ''} onChange={e => setFormData(f => ({ ...f, author: e.target.value }))} placeholder="Marcus Rivera" />
            </FormField>
            <FormField label="Main Update Body">
              <textarea style={{ borderRadius: '2px' }} className={`${inputCls} resize-none`} rows={4} value={formData.body ?? ''} onChange={e => setFormData(f => ({ ...f, body: e.target.value }))} placeholder="Main update content visible to client..." />
            </FormField>
            <div className="grid md:grid-cols-3 gap-3">
              <FormField label="Work Completed">
                <textarea style={{ borderRadius: '2px' }} className={`${inputCls} resize-none`} rows={2} value={formData.work_completed ?? ''} onChange={e => setFormData(f => ({ ...f, work_completed: e.target.value }))} placeholder="What was finished..." />
              </FormField>
              <FormField label="Work Planned">
                <textarea style={{ borderRadius: '2px' }} className={`${inputCls} resize-none`} rows={2} value={formData.work_planned ?? ''} onChange={e => setFormData(f => ({ ...f, work_planned: e.target.value }))} placeholder="What's next..." />
              </FormField>
              <FormField label="Issues / Notes">
                <textarea style={{ borderRadius: '2px' }} className={`${inputCls} resize-none`} rows={2} value={formData.issues ?? ''} onChange={e => setFormData(f => ({ ...f, issues: e.target.value }))} placeholder="Any concerns..." />
              </FormField>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={closeModal} className="flex-1 py-2.5 bg-white/5 border border-white/10 text-gray-400 text-sm font-display font-bold uppercase tracking-wide hover:bg-white/10 transition-all" style={{ borderRadius: '2px' }}>Cancel</button>
              <button
                onClick={() => handleSave('project_updates', { title: formData.title, body: formData.body, work_completed: formData.work_completed, work_planned: formData.work_planned, issues: formData.issues, author: formData.author })}
                disabled={saving}
                className="flex-1 py-2.5 bg-brand-orange hover:bg-orange-500 text-white text-sm font-display font-bold uppercase tracking-wide transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ borderRadius: '2px' }}
              >
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                {editTarget ? 'Save Changes' : 'Post Update'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Photo Modal */}
      {modal === 'photo' && (
        <Modal title={editTarget ? 'Edit Photo' : 'Add Photo'} onClose={closeModal}>
          <div className="space-y-4">
            <div className="p-4 bg-blue-500/5 border border-blue-500/20 text-blue-400 text-xs" style={{ borderRadius: '4px' }}>
              Enter a direct image URL (Unsplash, Cloudinary, S3, etc.). For production, integrate with a storage provider.
            </div>
            <FormField label="Image URL">
              <input style={{ borderRadius: '2px' }} className={inputCls} value={formData.url ?? ''} onChange={e => setFormData(f => ({ ...f, url: e.target.value }))} placeholder="https://images.unsplash.com/..." />
            </FormField>
            <FormField label="Caption">
              <input style={{ borderRadius: '2px' }} className={inputCls} value={formData.caption ?? ''} onChange={e => setFormData(f => ({ ...f, caption: e.target.value }))} placeholder="Foundation work in progress" />
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Phase">
                <select style={{ borderRadius: '2px' }} className={selectCls} value={formData.phase ?? ''} onChange={e => setFormData(f => ({ ...f, phase: e.target.value }))}>
                  <option value="">Select...</option>
                  {PHASE_OPTIONS.map(p => <option key={p} className="bg-[#0e1623]">{p}</option>)}
                </select>
              </FormField>
              <FormField label="Date Taken">
                <input style={{ borderRadius: '2px' }} type="date" className={inputCls} value={formData.taken_at ?? new Date().toISOString().split('T')[0]} onChange={e => setFormData(f => ({ ...f, taken_at: e.target.value }))} />
              </FormField>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={closeModal} className="flex-1 py-2.5 bg-white/5 border border-white/10 text-gray-400 text-sm font-display font-bold uppercase tracking-wide hover:bg-white/10 transition-all" style={{ borderRadius: '2px' }}>Cancel</button>
              <button
                onClick={() => handleSave('project_photos', { url: formData.url, caption: formData.caption, phase: formData.phase, taken_at: formData.taken_at })}
                disabled={saving}
                className="flex-1 py-2.5 bg-brand-orange hover:bg-orange-500 text-white text-sm font-display font-bold uppercase tracking-wide transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ borderRadius: '2px' }}
              >
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                {editTarget ? 'Save Changes' : 'Add Photo'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Document Modal */}
      {modal === 'document' && (
        <Modal title={editTarget ? 'Edit Document' : 'Add Document'} onClose={closeModal}>
          <div className="space-y-4">
            <FormField label="Document Title">
              <input style={{ borderRadius: '2px' }} className={inputCls} value={formData.title ?? ''} onChange={e => setFormData(f => ({ ...f, title: e.target.value }))} placeholder="Signed Contract v1.0" />
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Category">
                <select style={{ borderRadius: '2px' }} className={selectCls} value={formData.category ?? ''} onChange={e => setFormData(f => ({ ...f, category: e.target.value }))}>
                  <option value="">Select...</option>
                  {['Contract', 'Permit', 'Blueprint', 'Invoice', 'Inspection', 'General'].map(c => <option key={c} className="bg-[#0e1623]">{c}</option>)}
                </select>
              </FormField>
              <FormField label="Version">
                <input style={{ borderRadius: '2px' }} className={inputCls} value={formData.version ?? 'v1.0'} onChange={e => setFormData(f => ({ ...f, version: e.target.value }))} placeholder="v1.0" />
              </FormField>
            </div>
            <FormField label="File Size (KB)">
              <input style={{ borderRadius: '2px' }} type="number" className={inputCls} value={formData.size_kb ?? ''} onChange={e => setFormData(f => ({ ...f, size_kb: Number(e.target.value) }))} placeholder="512" />
            </FormField>
            <FormField label="Visibility">
              <div className="flex gap-3">
                {[{ v: true, label: 'Client Visible' }, { v: false, label: 'Internal Only' }].map(opt => (
                  <button
                    key={String(opt.v)}
                    onClick={() => setFormData(f => ({ ...f, client_visible: opt.v }))}
                    className={`flex-1 py-2 text-sm font-display font-bold uppercase tracking-wide border transition-all ${formData.client_visible === opt.v ? 'bg-brand-orange text-white border-brand-orange' : 'bg-white/5 text-gray-400 border-white/10 hover:border-white/20'}`}
                    style={{ borderRadius: '2px' }}
                  >
                    {opt.v ? <Eye size={13} className="inline mr-1.5" /> : <EyeOff size={13} className="inline mr-1.5" />}
                    {opt.label}
                  </button>
                ))}
              </div>
            </FormField>
            <div className="flex gap-3 pt-2">
              <button onClick={closeModal} className="flex-1 py-2.5 bg-white/5 border border-white/10 text-gray-400 text-sm font-display font-bold uppercase tracking-wide hover:bg-white/10 transition-all" style={{ borderRadius: '2px' }}>Cancel</button>
              <button
                onClick={() => handleSave('project_documents', { title: formData.title, category: formData.category, version: formData.version, size_kb: formData.size_kb, client_visible: formData.client_visible ?? true })}
                disabled={saving}
                className="flex-1 py-2.5 bg-brand-orange hover:bg-orange-500 text-white text-sm font-display font-bold uppercase tracking-wide transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ borderRadius: '2px' }}
              >
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                {editTarget ? 'Save Changes' : 'Add Document'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Issue Modal */}
      {modal === 'issue' && (
        <Modal title={editTarget ? 'Edit Issue' : 'Log Issue'} onClose={closeModal}>
          <div className="space-y-4">
            <FormField label="Issue Title">
              <input style={{ borderRadius: '2px' }} className={inputCls} value={formData.title ?? ''} onChange={e => setFormData(f => ({ ...f, title: e.target.value }))} placeholder="Material delivery delayed" />
            </FormField>
            <FormField label="Description">
              <textarea style={{ borderRadius: '2px' }} className={`${inputCls} resize-none`} rows={3} value={formData.description ?? ''} onChange={e => setFormData(f => ({ ...f, description: e.target.value }))} placeholder="Detailed description of the issue..." />
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Severity">
                <select style={{ borderRadius: '2px' }} className={selectCls} value={formData.severity ?? 'medium'} onChange={e => setFormData(f => ({ ...f, severity: e.target.value }))}>
                  <option value="low" className="bg-[#0e1623]">Low</option>
                  <option value="medium" className="bg-[#0e1623]">Medium</option>
                  <option value="high" className="bg-[#0e1623]">High</option>
                  <option value="critical" className="bg-[#0e1623]">Critical</option>
                </select>
              </FormField>
              <FormField label="Category">
                <input style={{ borderRadius: '2px' }} className={inputCls} value={formData.category ?? ''} onChange={e => setFormData(f => ({ ...f, category: e.target.value }))} placeholder="Supply Chain" />
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Status">
                <select style={{ borderRadius: '2px' }} className={selectCls} value={formData.status ?? 'open'} onChange={e => setFormData(f => ({ ...f, status: e.target.value }))}>
                  <option value="open" className="bg-[#0e1623]">Open</option>
                  <option value="in_progress" className="bg-[#0e1623]">In Progress</option>
                  <option value="resolved" className="bg-[#0e1623]">Resolved</option>
                </select>
              </FormField>
              <FormField label="Action Required?">
                <div className="flex gap-2 h-[42px]">
                  {[{ v: true, label: 'Yes' }, { v: false, label: 'No' }].map(opt => (
                    <button key={String(opt.v)} onClick={() => setFormData(f => ({ ...f, action_required: opt.v }))}
                      className={`flex-1 text-sm font-display font-bold uppercase tracking-wide border transition-all ${formData.action_required === opt.v ? 'bg-brand-orange text-white border-brand-orange' : 'bg-white/5 text-gray-400 border-white/10'}`}
                      style={{ borderRadius: '2px' }}
                    >{opt.label}</button>
                  ))}
                </div>
              </FormField>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={closeModal} className="flex-1 py-2.5 bg-white/5 border border-white/10 text-gray-400 text-sm font-display font-bold uppercase tracking-wide hover:bg-white/10 transition-all" style={{ borderRadius: '2px' }}>Cancel</button>
              <button
                onClick={() => handleSave('project_issues', { title: formData.title, description: formData.description, severity: formData.severity, category: formData.category, status: formData.status, action_required: formData.action_required ?? false })}
                disabled={saving}
                className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white text-sm font-display font-bold uppercase tracking-wide transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ borderRadius: '2px' }}
              >
                {saving ? <Loader2 size={15} className="animate-spin" /> : <AlertTriangle size={15} />}
                {editTarget ? 'Save Changes' : 'Log Issue'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Decision Modal */}
      {modal === 'decision' && (
        <Modal title={editTarget ? 'Edit Action Request' : 'New Client Action Request'} onClose={closeModal}>
          <div className="space-y-4">
            <FormField label="Request Title">
              <input style={{ borderRadius: '2px' }} className={inputCls} value={formData.title ?? ''} onChange={e => setFormData(f => ({ ...f, title: e.target.value }))} placeholder="Select Interior Flooring Material" />
            </FormField>
            <FormField label="Description">
              <textarea style={{ borderRadius: '2px' }} className={`${inputCls} resize-none`} rows={3} value={formData.description ?? ''} onChange={e => setFormData(f => ({ ...f, description: e.target.value }))} placeholder="Please select from the available flooring options..." />
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Deadline">
                <input style={{ borderRadius: '2px' }} type="date" className={inputCls} value={formData.deadline ?? ''} onChange={e => setFormData(f => ({ ...f, deadline: e.target.value }))} />
              </FormField>
              <FormField label="Status">
                <select style={{ borderRadius: '2px' }} className={selectCls} value={formData.status ?? 'pending'} onChange={e => setFormData(f => ({ ...f, status: e.target.value }))}>
                  <option value="pending" className="bg-[#0e1623]">Pending</option>
                  <option value="completed" className="bg-[#0e1623]">Completed</option>
                </select>
              </FormField>
            </div>
            <FormField label="Impact if Delayed">
              <input style={{ borderRadius: '2px' }} className={inputCls} value={formData.delay_impact ?? ''} onChange={e => setFormData(f => ({ ...f, delay_impact: e.target.value }))} placeholder="Project may be delayed by 1-2 weeks" />
            </FormField>
            <div className="flex gap-3 pt-2">
              <button onClick={closeModal} className="flex-1 py-2.5 bg-white/5 border border-white/10 text-gray-400 text-sm font-display font-bold uppercase tracking-wide hover:bg-white/10 transition-all" style={{ borderRadius: '2px' }}>Cancel</button>
              <button
                onClick={() => handleSave('client_decisions', { title: formData.title, description: formData.description, deadline: formData.deadline, status: formData.status, delay_impact: formData.delay_impact })}
                disabled={saving}
                className="flex-1 py-2.5 bg-brand-orange hover:bg-orange-500 text-white text-sm font-display font-bold uppercase tracking-wide transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ borderRadius: '2px' }}
              >
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Zap size={15} />}
                {editTarget ? 'Save Changes' : 'Create Request'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Invoice Modal */}
      {modal === 'invoice' && (
        <Modal title={editTarget ? 'Edit Invoice' : 'New Invoice'} onClose={closeModal}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Invoice Number">
                <input style={{ borderRadius: '2px' }} className={inputCls} value={formData.invoice_number ?? `INV-${Date.now().toString().slice(-6)}`} onChange={e => setFormData(f => ({ ...f, invoice_number: e.target.value }))} placeholder="INV-001" />
              </FormField>
              <FormField label="Amount ($)">
                <input style={{ borderRadius: '2px' }} type="number" className={inputCls} value={formData.amount ?? ''} onChange={e => setFormData(f => ({ ...f, amount: Number(e.target.value) }))} placeholder="50000" />
              </FormField>
            </div>
            <FormField label="Invoice Title / Description">
              <input style={{ borderRadius: '2px' }} className={inputCls} value={formData.title ?? ''} onChange={e => setFormData(f => ({ ...f, title: e.target.value }))} placeholder="Progress Billing - Phase 2 Completion" />
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Due Date">
                <input style={{ borderRadius: '2px' }} type="date" className={inputCls} value={formData.due_date ?? ''} onChange={e => setFormData(f => ({ ...f, due_date: e.target.value }))} />
              </FormField>
              <FormField label="Status">
                <select style={{ borderRadius: '2px' }} className={selectCls} value={formData.status ?? 'upcoming'} onChange={e => setFormData(f => ({ ...f, status: e.target.value }))}>
                  <option value="upcoming" className="bg-[#0e1623]">Upcoming</option>
                  <option value="outstanding" className="bg-[#0e1623]">Outstanding</option>
                  <option value="paid" className="bg-[#0e1623]">Paid</option>
                </select>
              </FormField>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={closeModal} className="flex-1 py-2.5 bg-white/5 border border-white/10 text-gray-400 text-sm font-display font-bold uppercase tracking-wide hover:bg-white/10 transition-all" style={{ borderRadius: '2px' }}>Cancel</button>
              <button
                onClick={() => handleSave('invoices', { invoice_number: formData.invoice_number, title: formData.title, amount: formData.amount, due_date: formData.due_date, status: formData.status, paid_date: formData.status === 'paid' ? new Date().toISOString().split('T')[0] : null })}
                disabled={saving}
                className="flex-1 py-2.5 bg-brand-orange hover:bg-orange-500 text-white text-sm font-display font-bold uppercase tracking-wide transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ borderRadius: '2px' }}
              >
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Receipt size={15} />}
                {editTarget ? 'Save Changes' : 'Create Invoice'}
              </button>
            </div>
          </div>
        </Modal>
      )}

    </div>
  );
}
