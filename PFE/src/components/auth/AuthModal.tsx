import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, ShieldQuestion, Loader2, Eye, EyeOff } from 'lucide-react';

import { useAuth } from '../../context/AuthContext';

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (user: any) => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
    const { login } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Form State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);


    const resetForm = () => {
        setEmail('');
        setPassword('');
        setShowPassword(false);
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
            await login(email, password);
            const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
            onSuccess(storedUser);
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
                        className="absolute inset-0 bg-overlay backdrop-blur-sm"
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-lg bg-card border border-divider rounded-[2.5rem] overflow-hidden shadow-2xl text-base [&_.text-xs]:text-sm [&_.text-sm]:text-base"
                    >
                        {/* Ambient Glow */}
                        <div className="absolute -top-24 -left-24 w-64 h-64 bg-logo-blue/10 blur-[80px] rounded-full pointer-events-none" />
                        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-logo-yellow/10 blur-[80px] rounded-full pointer-events-none" />

                        <div className="relative z-10 p-8 md:p-12">
                            {/* Header */}
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-3xl font-black text-heading tracking-tight">
                                        Espace Connexion
                                    </h2>
                                    <p className="text-body font-medium mt-1">
                                        Utilisez les identifiants fournis par l'administration
                                    </p>
                                </div>
                                <button
                                    onClick={handleClose}
                                    className="p-2 hover:bg-elevated rounded-full transition-colors group"
                                >
                                    <X className="w-6 h-6 text-subtle group-hover:text-heading" />
                                </button>
                            </div>

                            {/* Error Message */}

                            {error && (
                                <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-medium">
                                    {error}
                                </div>
                            )}

                            {/* Form */}
                            <form className="space-y-4" onSubmit={handleSubmit}>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-subtle pl-4">Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        autoComplete="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="email@exemple.com"
                                        required
                                        className="w-full bg-elevated border border-divider rounded-2xl px-6 py-4 text-heading placeholder:text-subtle focus:outline-none focus:border-logo-blue/50 transition-colors"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-subtle pl-4">Mot de passe</label>
                                    <div className="relative group/input">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            name="password"
                                            autoComplete="current-password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                            required
                                            className="w-full bg-elevated border border-divider rounded-2xl px-6 py-4 text-heading placeholder:text-subtle focus:outline-none focus:border-logo-blue/50 transition-colors pr-14"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-lg text-subtle hover:text-heading hover:bg-elevated transition-all"
                                        >
                                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                        </button>
                                    </div>
                                </div>

                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full py-5 rounded-2xl font-black text-xl flex items-center justify-center gap-3 mt-8 shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed bg-logo-blue text-heading shadow-logo-blue/20"
                                >

                                    {isLoading ? (
                                        <Loader2 className="w-6 h-6 animate-spin" />
                                    ) : (
                                        <>
                                            Se connecter
                                            <ArrowRight className="w-6 h-6" />
                                        </>
                                    )}
                                </motion.button>
                            </form>

                            {/* Info Message */}
                            <p className="mt-6 text-center text-subtle text-xs font-medium px-4">
                                En continuant, vous acceptez nos conditions d'utilisation et notre politique de confidentialité.
                            </p>

                            {/* Admin Bottom Question */}
                            <div className="mt-8 pt-6 border-t border-divider-soft flex flex-col items-center">
                                <div className="flex items-center gap-2 text-subtle hover:text-heading transition-colors cursor-pointer group">
                                    <ShieldQuestion className="w-4 h-4 group-hover:text-logo-yellow" />
                                    <span className="text-[11px] font-black uppercase tracking-widest">Contacter l'administration en cas de problème</span>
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
