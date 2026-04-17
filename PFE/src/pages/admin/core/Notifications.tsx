import { useState, useEffect, useCallback, useMemo } from 'react';
import {
    Bell,
    Send,
    Users,
    GraduationCap,
    Clock,
    History,
    Trash2,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Eye,
    BookOpen,
    Radio,
    Megaphone,
    Settings,
    Search,
    Filter,
    Activity,
    Target,
    BarChart3,
    Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../../lib/api';
import { timeAgo } from '../../../lib/utils';

interface AdminNotification {
    id: number;
    title: string;
    message: string;
    target: string;
    type: string;
    sourceId: number | null;
    createdAt: string;
    readCount: number;
    totalTarget: number;
}

const AdminNotifications = () => {
    const [target, setTarget] = useState('ALL');
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [sending, setSending] = useState(false);
    const [notifications, setNotifications] = useState<AdminNotification[]>([]);
    const [loading, setLoading] = useState(true);
    const [successMsg, setSuccessMsg] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [deletingId, setDeletingId] = useState<number | null>(null);

    // New management states
    const [searchQuery, setSearchQuery] = useState('');
    const [historyFilter, setHistoryFilter] = useState('ALL');
    const [markingAll, setMarkingAll] = useState(false);

    const fetchNotifications = useCallback(async () => {
        try {
            const res = await api.get('/notifications');
            if (res.data.status === 'success') {
                setNotifications(res.data.data);
            }
        } catch {
            console.error('Failed to load notifications');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchNotifications();
    }, [fetchNotifications]);

    const handleSend = async () => {
        if (!title.trim() || !message.trim()) {
            setErrorMsg('Veuillez remplir le titre et le message.');
            return;
        }
        setSending(true);
        setErrorMsg('');
        setSuccessMsg('');
        try {
            await api.post('/notifications', { title, message, target });
            setSuccessMsg('Notification diffusée avec succès !');
            setTitle('');
            setMessage('');
            fetchNotifications();
        } catch {
            setErrorMsg('Échec de l\'envoi de la notification.');
        } finally {
            setSending(false);
            setTimeout(() => { setSuccessMsg(''); setErrorMsg(''); }, 4000);
        }
    };

    const handleDelete = async (id: number) => {
        setDeletingId(id);
        try {
            await api.delete(`/notifications/${id}`);
            setNotifications((prev) => prev.filter((n) => n.id !== id));
        } catch {
            setErrorMsg('Échec de la suppression.');
        } finally {
            setDeletingId(null);
        }
    };

    const handleMarkAllAsRead = async () => {
        setMarkingAll(true);
        try {
            await api.patch('/notifications/read-all');
            setSuccessMsg('Toutes les notifications ont été marquées comme lues.');
            // This button affects the Admin's own inbox unread count (global state/header usually)
        } catch {
            setErrorMsg('Échec de l\'opération.');
        } finally {
            setMarkingAll(false);
            setTimeout(() => setSuccessMsg(''), 4000);
        }
    };

    const stats = useMemo(() => {
        const totalSent = notifications.length;
        const totalReads = notifications.reduce((acc, curr) => acc + curr.readCount, 0);
        const totalTargets = notifications.reduce((acc, curr) => acc + curr.totalTarget, 0);
        const reachRate = totalTargets > 0 ? (totalReads / totalTargets) * 100 : 0;
        
        return {
            totalSent,
            reachRate: Math.round(reachRate),
            activeStudents: notifications.filter(n => n.target === 'STUDENTS').length,
            activeTrainers: notifications.filter(n => n.target === 'TRAINERS').length
        };
    }, [notifications]);

    const filteredHistory = useMemo(() => {
        return notifications.filter(n => {
            const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                n.message.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesFilter = historyFilter === 'ALL' || n.target === historyFilter;
            return matchesSearch && matchesFilter;
        });
    }, [notifications, searchQuery, historyFilter]);

    const targetLabel = (t: string) => {
        if (t === 'ALL') return 'Tous';
        if (t === 'STUDENTS') return 'Étudiants';
        if (t === 'TRAINERS') return 'Formateurs';
        return t;
    };

    const targetColor = (t: string) => {
        if (t === 'ALL') return 'text-riot-teal bg-riot-teal/10 border-riot-teal/20';
        if (t === 'STUDENTS') return 'text-logo-blue bg-logo-blue/10 border-logo-blue/20';
        return 'text-logo-yellow bg-logo-yellow/10 border-logo-yellow/20';
    };

    const typeIcon = (t: string) => {
        if (t === 'COURSE') return BookOpen;
        if (t === 'LIVE') return Radio;
        if (t === 'SYSTEM') return Settings;
        return Megaphone;
    };

    const typeLabel = (t: string) => {
        if (t === 'COURSE') return 'Cours';
        if (t === 'LIVE') return 'Live';
        if (t === 'SYSTEM') return 'Système';
        return 'Manuel';
    };

    const typeBadgeColor = (t: string) => {
        if (t === 'COURSE') return 'text-logo-blue bg-logo-blue/10 border-logo-blue/20';
        if (t === 'LIVE') return 'text-red-400 bg-red-500/10 border-red-500/20';
        if (t === 'SYSTEM') return 'text-logo-yellow bg-logo-yellow/10 border-logo-yellow/20';
        return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    };

    return (
        <div className="space-y-8 pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h2 className="text-4xl font-black text-heading mb-2 italic">Notification Hub <span className="text-riot-teal"></span> </h2>
                    <p className="text-body font-medium">Capturez l'attention de votre académie avec des diffusions stratégiques.</p>
                </div>
                
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleMarkAllAsRead}
                    disabled={markingAll}
                    className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-white/[0.03] border border-divider-soft hover:bg-white/[0.05] hover:border-riot-teal/30 transition-all text-[11px] font-black uppercase tracking-widest text-subtle hover:text-riot-teal active:scale-95"
                >
                    {markingAll ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                    Marquer tout comme lu
                </motion.button>
            </div>

            {/* Dashboard Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Diffusions Totales', value: stats.totalSent, icon: Activity, color: 'text-riot-teal', bg: 'bg-riot-teal/10' },
                    { label: 'Taux d\'Engagement', value: `${stats.reachRate}%`, icon: BarChart3, color: 'text-riot-gold', bg: 'bg-riot-gold/10' },
                    { label: 'Cibles Étudiants', value: stats.activeStudents, icon: Users, color: 'text-logo-blue', bg: 'bg-logo-blue/10' },
                    { label: 'Cibles Formateurs', value: stats.activeTrainers, icon: GraduationCap, color: 'text-logo-yellow', bg: 'bg-logo-yellow/10' },
                ].map((s, idx) => (
                    <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="p-6 rounded-[2rem] bg-card border border-divider-soft flex items-center gap-5 hover:bg-white/[0.03] transition-all"
                    >
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${s.bg} ${s.color}`}>
                            <s.icon size={24} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-subtle mb-1">{s.label}</p>
                            <p className="text-2xl font-black text-heading">{s.value}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Feedback */}
            <AnimatePresence>
                {successMsg && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-sm"
                    >
                        <CheckCircle2 size={18} /> {successMsg}
                    </motion.div>
                )}
                {errorMsg && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex items-center gap-3 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 font-bold text-sm"
                    >
                        <AlertCircle size={18} /> {errorMsg}
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Send Notification Form */}
                <div className="bg-card border border-divider rounded-[2.5rem] p-8 flex flex-col">
                    <h3 className="text-xl font-black text-heading mb-8 flex items-center tracking-tight">
                        <Send size={24} className="mr-4 text-riot-teal" />
                        Nouvelle notification
                    </h3>

                    <div className="space-y-6 flex-1">
                        {/* Target */}
                        <div>
                            <label className="block text-xs font-black text-subtle uppercase tracking-[0.2em] mb-4">Cible de diffusion</label>
                            <div className="flex gap-3">
                                {[
                                    { id: 'ALL', icon: Bell, label: 'Tous' },
                                    { id: 'STUDENTS', icon: Users, label: 'Étudiants' },
                                    { id: 'TRAINERS', icon: GraduationCap, label: 'Formateurs' },
                                ].map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => setTarget(item.id)}
                                        className={`flex-1 py-4 rounded-2xl flex items-center justify-center gap-3 transition-all duration-300 border font-black uppercase tracking-widest text-xs ${target === item.id
                                            ? 'bg-riot-teal/10 border-riot-teal text-riot-teal'
                                            : 'bg-card border-divider-soft text-body hover:bg-elevated hover:border-divider'
                                            }`}
                                    >
                                        <item.icon size={16} />
                                        <span>{item.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Title */}
                        <div>
                            <label className="block text-xs font-black text-subtle uppercase tracking-[0.2em] mb-3">Titre</label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="ex: Nouvelle session disponible"
                                className="w-full bg-card border border-divider rounded-2xl p-4 text-heading text-sm focus:outline-none focus:border-riot-teal/40 transition-all placeholder:text-heading/10 font-bold"
                            />
                        </div>

                        {/* Message */}
                        <div>
                            <label className="block text-xs font-black text-subtle uppercase tracking-[0.2em] mb-3">Message</label>
                            <textarea
                                rows={4}
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Entrez votre message stratégique ici..."
                                className="w-full bg-card border border-divider rounded-2xl p-4 text-heading text-sm focus:outline-none focus:border-riot-teal/40 transition-all resize-none placeholder:text-heading/10"
                            />
                        </div>

                        <motion.button
                            whileHover={{ boxShadow: "0 0 20px rgba(20, 184, 166, 0.2)" }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleSend}
                            disabled={sending}
                            className="w-full bg-riot-teal text-riot-obsidian font-black py-5 rounded-2xl transition-all relative overflow-hidden flex items-center justify-center gap-3 shadow-lg shadow-black/20 disabled:opacity-50"
                        >
                            <div className="absolute inset-0 translate-x-[-100%] hover:translate-x-[100%] transition-transform duration-[1500ms] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg] pointer-events-none" />
                            {sending ? (
                                <Loader2 size={18} className="animate-spin relative z-10" />
                            ) : (
                                <Send size={18} className="relative z-10" />
                            )}
                            <span className="uppercase tracking-[0.2em] text-xs font-black relative z-10">
                                {sending ? 'Envoi en cours...' : 'Diffuser le message'}
                            </span>
                        </motion.button>
                    </div>
                </div>

                {/* History */}
                <div className="bg-card border border-divider rounded-[2.5rem] p-8 flex flex-col">
                    <h3 className="text-xl font-black text-heading mb-6 flex items-center tracking-tight">
                        <History size={24} className="mr-4 text-riot-gold" />
                        Historique
                    </h3>

                    <div className="space-y-4 mb-8">
                        {/* Search & Filter Bar */}
                        <div className="flex flex-col gap-3">
                            <div className="relative group/search">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-subtle group-focus-within/search:text-riot-gold transition-colors" size={16} />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Rechercher une notification..."
                                    className="w-full bg-white/[0.02] border border-divider-soft rounded-2xl py-3.5 pl-12 pr-4 text-sm text-heading focus:outline-none focus:border-riot-gold/40 focus:bg-white/[0.04] transition-all font-medium"
                                />
                            </div>
                            
                            <div className="flex gap-2 p-1 bg-white/[0.02] rounded-xl border border-divider-soft">
                                {[
                                    { id: 'ALL', label: 'Tout' },
                                    { id: 'STUDENTS', label: 'Étudiants' },
                                    { id: 'TRAINERS', label: 'Formateurs' },
                                ].map(f => (
                                    <button
                                        key={f.id}
                                        onClick={() => setHistoryFilter(f.id)}
                                        className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${historyFilter === f.id ? 'bg-riot-gold text-riot-obsidian shadow-lg' : 'text-subtle hover:text-heading'}`}
                                    >
                                        {f.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex-1 flex items-center justify-center">
                            <Loader2 className="w-8 h-8 text-subtle animate-spin" />
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-600 gap-3">
                            <Bell size={40} className="opacity-30" />
                            <p className="font-bold text-sm">Aucune notification envoyée</p>
                        </div>
                    ) : (
                        <div className="space-y-4 flex-1 overflow-y-auto max-h-[600px] pr-2 scrollbar-thin scrollbar-thumb-white/10">
                            <AnimatePresence>
                                {filteredHistory.length === 0 ? (
                                    <div className="text-center py-20 text-subtle">
                                        <Search size={32} className="mx-auto opacity-20 mb-4" />
                                        <p className="text-xs font-bold">Aucun résultat pour cette recherche</p>
                                    </div>
                                ) : (
                                    filteredHistory.map((nx) => {
                                        const TIcon = typeIcon(nx.type);
                                        const readRate = nx.totalTarget > 0 ? (nx.readCount / nx.totalTarget) * 100 : 0;
                                        
                                        return (
                                        <motion.div
                                            key={nx.id}
                                            layout
                                            initial={{ opacity: 0, x: 10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            className="group p-6 bg-white/[0.03] rounded-3xl border border-divider-soft hover:bg-white/[0.05] hover:border-divider-strong transition-all overflow-hidden relative"
                                        >
                                            <div className="flex items-start gap-4 h-full">
                                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 relative ${typeBadgeColor(nx.type)}`}>
                                                    <div className="absolute inset-0 bg-current opacity-20 blur-lg rounded-full" />
                                                    <TIcon size={20} className="relative z-10" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between gap-2 mb-1">
                                                        <p className="text-sm font-black text-heading group-hover:text-riot-gold transition-colors truncate">{nx.title}</p>
                                                        <span className="text-[10px] text-body/40 font-black tabular-nums">{timeAgo(nx.createdAt)}</span>
                                                    </div>
                                                    <p className="text-xs text-subtle line-clamp-2 leading-relaxed">{nx.message}</p>
                                                    
                                                    {/* Engagement Metrics */}
                                                    <div className="mt-5 space-y-2">
                                                        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
                                                            <div className="flex items-center gap-1.5 text-riot-gold">
                                                                <Target size={12} />
                                                                <span>Diffusion Reach</span>
                                                            </div>
                                                            <span className="text-heading">{Math.round(readRate)}%</span>
                                                        </div>
                                                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                                            <motion.div
                                                                initial={{ width: 0 }}
                                                                animate={{ width: `${readRate}%` }}
                                                                transition={{ duration: 1.5, ease: "easeOut" }}
                                                                className={`h-full rounded-full ${readRate > 75 ? 'bg-emerald-500' : readRate > 30 ? 'bg-riot-gold' : 'bg-riot-teal'}`}
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between pt-1">
                                                            <div className="flex items-center gap-3">
                                                                <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-white/5 border border-divider-soft ${targetColor(nx.target)}`}>
                                                                    {targetLabel(nx.target)}
                                                                </span>
                                                                <span className="text-[9px] text-subtle font-bold flex items-center gap-1">
                                                                    <Eye size={10} />
                                                                    {nx.readCount}/{nx.totalTarget}
                                                                </span>
                                                            </div>

                                                            <button
                                                                onClick={() => handleDelete(nx.id)}
                                                                disabled={deletingId === nx.id}
                                                                className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-red-400/60 hover:text-red-400 transition-colors"
                                                            >
                                                                {deletingId === nx.id ? <Loader2 size={10} className="animate-spin" /> : <Trash2 size={10} />}
                                                                Supprimer
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                        );
                                    })
                                )}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminNotifications;
