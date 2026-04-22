import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../lib/api';
import { getImageUrl } from '../../../lib/utils';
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
    Lock,
    Eye,
    EyeOff,
    Edit3,
    Camera
} from 'lucide-react';

const AdminProfile: React.FC = () => {
    const { user, refreshUser } = useAuth();

    // Form State
    const [fullName, setFullName] = useState(user?.fullName || '');
    const [email, setEmail] = useState(user?.email || '');
    const [phone, setPhone] = useState(user?.phone || '');
    const [bio, setBio] = useState(user?.bio || '');
    const [avatar, setAvatar] = useState<string | null>(user?.avatar || null);

    // Security State
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [showPasswords, setShowPasswords] = useState(false);

    // Status State
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

    // Sync form with context user when it changes
    useEffect(() => {
        if (user) {
            setFullName(user.fullName || '');
            setEmail(user.email || '');
            setPhone(user.phone || '');
            setBio(user.bio || '');
            setAvatar(user.avatar || null);
        }
    }, [user]);

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await api.post('/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            const newAvatarUrl = response.data.data.url;
            setAvatar(newAvatarUrl);

            // Auto-update profile with new avatar
            await api.patch('/users/profile', { avatar: newAvatarUrl });
            await refreshUser();
            setSuccess('Photo de profil mise à jour !');
        } catch (err: any) {
            setError('Échec de l\'importation de l\'image.');
        } finally {
            setUploading(false);
            setTimeout(() => setSuccess(null), 3000);
        }
    };

    const handleGeneralSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(null);

        try {
            await api.patch('/users/profile', {
                fullName,
                email,
                phone,
                bio
            });
            await refreshUser();
            setSuccess('Profil mis à jour avec succès');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Une erreur est survenue.');
        } finally {
            setLoading(false);
            setTimeout(() => setSuccess(null), 3000);
        }
    };

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword === '') {
            setError('Le nouveau mot de passe ne peut pas être vide.');
            return;
        }

        setLoading(true);
        setError(null);
        setSuccess(null);

        try {
            await api.post('/users/change-password', {
                currentPassword,
                newPassword
            });
            setSuccess('Mot de passe mis à jour avec succès');
            setCurrentPassword('');
            setNewPassword('');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Échec du changement de mot de passe.');
        } finally {
            setLoading(false);
            setTimeout(() => setSuccess(null), 3000);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-10 pb-20">
            {/* Header Section */}
            <div className="relative p-10 rounded-[3.5rem] bg-card border border-divider overflow-hidden group">
                <div className="absolute top-0 right-0 w-96 h-96 bg-logo-yellow/10 blur-[100px] rounded-full -mr-32 -mt-32 group-hover:bg-logo-yellow/15 transition-all duration-700" />

                <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
                    <div className="relative group/avatar cursor-pointer">
                        <div
                            className="w-40 h-40 rounded-[3rem] bg-gradient-to-br from-logo-yellow to-yellow-600 flex items-center justify-center font-black text-black text-6xl shadow-2xl shadow-logo-yellow/20 border-4 border-divider overflow-hidden relative transition-transform duration-500 group-hover/avatar:scale-[1.02]"
                        >
                            {avatar ? (
                                <img src={getImageUrl(avatar)} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <span>{fullName.charAt(0).toUpperCase() || 'A'}</span>
                            )}
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute inset-0 bg-overlay opacity-0 group-hover/avatar:opacity-100 transition-all duration-300 flex flex-col items-center justify-center backdrop-blur-sm"
                            >
                                <Camera size={32} className="text-heading mb-2" />
                                <span className="text-[10px] font-black uppercase tracking-widest text-heading">Changer</span>
                            </div>
                        </div>
                        {uploading && (
                            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-black border border-divider rounded-full flex items-center justify-center shadow-lg">
                                <Loader2 size={20} className="text-logo-yellow animate-spin" />
                            </div>
                        )}
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleAvatarUpload} />
                    </div>

                    <div className="text-center md:text-left flex-1">
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-4">
                            <h2 className="text-5xl font-black text-heading tracking-tight">Profil Administrateur</h2>
                            <span className="px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-logo-yellow/20 text-logo-yellow border border-logo-yellow/30 flex items-center gap-2">
                                <ShieldCheck size={14} />
                                Administrateur Principal
                            </span>
                        </div>
                        <p className="text-body font-bold uppercase tracking-[0.3em] text-sm opacity-60">
                            Centre de Contrôle & Sécurité
                        </p>
                    </div>

                    <div className="hidden lg:flex gap-4">
                        <div className="p-6 rounded-[2rem] bg-card border border-divider text-center min-w-[120px]">
                            <p className="text-[10px] font-black text-subtle uppercase tracking-widest mb-1">Impact</p>
                            <span className="text-2xl font-black text-heading">High</span>
                        </div>
                        <div className="p-6 rounded-[2rem] bg-card border border-divider text-center min-w-[120px]">
                            <p className="text-[10px] font-black text-subtle uppercase tracking-widest mb-1">Actif</p>
                            <span className="text-2xl font-black text-heading">100%</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-10">
                    <form onSubmit={handleGeneralSubmit} className="bg-card border border-divider rounded-[3rem] p-10 space-y-10">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <h3 className="text-2xl font-black text-heading flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-logo-yellow/10 flex items-center justify-center text-logo-yellow">
                                    <Edit3 size={20} />
                                </div>
                                Informations Personnelles
                            </h3>
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-8 py-3 rounded-2xl bg-logo-yellow text-black font-black uppercase tracking-widest text-[11px] hover:scale-105 active:scale-95 transition-all shadow-xl shadow-logo-yellow/20 disabled:opacity-50 flex items-center gap-2"
                            >
                                {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                                {loading ? 'Enregistrement...' : 'Sauvegarder'}
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase text-subtle tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <User size={14} className="text-logo-yellow" />
                                    Nom Complet
                                </label>
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className="w-full bg-card border border-divider rounded-2xl px-6 py-4 text-heading font-bold focus:outline-none focus:border-logo-yellow/40 transition-all placeholder:text-subtle/40"
                                    placeholder="ex: Administrateur EduPlus"
                                    required
                                />
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase text-subtle tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <Mail size={14} className="text-logo-yellow" />
                                    Email Professionnel
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-card border border-divider rounded-2xl px-6 py-4 text-heading font-bold focus:outline-none focus:border-logo-yellow/40 transition-all placeholder:text-subtle/40"
                                    placeholder="admin@eduplus.com"
                                    required
                                />
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase text-subtle tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <Phone size={14} className="text-logo-yellow" />
                                    Téléphone
                                </label>
                                <input
                                    type="text"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="w-full bg-card border border-divider rounded-2xl px-6 py-4 text-heading font-bold focus:outline-none focus:border-logo-yellow/40 transition-all placeholder:text-subtle/40"
                                    placeholder="+216 -- --- ---"
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase text-subtle tracking-[0.2em] ml-2">Biographie / Présentation</label>
                            <textarea
                                rows={4}
                                value={bio}
                                onChange={(e) => setBio(e.target.value)}
                                className="w-full bg-card border border-divider rounded-3xl px-6 py-4 text-heading font-medium focus:outline-none focus:border-logo-yellow/40 transition-all resize-none placeholder:text-subtle/40"
                                placeholder="Dites-en plus sur votre rôle..."
                            />
                        </div>
                    </form>

                    <AnimatePresence>
                        {(success || error) && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className={`p-6 rounded-3xl flex items-center justify-center gap-4 border ${success ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'} text-[11px] font-black uppercase tracking-widest`}
                            >
                                {success ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                                {success || error}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Sidebar Actions / Security */}
                <div className="space-y-10">
                    <div className="bg-card border border-divider rounded-[3rem] p-8 space-y-8">
                        <h3 className="text-xl font-black text-heading flex items-center gap-3">
                            <Lock size={18} className="text-logo-yellow" />
                            Sécurité
                        </h3>

                        <div className="space-y-4">
                            <div className="relative">
                                <input
                                    type={showPasswords ? "text" : "password"}
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    className="w-full bg-card border border-divider rounded-2xl px-5 py-4 text-xs font-bold text-heading focus:outline-none focus:border-logo-yellow/40 transition-all"
                                    placeholder="Mot de passe actuel"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPasswords(!showPasswords)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-heading transition-colors"
                                >
                                    {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                            <input
                                type={showPasswords ? "text" : "password"}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full bg-card border border-divider rounded-2xl px-5 py-4 text-xs font-bold text-heading focus:outline-none focus:border-logo-yellow/40 transition-all"
                                placeholder="Nouveau mot de passe"
                            />
                            <button
                                type="button"
                                disabled={loading || !currentPassword || !newPassword}
                                onClick={handlePasswordSubmit}
                                className="w-full py-4 rounded-xl border border-logo-yellow/30 text-logo-yellow text-[10px] font-black uppercase tracking-[0.2em] hover:bg-logo-yellow/10 transition-all disabled:opacity-30 disabled:scale-100 active:scale-95 flex items-center justify-center gap-2"
                            >
                                {loading && <Loader2 size={12} className="animate-spin" />}
                                Modifier l'accès
                            </button>
                        </div>
                    </div>

                    <div className="p-8 rounded-[3rem] bg-gradient-to-br from-white/5 to-transparent border border-divider">
                        <p className="text-[10px] font-black text-subtle uppercase tracking-widest leading-relaxed mb-6 italic opacity-60">
                            Les modifications de sécurité prennent effet immédiatement. Assurez-vous d'utiliser un mot de passe robuste.
                        </p>
                        <div className="flex items-center gap-4 text-logo-yellow opacity-50 grayscale hover:grayscale-0 transition-all cursor-help">
                            <ShieldCheck size={20} />
                            <span className="text-[9px] font-black uppercase tracking-tighter">Compte Administrateur Vérifié</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminProfile;
