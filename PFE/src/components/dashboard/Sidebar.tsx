import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BookOpen,
    MessageSquare,
    LayoutDashboard,
    LogOut,
    PlusCircle,
    Users,
    Settings,
    ChevronRight,
    X,
    Video,
    Calendar,
    TrendingUp,
    FileText,
    AlertTriangle
} from 'lucide-react';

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
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    const studentItems: SidebarItem[] = [
        { label: 'Tableau de bord', icon: LayoutDashboard, id: 'dashboard' },
        { label: 'Mes Cours', icon: BookOpen, id: 'courses' },
        { label: 'Ma Progression', icon: TrendingUp, id: 'progress' },
        { label: 'Examens', icon: FileText, id: 'exams' },
        { label: 'Messagerie', icon: MessageSquare, id: 'messages' },
        { label: 'Profil', icon: Users, id: 'profile' },
    ];

    const trainerItems: SidebarItem[] = [
        { label: "Vue d'ensemble", icon: LayoutDashboard, id: 'overview' },
        { label: 'Gérer les cours', icon: BookOpen, id: 'manage_courses' },
        { label: 'Créer un cours', icon: PlusCircle, id: 'create_course' },
        { label: 'Suivi Étudiants', icon: Users, id: 'student_tracking' },
        { label: 'Directs', icon: Video, id: 'live_sessions' },
        { label: 'Calendrier', icon: Calendar, id: 'calendar' },
        { label: 'Messagerie', icon: MessageSquare, id: 'messages' },
        { label: 'Gestion Classes', icon: Users, id: 'classes' },
        { label: 'Statistiques', icon: TrendingUp, id: 'stats' },
    ];

    const adminItems: SidebarItem[] = [
        { label: 'Tableau de bord', icon: LayoutDashboard, id: 'overview' },
        { label: 'Utilisateurs', icon: Users, id: 'users' },
        { label: 'Catalogue Cours', icon: BookOpen, id: 'courses' },
        { label: 'Classes & Cohortes', icon: Users, id: 'classes' },
        { label: 'Calendrier', icon: Calendar, id: 'calendar' },
        { label: 'Analytics (BI)', icon: TrendingUp, id: 'bi' },
        { label: 'Inscriptions', icon: FileText, id: 'enrollments' },
        { label: 'Finances', icon: TrendingUp, id: 'payments' },
    ];

    const items = role === 'student' ? studentItems : role === 'trainer' ? trainerItems : adminItems;

    return (
        <>
            <aside className="w-72 bg-riot-obsidian border-r border-white/5 h-screen flex flex-col p-6 sticky top-0 overflow-hidden relative no-print">
                {/* Logo area */}
                <div className="flex items-center justify-between mb-12 px-2">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-black text-riot-obsidian shadow-lg">
                            E
                        </div>
                        <div className="flex flex-col leading-none">
                            <span className="text-lg font-black tracking-tighter text-white uppercase">
                                EDU <span className="text-logo-yellow">PLUS</span>
                            </span>
                            <span className="text-[10px] font-serif italic text-logo-blue tracking-widest pl-1">
                                {role === 'student' ? 'Espace Étudiant' : role === 'trainer' ? 'Espace Formateur' : 'Espace Admin'}
                            </span>
                        </div>
                    </div>

                    {/* Close button for mobile */}
                    <button
                        onClick={onClose}
                        className="lg:hidden p-2 rounded-xl bg-white/10 border border-white/10 hover:bg-white/10 transition-colors text-slate-400"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <nav className="flex-1 space-y-2 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent hover:scrollbar-thumb-white/20 transition-all">
                    {items.map((item: SidebarItem) => (
                        <button
                            key={item.id}
                            onClick={() => onItemClick(item.id)}
                            className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all duration-300 group ${activeItem === item.id
                                ? (role === 'student' ? 'bg-logo-blue/10 text-logo-blue' : role === 'trainer' ? 'bg-logo-yellow/10 text-logo-yellow' : 'bg-riot-teal/10 text-riot-teal')
                                : 'text-slate-400 hover:bg-white/5 hover:text-white'
                                }`}
                        >
                            <div className="flex items-center gap-4 text-sm font-bold">
                                <item.icon className="w-5 h-5" />
                                {item.label}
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
                <div className="mt-auto space-y-2 pt-6 border-t border-white/5">
                    <button className="w-full flex items-center gap-4 p-4 rounded-2xl text-slate-400 hover:bg-white/5 hover:text-white transition-all text-sm font-bold">
                        <Settings className="w-5 h-5" />
                        Paramètres
                    </button>
                    <button
                        onClick={() => setShowLogoutConfirm(true)}
                        className="w-full flex items-center gap-4 p-4 rounded-2xl text-red-400 hover:bg-red-400/10 transition-all text-sm font-bold"
                    >
                        <LogOut className="w-5 h-5" />
                        Déconnexion
                    </button>
                </div>

                {/* Ambient background decoration */}
                <div className={`absolute -bottom-20 -left-20 w-40 h-40 blur-[80px] rounded-full pointer-events-none opacity-20 ${role === 'student' ? 'bg-logo-blue' : role === 'trainer' ? 'bg-logo-yellow' : 'bg-riot-teal'
                    }`} />
            </aside>

            {/* Logout Confirmation Modal */}
            <AnimatePresence>
                {showLogoutConfirm && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowLogoutConfirm(false)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative w-full max-w-sm bg-riot-obsidian border border-white/10 rounded-[2rem] p-8 overflow-hidden shadow-2xl"
                        >
                            {/* Role-based glow */}
                            <div className={`absolute top-0 right-0 w-48 h-48 blur-[60px] rounded-full -mr-24 -mt-24 opacity-20 ${role === 'student' ? 'bg-logo-blue' : role === 'trainer' ? 'bg-logo-yellow' : 'bg-riot-teal'}`} />

                            <div className="relative z-10 text-center">
                                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 ${role === 'student' ? 'bg-logo-blue/10 text-logo-blue' : role === 'trainer' ? 'bg-logo-yellow/10 text-logo-yellow' : 'bg-riot-teal/10 text-riot-teal'}`}>
                                    <AlertTriangle size={32} />
                                </div>

                                <h3 className="text-2xl font-black text-white mb-2 tracking-tight">
                                    Déconnexion
                                </h3>
                                <p className="text-slate-400 text-sm font-medium mb-8">
                                    Êtes-vous sûr de vouloir vous déconnecter ?
                                </p>

                                <div className="space-y-3">
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={onLogout}
                                        className="w-full py-4 bg-red-500 text-white rounded-xl font-black uppercase tracking-[0.2em] text-[10px] transition-all shadow-xl shadow-red-500/10"
                                    >
                                        Déconnexion
                                    </motion.button>
                                    <motion.button
                                        whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.05)" }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => setShowLogoutConfirm(false)}
                                        className="w-full py-4 bg-transparent border border-white/10 text-white rounded-xl font-black uppercase tracking-[0.2em] text-[10px] transition-all"
                                    >
                                        Annuler
                                    </motion.button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};

export default Sidebar;
