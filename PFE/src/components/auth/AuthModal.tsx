import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, GraduationCap, ArrowRight, ShieldQuestion } from 'lucide-react';

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [role, setRole] = useState<'student' | 'trainer'>('student');

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-riot-obsidian/80 backdrop-blur-sm"
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-lg bg-riot-obsidian border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl"
                    >
                        {/* Ambient Glow */}
                        <div className="absolute -top-24 -left-24 w-64 h-64 bg-logo-blue/10 blur-[80px] rounded-full pointer-events-none" />
                        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-logo-yellow/10 blur-[80px] rounded-full pointer-events-none" />

                        <div className="relative z-10 p-8 md:p-12">
                            {/* Header */}
                            <div className="flex justify-between items-center mb-8">
                                <div>
                                    <h2 className="text-3xl font-black text-white tracking-tight">
                                        {isLogin ? 'Bon retour !' : 'Rejoignez-nous'}
                                    </h2>
                                    <p className="text-slate-400 font-medium mt-1">
                                        {isLogin ? 'Connectez-vous à votre espace' : 'Créez votre compte EduPlus'}
                                    </p>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="p-2 hover:bg-white/5 rounded-full transition-colors group"
                                >
                                    <X className="w-6 h-6 text-slate-400 group-hover:text-white" />
                                </button>
                            </div>

                            {/* Role Selection */}
                            <div className="grid grid-cols-2 gap-4 mb-8">
                                <button
                                    onClick={() => setRole('student')}
                                    className={`relative p-4 rounded-2xl border transition-all duration-300 flex flex-col items-center gap-2 ${role === 'student'
                                            ? 'bg-logo-blue/10 border-logo-blue text-white shadow-[0_0_20px_rgba(0,174,239,0.2)]'
                                            : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'
                                        }`}
                                >
                                    <User className={`w-6 h-6 ${role === 'student' ? 'text-logo-blue' : ''}`} />
                                    <span className="text-sm font-bold">Étudiant</span>
                                </button>
                                <button
                                    onClick={() => setRole('trainer')}
                                    className={`relative p-4 rounded-2xl border transition-all duration-300 flex flex-col items-center gap-2 ${role === 'trainer'
                                            ? 'bg-logo-yellow/10 border-logo-yellow text-white shadow-[0_0_20px_rgba(255,180,0,0.2)]'
                                            : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'
                                        }`}
                                >
                                    <GraduationCap className={`w-6 h-6 ${role === 'trainer' ? 'text-logo-yellow' : ''}`} />
                                    <span className="text-sm font-bold">Formateur</span>
                                </button>
                            </div>

                            {/* Form */}
                            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                                {!isLogin && (
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-4">Nom Complet</label>
                                        <input
                                            type="text"
                                            placeholder="Jean Dupont"
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-logo-blue/50 transition-colors"
                                        />
                                    </div>
                                )}
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-4">Email</label>
                                    <input
                                        type="email"
                                        placeholder="email@exemple.com"
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-logo-blue/50 transition-colors"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-4">Mot de passe</label>
                                    <input
                                        type="password"
                                        placeholder="••••••••"
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-logo-blue/50 transition-colors"
                                    />
                                </div>

                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className={`w-full py-5 rounded-2xl font-black text-xl flex items-center justify-center gap-3 mt-8 shadow-xl transition-all duration-300 ${role === 'student' ? 'bg-logo-blue text-white shadow-logo-blue/20' : 'bg-logo-yellow text-black shadow-logo-yellow/20'
                                        }`}
                                >
                                    {isLogin ? 'Se connecter' : "S'inscrire"}
                                    <ArrowRight className="w-6 h-6" />
                                </motion.button>
                            </form>

                            {/* Toggle Signin/Signup */}
                            <p className="mt-8 text-center text-slate-400 font-medium">
                                {isLogin ? "Vous n'avez pas de compte ?" : "Vous avez déjà un compte ?"}
                                <button
                                    onClick={() => setIsLogin(!isLogin)}
                                    className={`ml-2 font-bold hover:underline transition-colors ${role === 'student' ? 'text-logo-blue' : 'text-logo-yellow'}`}
                                >
                                    {isLogin ? "S'inscrire" : "Se connecter"}
                                </button>
                            </p>

                            {/* Admin Bottom Question */}
                            <div className="mt-12 pt-8 border-t border-white/5 flex flex-col items-center">
                                <div className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors cursor-pointer group">
                                    <ShieldQuestion className="w-4 h-4 group-hover:text-logo-yellow" />
                                    <span className="text-[11px] font-black uppercase tracking-widest">Êtes-vous un administrateur ?</span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default AuthModal;
