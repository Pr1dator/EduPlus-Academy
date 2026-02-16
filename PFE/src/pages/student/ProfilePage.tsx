import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import { motion, AnimatePresence } from 'framer-motion';

const ProfilePage: React.FC = () => {
    const { user, refreshUser } = useAuth();
    const [fullName, setFullName] = useState(user?.fullName || '');
    const [email, setEmail] = useState(user?.email || '');
    const [classId, setClassId] = useState<number | string>(user?.classId || '');
    const [availableClasses, setAvailableClasses] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchClasses = async () => {
            try {
                const response = await api.get('/classes');
                setAvailableClasses(response.data.data);
            } catch (err) {
                console.error("Failed to fetch classes", err);
            }
        };
        fetchClasses();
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
                classId: classId === '' ? null : Number(classId)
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
                    <div className="space-y-2">
                        <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Ma Classe</label>
                        <div className="relative">
                            <select
                                value={classId}
                                disabled={user?.role === 'STUDENT'}
                                onChange={(e) => setClassId(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-medium focus:outline-none focus:border-logo-blue/50 transition-all appearance-none disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <option value="" className="text-black">Aucune classe</option>
                                {availableClasses.map((cls) => (
                                    <option key={cls.id} value={cls.id} className="text-black">
                                        {cls.name} ({cls.level})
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
