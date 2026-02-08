import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, GraduationCap, ArrowRight, ShieldQuestion, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (role: 'STUDENT' | 'TRAINER' | 'ADMIN') => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
    const { login, register } = useAuth();
    const [isLoginMode, setIsLoginMode] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Form State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [role, setRole] = useState<'STUDENT' | 'TRAINER'>('STUDENT');

    const resetForm = () => {
        setEmail('');
        setPassword('');
        setFullName('');
        setRole('STUDENT');
        setError(null);
        setIsLoading(false);
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            if (isLoginMode) {
                await login(email, password);
                // Note: role is determined by the backend for login. 
                // We might need to fetch the user from context after login to know the role for redirection,
                // but login() in context updates state asynchronously. 
                // However, our API login response returns the user. 
                // Ideally, useAuth.login should return the user or we read it from the resolved promise if we modify Context.
                // For now, let's assume successful login -> close modal. 
                // The parent App component can listen to user state changes, OR we pass the user role here if we modified login to return it.
                // Let's rely on the updated user state in App.tsx or just default to student for now? 
                // NO, we need the role for redirection.
                // Let's assume the user is "Student" for redirection or check localStorage immediately (hacky but works)
                // Better: Modify login/register in context to return the User object.
                // For this iteration, I'll read from localStorage since Context updates state.
                const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
                onSuccess(storedUser.role || 'STUDENT');
            } else {
                await register(email, password, fullName, role);
                onSuccess(role);
            }
            handleClose();
        } catch (err: any) {
            console.error(err);
            if (err.response && err.response.data && err.response.data.message) {
                setError(err.response.data.message);
            } else {
                setError('Une erreur est survenue. Veuillez réessayer.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={handleClose}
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
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-3xl font-black text-white tracking-tight">
                                        {isLoginMode ? 'Bon retour !' : 'Rejoignez-nous !'}
                                    </h2>
                                    <p className="text-slate-400 font-medium mt-1">
                                        {isLoginMode ? 'Connectez-vous à votre espace' : 'Créez votre compte EduPlus'}
                                    </p>
                                </div>
                                <button
                                    onClick={handleClose}
                                    className="p-2 hover:bg-white/5 rounded-full transition-colors group"
                                >
                                    <X className="w-6 h-6 text-slate-400 group-hover:text-white" />
                                </button>
                            </div>

                            {/* Error Message */}
                            {error && (
                                <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-medium">
                                    {error}
                                </div>
                            )}

                            {/* Role Selection (Only for Register) */}
                            {!isLoginMode && (
                                <div className="grid grid-cols-2 gap-4 mb-8">
                                    <button
                                        onClick={() => setRole('STUDENT')}
                                        type="button"
                                        className={`relative p-4 rounded-2xl border transition-all duration-300 flex flex-col items-center gap-2 ${role === 'STUDENT'
                                            ? 'bg-logo-blue/10 border-logo-blue text-white shadow-[0_0_20px_rgba(0,174,239,0.2)]'
                                            : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'
                                            }`}
                                    >
                                        <User className={`w-6 h-6 ${role === 'STUDENT' ? 'text-logo-blue' : ''}`} />
                                        <span className="text-sm font-bold">Étudiant</span>
                                    </button>
                                    <button
                                        onClick={() => setRole('TRAINER')}
                                        type="button"
                                        className={`relative p-4 rounded-2xl border transition-all duration-300 flex flex-col items-center gap-2 ${role === 'TRAINER'
                                            ? 'bg-logo-yellow/10 border-logo-yellow text-white shadow-[0_0_20px_rgba(255,180,0,0.2)]'
                                            : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'
                                            }`}
                                    >
                                        <GraduationCap className={`w-6 h-6 ${role === 'TRAINER' ? 'text-logo-yellow' : ''}`} />
                                        <span className="text-sm font-bold">Formateur</span>
                                    </button>
                                </div>
                            )}

                            {/* Form */}
                            <form className="space-y-4" onSubmit={handleSubmit}>
                                {!isLoginMode && (
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-4">Nom complet</label>
                                        <input
                                            type="text"
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            placeholder="John Doe"
                                            required={!isLoginMode}
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-logo-blue/50 transition-colors"
                                        />
                                    </div>
                                )}
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-4">Email</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="email@exemple.com"
                                        required
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-logo-blue/50 transition-colors"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-4">Mot de passe</label>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        required
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-logo-blue/50 transition-colors"
                                    />
                                </div>

                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    type="submit"
                                    disabled={isLoading}
                                    className={`w-full py-5 rounded-2xl font-black text-xl flex items-center justify-center gap-3 mt-8 shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${(!isLoginMode && role === 'TRAINER') ? 'bg-logo-yellow text-black shadow-logo-yellow/20' : 'bg-logo-blue text-white shadow-logo-blue/20'
                                        }`}
                                >
                                    {isLoading ? (
                                        <Loader2 className="w-6 h-6 animate-spin" />
                                    ) : (
                                        <>
                                            {isLoginMode ? 'Se connecter' : "S'inscrire"}
                                            <ArrowRight className="w-6 h-6" />
                                        </>
                                    )}
                                </motion.button>
                            </form>

                            {/* Toggle Mode */}
                            <div className="mt-6 text-center">
                                <button
                                    onClick={() => {
                                        setIsLoginMode(!isLoginMode);
                                        setError(null);
                                    }}
                                    className="text-sm font-bold text-slate-400 hover:text-white transition-colors"
                                >
                                    {isLoginMode ? "Je n'ai pas de compte ? S'inscrire" : "J'ai déjà un compte ? Se connecter"}
                                </button>
                            </div>

                            {/* Info Message */}
                            <p className="mt-6 text-center text-slate-500 text-xs font-medium px-4">
                                En continuant, vous acceptez nos conditions d'utilisation et notre politique de confidentialité.
                            </p>

                            {/* Admin Bottom Question */}
                            <div className="mt-8 pt-6 border-t border-white/5 flex flex-col items-center">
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
