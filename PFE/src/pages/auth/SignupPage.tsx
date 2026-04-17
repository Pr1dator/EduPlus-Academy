import React, { useState, useMemo, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    User,
    Mail,
    Lock,
    ArrowRight,
    Loader2,
    CheckCircle2,
    Phone,
    MapPin,
    AlertCircle,
    Eye,
    EyeOff,
    ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PackSelection from './PackSelection';

// --- PERFORMANCE OPTIMIZED COMPONENTS ---

const BackgroundElements = memo(() => (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <motion.div
            animate={{
                scale: [1, 1.1, 1],
                opacity: [0.1, 0.2, 0.1],
                x: [0, 30, 0],
                y: [0, -20, 0]
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-[10%] -left-[10%] w-[60%] h-[60%] bg-logo-blue/15 blur-[100px] rounded-full will-change-transform"
        />
        <motion.div
            animate={{
                scale: [1, 1.2, 1],
                opacity: [0.08, 0.15, 0.08],
                x: [0, -30, 0],
                y: [0, 40, 0]
            }}
            transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -bottom-[10%] -right-[10%] w-[50%] h-[50%] bg-logo-yellow/10 blur-[100px] rounded-full will-change-transform"
        />
        <div
            className="absolute inset-0 opacity-[0.02]"
            style={{
                backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
                backgroundSize: '40px 40px'
            }}
        />
        <div className="absolute inset-0 opacity-[0.015] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
    </div>
));

const LogoHeader = memo(() => (
    <div className="text-center mb-16 space-y-6">
        <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center gap-3 px-6 py-2.5 rounded-full bg-card border border-divider shadow-2xl backdrop-blur-xl"
        >
            <div className="flex -space-x-1">
                <div className="w-2.5 h-2.5 rounded-full bg-logo-blue shadow-[0_0_10px_rgba(0,149,255,0.5)]" />
                <div className="w-2.5 h-2.5 rounded-full bg-logo-yellow shadow-[0_0_10px_rgba(255,183,0,0.5)]" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-body">
                Rejoindre <span className="text-heading">EduPlus</span> Academy
            </span>
        </motion.div>

        <div className="space-y-2">
            <h1 className="text-5xl md:text-7xl font-black text-heading tracking-tighter leading-none">
                Créez votre <br />
                <span className="italic text-transparent bg-clip-text bg-gradient-to-r from-logo-blue to-logo-yellow">
                    Futur Succès
                </span>
            </h1>
            <p className="text-body font-medium text-lg max-w-md mx-auto">
                L'excellence pédagogique à portée de main. Commencez votre aventure aujourd'hui.
            </p>
        </div>
    </div>
));

const StepIndicator = memo(({ step }: { step: string }) => (
    <div className="flex items-center justify-center gap-4 pt-4 mb-2">
        {[
            { id: 'INFO', label: 'Profil' },
            { id: 'PACK', label: 'Offre' },
            { id: 'SUCCESS', label: 'Terminé' }
        ].map((s, idx) => {
            const isActive = step === s.id;
            const isCompleted = (step === 'PACK' && s.id === 'INFO') || (step === 'SUCCESS');

            return (
                <React.Fragment key={s.id}>
                    <div className="flex flex-col items-center gap-2">
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border transition-all duration-500 ${isActive
                            ? 'bg-gradient-to-br from-logo-blue to-logo-blue-dark border-logo-blue text-heading shadow-[0_0_20px_rgba(0,149,255,0.3)]'
                            : isCompleted
                                ? 'bg-logo-yellow border-logo-yellow text-black shadow-[0_0_20px_rgba(255,183,0,0.3)] scale-90'
                                : 'bg-elevated border-divider text-subtle scale-90'
                            }`}>
                            {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <span className="text-xs font-black">{idx + 1}</span>}
                        </div>
                    </div>
                    {idx < 2 && (
                        <div className={`w-12 h-px transition-all duration-1000 ${isCompleted ? 'bg-logo-yellow/50' : 'bg-divider'}`} />
                    )}
                </React.Fragment>
            );
        })}
    </div>
));

const SuccessStep = memo(({ fullName, loading, navigate }: { fullName: string, loading: boolean, navigate: any }) => (
    <motion.div
        key="success"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-xl mx-auto text-center space-y-10 py-12"
    >
        <div className="relative mx-auto w-40 h-40">
            <motion.div
                animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute inset-0 rounded-full bg-logo-blue blur-[30px] preserve-3d will-change-transform"
            />
            <div className="relative w-40 h-40 rounded-full bg-card border border-divider flex items-center justify-center backdrop-blur-3xl shadow-2xl">
                <motion.div
                    initial={{ scale: 0, rotate: -45 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', damping: 15, stiffness: 200, delay: 0.2 }}
                    className="w-24 h-24 rounded-[2rem] bg-gradient-to-br from-logo-blue to-logo-blue-dark flex items-center justify-center shadow-2xl shadow-logo-blue/40"
                >
                    <CheckCircle2 className="w-12 h-12 text-heading" />
                </motion.div>
            </div>
        </div>

        <div className="space-y-4">
            <h2 className="text-5xl font-black text-heading tracking-tight">Bienvenue, <span className="text-logo-blue">{fullName.split(' ')[0]}</span> !</h2>
            <p className="text-body font-medium text-lg leading-relaxed max-w-sm mx-auto">
                Votre compte EDU PLUS est maintenant actif. Préparez-vous à une expérience d'apprentissage unique.
            </p>
        </div>

        <div className="pt-6">
            <button
                onClick={() => navigate('/student-dashboard')}
                disabled={loading}
                className="group relative w-full h-20 bg-white text-black rounded-[2rem] font-black text-xl overflow-hidden hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl shadow-white/5"
            >
                {loading ? (
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-logo-blue" />
                ) : (
                    <div className="flex items-center justify-center gap-3">
                        Continuer votre vérification
                        <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center group-hover:bg-logo-blue group-hover:text-heading transition-colors duration-500">
                            <ArrowRight className="w-5 h-5" />
                        </div>
                    </div>
                )}
            </button>
            <p className="mt-6 text-[10px] font-black uppercase tracking-[0.3em] text-subtle">
                Vérification de sécurité en cours...
            </p>
        </div>
    </motion.div>
));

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
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Password strength rules
    const passwordRules = useMemo(() => [
        { label: 'Min. 8 caractères', test: (p: string) => p.length >= 8 },
        { label: 'Une majuscule (A-Z)', test: (p: string) => /[A-Z]/.test(p) },
        { label: 'Une minuscule (a-z)', test: (p: string) => /[a-z]/.test(p) },
        { label: 'Un chiffre (0-9)', test: (p: string) => /[0-9]/.test(p) },
        { label: 'Un caractère spécial (!@#$...)', test: (p: string) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(p) },
    ], []);

    const allPasswordRulesMet = password.length > 0 && passwordRules.every(r => r.test(password));
    const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const tunisianCities = [
        'Tunis', 'Ariana', 'Ben Arous', 'La Manouba', 'Nabeul', 'Zaghouan',
        'Bizerte', 'Béja', 'Jendouba', 'Le Kef', 'Siliana', 'Sousse',
        'Monastir', 'Mahdia', 'Sfax', 'Kairouan', 'Kasserine', 'Sidi Bouzid',
        'Gabès', 'Médenine', 'Tataouine', 'Gafsa', 'Tozeur', 'Kébili'
    ];

    const handleInfoSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (!fullName || !email || !password || !confirmPassword || !phone || !address) {
            setError('Veuillez remplir tous les champs obligatoires.');
            return;
        }
        if (!isValidEmail) {
            setError('Veuillez entrer une adresse email valide.');
            return;
        }
        if (!allPasswordRulesMet) {
            setError('Le mot de passe ne respecte pas tous les critères de sécurité.');
            return;
        }
        if (!passwordsMatch) {
            setError('Les mots de passe ne correspondent pas.');
            return;
        }
        setStep('PACK');
    };

    const handlePackComplete = async (selection: {
        levelId: number | null;
        selectedPacks: { packId: number, type: 'INDIVIDUAL' | 'GROUP' }[];
        studentGoal: 'ACADEMIC' | 'LANGUAGES';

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
        <div className="min-h-screen bg-riot-obsidian flex flex-col items-center py-12 md:py-20 p-6 relative overflow-hidden">
            <BackgroundElements />

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className={`w-full z-10 mx-auto transition-all duration-700 ${step === 'PACK' ? 'max-w-7xl' : 'max-w-xl'}`}
            >
                <LogoHeader />
                <StepIndicator step={step} />

                <AnimatePresence mode="wait">
                    {step === 'INFO' && (
                        <motion.div
                            key="info-form"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="relative group"
                        >
                            {/* Subtler Card Glow */}
                            <div className="absolute -inset-1 bg-gradient-to-r from-logo-blue/10 to-logo-yellow/5 rounded-[3rem] blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-1000" />

                            <div className="relative bg-card border border-divider rounded-[2.5rem] p-8 md:p-12 shadow-2xl backdrop-blur-3xl overflow-hidden [backface-visibility:hidden] [transform:translateZ(0)]">
                                <form onSubmit={handleInfoSubmit} className="space-y-7">
                                    {/* Full Name */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-subtle ml-2">Votre Identité</label>
                                        <div className="group/input relative">
                                            <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                                                <User className="w-5 h-5 text-subtle group-focus-within/input:text-logo-blue transition-colors" />
                                            </div>
                                            <input
                                                type="text"
                                                name="name"
                                                autocomplete="name"
                                                value={fullName}
                                                onChange={(e) => setFullName(e.target.value)}
                                                className="w-full bg-elevated border border-divider rounded-2xl py-5 pl-16 pr-6 text-heading placeholder:text-subtle focus:outline-none focus:border-logo-blue/40 focus:bg-card-hover transition-all font-bold text-sm"
                                                placeholder="ex: Ahmed Mansour"
                                            />
                                        </div>
                                    </div>

                                    {/* Email & Phone Row */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-subtle ml-2">Email personnel</label>
                                            <div className="group/input relative">
                                                <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                                                    <Mail className="w-5 h-5 text-subtle group-focus-within/input:text-logo-blue transition-colors" />
                                                </div>
                                                <input
                                                    type="email"
                                                    name="email"
                                                    autocomplete="email"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    className={`w-full bg-elevated border rounded-2xl py-5 pl-16 pr-6 text-heading placeholder:text-subtle focus:outline-none focus:bg-card-hover transition-all font-bold text-sm ${email ? (isValidEmail ? 'border-emerald-500/40' : 'border-red-500/40') : 'border-divider focus:border-logo-blue/40'}`}
                                                    placeholder="nom@email.com"
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-subtle ml-2">Téléphone</label>
                                            <div className="group/input relative">
                                                <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                                                    <Phone className="w-5 h-5 text-subtle group-focus-within/input:text-logo-yellow transition-colors" />
                                                </div>
                                                <input
                                                    type="tel"
                                                    name="phone"
                                                    autocomplete="tel"
                                                    value={phone}
                                                    onChange={(e) => setPhone(e.target.value)}
                                                    className="w-full bg-elevated border border-divider rounded-2xl py-5 pl-16 pr-6 text-heading placeholder:text-subtle focus:outline-none focus:border-logo-yellow/40 focus:bg-card-hover transition-all font-bold text-sm"
                                                    placeholder="+216 -- --- ---"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Address */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-subtle ml-2">Ville / Adresse</label>
                                        <div className="group/input relative">
                                            <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                                                <MapPin className="w-5 h-5 text-subtle group-focus-within/input:text-logo-blue transition-colors" />
                                            </div>
                                            <input
                                                type="text"
                                                name="address"
                                                autocomplete="street-address"
                                                list="tunisian-cities"
                                                value={address}
                                                onChange={(e) => setAddress(e.target.value)}
                                                className="w-full bg-elevated border border-divider rounded-2xl py-5 pl-16 pr-6 text-heading placeholder:text-subtle focus:outline-none focus:border-logo-blue/30 focus:bg-card-hover transition-all font-bold text-sm"
                                                placeholder="ex: Mahdia, Tunisie"
                                            />
                                            <datalist id="tunisian-cities">
                                                {tunisianCities.map(city => (
                                                    <option key={city} value={city} />
                                                ))}
                                            </datalist>
                                        </div>
                                    </div>

                                    {/* Passwords Row */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-subtle ml-2">Mot de passe</label>
                                            <div className="group/input relative">
                                                <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                                                    <Lock className="w-5 h-5 text-subtle group-focus-within/input:text-logo-blue transition-colors" />
                                                </div>
                                                <input
                                                    type={showPassword ? "text" : "password"}
                                                    name="password"
                                                    autocomplete="new-password"
                                                    value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                    className={`w-full bg-elevated border rounded-2xl py-5 pl-16 pr-14 text-heading placeholder:text-subtle focus:outline-none focus:bg-card-hover transition-all font-bold text-sm ${password && allPasswordRulesMet ? 'border-emerald-500/40' : 'border-divider focus:border-logo-blue/30'}`}
                                                    placeholder="Mot de passe"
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

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-subtle ml-2">Confirmer mot de passe</label>
                                            <div className="group/input relative">
                                                <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                                                    <Lock className={`w-5 h-5 transition-colors ${confirmPassword && passwordsMatch ? 'text-emerald-500' : 'text-subtle group-focus-within/input:text-logo-blue'}`} />
                                                </div>
                                                <input
                                                    type={showConfirmPassword ? "text" : "password"}
                                                    name="confirm-password"
                                                    autocomplete="new-password"
                                                    value={confirmPassword}
                                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                                    className={`w-full bg-elevated border rounded-2xl py-5 pl-16 pr-14 text-heading placeholder:text-subtle focus:outline-none focus:bg-card-hover transition-all font-bold text-sm ${confirmPassword ? (passwordsMatch ? 'border-emerald-500/40' : 'border-red-500/40') : 'border-divider focus:border-logo-blue/30'}`}
                                                    placeholder="Confirmer le mot de passe"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-lg text-subtle hover:text-heading hover:bg-elevated transition-all"
                                                >
                                                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                                </button>
                                            </div>
                                            {confirmPassword && !passwordsMatch && (
                                                <p className="text-xs font-bold text-red-400 ml-2 mt-1">Les mots de passe ne correspondent pas</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Password Strength Indicators */}
                                    {password.length > 0 && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            className="p-4 rounded-2xl bg-elevated border border-divider space-y-2"
                                        >
                                            <div className="flex items-center gap-2 mb-3">
                                                <ShieldCheck className={`w-4 h-4 ${allPasswordRulesMet ? 'text-emerald-500' : 'text-subtle'}`} />
                                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-subtle">Sécurité du mot de passe</span>
                                            </div>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                                {passwordRules.map((rule, idx) => {
                                                    const passed = rule.test(password);
                                                    return (
                                                        <div key={idx} className="flex items-center gap-2">
                                                            <div className={`w-4 h-4 rounded-full flex items-center justify-center transition-all duration-300 ${passed ? 'bg-emerald-500/20' : 'bg-red-500/10'}`}>
                                                                {passed
                                                                    ? <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                                                                    : <div className="w-1.5 h-1.5 rounded-full bg-red-500/50" />
                                                                }
                                                            </div>
                                                            <span className={`text-xs font-bold transition-colors ${passed ? 'text-emerald-400' : 'text-subtle'}`}>{rule.label}</span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </motion.div>
                                    )}

                                    {error && (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 text-red-400 text-xs font-black uppercase tracking-wider"
                                        >
                                            <AlertCircle className="w-5 h-5" />
                                            {error}
                                        </motion.div>
                                    )}

                                    <div className="flex flex-col gap-6 pt-2">
                                        <button
                                            type="submit"
                                            className="group/btn relative w-full overflow-hidden rounded-2xl border border-divider p-[1px] shadow-2xl transition-all active:scale-[0.98]"
                                        >
                                            <div className="absolute inset-0 bg-gradient-to-r from-logo-blue via-blue-400 to-logo-blue opacity-50 blur-sm group-hover/btn:opacity-100 transition-opacity duration-500" />
                                            <div className="relative flex h-16 items-center justify-center gap-3 rounded-[0.9rem] bg-card px-10 text-heading font-black text-lg uppercase tracking-widest group-hover/btn:bg-transparent group-hover/btn:text-heading transition-all duration-300">
                                                Espace Suivant
                                                <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1.5 transition-transform duration-300" />
                                            </div>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => navigate('/?login=true')}
                                            className="text-body hover:text-heading text-[10px] font-black uppercase tracking-[0.3em] transition-all flex items-center justify-center gap-2"
                                        >
                                            Déjà un compte ? <span className="text-logo-blue">Se connecter</span>
                                        </button>
                                    </div>
                                </form>
                            </div>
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
                        <SuccessStep fullName={fullName} loading={loading} navigate={navigate} />
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
};

export default SignupPage;
