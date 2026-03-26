import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Bell,
    CheckCheck,
    Clock,
    Loader2,
    Megaphone,
    Circle,
    BookOpen,
    Radio,
    Settings,
    type LucideIcon
} from 'lucide-react';
import api from '../../lib/api';
import { timeAgo } from '../../lib/utils';

interface UserNotification {
    id: number;
    title: string;
    message: string;
    target: string;
    type: string;
    sourceId: number | null;
    createdAt: string;
    isRead: boolean;
    readAt: string | null;
}

type FilterType = 'all' | 'unread' | 'read';

const typeConfig: Record<string, { icon: LucideIcon; color: string; bgColor: string; borderColor: string; label: string }> = {
    COURSE: { icon: BookOpen, color: 'text-logo-blue', bgColor: 'bg-logo-blue/10', borderColor: 'border-logo-blue/20', label: 'Cours' },
    LIVE: { icon: Radio, color: 'text-red-400', bgColor: 'bg-red-500/10', borderColor: 'border-red-500/20', label: 'Live' },
    ADMIN: { icon: Megaphone, color: 'text-riot-teal', bgColor: 'bg-riot-teal/10', borderColor: 'border-riot-teal/20', label: 'Admin' },
    SYSTEM: { icon: Settings, color: 'text-logo-yellow', bgColor: 'bg-logo-yellow/10', borderColor: 'border-logo-yellow/20', label: 'Système' },
};

const getTypeConfig = (type: string) => typeConfig[type] || typeConfig.ADMIN;

const NotificationCenter = () => {
    const [notifications, setNotifications] = useState<UserNotification[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<FilterType>('all');
    const [markingAll, setMarkingAll] = useState(false);

    const fetchNotifications = useCallback(async () => {
        try {
            const res = await api.get('/notifications/mine');
            if (res.data.status === 'success') {
                setNotifications(res.data.data);
            }
        } catch {
            console.error('Failed to fetch notifications');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchNotifications();
    }, [fetchNotifications]);

    const markAsRead = async (id: number) => {
        try {
            await api.patch(`/notifications/${id}/read`);
            setNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n))
            );
        } catch {
            console.error('Failed to mark as read');
        }
    };

    const markAllAsRead = async () => {
        setMarkingAll(true);
        try {
            await api.patch('/notifications/read-all');
            setNotifications((prev) =>
                prev.map((n) => ({ ...n, isRead: true, readAt: n.readAt || new Date().toISOString() }))
            );
        } catch {
            console.error('Failed to mark all as read');
        } finally {
            setMarkingAll(false);
        }
    };

    const filtered = notifications.filter((n) => {
        if (filter === 'unread') return !n.isRead;
        if (filter === 'read') return n.isRead;
        return true;
    });

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return (
        <div className="space-y-8 pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h2 className="text-4xl font-black text-heading mb-2">Notifications</h2>
                    <p className="text-body font-medium">
                        {unreadCount > 0
                            ? `Vous avez ${unreadCount} notification${unreadCount > 1 ? 's' : ''} non lue${unreadCount > 1 ? 's' : ''}`
                            : 'Toutes vos notifications sont à jour'}
                    </p>
                </div>
                {unreadCount > 0 && (
                    <button
                        onClick={markAllAsRead}
                        disabled={markingAll}
                        className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-elevated border border-divider text-sm font-bold text-body hover:text-heading hover:bg-card-hover transition-all"
                    >
                        {markingAll ? <Loader2 size={16} className="animate-spin" /> : <CheckCheck size={16} />}
                        Tout marquer comme lu
                    </button>
                )}
            </div>

            {/* Filter tabs */}
            <div className="flex gap-2">
                {[
                    { id: 'all' as FilterType, label: 'Toutes', count: notifications.length },
                    { id: 'unread' as FilterType, label: 'Non lues', count: unreadCount },
                    { id: 'read' as FilterType, label: 'Lues', count: notifications.length - unreadCount },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setFilter(tab.id)}
                        className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all border ${
                            filter === tab.id
                                ? 'bg-elevated border-divider text-heading'
                                : 'bg-card border-divider-soft text-subtle hover:bg-elevated hover:text-body'
                        }`}
                    >
                        {tab.label}
                        <span className="ml-2 text-[10px] opacity-60">{tab.count}</span>
                    </button>
                ))}
            </div>

            {/* Notifications List */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 text-subtle animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-600 gap-4">
                    <div className="w-20 h-20 rounded-3xl bg-elevated border border-divider flex items-center justify-center">
                        <Bell size={32} className="opacity-30" />
                    </div>
                    <p className="font-bold">
                        {filter === 'unread' ? 'Aucune notification non lue' : filter === 'read' ? 'Aucune notification lue' : 'Aucune notification'}
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    <AnimatePresence>
                        {filtered.map((notif) => {
                            const cfg = getTypeConfig(notif.type);
                            const Icon = cfg.icon;
                            return (
                                <motion.div
                                    key={notif.id}
                                    layout
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, height: 0 }}
                                    onClick={() => !notif.isRead && markAsRead(notif.id)}
                                    className={`group relative p-6 rounded-[2rem] border transition-all cursor-pointer ${
                                        notif.isRead
                                            ? 'bg-card border-divider-soft hover:bg-card-hover'
                                            : 'bg-elevated border-divider hover:bg-card-hover'
                                    }`}
                                >
                                    <div className="flex items-start gap-5">
                                        {/* Type Icon */}
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                                            notif.isRead
                                                ? 'bg-elevated text-subtle'
                                                : `${cfg.bgColor} ${cfg.color}`
                                        }`}>
                                            <Icon size={20} />
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-3 mb-1">
                                                <h4 className={`font-bold text-base ${
                                                    notif.isRead ? 'text-body' : 'text-heading'
                                                }`}>
                                                    {notif.title}
                                                </h4>
                                                {!notif.isRead && (
                                                    <Circle size={8} className="text-logo-blue fill-logo-blue flex-shrink-0" />
                                                )}
                                            </div>
                                            <p className={`text-sm leading-relaxed ${
                                                notif.isRead ? 'text-subtle' : 'text-body'
                                            }`}>
                                                {notif.message}
                                            </p>
                                            <div className="flex items-center gap-3 mt-3 flex-wrap">
                                                <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md border ${cfg.bgColor} ${cfg.color} ${cfg.borderColor}`}>
                                                    {cfg.label}
                                                </span>
                                                <span className="text-[10px] text-subtle font-black uppercase tracking-widest flex items-center gap-1">
                                                    <Clock size={10} />
                                                    {timeAgo(notif.createdAt)}
                                                </span>
                                                {notif.isRead && (
                                                    <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                                                        <CheckCheck size={10} />
                                                        Lu
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
};

export default NotificationCenter;
