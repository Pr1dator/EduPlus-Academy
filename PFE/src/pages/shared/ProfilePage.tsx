import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Mail,
    Phone,
    ShieldCheck,
    Save,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Edit3,
    Camera,
    Lock,
    Eye,
    EyeOff,
    Briefcase,
    BookOpen,
    Layers,
    User as UserIcon
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import { getImageUrl } from '../../lib/utils';

interface ProfilePageProps {
    onNavigate?: (item: string) => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ onNavigate }) => {
    const { user, refreshUser } = useAuth();
    const role = user?.role || 'STUDENT';
    const isStudent = role === 'STUDENT';

    // Theme colors based on role
    const themeColor = isStudent ? 'logo-blue' : 'logo-yellow';
    const themeShadow = isStudent ? 'shadow-logo-blue/20' : 'shadow-logo-yellow/20';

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

    // Initial fetch on mount
    useEffect(() => {
        refreshUser();
    }, []);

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
            setUploading(false); 0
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
            {/* --- HERO SECTION --- */}
            <div className={`relative p-10 rounded-[3.5rem] bg-white/[0.03] border border-divider overflow-hidden group`}>
                <div className={`absolute top-0 right-0 w-[500px] h-[500px] bg-${themeColor}/10 blur-[120px] rounded-full -mr-40 -mt-40 transition-all duration-700 group-hover:bg-${themeColor}/20`} />

                <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
                    <div className="relative group/avatar">
                        <div
                            className={`w-40 h-40 rounded-[3rem] bg-gradient-to-br ${isStudent ? 'from-logo-blue to-blue-600' : 'from-logo-yellow to-yellow-600'} flex items-center justify-center font-black text-heading text-6xl shadow-2xl ${themeShadow} border-4 border-divider overflow-hidden relative transition-transform duration-500 group-hover/avatar:scale-[1.02]`}
                        >
                            {avatar ? (
                                <img src={getImageUrl(avatar)} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <span>{fullName.charAt(0).toUpperCase()}</span>
                            )}

                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute inset-0 bg-black/60 opacity-0 group-hover/avatar:opacity-100 transition-all duration-300 flex flex-col items-center justify-center cursor-pointer backdrop-blur-sm"
                            >
                                <Camera size={32} className="text-heading mb-2" />
                                <span className="text-[10px] font-black uppercase tracking-widest text-heading">Changer</span>
                            </div>
                        </div>

                        {uploading && (
                            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-black border border-divider rounded-full flex items-center justify-center">
                                <Loader2 size={20} className="text-logo-blue animate-spin" />
                            </div>
                        )}
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleAvatarUpload} />
                    </div>

                    <div className="text-center md:text-left flex-1">
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-4">
                            <h2 className="text-5xl font-black text-heading tracking-tight">{fullName}</h2>
                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-${themeColor}/20 text-${themeColor} border border-${themeColor}/30 flex items-center gap-2`}>
                                {role === 'ADMIN' ? <ShieldCheck size={14} /> : role === 'TRAINER' ? <Briefcase size={14} /> : <UserIcon size={14} />}
                                {role === 'ADMIN' ? 'Administrateur' : role === 'TRAINER' ? 'Formateur' : 'Étudiant'}
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-6">
                            <div className="flex items-center gap-2 text-body group/info cursor-default font-medium">
                                <Mail size={16} className={`group-hover/info:text-${themeColor} transition-colors`} />
                                <span className="text-sm">{email}</span>
                            </div>
                            {phone && (
                                <div className="flex items-center gap-2 text-body group/info cursor-default font-medium">
                                    <Phone size={16} className={`group-hover/info:text-${themeColor} transition-colors`} />
                                    <span className="text-sm">{phone}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="hidden lg:flex gap-4">
                        <div className="p-6 rounded-[2rem] bg-card border border-divider text-center min-w-[120px]">
                            <p className="text-[10px] font-black text-subtle uppercase tracking-widest mb-1">Impact</p>
                            <span className="text-2xl font-black text-heading">4.8</span>
                        </div>
                        <div className="p-6 rounded-[2rem] bg-card border border-divider text-center min-w-[120px]">
                            <p className="text-[10px] font-black text-subtle uppercase tracking-widest mb-1">Actif</p>
                            <span className="text-2xl font-black text-heading">92%</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-10">
                    <form onSubmit={handleGeneralSubmit} className="bg-card border border-divider rounded-[3rem] p-10 space-y-10">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-2">
                            <h3 className="text-2xl font-black text-heading flex items-center gap-4">
                                <div className={`w-10 h-10 rounded-xl bg-${themeColor}/10 flex items-center justify-center  text-${themeColor}`}>
                                    <Edit3 size={20} />
                                </div>
                                Informations du Compte
                            </h3>
                            <button
                                type="submit"
                                disabled={loading}
                                className={`px-8 py-3 rounded-2xl w-auto max-w-xs sm:max-w-none self-start bg-${themeColor} ${isStudent ? 'text-heading' : 'text-black'} font-black uppercase tracking-widest text-[11px] hover:scale-105 active:scale-95 transition-all shadow-xl shadow-${themeColor}/20 disabled:opacity-50 flex items-center gap-2`}
                            >
                                {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                                {loading ? 'Enregistrement...' : 'Enregistrer'}
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase text-subtle tracking-[0.2em] ml-2">Nom Complet</label>
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className="w-full bg-card border border-divider rounded-2xl px-6 py-4 text-heading font-bold focus:outline-none focus:border-divider transition-all"
                                    placeholder="ex: Sarah Connor"
                                />
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase text-subtle tracking-[0.2em] ml-2">Email Professionnel</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-card border border-divider rounded-2xl px-6 py-4 text-heading font-bold focus:outline-none focus:border-divider transition-all"
                                    placeholder="sarah@eduplus.com"
                                />
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase text-subtle tracking-[0.2em] ml-2">Téléphone</label>
                                <input
                                    type="text"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="w-full bg-card border border-divider rounded-2xl px-6 py-4 text-heading font-bold focus:outline-none focus:border-divider transition-all"
                                    placeholder="+216 -- --- ---"
                                />
                            </div>
                            {isStudent && (
                                <>
                                    {/* Academic Level - Show if Academic path or if explicitly set */}
                                    {(user?.studentGoal === 'ACADEMIC' || !user?.studentGoal) && (
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black uppercase text-subtle tracking-[0.2em] ml-2">Niveau Académique</label>
                                            <div className="w-full bg-white/[0.02] border border-divider-soft rounded-2xl px-6 py-4 text-logo-blue font-bold opacity-70">
                                                {user?.level?.name || user?.academicLevel?.replace(/_/g, ' ') || "Non spécifié"}
                                            </div>
                                        </div>
                                    )}

                                    {/* Language Information */}
                                    {user?.studentGoal === 'LANGUAGES' ? (
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black uppercase text-subtle tracking-[0.2em] ml-2">Parcours Choisi</label>
                                            <div className="w-full bg-white/[0.02] border border-divider-soft rounded-2xl px-6 py-4 text-logo-blue font-bold opacity-70">
                                                {Array.from(new Set(user.subscriptions
                                                    ?.filter((sub: any) => (sub.pack?.category?.toLowerCase() === 'language' || sub.pack?.category?.toLowerCase() === 'langues'))
                                                    ?.map((sub: any) => {
                                                        const name = sub.pack?.name || '';
                                                        if (name.includes('Anglais') || name.includes('English')) return 'Anglais';
                                                        if (name.includes('Français') || name.includes('French')) return 'Français';
                                                        if (name.includes('Italien') || name.includes('Italian')) return 'Italien';
                                                        if (name.includes('Espagnol') || name.includes('Spanish')) return 'Espagnol';
                                                        if (name.includes('Allemand') || name.includes('German')) return 'Allemand';
                                                        return name;
                                                    }) || [])).join(', ') || "Formation Langues"}
                                            </div>
                                        </div>
                                    ) : (
                                        user?.testResults && user.testResults.length > 0 && (
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black uppercase text-subtle tracking-[0.2em] ml-2">Niveau Linguistique</label>
                                                <div className="w-full bg-white/[0.02] border border-divider-soft rounded-2xl px-6 py-4 text-logo-blue font-bold opacity-70">
                                                    {user.testResults.map((r: any) => {
                                                        const langMap: Record<string, string> = {
                                                            'ENGLISH': 'Anglais', 'FRENCH': 'Français', 'ITALIAN': 'Italien', 'SPANISH': 'Espagnol', 'GERMAN': 'Allemand'
                                                        };
                                                        return `${langMap[r.language] || r.language}: ${r.assignedLevel}`;
                                                    }).join(', ')}
                                                </div>
                                            </div>
                                        )
                                    )}
                                </>
                            )}
                        </div>
                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase text-subtle tracking-[0.2em] ml-2">Biographie / Présentation</label>
                            <textarea
                                rows={4}
                                value={bio}
                                onChange={(e) => setBio(e.target.value)}
                                className="w-full bg-card border border-divider rounded-3xl px-6 py-4 text-heading font-medium focus:outline-none focus:border-divider transition-all resize-none"
                                placeholder="Dites-en plus sur vous..."
                            />
                        </div>

                        {/* --- SUBSCRIPTIONS SECTION --- */}
                        {isStudent && user?.subscriptions && user.subscriptions.length > 0 && (
                            <div className="space-y-6 pt-10 border-t border-divider-soft">
                                <div className="flex items-center justify-between">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <h3 className="text-xl font-black text-heading flex items-center gap-3">
                                            <Layers size={18} className="text-logo-blue" />
                                            Mes Packs & Abonnements
                                        </h3>
                                        <button
                                            onClick={() => onNavigate?.('abonnements')}
                                            className="px-4 py-2 rounded-xl bg-card border border-divider text-[10px] font-black uppercase tracking-widest text-body hover:text-logo-blue hover:border-logo-blue/30 transition-all flex items-center gap-2 w-fit"
                                        >
                                            <Layers size={14} />
                                            Voir mes packs
                                        </button>
                                    </div>
                                    <span className="text-[10px] font-black uppercase tracking-widest text-subtle">
                                        {user.subscriptions.length} Pack(s) Actif(s)
                                    </span>
                                </div>
                                <div className="grid grid-cols-1 gap-4">
                                    {user.subscriptions.map((sub: any) => (
                                        <div key={sub.id} className="group p-6 rounded-3xl bg-white/[0.03] border border-divider hover:border-logo-blue/30 transition-all flex items-center justify-between">
                                            <div className="flex items-center gap-5">
                                                <div className="w-14 h-14 rounded-2xl bg-logo-blue/10 flex items-center justify-center text-logo-blue group-hover:scale-110 transition-transform">
                                                    <BookOpen size={24} />
                                                </div>
                                                <div>
                                                    <div className="text-heading font-bold text-lg">{sub.pack?.name || 'Pack Académique'}</div>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        <span className="text-[10px] font-black uppercase text-subtle tracking-widest">{sub.type}</span>
                                                        <span className="w-1 h-1 rounded-full bg-elevated" />
                                                        <span className="text-[10px] font-black uppercase text-logo-blue tracking-widest">{sub.price} DT</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end gap-2">
                                                <div className={`px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.2em] border ${sub.status === 'ACTIVE'
                                                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                                                    : 'bg-logo-yellow/10 border-logo-yellow/20 text-logo-yellow'
                                                    }`}>
                                                    {sub.status === 'ACTIVE' ? 'Actif' : 'En attente'}
                                                </div>
                                                <p className="text-[9px] font-medium text-subtle italic">Depuis {new Date(sub.createdAt || Date.now()).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {role !== 'STUDENT' && (
                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase text-subtle tracking-[0.2em] ml-2">Domaine d'Expertise</label>
                                <div className="w-full bg-white/[0.02] border border-divider-soft rounded-2xl px-6 py-4 text-body font-bold opacity-70">
                                    {user?.bio || "Expert EduPlus"}
                                </div>
                            </div>
                        )}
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

                <div className="space-y-10">
                    <div className="bg-card border border-divider rounded-[3rem] p-8 space-y-8">
                        <h3 className="text-xl font-black text-heading flex items-center gap-3">
                            <Lock size={18} className={`text-${themeColor}`} />
                            Sécurité
                        </h3>

                        <div className="space-y-4">
                            <div className="relative">
                                <input
                                    type={showPasswords ? "text" : "password"}
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    className="w-full bg-card border border-divider rounded-2xl px-5 py-4 text-xs font-bold text-heading focus:outline-none"
                                    placeholder="Mot de passe actuel"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPasswords(!showPasswords)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-body"
                                >
                                    {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                            <input
                                type={showPasswords ? "text" : "password"}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full bg-card border border-divider rounded-2xl px-5 py-4 text-xs font-bold text-heading focus:outline-none"
                                placeholder="Nouveau mot de passe"
                            />
                            <button
                                type="button"
                                disabled={loading || !currentPassword || !newPassword}
                                onClick={handlePasswordSubmit}
                                className={`w-full py-4 rounded-xl border border-${themeColor}/30 text-${themeColor} text-[10px] font-black uppercase tracking-[0.2em] hover:bg-${themeColor}/10 transition-colors disabled:opacity-30 flex items-center justify-center gap-2`}
                            >
                                {loading && <Loader2 size={12} className="animate-spin" />}
                                Modifier l'accès
                            </button>
                        </div>
                    </div>

                    <div className="p-8 rounded-[3rem] bg-gradient-to-br from-white/5 to-transparent border border-divider">
                        <p className="text-[10px] font-black text-subtle uppercase tracking-widest leading-relaxed mb-6">
                            {role === 'STUDENT'
                                ? "Votre progression est partagée avec vos formateurs pour un meilleur suivi pédagogique."
                                : "En tant que formateur, vos informations de profil sont visibles par vos étudiants rattachés."}
                        </p>
                        <div className="flex items-center gap-4 text-logo-blue opacity-50 grayscale hover:grayscale-0 transition-all cursor-help">
                            <ShieldCheck size={20} />
                            <span className="text-[9px] font-black uppercase tracking-tighter">Compte Vérifié EduPlus</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
