import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    User,
    Mail,
    Lock,
    ArrowRight,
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
        levelId: number | null;
        selectedPacks: { packId: number, type: 'INDIVIDUAL' | 'GROUP' }[];
        studentGoal: 'ACADEMIC' | 'LANGUAGES' | 'BOTH';
    }) => {
        setLoading(true);
        setError(null);

        try {
            await register(
                email,
                password,
                fullName,
                'STUDENT',
                selection.levelId ?? undefined,
                selection.selectedPacks,
                phone,
                address,
                selection.studentGoal
            );

            setStep('SUCCESS');
        } catch (err: any) {
            setError(err.response?.data?.message || 'L\'inscription a échoué. Veuillez réessayer.');
            setStep('INFO');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-riot-obsidian flex flex-col items-center py-12 md:py-24 p-6 relative">
            {/* Ambient Background Lights */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                <div className="absolute -top-48 -left-48 w-[40rem] h-[40rem] bg-logo-blue/10 blur-[150px] rounded-full animate-pulse" />
                <div className="absolute -bottom-48 -right-48 w-[40rem] h-[40rem] bg-logo-yellow/5 blur-[150px] rounded-full animate-pulse" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`w-full z-10 mx-auto transition-all duration-700 ${step === 'PACK' ? 'max-w-7xl' : 'max-w-2xl'}`}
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
                                        <User className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-logo-blue" />
                                        <input
                                            type="text"
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-16 pr-6 text-white placeholder:text-slate-600 focus:outline-none focus:border-logo-blue/50 transition-all font-medium"
                                            placeholder="John Doe"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">Email</label>
                                        <div className="relative">
                                            <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-logo-blue" />
                                            <input
                                                type="email"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-16 pr-6 text-white placeholder:text-slate-600 focus:outline-none focus:border-logo-blue/50 transition-all font-medium"
                                                placeholder="john@example.com"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">Téléphone</label>
                                        <div className="relative">
                                            <Phone className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-logo-blue" />
                                            <input
                                                type="tel"
                                                value={phone}
                                                onChange={(e) => setPhone(e.target.value)}
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-16 pr-6 text-white placeholder:text-slate-600 focus:outline-none focus:border-logo-blue/50 transition-all font-medium"
                                                placeholder="+216 22 123 456"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">Adresse</label>
                                    <div className="relative">
                                        <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-logo-blue" />
                                        <input
                                            type="text"
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-16 pr-6 text-white placeholder:text-slate-600 focus:outline-none focus:border-logo-blue/50 transition-all font-medium"
                                            placeholder="Tunis, Tunisie"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">Mot de passe</label>
                                        <div className="relative">
                                            <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-logo-blue" />
                                            <input
                                                type="password"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-16 pr-6 text-white placeholder:text-slate-600 focus:outline-none focus:border-logo-blue/50 transition-all font-medium"
                                                placeholder="••••••••"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">Confirmer</label>
                                        <div className="relative">
                                            <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-logo-blue" />
                                            <input
                                                type="password"
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-16 pr-6 text-white placeholder:text-slate-600 focus:outline-none focus:border-logo-blue/50 transition-all font-medium"
                                                placeholder="••••••••"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="p-4 rounded-2xl bg-riot-red/10 border border-riot-red/20 flex items-center gap-3 text-riot-red text-sm font-bold"
                                    >
                                        <AlertCircle className="w-5 h-5" />
                                        {error}
                                    </motion.div>
                                )}

                                <button
                                    type="submit"
                                    className="w-full bg-logo-blue text-white rounded-2xl py-5 font-black text-xl hover:bg-logo-blue/80 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 group"
                                >
                                    Suivant
                                    <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                                </button>

                                <div className="text-center">
                                    <button
                                        type="button"
                                        onClick={() => navigate('/?login=true')}
                                        className="text-slate-500 hover:text-white text-xs font-black uppercase tracking-widest transition-colors"
                                    >
                                        Déjà un compte ? Se connecter
                                    </button>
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
                            className="w-full"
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
                                    Bienvenue sur EduPlus Academy. Votre parcours est maintenant initialisé. Merci de continuer votre vérification.
                                </p>
                            </div>

                            {loading && <Loader2 className="w-8 h-8 animate-spin text-logo-blue mx-auto" />}

                            <button
                                onClick={() => navigate('/student-dashboard')}
                                className="w-full py-5 rounded-2xl bg-white text-riot-obsidian font-black text-xl hover:bg-logo-blue hover:text-white transition-all duration-500"
                            >
                                Continuer votre vérification
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
};

export default SignupPage;
