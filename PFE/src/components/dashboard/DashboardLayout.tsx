import React, { useState, type ReactNode } from 'react';
import Sidebar from './Sidebar';
import { Menu, User, Layers, LogOut, ChevronDown, Sun, Moon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';

interface DashboardLayoutProps {
    role: 'student' | 'trainer' | 'admin';
    children: ReactNode;
    activeItem: string;
    onItemClick: (id: string) => void;
    onLogout: () => void;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ role, children, activeItem, onItemClick, onLogout }) => {
    const { user } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    return (
        <div className="flex min-h-screen bg-riot-obsidian text-white font-sans selection:bg-logo-blue/20">
            {/* Overlay for mobile */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[25] lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <div className={`fixed inset-y-0 left-0 z-[30] transition-transform duration-300 lg:relative lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}>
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
            <main className="flex-1 overflow-y-auto print:overflow-visible">
                {/* Header / Top Bar */}
                <header className="h-20 border-b border-white/5 flex items-center justify-between px-6 lg:px-10 sticky top-0 bg-riot-obsidian/80 backdrop-blur-xl z-20 no-print">
                    <div className="flex items-center gap-4">
                        {/* Mobile Toggle Button */}
                        <button
                            onClick={toggleSidebar}
                            className="lg:hidden p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                        >
                            <Menu className="w-6 h-6" />
                        </button>

                        <h1 className="text-lg lg:text-xl font-black uppercase tracking-tight">
                            {role === 'student' ? 'Espace Étudiant' : role === 'trainer' ? 'Portail Formateur' : 'Console Administration'}
                        </h1>
                    </div>

                    <div className="flex items-center gap-6">
                        {/* Search Bar Placeholder */}
                        <div className="hidden md:flex bg-white/5 border border-white/10 rounded-xl px-4 py-2 w-64 items-center gap-2 group focus-within:border-white/20 transition-all">
                            <span className="text-slate-500">🔍</span>
                            <input
                                type="text"
                                placeholder="Rechercher..."
                                className="bg-transparent border-none focus:outline-none text-xs text-white placeholder:text-slate-600 w-full"
                            />
                        </div>

                        {/* Theme Toggle */}
                        <button
                            onClick={toggleTheme}
                            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors group"
                        >
                            {theme === 'dark' ? (
                                <Sun className="w-5 h-5 text-logo-yellow group-hover:rotate-45 transition-transform" />
                            ) : (
                                <Moon className="w-5 h-5 text-logo-blue group-hover:-rotate-12 transition-transform" />
                            )}
                        </button>

                        {/* Notifications */}
                        <button
                            onClick={() => onItemClick('notifications')}
                            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors relative group"
                        >
                            <span className="text-lg group-hover:scale-110 transition-transform">🔔</span>
                            {/* Optional: Add a simple indicator if there are unread notifications */}
                            <div className="absolute top-2 right-2 w-2 h-2 bg-logo-yellow rounded-full shadow-[0_0_10px_rgba(255,183,0,0.5)]" />
                        </button>

                        {/* Profile Link Header with Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                                className="flex items-center gap-3 pl-6 border-l border-white/5 hover:opacity-80 transition-opacity group"
                            >
                                <div className="text-right hidden sm:block">
                                    <p className="text-sm font-bold truncate max-w-[120px]">{user?.fullName || 'Utilisateur'}</p>
                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest text-left">
                                        {role === 'student' ? 'Étudiant' : role === 'trainer' ? 'Formateur' : 'Administrateur'}
                                    </p>
                                </div>
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg relative ${role === 'student' ? 'bg-logo-blue' : role === 'trainer' ? 'bg-logo-yellow text-black' : 'bg-riot-teal text-riot-obsidian'
                                    }`}>
                                    {user?.fullName?.charAt(0) || 'U'}
                                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-riot-obsidian rounded-full flex items-center justify-center border border-white/10 group-hover:scale-110 transition-transform">
                                        <ChevronDown size={10} className={`transition-transform duration-300 ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                                    </div>
                                </div>
                            </button>

                            <AnimatePresence>
                                {isUserMenuOpen && (
                                    <>
                                        {/* Backdrop to close */}
                                        <div
                                            className="fixed inset-0 z-40"
                                            onClick={() => setIsUserMenuOpen(false)}
                                        />
                                        <motion.div
                                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                            transition={{ duration: 0.2, ease: "easeOut" }}
                                            className="absolute right-0 mt-4 w-64 bg-riot-obsidian border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden backdrop-blur-xl"
                                        >
                                            <div className="p-2 space-y-1">
                                                <button
                                                    onClick={() => {
                                                        onItemClick('profile');
                                                        setIsUserMenuOpen(false);
                                                    }}
                                                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors text-left group"
                                                >
                                                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-400 group-hover:text-logo-blue group-hover:bg-logo-blue/10 transition-colors">
                                                        <User size={18} />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-white">Mon Profil</p>
                                                        <p className="text-[10px] text-slate-500 font-medium">Gérer vos infos</p>
                                                    </div>
                                                </button>

                                                {role === 'student' && (
                                                    <button
                                                        onClick={() => {
                                                            onItemClick('abonnements');
                                                            setIsUserMenuOpen(false);
                                                        }}
                                                        className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors text-left group"
                                                    >
                                                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-400 group-hover:text-logo-yellow group-hover:bg-logo-yellow/10 transition-colors">
                                                            <Layers size={18} />
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-bold text-white">Mes Abonnements</p>
                                                            <p className="text-[10px] text-slate-500 font-medium">Voir mes packs</p>
                                                        </div>
                                                    </button>
                                                )}

                                                <div className="h-px bg-white/5 mx-2 my-1" />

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
                <div className="p-10 max-w-7xl mx-auto print:p-0 print:max-w-none">
                    {children}
                </div>

                {/* Logout Confirmation Modal */}
                <AnimatePresence>
                    {showLogoutConfirm && (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setShowLogoutConfirm(false)}
                                className="absolute inset-0 bg-black/80 backdrop-blur-md"
                            />
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                                className="relative w-full max-w-md bg-riot-obsidian border border-white/10 rounded-[2.5rem] p-10 shadow-2xl overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 blur-[50px] rounded-full -mr-16 -mt-16" />

                                <div className="relative z-10 text-center space-y-6">
                                    <div className="w-20 h-20 bg-red-500/10 rounded-3xl flex items-center justify-center mx-auto text-red-400">
                                        <LogOut size={40} />
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="text-2xl font-black text-white">Déconnexion</h3>
                                        <p className="text-slate-400">Êtes-vous sûr de vouloir quitter votre session ?</p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 pt-4">
                                        <button
                                            onClick={() => setShowLogoutConfirm(false)}
                                            className="px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-black uppercase tracking-widest text-[11px] hover:bg-white/10 transition-all"
                                        >
                                            Annuler
                                        </button>
                                        <button
                                            onClick={() => {
                                                setShowLogoutConfirm(false);
                                                onLogout();
                                            }}
                                            className="px-6 py-4 rounded-2xl bg-red-500 text-white font-black uppercase tracking-widest text-[11px] hover:bg-red-600 transition-all shadow-xl shadow-red-500/20"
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
