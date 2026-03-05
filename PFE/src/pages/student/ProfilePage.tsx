import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import { motion, AnimatePresence } from 'framer-motion';

const ProfilePage: React.FC = () => {
    const { user, refreshUser } = useAuth();
    const [fullName, setFullName] = useState(user?.fullName || '');
    const [email, setEmail] = useState(user?.email || '');
    const [levelId, setLevelId] = useState<number | string>(user?.levelId || '');
    const [availableLevels, setAvailableLevels] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchLevels = async () => {
            try {
                const response = await api.get('/classes');
                setAvailableLevels(response.data.data);
            } catch (err) {
                console.error("Failed to fetch levels", err);
            }
        };
        fetchLevels();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(false);

        try {
            const response = await api.patch('/users/profile', {
                fullName,
                email,
                levelId: levelId === '' ? null : Number(levelId)
            });

            if (response.data.status === 'success') {
                await refreshUser();
                setSuccess(true);
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Une erreur est survenue');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="relative p-8 rounded-[2.5rem] bg-gradient-to-br from-logo-blue/20 to-transparent border border-white/10 overflow-hidden">
                <div className="relative z-10 flex items-center gap-6">
                    <div className={`w-20 h-20 rounded-3xl flex items-center justify-center font-black text-3xl ${user?.role === 'STUDENT' ? 'bg-logo-blue' : 'bg-logo-yellow text-black'}`}>
                        {user?.fullName.charAt(0)}
                    </div>
                    <div>
                        <h2 className="text-3xl font-black mb-1">Mon Profil</h2>
                        <p className="text-slate-400 font-medium uppercase tracking-widest text-[10px]">
                            {user?.role === 'STUDENT' ? 'Étudiant' : 'Formateur'}
                        </p>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Nom Complet</label>
                        <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-medium focus:outline-none focus:border-logo-blue/50 transition-all"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-medium focus:outline-none focus:border-logo-blue/50 transition-all"
                            required
                        />
                    </div>
                </div>

                <div className="space-y-6">
                    {/* Conditionally show level or language test results */}
                    {user?.studentGoal === 'LANGUAGES' ? (
                        <div className="space-y-4">
                            <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Mes Niveaux Linguistiques</label>
                            {user?.testResults && user.testResults.length > 0 ? (
                                <div className="space-y-3">
                                    {user.testResults.map((result, idx) => {
                                        const langNames: Record<string, string> = {
                                            'FRENCH': 'Français', 'ENGLISH': 'Anglais', 'ITALIAN': 'Italien',
                                            'SPANISH': 'Espagnol', 'GERMAN': 'Allemand'
                                        };
                                        const levelLabels: Record<string, string> = {
                                            'BEGINNER': 'Débutant (A1/A2)', 'INTERMEDIATE': 'Intermédiaire (B1/B2)',
                                            'ADVANCED': 'Avancé (C1/C2)'
                                        };
                                        const levelColors: Record<string, string> = {
                                            'BEGINNER': 'bg-blue-500/20 border-blue-500/30 text-blue-400',
                                            'INTERMEDIATE': 'bg-amber-500/20 border-amber-500/30 text-amber-400',
                                            'ADVANCED': 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
                                        };
                                        return (
                                            <div key={idx} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-lg">{result.language === 'FRENCH' ? '🇫🇷' : result.language === 'ENGLISH' ? '🇬🇧' : result.language === 'ITALIAN' ? '🇮🇹' : result.language === 'SPANISH' ? '🇪🇸' : '🇩🇪'}</span>
                                                    <span className="text-sm font-bold text-white">{langNames[result.language] || result.language}</span>
                                                </div>
                                                <span className={`text-xs font-black uppercase tracking-wider px-3 py-1.5 rounded-xl border ${levelColors[result.assignedLevel] || 'bg-white/10 border-white/20 text-slate-400'}`}>
                                                    {levelLabels[result.assignedLevel] || result.assignedLevel}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-slate-500 text-sm text-center font-medium">
                                    Passez le test de placement pour découvrir votre niveau.
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Mon Niveau</label>
                            <div className="relative">
                                <select
                                    value={levelId}
                                    disabled={user?.role === 'STUDENT'}
                                    onChange={(e) => setLevelId(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-medium focus:outline-none focus:border-logo-blue/50 transition-all appearance-none disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <option value="" className="text-black">Aucun niveau</option>
                                    {availableLevels.map((lvl) => (
                                        <option key={lvl.id} value={lvl.id} className="text-black">
                                            {lvl.name} ({lvl.category})
                                        </option>
                                    ))}
                                </select>
                                {user?.role === 'STUDENT' && (
                                    <div className="absolute right-6 top-1/2 -translate-y-1/2 p-1 bg-white/10 rounded-lg text-[8px] font-black uppercase tracking-widest text-slate-400">
                                        Verrouillé
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="pt-6">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 rounded-2xl bg-logo-blue hover:bg-logo-blue/80 text-white font-black uppercase tracking-widest text-sm transition-all shadow-lg shadow-logo-blue/20 disabled:opacity-50"
                        >
                            {loading ? 'Enregistrement...' : 'Mettre à jour mon profil'}
                        </button>
                    </div>

                    <AnimatePresence>
                        {success && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="p-4 rounded-2xl bg-green-500/20 border border-green-500/30 text-green-400 text-sm text-center font-bold"
                            >
                                Profil mis à jour avec succès !
                            </motion.div>
                        )}
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="p-4 rounded-2xl bg-red-500/20 border border-red-500/30 text-red-400 text-sm text-center font-bold"
                            >
                                {error}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </form>
        </div>
    );
};

export default ProfilePage;
