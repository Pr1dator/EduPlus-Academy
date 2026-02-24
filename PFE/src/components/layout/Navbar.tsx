import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, LogOut } from 'lucide-react';

const Logo = () => (
    <div className="flex items-center gap-2 group">
        <div className="relative w-10 h-10">
            {/* Top Swooshes */}
            <svg viewBox="0 0 100 100" className="absolute -top-1 -right-1 w-8 h-8 opacity-80 group-hover:scale-110 transition-transform duration-500">
                <path d="M10,50 Q40,10 90,40" fill="none" stroke="var(--color-logo-yellow)" strokeWidth="8" strokeLinecap="round" />
                <path d="M20,60 Q50,20 80,50" fill="none" stroke="var(--color-logo-blue)" strokeWidth="8" strokeLinecap="round" />
            </svg>

            {/* Main Icon Shape (Abstract T/S) */}
            <div className="absolute inset-0 bg-white rounded-xl flex items-center justify-center font-black text-xl text-riot-obsidian shadow-lg group-hover:shadow-logo-blue/20 transition-all">
                E
            </div>

            {/* Bottom Swooshes */}
            <svg viewBox="0 0 100 100" className="absolute -bottom-2 -left-2 w-8 h-8 opacity-80 group-hover:scale-110 transition-transform duration-500 rotate-180">
                <path d="M10,50 Q40,10 90,40" fill="none" stroke="var(--color-logo-blue)" strokeWidth="8" strokeLinecap="round" />
                <path d="M20,60 Q50,20 80,50" fill="none" stroke="var(--color-logo-yellow)" strokeWidth="8" strokeLinecap="round" />
            </svg>
        </div>
        <div className="flex flex-col leading-none">
            <span className="text-lg font-black tracking-tighter text-white">
                EDU <span className="text-logo-yellow">PLUS</span>
            </span>
            <span className="text-[10px] font-serif italic text-logo-blue tracking-widest pl-1">
                Academy
            </span>
        </div>
    </div>
);

const Navbar = ({ onJoinPortal }: { onJoinPortal: () => void }) => {
    const { user, isAuthenticated, logout } = useAuth();
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    const getDashboardPath = () => {
        if (user?.role === 'ADMIN') return '/admin';
        if (user?.role === 'TRAINER') return '/trainer-dashboard';
        return '/student-dashboard';
    };

    return (
        <div className="fixed top-6 left-0 right-0 z-50 px-4">
            <nav className="max-w-7xl mx-auto bg-riot-obsidian/40 backdrop-blur-2xl border border-white/10 h-20 rounded-3xl px-6 flex items-center justify-between shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                <a href="/" className="hover:opacity-80 transition-opacity">
                    <Logo />
                </a>

                <div className="hidden md:flex items-center space-x-8">
                    {[
                        { label: 'Packs', href: '/#packs' },
                        { label: 'Cours', href: '/#courses' },
                        { label: 'Solutions', href: '/#solutions' },
                        { label: 'Mentors', href: '/#mentors' }
                    ].map((item) => (
                        <a
                            key={item.label}
                            href={item.href}
                            className="text-sm font-semibold text-slate-400 hover:text-white transition-all hover:scale-105"
                        >
                            {item.label}
                        </a>
                    ))}
                    <div className="h-6 w-[1px] bg-white/10 mx-2 " />

                    {isAuthenticated ? (
                        <div className="flex items-center gap-4">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => window.location.href = getDashboardPath()}
                                className="px-6 py-2.5 bg-gradient-to-r from-logo-blue to-blue-600 text-white font-black text-sm rounded-xl hover:shadow-logo-blue/20 transition-all shadow-lg flex items-center gap-2"
                            >
                                <LayoutDashboard size={18} />
                                Tableau de Bord
                            </motion.button>

                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setShowLogoutConfirm(true)}
                                className="w-10 h-10 border border-white/10 rounded-xl flex items-center justify-center text-slate-400 hover:text-red-400 hover:border-red-400/30 transition-all"
                                title="Déconnexion"
                            >
                                <LogOut size={18} />
                            </motion.button>
                        </div>
                    ) : (
                        <>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => window.location.href = '/signup'}
                                className="mx-4 px-6 py-2.5 bg-logo-blue border border-white/10 text-black font-black text-sm rounded-xl hover:bg-white transition-all shadow-lg "
                            >
                                S'inscrire
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={onJoinPortal}
                                className=" px-6 py-2.5 bg-logo-yellow text-black font-black text-sm rounded-xl hover:bg-white transition-all shadow-lg"
                            >
                                Connexion
                            </motion.button>
                        </>
                    )}
                </div>

                {/* Mobile Menu Button (Placeholder) */}
                <button className="md:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5">
                    <div className="w-6 h-0.5 bg-white rounded-full" />
                    <div className="w-6 h-0.5 bg-logo-yellow rounded-full" />
                    <div className="w-6 h-0.5 bg-white rounded-full" />
                </button>
            </nav>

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
                                            logout();
                                            window.location.href = '/';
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
        </div>
    );
};

export default Navbar;
