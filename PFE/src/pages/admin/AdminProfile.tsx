import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User,
    Mail,
    Phone,
    ShieldCheck,
    Upload,
    Save,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Sun,
    Moon
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const AdminProfile: React.FC = () => {
    const { user, refreshUser } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [fullName, setFullName] = useState(user?.fullName || '');
    const [email, setEmail] = useState(user?.email || '');
    const [phone, setPhone] = useState(user?.phone || '');
    const [avatar, setAvatar] = useState<string | null>(user?.avatar || null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatar(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(false);

        try {
            const response = await api.patch('/users/profile', {
                fullName,
                email,
                phone,
                avatar
            });

            if (response.data.status === 'success') {
                await refreshUser();
                setSuccess(true);
                setTimeout(() => setSuccess(false), 3000);
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Une erreur est survenue lors de la mise à jour.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto space-y-10 pb-20">
            {/* Header Section */}
            <div className="relative p-10 rounded-[3rem] bg-white/5 border border-white/10 overflow-hidden group">
                <div className="absolute top-0 right-0 w-96 h-96 bg-logo-yellow/10 blur-[100px] rounded-full -mr-32 -mt-32 group-hover:bg-logo-yellow/15 transition-all duration-700" />

                <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                    <div
                        className="relative group/avatar cursor-pointer"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <input
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            accept="image/*"
                            onChange={handleFileChange}
                        />
                        <div className="w-32 h-32 rounded-[2.5rem] bg-gradient-to-br from-logo-yellow to-logo-yellow/50 flex items-center justify-center font-black text-black text-5xl shadow-2xl shadow-logo-yellow/20 border-4 border-white/10 overflow-hidden relative">
                            {avatar ? (
                                <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                user?.fullName?.charAt(0) || 'A'
                            )}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex items-center justify-center">
                                <Upload size={32} className="text-white" />
                            </div>
                        </div>
                    </div>

                    <div className="text-center md:text-left flex-1">
                        <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                            <h2 className="text-4xl font-black text-white tracking-tighter">Profil Administrateur</h2>
                            <ShieldCheck className="text-logo-yellow w-8 h-8" />
                        </div>
                        <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-xs">
                            Centre de Contrôle & Sécurité
                        </p>
                    </div>

                    {/* Desktop Theme Switcher */}
                    <div className="hidden lg:block min-w-[240px] bg-white/5 border border-white/10 rounded-3xl p-6 transition-all hover:bg-white/10">
                        <div className="flex items-center gap-3 mb-4">
                            {theme === 'dark' ? <Moon size={16} className="text-logo-yellow" /> : <Sun size={16} className="text-logo-yellow" />}
                            <span className="text-[10px] font-black uppercase tracking-widest text-white">Affichage</span>
                        </div>
                        <div className="flex p-1 bg-black/20 rounded-xl border border-white/5">
                            <button
                                type="button"
                                onClick={() => theme !== 'light' && toggleTheme()}
                                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${theme === 'light' ? 'bg-logo-yellow text-black shadow-lg' : 'text-slate-500 hover:text-white'}`}
                            >
                                <Sun size={12} />
                                Clair
                            </button>
                            <button
                                type="button"
                                onClick={() => theme !== 'dark' && toggleTheme()}
                                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${theme === 'dark' ? 'bg-white/10 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
                            >
                                <Moon size={12} />
                                Sombre
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Profile Form */}
            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-10 space-y-8">
                        <h3 className="text-xl font-black text-white flex items-center gap-3">
                            <span className="w-2 h-2 bg-logo-yellow rounded-full" />
                            Informations Personnelles
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <User size={12} className="text-logo-yellow" />
                                    Nom Complet
                                </label>
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-white font-bold focus:outline-none focus:border-logo-yellow/40 transition-all placeholder:text-white/10"
                                    placeholder="ex: Jean Dupont"
                                    required
                                />
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <Mail size={12} className="text-logo-yellow" />
                                    Email Professionnel
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-white font-bold focus:outline-none focus:border-logo-yellow/40 transition-all placeholder:text-white/10"
                                    placeholder="admin@eduplus.com"
                                    required
                                />
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <Phone size={12} className="text-logo-yellow" />
                                    Téléphone
                                </label>
                                <input
                                    type="text"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-white font-bold focus:outline-none focus:border-logo-yellow/40 transition-all placeholder:text-white/10"
                                    placeholder="+216 -- --- ---"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Account Actions */}
                <div className="space-y-8">
                    <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-10 space-y-8">
                        <h3 className="text-xl font-black text-white flex items-center gap-3">
                            <span className="w-2 h-2 bg-logo-yellow rounded-full" />
                            Validation
                        </h3>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-6 px-10 rounded-2xl bg-logo-yellow text-black font-black uppercase tracking-[0.2em] text-[11px] transition-all shadow-xl shadow-logo-yellow/10 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-4 group/submit"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={32} />
                            ) : (
                                <Save size={36} className="group-hover/submit:scale-110 transition-transform" />
                            )}
                            {loading ? 'Enregistrement...' : 'Sauvegarder les changements'}
                        </button>

                        <AnimatePresence>
                            {success && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest justify-center"
                                >
                                    <CheckCircle2 size={16} />
                                    Mise à jour réussie
                                </motion.div>
                            )}
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="flex items-center gap-3 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-black uppercase tracking-widest justify-center text-center"
                                >
                                    <AlertCircle size={16} />
                                    {error}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="bg-gradient-to-br from-white/5 to-transparent border border-white/10 rounded-[2.5rem] p-10">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-relaxed">
                            Les modifications apportées ici affecteront vos identifiants de connexion et vos informations publiques sur la plateforme.
                        </p>
                    </div>

                </div>
            </form>
        </div>
    );
};

export default AdminProfile;
