import { useState, useEffect, useCallback } from 'react';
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
    Settings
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
            <div>
                <h2 className="text-4xl font-black text-heading mb-2">Centre de Notifications 📢</h2>
                <p className="text-body font-medium">Diffusez des informations stratégiques à l'ensemble de votre académie.</p>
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
                    <h3 className="text-xl font-black text-heading mb-8 flex items-center tracking-tight">
                        <History size={24} className="mr-4 text-riot-gold" />
                        Historique des transmissions
                        {notifications.length > 0 && (
                            <span className="ml-auto text-xs font-black text-subtle bg-card px-3 py-1.5 rounded-xl">
                                {notifications.length} notification{notifications.length > 1 ? 's' : ''}
                            </span>
                        )}
                    </h3>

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
                        <div className="space-y-3 flex-1 overflow-y-auto max-h-[500px] pr-1 scrollbar-thin scrollbar-thumb-white/10">
                            <AnimatePresence>
                                {notifications.map((nx) => {
                                    const TIcon = typeIcon(nx.type);
                                    return (
                                    <motion.div
                                        key={nx.id}
                                        layout
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, x: -20, height: 0 }}
                                        className="group p-5 bg-white/[0.03] rounded-2xl border border-divider-soft hover:bg-white/[0.05] hover:border-divider transition-all"
                                    >
                                        <div className="flex items-start gap-4">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${typeBadgeColor(nx.type)}`}>
                                                <TIcon size={18} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-bold text-heading group-hover:text-riot-gold transition-colors truncate">{nx.title}</p>
                                                <p className="text-xs text-subtle mt-1 line-clamp-2">{nx.message}</p>
                                                <div className="flex items-center gap-3 mt-3 flex-wrap">
                                                    <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md border ${targetColor(nx.target)}`}>
                                                        {targetLabel(nx.target)}
                                                    </span>
                                                    <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md border ${typeBadgeColor(nx.type)}`}>
                                                        {typeLabel(nx.type)}
                                                    </span>
                                                    <span className="text-[10px] text-subtle font-black uppercase tracking-widest flex items-center gap-1">
                                                        <Clock size={10} />
                                                        {timeAgo(nx.createdAt)}
                                                    </span>
                                                    <span className="text-[10px] text-subtle font-bold flex items-center gap-1">
                                                        <Eye size={10} />
                                                        {nx.readCount}/{nx.totalTarget} lu{nx.readCount > 1 ? 's' : ''}
                                                    </span>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleDelete(nx.id)}
                                                disabled={deletingId === nx.id}
                                                className="p-2 rounded-xl text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100 flex-shrink-0"
                                            >
                                                {deletingId === nx.id ? (
                                                    <Loader2 size={16} className="animate-spin" />
                                                ) : (
                                                    <Trash2 size={16} />
                                                )}
                                            </button>
                                        </div>
                                    </motion.div>
                                    );
                                })}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminNotifications;
