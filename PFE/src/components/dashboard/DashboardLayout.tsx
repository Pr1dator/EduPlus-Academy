import React, { useState, useRef, useEffect, useCallback, type ReactNode } from 'react';
import Sidebar from './Sidebar';
import { Menu, User, Layers, LogOut, ChevronDown, Bell, Circle, CheckCheck, Clock, Loader2, Sun, Moon, BookOpen, Radio, Megaphone, Settings, Flame, HelpCircle, Search, GraduationCap, FileText, X as XIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { useTheme } from '../../context/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../lib/api';
import { timeAgoShort, getImageUrl } from '../../lib/utils';
import FloatingChatbot from './FloatingChatbot';

interface QuickNotification {
    id: number;
    title: string;
    message: string;
    type: string;
    actorId?: number;
    createdAt: string;
    isRead: boolean;
}

const notifTypeIcon = (type: string) => {
    if (type === 'COURSE') return { Icon: BookOpen, color: 'text-logo-blue', bg: 'bg-logo-blue/10' };
    if (type === 'LIVE') return { Icon: Radio, color: 'text-red-400', bg: 'bg-red-500/10' };
    if (type === 'SYSTEM') return { Icon: Settings, color: 'text-logo-yellow', bg: 'bg-logo-yellow/10' };
    return { Icon: Megaphone, color: 'text-riot-teal', bg: 'bg-riot-teal/10' };
};

interface DashboardLayoutProps {
    role: 'student' | 'trainer' | 'admin';
    children: ReactNode;
    activeItem: string;
    onItemClick: (id: string, metadata?: any) => void;
    onLogout: () => void;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ role, children, activeItem, onItemClick, onLogout }) => {
    const { user } = useAuth();
    const { socket } = useSocket();
    const { toggleTheme, isDark } = useTheme();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const sidebarRef = useRef<HTMLDivElement>(null);
    const userMenuRef = useRef<HTMLDivElement>(null);
    const notifMenuRef = useRef<HTMLDivElement>(null);
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [quickNotifs, setQuickNotifs] = useState<QuickNotification[]>([]);
    const [notifLoading, setNotifLoading] = useState(false);
    const [streak, setStreak] = useState<number | null>(null);
    const [streakRefreshing, setStreakRefreshing] = useState(false);

    // ── Search ──
    interface SearchResult {
        id: number | string;
        type: 'course' | 'student' | 'user' | 'quiz';
        title: string;
        subtitle: string;
        section: string;
    }
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [searchLoading, setSearchLoading] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);
    const searchCacheRef = useRef<SearchResult[]>([]);

    const loadSearchCache = useCallback(async () => {
        if (searchCacheRef.current.length > 0) return;
        setSearchLoading(true);
        try {
            const results: SearchResult[] = [];
            if (role === 'trainer') {
                const [coursesRes, studentsRes] = await Promise.allSettled([
                    api.get('/courses'),
                    api.get('/trainer/students'),
                ]);
                if (coursesRes.status === 'fulfilled' && coursesRes.value.data.status === 'success') {
                    for (const c of (coursesRes.value.data.data || [])) {
                        results.push({ id: c.id, type: 'course', title: c.title, subtitle: c.subject || 'Cours', section: 'courses' });
                    }
                }
                if (studentsRes.status === 'fulfilled' && studentsRes.value.data.status === 'success') {
                    for (const s of (studentsRes.value.data.data || [])) {
                        results.push({ id: s.id, type: 'student', title: s.fullName, subtitle: s.email || '', section: 'students' });
                    }
                }
            } else if (role === 'student') {
                const res = await api.get('/courses');
                if (res.data.status === 'success') {
                    for (const c of (res.data.data || [])) {
                        results.push({ id: c.id, type: 'course', title: c.title, subtitle: c.subject || 'Cours', section: 'courses' });
                    }
                }
            } else if (role === 'admin') {
                const [usersRes, coursesRes] = await Promise.allSettled([
                    api.get('/users'),
                    api.get('/courses'),
                ]);
                if (usersRes.status === 'fulfilled') {
                    const users = usersRes.value.data.data || usersRes.value.data || [];
                    for (const u of users.slice(0, 80)) {
                        results.push({ id: u.id, type: 'user', title: u.fullName, subtitle: u.email || '', section: 'users' });
                    }
                }
                if (coursesRes.status === 'fulfilled' && coursesRes.value.data.status === 'success') {
                    for (const c of (coursesRes.value.data.data || [])) {
                        results.push({ id: c.id, type: 'course', title: c.title, subtitle: c.subject || 'Cours', section: 'courses' });
                    }
                }
            }
            searchCacheRef.current = results;
        } catch { /* silent */ }
        setSearchLoading(false);
    }, [role]);

    useEffect(() => {
        if (!searchQuery.trim()) { setSearchResults([]); return; }
        const q = searchQuery.toLowerCase();
        const filtered = searchCacheRef.current
            .filter(r => r.title.toLowerCase().includes(q) || r.subtitle.toLowerCase().includes(q))
            .slice(0, 7);
        setSearchResults(filtered);
    }, [searchQuery]);

    const fetchUnreadCount = useCallback(async () => {
        try {
            const res = await api.get('/notifications/unread-count');
            if (res.data.status === 'success') {
                setUnreadCount(res.data.data.unread);
            }
        } catch { /* silent */ }
    }, []);

    const fetchQuickNotifs = useCallback(async () => {
        setNotifLoading(true);
        try {
            const res = await api.get('/notifications/mine');
            if (res.data.status === 'success') {
                setQuickNotifs(res.data.data.slice(0, 5));
            }
        } catch { /* silent */ }
        setNotifLoading(false);
    }, []);

    const fetchStreak = useCallback(async (isManual = false) => {
        if (role !== 'student') return;
        if (isManual) setStreakRefreshing(true);
        try {
            const res = await api.get('/gamification/profile');
            if (res.data.status === 'success') {
                setStreak(res.data.data.currentStreak);
            }
        } catch { /* silent */ }
        if (isManual) {
            setTimeout(() => setStreakRefreshing(false), 1000);
        }
    }, [role]);

    const markAsReadQuick = async (id: number) => {
        try {
            await api.patch(`/notifications/${id}/read`);
            setQuickNotifs((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
            setUnreadCount((prev) => Math.max(0, prev - 1));
        } catch { /* silent */ }
    };

    const handleNotifClick = (n: QuickNotification) => {
        if (!n.isRead) markAsReadQuick(n.id);
        setIsNotifOpen(false);
        onItemClick('notifications', { notifId: n.id });
    };

    const markAllReadQuick = async () => {
        try {
            await api.patch('/notifications/read-all');
            setQuickNotifs((prev) => prev.map((n) => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch { /* silent */ }
    };

    useEffect(() => {
        fetchUnreadCount();
        if (role === 'student') fetchStreak();
    }, [fetchUnreadCount, fetchStreak, role]);

    useEffect(() => {
        if (!socket) return;

        const handleNewNotification = () => {
            fetchUnreadCount();
            if (isNotifOpen) {
                fetchQuickNotifs();
            }
        };

        const handleGamificationUpdate = () => {
            fetchStreak(true); // show animation on auto-update too
        };

        socket.on('new_notification', handleNewNotification);
        socket.on('gamification_update', handleGamificationUpdate);

        return () => {
            socket.off('new_notification', handleNewNotification);
            socket.off('gamification_update', handleGamificationUpdate);
        };
    }, [socket, fetchUnreadCount, isNotifOpen, fetchQuickNotifs, fetchStreak]);

    useEffect(() => {
        if (isNotifOpen) fetchQuickNotifs();
    }, [isNotifOpen, fetchQuickNotifs]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
                setIsSidebarOpen(false);
            }
            if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
                setIsUserMenuOpen(false);
            }
            if (notifMenuRef.current && !notifMenuRef.current.contains(event.target as Node)) {
                setIsNotifOpen(false);
            }
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setIsSearchFocused(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);


    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    return (
        <div className="flex min-h-screen bg-riot-obsidian text-heading font-sans selection:bg-logo-blue/20">
            {/* Overlay for mobile */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-overlay backdrop-blur-sm z-[25] lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <div
                ref={sidebarRef}
                className={`fixed inset-y-0 left-0 z-[30] transition-transform duration-300 lg:relative lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <Sidebar
                    role={role}
                    activeItem={activeItem}
                    onItemClick={(id) => {
                        onItemClick(id);
                        setIsSidebarOpen(false); // Close on click for mobile
                    }}
                    onLogout={() => setShowLogoutConfirm(true)}
                    isOpen={isSidebarOpen}
                    onClose={() => setIsSidebarOpen(false)}
                />
            </div>

            {/* Main Content Area */}
            <main
                onClick={() => {
                    if (isSidebarOpen) setIsSidebarOpen(false);
                }}
                className="flex-1 overflow-y-auto print:overflow-visible">
                {/* Header / Top Bar */}
                <header className="h-16 md:h-20 border-b border-divider flex items-center justify-between px-3 md:px-6 lg:px-10 sticky top-0 bg-riot-obsidian/80 backdrop-blur-xl z-20 no-print">
                    <div className="flex items-center gap-2 md:gap-4">
                        {/* Mobile Toggle Button */}
                        <button
                            onClick={toggleSidebar}
                            className="lg:hidden p-2 rounded-xl bg-elevated border border-divider hover:bg-card-hover transition-colors"
                        >
                            <Menu className="w-6 h-6" />
                        </button>

                        <h1 className="text-sm md:text-lg lg:text-xl font-black uppercase tracking-tight whitespace-nowrap overflow-hidden text-ellipsis max-w-[120px] sm:max-w-none">
                            {role === 'student' ? 'Espace Étudiant' : role === 'trainer' ? 'Portail Formateur' : 'Console Administration'}
                        </h1>
                    </div>

                    <div className="flex items-center gap-2 md:gap-6">
                        {/* Search */}
                        <div className="hidden md:block relative" ref={searchRef}>
                            <div className={`flex bg-elevated border rounded-xl px-4 py-2 w-64 items-center gap-2 transition-all ${isSearchFocused ? 'border-logo-blue/50 w-72' : 'border-divider'}`}>
                                {searchLoading
                                    ? <Loader2 size={14} className="text-subtle animate-spin flex-shrink-0" />
                                    : <Search size={14} className="text-subtle flex-shrink-0" />
                                }
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                    onFocus={() => { setIsSearchFocused(true); loadSearchCache(); }}
                                    onKeyDown={e => e.key === 'Escape' && (setSearchQuery(''), setIsSearchFocused(false))}
                                    placeholder="Rechercher..."
                                    className="bg-transparent border-none focus:outline-none text-xs text-heading placeholder:text-subtle w-full"
                                />
                                {searchQuery && (
                                    <button onClick={() => setSearchQuery('')} className="flex-shrink-0 text-subtle hover:text-heading transition-colors">
                                        <XIcon size={12} />
                                    </button>
                                )}
                            </div>

                            <AnimatePresence>
                                {isSearchFocused && (searchResults.length > 0 || (searchQuery.length > 0 && !searchLoading)) && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 8, scale: 0.97 }}
                                        transition={{ duration: 0.15 }}
                                        className="absolute top-full mt-2 left-0 w-80 bg-card border border-divider rounded-2xl shadow-2xl z-[60] overflow-hidden"
                                    >
                                        {searchResults.length === 0 ? (
                                            <div className="py-8 text-center text-xs text-subtle font-bold">
                                                Aucun résultat pour «&nbsp;{searchQuery}&nbsp;»
                                            </div>
                                        ) : (
                                            <div className="py-2">
                                                {searchResults.map((r, i) => {
                                                    const Icon = r.type === 'course' ? BookOpen
                                                        : r.type === 'quiz' ? FileText
                                                        : r.type === 'student' ? GraduationCap
                                                        : User;
                                                    const color = r.type === 'course' ? 'text-logo-blue bg-logo-blue/10'
                                                        : r.type === 'student' ? 'text-riot-teal bg-riot-teal/10'
                                                        : r.type === 'user' ? 'text-logo-yellow bg-logo-yellow/10'
                                                        : 'text-violet-400 bg-violet-400/10';
                                                    return (
                                                        <button
                                                            key={`${r.type}-${r.id}-${i}`}
                                                            onClick={() => {
                                                                setSearchQuery('');
                                                                setIsSearchFocused(false);
                                                                onItemClick(r.section);
                                                            }}
                                                            className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-elevated transition-colors text-left"
                                                        >
                                                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`}>
                                                                <Icon size={13} />
                                                            </div>
                                                            <div className="min-w-0 flex-1">
                                                                <p className="text-sm font-bold text-heading truncate">{r.title}</p>
                                                                <p className="text-[10px] text-subtle truncate">{r.subtitle}</p>
                                                            </div>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Streak Indicator (Student Only) */}
                        {role === 'student' && streak !== null && (
                            <button
                                onClick={() => fetchStreak(true)}
                                disabled={streakRefreshing}
                                className={`flex items-center gap-1.5 md:gap-2 px-2 md:px-3 py-1.5 rounded-xl border transition-all relative group ${streak > 0
                                    ? 'bg-orange-500/10 border-orange-500/20 text-orange-400 hover:bg-orange-500/20'
                                    : 'bg-white/[0.03] border-divider text-slate-600 hover:bg-white/[0.06]'
                                    }`}
                            >
                                <Flame
                                    size={16}
                                    className={`${streak > 0 ? 'fill-orange-400' : ''} ${streakRefreshing ? 'animate-bounce' : 'group-hover:scale-110 transition-transform'}`}
                                />
                                <span className="text-sm font-black">{streak}</span>
                                {streakRefreshing && (
                                    <div className="absolute inset-0 rounded-xl bg-orange-500/5 animate-pulse" />
                                )}
                            </button>
                        )}

                        {/* Notifications */}
                        <div className="relative" ref={notifMenuRef}>
                            <button
                                onClick={() => {
                                    if (role === 'admin') {
                                        onItemClick('notifications');
                                    } else {
                                        setIsNotifOpen(!isNotifOpen);
                                    }
                                }}
                                className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-elevated border border-divider flex items-center justify-center hover:bg-card-hover transition-colors relative group"
                            >
                                <Bell size={18} className="text-body group-hover:text-heading transition-colors" />
                                {unreadCount > 0 && (
                                    <div className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-red-500 rounded-full flex items-center justify-center shadow-lg shadow-red-500/30">
                                        <span className="text-[10px] font-black text-heading px-1">{unreadCount > 99 ? '99+' : unreadCount}</span>
                                    </div>
                                )}
                            </button>

                            <AnimatePresence>
                                {isNotifOpen && role !== 'admin' && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        transition={{ duration: 0.2 }}
                                        className="fixed md:absolute left-3 right-3 md:left-auto md:right-0 top-[4.5rem] md:top-auto md:mt-3 md:w-96 bg-card border border-divider rounded-2xl shadow-2xl z-[60] overflow-hidden backdrop-blur-xl origin-top"
                                    >
                                        {/* Header */}
                                        <div className="p-4 border-b border-divider-soft flex items-center justify-between">
                                            <h4 className="font-black text-sm text-heading">Notifications</h4>
                                            {unreadCount > 0 && (
                                                <button
                                                    onClick={markAllReadQuick}
                                                    className="text-[10px] font-bold text-body hover:text-riot-teal transition-colors flex items-center gap-1"
                                                >
                                                    <CheckCheck size={12} /> Tout lire
                                                </button>
                                            )}
                                        </div>

                                        {/* List */}
                                        <div className="max-h-80 overflow-y-auto">
                                            {notifLoading ? (
                                                <div className="flex items-center justify-center py-8">
                                                    <Loader2 size={20} className="text-subtle animate-spin" />
                                                </div>
                                            ) : quickNotifs.length === 0 ? (
                                                <div className="flex flex-col items-center justify-center py-10 text-slate-600 gap-2">
                                                    <Bell size={24} className="opacity-30" />
                                                    <p className="text-xs font-bold">Aucune notification</p>
                                                </div>
                                            ) : (
                                                quickNotifs.map((n) => {
                                                    const { Icon: NIcon, color: nColor, bg: nBg } = notifTypeIcon(n.type);
                                                    return (
                                                        <div
                                                            key={n.id}
                                                            onClick={() => handleNotifClick(n)}
                                                            className={`p-4 border-b border-divider-soft cursor-pointer transition-all hover:bg-card-hover ${!n.isRead ? 'bg-card' : ''}`}
                                                        >
                                                            <div className="flex items-start gap-3">
                                                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${n.isRead ? 'bg-elevated text-subtle' : `${nBg} ${nColor}`}`}>
                                                                    <NIcon size={14} />
                                                                </div>
                                                                <div className="flex-1 min-w-0">
                                                                    <div className="flex items-center gap-2">
                                                                        <p className={`text-sm font-bold truncate ${n.isRead ? 'text-body' : 'text-heading'}`}>
                                                                            {n.title}
                                                                        </p>
                                                                        {!n.isRead && (
                                                                            <Circle size={6} className="text-logo-blue fill-logo-blue flex-shrink-0" />
                                                                        )}
                                                                    </div>
                                                                    <p className="text-xs text-subtle mt-0.5 line-clamp-1">{n.message}</p>
                                                                    <span className="text-[10px] text-subtle flex items-center gap-1 mt-1">
                                                                        <Clock size={9} /> {timeAgoShort(n.createdAt)}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })
                                            )}
                                        </div>

                                        {/* Footer */}
                                        <div className="p-3 border-t border-divider-soft">
                                            <button
                                                onClick={() => {
                                                    setIsNotifOpen(false);
                                                    onItemClick('notifications');
                                                }}
                                                className="w-full py-2.5 text-center text-xs font-black uppercase tracking-widest text-body hover:text-heading transition-colors rounded-xl hover:bg-elevated"
                                            >
                                                Voir toutes les notifications
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Theme Toggle */}
                        <button
                            onClick={toggleTheme}
                            className="p-2 md:p-2.5 hover:bg-elevated rounded-xl transition-all border border-transparent hover:border-divider group"
                            title={isDark ? 'Mode clair' : 'Mode sombre'}
                        >
                            {isDark ? (
                                <Sun size={18} className="text-subtle group-hover:text-logo-yellow transition-colors" />
                            ) : (
                                <Moon size={18} className="text-subtle group-hover:text-logo-blue transition-colors" />
                            )}
                        </button>

                        {/* Profile Link Header with Dropdown */}
                        <div className="relative" ref={userMenuRef}>
                            <button
                                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                                className="flex items-center gap-2 md:gap-3 pl-2 md:pl-6 border-l-0 md:border-l border-divider-soft hover:opacity-80 transition-opacity group"
                            >
                                <div className="text-right hidden sm:block">
                                    <p className="text-sm font-bold truncate max-w-[120px]">{user?.fullName || 'Utilisateur'}</p>
                                    <p className="text-[10px] text-subtle font-bold uppercase tracking-widest text-left">
                                        {user?.role === 'STUDENT' ? 'Étudiant' : user?.role === 'TRAINER' ? 'Formateur' : user?.role === 'ADMIN' ? 'Administrateur' : 'Utilisateur'}
                                    </p>
                                </div>
                                <div className={`w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center font-bold text-lg relative overflow-hidden ${role === 'student' ? 'bg-logo-blue' : role === 'trainer' ? 'bg-logo-yellow text-black' : 'bg-riot-teal text-riot-obsidian'
                                    }`}>
                                    {user?.avatar ? (
                                        <img src={getImageUrl(user.avatar)} alt="Profile" className="w-full h-full object-cover" />
                                    ) : (
                                        user?.fullName?.charAt(0) || 'U'
                                    )}
                                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-riot-obsidian rounded-full flex items-center justify-center border border-divider group-hover:scale-110 transition-transform z-10">
                                        <ChevronDown size={10} className={`transition-transform duration-300 text-heading group-hover:text-logo-yellow ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                                    </div>
                                </div>
                            </button>

                            <AnimatePresence>
                                {isUserMenuOpen && (
                                    <>
                                        <motion.div
                                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                            transition={{ duration: 0.2, ease: "easeOut" }}
                                            className="absolute right-0 mt-4 w-64 bg-card border border-divider rounded-2xl shadow-2xl z-50 overflow-hidden backdrop-blur-xl"
                                        >
                                            <div className="p-2 space-y-1">
                                                <button
                                                    onClick={() => {
                                                        onItemClick('profile');
                                                        setIsUserMenuOpen(false);
                                                    }}
                                                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-elevated transition-colors text-left group"
                                                >
                                                    <div className="w-8 h-8 rounded-lg bg-elevated flex items-center justify-center text-body group-hover:text-logo-blue group-hover:bg-logo-blue/10 transition-colors">
                                                        <User size={18} />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-heading">Mon Profil</p>
                                                        <p className="text-[10px] text-subtle font-medium">Gérer vos infos</p>
                                                    </div>
                                                </button>

                                                {role === 'student' && (
                                                    <button
                                                        onClick={() => {
                                                            onItemClick('abonnements');
                                                            setIsUserMenuOpen(false);
                                                        }}
                                                        className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-elevated transition-colors text-left group"
                                                    >
                                                        <div className="w-8 h-8 rounded-lg bg-elevated flex items-center justify-center text-body group-hover:text-logo-yellow group-hover:bg-logo-yellow/10 transition-colors">
                                                            <Layers size={18} />
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-bold text-heading">Mes Abonnements</p>
                                                            <p className="text-[10px] text-subtle font-medium">Voir mes packs</p>
                                                        </div>
                                                    </button>
                                                )}

                                                {role === 'student' && (
                                                    <button
                                                        onClick={() => {
                                                            onItemClick('help');
                                                            setIsUserMenuOpen(false);
                                                        }}
                                                        className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-elevated transition-colors text-left group"
                                                    >
                                                        <div className="w-8 h-8 rounded-lg bg-elevated flex items-center justify-center text-body group-hover:text-riot-teal group-hover:bg-riot-teal/10 transition-colors">
                                                            <HelpCircle size={18} />
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-bold text-heading">Aide & FAQ</p>
                                                            <p className="text-[10px] text-subtle font-medium">Besoin d'assistance ?</p>
                                                        </div>
                                                    </button>
                                                )}

                                                <div className="h-px bg-divider-soft mx-2 my-1" />

                                                <button
                                                    onClick={() => {
                                                        setShowLogoutConfirm(true);
                                                        setIsUserMenuOpen(false);
                                                    }}
                                                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-500/10 transition-colors text-left group"
                                                >
                                                    <div className="w-8 h-8 rounded-lg bg-red-500/5 flex items-center justify-center text-red-400 group-hover:bg-red-500/20 transition-colors">
                                                        <LogOut size={18} />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-red-400">Déconnexion</p>
                                                        <p className="text-[10px] text-red-500/50 font-medium">Quitter la session</p>
                                                    </div>
                                                </button>
                                            </div>
                                        </motion.div>
                                    </>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </header>

                {/* Content Container */}
                <div className="p-4 md:p-10 max-w-[1600px] mx-auto print:p-0 print:max-w-none">
                    {children}
                </div>

                {/* AI Chatbot (student only) */}
                {role === 'student' && <FloatingChatbot />}


                {/* Logout Confirmation Modal */}
                <AnimatePresence>
                    {showLogoutConfirm && (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setShowLogoutConfirm(false)}
                                className="absolute inset-0 bg-overlay backdrop-blur-md"
                            />
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                                className="relative w-full max-w-md bg-card border border-divider rounded-[2.5rem] p-10 shadow-2xl overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 blur-[50px] rounded-full -mr-16 -mt-16" />

                                <div className="relative z-10 text-center space-y-6">
                                    <div className="w-20 h-20 bg-red-500/10 rounded-3xl flex items-center justify-center mx-auto text-red-400">
                                        <LogOut size={40} />
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="text-2xl font-black text-heading">Déconnexion</h3>
                                        <p className="text-body">Êtes-vous sûr de vouloir quitter votre session ?</p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 pt-4">
                                        <button
                                            onClick={() => setShowLogoutConfirm(false)}
                                            className="px-6 py-4 rounded-2xl bg-elevated border border-divider text-heading font-black uppercase tracking-widest text-[11px] hover:bg-card-hover transition-all"
                                        >
                                            Annuler
                                        </button>
                                        <button
                                            onClick={() => {
                                                setShowLogoutConfirm(false);
                                                onLogout();
                                            }}
                                            className="px-6 py-4 rounded-2xl bg-red-500 text-heading font-black uppercase tracking-widest text-[11px] hover:bg-red-600 transition-all shadow-xl shadow-red-500/20"
                                        >
                                            Confirmer
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
};

export default DashboardLayout;
