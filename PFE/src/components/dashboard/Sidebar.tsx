import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    BookOpen,
    MessageSquare,
    LayoutDashboard,
    LogOut,
    Users,
    Settings,
    ChevronRight,
    X,
    Video,
    TrendingUp,
    FileText,
    ClipboardCheck,
    Crown,
    Hourglass,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import api from '../../lib/api';

interface SidebarItem {
    label: string;
    icon: any;
    id: string;
}

interface SidebarProps {
    role: 'student' | 'trainer' | 'admin';
    activeItem: string;
    onItemClick: (id: string) => void;
    onLogout: () => void;
    isOpen?: boolean;
    onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ role, activeItem, onItemClick, onLogout, onClose }) => {
    const { user } = useAuth();
    const { socket } = useSocket();
    const [unreadMessages, setUnreadMessages] = useState(0);
    const [hasOngoingExam, setHasOngoingExam] = useState(false);

    // Make fetchUnreadCount reusable
    const fetchUnreadCount = React.useCallback(async () => {
        try {
            const response = await api.get('/chat/unread-count');
            if (response.data.status === 'success') {
                setUnreadMessages(response.data.data.unread);
            }
        } catch (error) {
            console.error("Failed to fetch unread messages count", error);
        }
    }, []);

    useEffect(() => {
        if (user) {
            fetchUnreadCount();
        }
    }, [user, fetchUnreadCount]);

    useEffect(() => {
        if (!socket) return;
        const handleNewMessage = () => {
            fetchUnreadCount();
        };

        const handleUnreadUpdate = (data: { unread: number }) => {
            setUnreadMessages(data.unread);
        };

        socket.on('new_message', handleNewMessage);
        socket.on('unread_count_update', handleUnreadUpdate);
        return () => {
            socket.off('new_message', handleNewMessage);
            socket.off('unread_count_update', handleUnreadUpdate);
        };
    }, [socket, fetchUnreadCount]);

    useEffect(() => {
        if (!user) return;
        const checkExam = () => {
            const saved = localStorage.getItem(`eduplus_ongoing_quiz_${user.id}`);
            if (saved) {
                try {
                    const { startTime, detail } = JSON.parse(saved);
                    const elapsed = (Date.now() - startTime) / 1000;
                    if (elapsed < (detail.duration * 60)) {
                        setHasOngoingExam(true);
                        return;
                    }
                } catch (e) {
                    console.error("Error parsing ongoing quiz in sidebar", e);
                }
            }
            setHasOngoingExam(false);
        };

        checkExam();
        const interval = setInterval(checkExam, 5000);
        window.addEventListener('storage', checkExam);
        return () => {
            clearInterval(interval);
            window.removeEventListener('storage', checkExam);
        };
    }, [user]);

    const hasActiveLanguagePack = user?.subscriptions?.some(
        (s) => (s.pack?.category === 'Language' || s.pack?.category === 'Langues') && (s.status === 'ACTIVE' || s.status === 'PENDING')
    );

    const studentItems: SidebarItem[] = [
        { label: 'Tableau de bord', icon: LayoutDashboard, id: 'dashboard' },
        { label: 'Mes Cours', icon: BookOpen, id: 'courses' },
        { label: 'Mes Directs', icon: Video, id: 'live' },
        { label: 'Examens', icon: ClipboardCheck, id: 'exams' },
        { label: 'Ma Progression', icon: TrendingUp, id: 'progress' },
        { label: 'Classement', icon: Crown, id: 'leaderboard' },
        ...(hasActiveLanguagePack ? [{ label: 'Examen de Niveau', icon: FileText, id: 'level_test' }] : []),
        { label: 'Messagerie', icon: MessageSquare, id: 'messages' },
    ];

    const trainerItems: SidebarItem[] = [
        { label: "Vue d'ensemble", icon: LayoutDashboard, id: 'overview' },
        { label: 'Gérer les cours', icon: BookOpen, id: 'manage_courses' },
        { label: 'Examens & Quiz', icon: ClipboardCheck, id: 'quizzes' },
        { label: 'Corrections', icon: Hourglass, id: 'pending_reviews' },
        { label: 'Suivi Étudiants', icon: Users, id: 'student_tracking' },
        { label: 'Directs', icon: Video, id: 'live_sessions' },
        { label: 'Messagerie', icon: MessageSquare, id: 'messages' },
    ];

    const adminItems: SidebarItem[] = [
        { label: 'Tableau de bord', icon: LayoutDashboard, id: 'overview' },
        { label: 'Utilisateurs', icon: Users, id: 'users' },
        { label: 'Catalogue Cours', icon: BookOpen, id: 'courses' },
        { label: 'Classes & Cohortes', icon: Users, id: 'classes' },
        { label: 'Analytics (BI)', icon: TrendingUp, id: 'bi' },
        { label: 'Inscriptions', icon: TrendingUp, id: 'payments' },
        { label: 'Test de Niveau', icon: FileText, id: 'level_test' },
        { label: 'Corrections', icon: Hourglass, id: 'pending_tests' },
    ];

    const items = role === 'student' ? studentItems : role === 'trainer' ? trainerItems : adminItems;

    return (
        <>
            <aside className="w-72 bg-riot-obsidian border-r border-divider-soft h-screen flex flex-col p-6 sticky top-0 overflow-hidden relative no-print">
                {/* Logo area */}
                <div className="flex items-center justify-between mb-12 px-2">
                    <div className="flex items-center gap-3 cursor-pointer group hover:scale-[1.02] transition-all duration-200" onClick={() => window.location.href = '/'}>
                        <div className="relative w-10 h-10">
                            <svg viewBox="0 0 100 100" className="absolute -top-1 -right-1 w-8 h-8 opacity-80 group-hover:scale-110 transition-transform duration-500">
                                <path d="M10,50 Q40,10 90,40" fill="none" stroke="var(--color-logo-yellow)" strokeWidth="8" strokeLinecap="round" />
                                <path d="M20,60 Q50,20 80,50" fill="none" stroke="var(--color-logo-blue)" strokeWidth="8" strokeLinecap="round" />
                            </svg>
                            <div className="absolute inset-0 bg-white rounded-xl flex items-center justify-center font-black text-xl text-black shadow-lg border border-divider-soft group-hover:shadow-logo-blue/20 transition-all">
                                E
                            </div>
                            <svg viewBox="0 0 100 100" className="absolute -bottom-2 -left-2 w-8 h-8 opacity-80 group-hover:scale-110 transition-transform duration-500 rotate-180">
                                <path d="M10,50 Q40,10 90,40" fill="none" stroke="var(--color-logo-blue)" strokeWidth="8" strokeLinecap="round" />
                                <path d="M20,60 Q50,20 80,50" fill="none" stroke="var(--color-logo-yellow)" strokeWidth="8" strokeLinecap="round" />
                            </svg>
                        </div>
                        <div className="flex flex-col leading-none">
                            <span className="text-lg font-black tracking-tighter text-heading uppercase">
                                EDU <span className="text-logo-yellow">PLUS</span>
                            </span>
                            <span className="text-[10px] font-serif italic text-body tracking-widest pl-1">
                                {role === 'student' ? 'Espace Étudiant' : role === 'trainer' ? 'Espace Formateur' : 'Espace Admin'}
                            </span>
                        </div>
                    </div>

                    {/* Close button for mobile */}
                    <button
                        onClick={onClose}
                        className="lg:hidden p-2 rounded-xl bg-elevated border border-divider hover:bg-card-hover transition-colors text-body"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <nav className="flex-1 space-y-2 overflow-y-auto pr-2">
                    {items.map((item: SidebarItem) => (
                        <button
                            key={item.id}
                            onClick={() => onItemClick(item.id)}
                            className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all duration-300 group ${activeItem === item.id
                                ? (role === 'student' ? 'bg-logo-blue/10 text-logo-blue' : role === 'trainer' ? 'bg-logo-yellow/10 text-logo-yellow' : 'bg-riot-teal/10 text-riot-teal')
                                : 'text-body hover:bg-elevated hover:text-heading'
                                }`}
                        >
                            <div className="flex items-center gap-4 text-sm font-bold relative">
                                <item.icon className="w-5 h-5" />
                                {item.label}
                                {item.id === 'messages' && unreadMessages > 0 && (
                                    <span className="ml-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                                        {unreadMessages > 99 ? '99+' : unreadMessages}
                                    </span>
                                )}
                                {(item.id === 'exams' || item.id === 'quizzes') && hasOngoingExam && (
                                    <span className="ml-2 flex h-2 w-2 relative">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                                    </span>
                                )}
                            </div>
                            {activeItem === item.id && (
                                <motion.div layoutId="active" className="w-1.5 h-1.5 rounded-full bg-current" />
                            )}
                            {activeItem !== item.id && (
                                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                            )}
                        </button>
                    ))}
                </nav>

                {/* Bottom actions */}
                <div className="mt-auto space-y-2 pt-6 border-t border-divider-soft">
                    <button
                        onClick={() => onItemClick('profile')}
                        className="w-full flex items-center gap-4 p-4 rounded-2xl text-body hover:bg-elevated hover:text-heading transition-all text-sm font-bold">
                        <Settings className="w-5 h-5" />
                        Paramètres
                    </button>
                    <button
                        onClick={onLogout}
                        className="w-full flex items-center gap-4 p-4 rounded-2xl text-red-400 hover:bg-red-400/10 transition-all text-sm font-bold"
                    >
                        <LogOut className="w-5 h-5" />
                        Déconnexion
                    </button>
                </div>

                <div className={`absolute -bottom-20 -left-20 w-40 h-40 blur-[80px] rounded-full pointer-events-none opacity-20 ${role === 'student' ? 'bg-logo-blue' : role === 'trainer' ? 'bg-logo-yellow' : 'bg-riot-teal'
                    }`} />
            </aside>
        </>
    );
};

export default Sidebar;

