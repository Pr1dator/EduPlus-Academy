import React from 'react';
import { motion } from 'framer-motion';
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
    FileText
} from 'lucide-react';
import { Link } from 'react-router-dom';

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
    const studentItems: SidebarItem[] = [
        { label: 'Tableau de bord', icon: LayoutDashboard, id: 'dashboard' },
        { label: 'Mes Cours', icon: BookOpen, id: 'courses' },
        { label: 'Mes Directs', icon: Video, id: 'live' },
        { label: 'Ma Progression', icon: TrendingUp, id: 'progress' },
        { label: 'Examen de Niveau', icon: FileText, id: 'level_test' },
        { label: 'Messagerie', icon: MessageSquare, id: 'messages' },
    ];

    const trainerItems: SidebarItem[] = [
        { label: "Vue d'ensemble", icon: LayoutDashboard, id: 'overview' },
        { label: 'Gérer les cours', icon: BookOpen, id: 'manage_courses' },
        { label: 'Créer un cours', icon: PlusCircle, id: 'create_course' },
        { label: 'Suivi Étudiants', icon: Users, id: 'student_tracking' },
        { label: 'Directs', icon: Video, id: 'live_sessions' },
        { label: 'Calendrier', icon: Calendar, id: 'calendar' },
        { label: 'Messagerie', icon: MessageSquare, id: 'messages' },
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
        { label: 'Test de Niveau', icon: FileText, id: 'level_test' },
    ];

    const items = role === 'student' ? studentItems : role === 'trainer' ? trainerItems : adminItems;

    return (
        <>
            <aside className="w-72 bg-riot-obsidian border-r border-white/5 h-screen flex flex-col p-6 sticky top-0 overflow-hidden relative no-print">
                {/* Logo area */}
                <Link to="/" className="flex items-center justify-between mb-12 px-2 hover:opacity-80 transition-opacity">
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
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onClose?.();
                        }}
                        className="lg:hidden p-2 rounded-xl bg-white/10 border border-white/10 hover:bg-white/10 transition-colors text-slate-400"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </Link>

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
                    <button
                        onClick={() => onItemClick('settings')}
                        className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-sm font-bold ${activeItem === 'settings'
                            ? (role === 'student' ? 'bg-logo-blue/10 text-logo-blue' : role === 'trainer' ? 'bg-logo-yellow/10 text-logo-yellow' : 'bg-riot-teal/10 text-riot-teal')
                            : 'text-slate-400 hover:bg-white/5 hover:text-white'
                            }`}
                    >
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
