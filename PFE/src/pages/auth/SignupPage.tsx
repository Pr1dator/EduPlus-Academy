import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    User,
    Mail,
    Lock,
    ArrowRight,
    ChevronLeft,
    ShieldCheck,
    Loader2,
    CheckCircle2,
    Phone,
    MapPin,
    AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PackSelection from './PackSelection';

const SignupPage: React.FC = () => {
    const navigate = useNavigate();
    const { register } = useAuth();
    const [step, setStep] = useState<'INFO' | 'PACK' | 'SUCCESS'>('INFO');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Form State
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleInfoSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (!fullName || !email || !password || !confirmPassword || !phone || !address) {
            setError('Veuillez remplir tous les champs obligatoires.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Les mots de passe ne correspondent pas.');
            return;
        }
        setStep('PACK');
    };

    const handlePackComplete = async (selection: {
        academicLevel: string;
        customClassName?: string;
        selectedPacks: { packId: number, type: 'INDIVIDUAL' | 'GROUP' }[];
    }) => {
        setLoading(true);
        setError(null);

        try {
            await register(
                email,
                password,
                fullName,
                'STUDENT',
                selection.academicLevel,
                selection.customClassName,
                selection.selectedPacks,
                phone,
                address
            );
            setStep('SUCCESS');
        } catch (err: any) {
            setError(err.response?.data?.message || 'L\'inscription a échoué. Veuillez réessayer.');
            setStep('INFO'); // Go back to start on error
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-riot-obsidian flex flex-col items-center justify-center p-6 relative overflow-hidden">
            {/* Ambient Background Lights */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                <div className="absolute -top-48 -left-48 w-[40rem] h-[40rem] bg-logo-blue/10 blur-[150px] rounded-full animate-pulse" />
                <div className="absolute -bottom-48 -right-48 w-[40rem] h-[40rem] bg-logo-yellow/5 blur-[150px] rounded-full animate-pulse" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-5xl z-10"
            >
                {/* --- HEADER --- */}
                <div className="text-center mb-12 space-y-4">
                    <motion.div
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-white/5 border border-white/10 text-logo-blue text-xs font-black uppercase tracking-[0.3em]"
                    >
                        <ShieldCheck className="w-4 h-4" />
                        Nouveauté EduPlus Academy
                    </motion.div>
                    <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter">
                        Créez votre <span className="text-transparent bg-clip-text bg-gradient-to-r from-logo-blue to-cyan-400">Parcours Pédagogique</span>
                    </h1>
                </div>

                <AnimatePresence mode="wait">
                    {step === 'INFO' && (
                        <motion.div
                            key="info-form"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="max-w-2xl mx-auto bg-white/[0.03] border border-white/10 rounded-[3rem] p-10 md:p-14 shadow-2xl backdrop-blur-md"
                        >
                            <form onSubmit={handleInfoSubmit} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">Nom Complet</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            placeholder="Ex: Ahmed Ben Salem"
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-logo-blue transition-colors pl-14"
                                            required
                                        />
                                        <User className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">Email Académique</label>
                                    <div className="relative">
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="etudiant@eduplus.tn"
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-logo-blue transition-colors pl-14"
                                            required
                                        />
                                        <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">Téléphone</label>
                                        <div className="relative">
                                            <input
                                                type="tel"
                                                value={phone}
                                                onChange={(e) => setPhone(e.target.value)}
                                                placeholder="+216 -- --- ---"
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-logo-blue transition-colors pl-14"
                                                required
                                            />
                                            <Phone className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">Adresse</label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={address}
                                                onChange={(e) => setAddress(e.target.value)}
                                                placeholder="Sousse, Tunisie"
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-logo-blue transition-colors pl-14"
                                                required
                                            />
                                            <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">Mot de passe</label>
                                        <div className="relative">
                                            <input
                                                type="password"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                placeholder="••••••••"
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-logo-blue transition-colors pl-14"
                                                required
                                            />
                                            <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">Confirmation</label>
                                        <div className="relative">
                                            <input
                                                type="password"
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                placeholder="••••••••"
                                                className={`w-full bg-white/5 border ${password && confirmPassword && password !== confirmPassword ? 'border-red-500/50' : 'border-white/10'} rounded-2xl px-6 py-4 text-white focus:border-logo-blue transition-colors pl-14`}
                                                required
                                            />
                                            <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                                            {password && confirmPassword && password !== confirmPassword && (
                                                <AlertCircle className="absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 text-red-500" />
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {error && (
                                    <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-bold flex items-center gap-3">
                                        <CheckCircle2 className="w-4 h-4 rotate-180" />
                                        {error}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    className="w-full py-5 rounded-2xl bg-logo-blue text-white font-black text-xl shadow-xl shadow-logo-blue/20 flex items-center justify-center gap-3 group"
                                >
                                    Suivant
                                    <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                                </button>

                                <div className="text-center space-y-6 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => navigate('/')}
                                        className="text-slate-500 hover:text-white transition-colors text-[11px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2 mx-auto"
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                        Retour à l'accueil
                                    </button>

                                    <div className="pt-8 border-t border-white/5 w-full text-center">
                                        <p className="text-[13px] text-slate-500 font-black uppercase tracking-[0.2em]">
                                            DÉJÀ UN COMPTE ?
                                            <button
                                                type="button"
                                                onClick={() => navigate('/?login=true')}
                                                className="text-indigo-400 ml-2 hover:text-indigo-300 transition-colors"
                                            >
                                                SE CONNECTER
                                            </button>
                                        </p>
                                    </div>
                                </div>
                            </form>
                        </motion.div>
                    )}

                    {step === 'PACK' && (
                        <motion.div
                            key="pack-selection"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <PackSelection onComplete={handlePackComplete} onBack={() => setStep('INFO')} />
                        </motion.div>
                    )}

                    {step === 'SUCCESS' && (
                        <motion.div
                            key="success"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="max-w-md mx-auto text-center space-y-8 py-20"
                        >
                            <div className="w-32 h-32 rounded-full bg-logo-blue/20 flex items-center justify-center mx-auto mb-10 relative">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: 'spring', damping: 10, stiffness: 100 }}
                                    className="w-20 h-20 rounded-full bg-logo-blue flex items-center justify-center shadow-2xl shadow-logo-blue/50"
                                >
                                    <CheckCircle2 className="w-12 h-12 text-white" />
                                </motion.div>
                                <div className="absolute inset-0 rounded-full border border-logo-blue animate-ping opacity-20" />
                            </div>

                            <div className="space-y-4">
                                <h2 className="text-4xl font-black text-white">Compte Créé !</h2>
                                <p className="text-slate-400 font-medium leading-relaxed px-6">
                                    Bienvenue sur EduPlus Academy. Votre parcours est maintenant initialisé. Redirection vers votre tableau de bord...
                                </p>
                            </div>

                            {loading && <Loader2 className="w-8 h-8 animate-spin text-logo-blue mx-auto" />}

                            <button
                                onClick={() => navigate('/student-dashboard')}
                                className="w-full py-5 rounded-2xl bg-white text-riot-obsidian font-black text-xl hover:bg-logo-blue hover:text-white transition-all duration-500"
                            >
                                Accéder au Dashboard
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
};

export default SignupPage;
