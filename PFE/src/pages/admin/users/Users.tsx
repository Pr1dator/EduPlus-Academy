import { useState, useRef, useEffect } from 'react';
import {
    Search,
    Filter,
    Edit2,
    Trash2,
    ShieldCheck,
    UserPlus,
    ChevronDown,
    X,
    Mail,
    User,
    Lock,
    RotateCcw,
    Ban,
    AlertTriangle,
    XCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { adminService } from '../../../services/adminService';
import { getImageUrl } from '../../../lib/utils';
import { toast } from 'react-hot-toast';

// --- Sub-components ---

const Dropdown = ({ options, value, onChange, placeholder }: { options: any[], value: string, onChange: (v: string) => void, placeholder: string }) => {
    const [isOpen, setIsOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false);
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const selected = options.find(o => o.value === value);

    return (
        <div className="relative" ref={ref}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center justify-between w-full min-w-[180px] bg-card border border-divider rounded-xl px-4 py-3 text-sm text-heading/70 hover:bg-elevated transition-all font-bold"
            >
                <span>{selected ? selected.label : placeholder}</span>
                <ChevronDown size={16} className={`ml-2 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="absolute z-[100] mt-2 w-full bg-card border border-divider rounded-xl shadow-2xl overflow-hidden"
                    >
                        <div className="p-1">
                            {options.map((opt) => (
                                <button
                                    key={opt.value}
                                    onClick={() => {
                                        onChange(opt.value);
                                        setIsOpen(false);
                                    }} className={`w-full text-left px-3 py-2.5 text-base rounded-lg transition-colors hover:bg-card font-bold ${value === opt.value ? 'text-riot-teal bg-riot-teal/10' : 'text-body hover:text-heading'}`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const ConfirmDialog = ({ title, message, onConfirm, onCancel }: { title: string, message: string, onConfirm: () => void, onCancel: () => void }) => (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />
        <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md bg-card border border-divider rounded-[2rem] p-10 shadow-2xl text-center space-y-6"
        >
            <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-amber-400" />
            </div>
            <div className="space-y-2">
                <h4 className="text-xl font-black text-heading">{title}</h4>
                <p className="text-sm text-body font-medium leading-relaxed">{message}</p>
            </div>
            <div className="flex gap-4 pt-2">
                <button
                    onClick={onCancel}
                    className="flex-1 py-4 px-6 rounded-2xl bg-card border border-divider text-subtle text-xs font-black uppercase tracking-widest hover:bg-elevated transition-all"
                >
                    Annuler
                </button>
                <button
                    onClick={onConfirm}
                    className="flex-1 py-4 px-6 rounded-2xl bg-amber-500 text-black text-xs font-black uppercase tracking-widest hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20"
                >
                    Oui, modifier
                </button>
            </div>
        </motion.div>
    </div>
);

/** Build per-language group selections from API specializations (one row per language in DB). */
function buildLanguageFormSpecs(languageSpecs: any[]) {
    const groupIdsByLanguage = languageSpecs.reduce((acc: Record<string, number[]>, s: any) => {
        const lang = s.language;
        if (!lang) return acc;
        const gids = s.groups?.map((g: any) => g.id) || [];
        acc[lang] = [...new Set([...(acc[lang] || []), ...gids])];
        return acc;
    }, {});

    const langKeys = Object.keys(groupIdsByLanguage);
    if (langKeys.length === 0) return [];

    const active = langKeys[0];
    return [{
        type: 'LANGUAGE',
        language: active,
        languageLevel: null,
        groupIds: groupIdsByLanguage[active],
        groupIdsByLanguage
    }];
}

const AddUserModal = ({ onClose, onAdd, initialData, levels, packs }: { onClose: () => void, onAdd: (user: any) => void, initialData?: any, levels: any[], packs: any[] }) => {
    const isEditing = !!initialData;

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        role: 'STUDENT',
        password: '',
        isVerified: false,
        phone: '',
        groupIds: [] as number[],
        mainSubject: '',
        mainSubjectGroupIds: [] as number[],
        specializations: [] as any[]
    });

    const [activeTierCategory, setActiveTierCategory] = useState<'PRIMARY' | 'COLLÈGE' | 'SECOND'>('COLLÈGE');
    const [selectedTierLevelId, setSelectedTierLevelId] = useState<number | null>(null);
    const [activeLanguageTier, setActiveLanguageTier] = useState<string | null>(null);
    const [selectedLanguageLevelId, setSelectedLanguageLevelId] = useState<number | null>(null);
    const [mainSubjectCategory, setMainSubjectCategory] = useState<string>('COLLÈGE');

    // Language edit confirmation (only for editing mode)
    const [languageEditUnlocked, setLanguageEditUnlocked] = useState(!isEditing);
    const [showLanguageConfirm, setShowLanguageConfirm] = useState(false);

    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (initialData) {
            const subjectSpec = initialData.specializations?.find((s: any) => s.subject && !s.language);
            const languageSpecs = initialData.specializations?.filter((s: any) => s.language) || [];
            const mergedLanguageSpecs = buildLanguageFormSpecs(languageSpecs);
            const currentGroups = initialData.groups || [];

            // Pre-select academic tier for students
            if (currentGroups.length > 0) {
                const academicGroup = currentGroups.find((g: any) => {
                    const l = levels.find(lvl => lvl.groups.some((gr: any) => gr.id === g.id));
                    return l && l.category !== 'Language';
                });
                if (academicGroup) {
                    const level = levels.find(l => l.groups.some((g: any) => g.id === academicGroup.id));
                    if (level) {
                        setActiveTierCategory(level.category);
                        setSelectedTierLevelId(level.id);
                    }
                }
                const languageGroup = currentGroups.find((g: any) => {
                    const l = levels.find(lvl => lvl.groups.some((gr: any) => gr.id === g.id));
                    return l && l.category === 'Language';
                });
                if (languageGroup) {
                    const level = levels.find(l => l.groups.some((g: any) => g.id === languageGroup.id));
                    if (level) {
                        setActiveLanguageTier(level.name.split(' ')[0]);
                        setSelectedLanguageLevelId(level.id);
                    }
                }
            }

            // Pre-select category for main subject groups
            if (subjectSpec?.groups?.[0]?.level) {
                const cat = subjectSpec.groups[0].level.category;
                if (['PRIMARY', 'COLLÈGE', 'SECOND'].includes(cat)) {
                    setMainSubjectCategory(cat);
                }
            }

            setFormData({
                fullName: initialData.fullName || '',
                email: initialData.email || '',
                role: initialData.role || 'STUDENT',
                password: '',
                isVerified: initialData.isVerified || false,
                phone: initialData.phone || '',
                groupIds: currentGroups.map((g: any) => g.id),
                mainSubject: subjectSpec?.subject || '',
                mainSubjectGroupIds: subjectSpec?.groups?.map((g: any) => g.id) || [],
                specializations: mergedLanguageSpecs
            });
        }
    }, [initialData, levels]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {

            const allSpecializations: any[] = [];
            if (formData.role === 'TRAINER') {
                if (formData.mainSubject) {
                    allSpecializations.push({
                        type: 'SUBJECT',
                        subject: formData.mainSubject,
                        groupIds: formData.mainSubjectGroupIds
                    });
                }
                allSpecializations.push(
                    ...formData.specializations.flatMap((spec: any) => {
                        const byLang: Record<string, number[]> =
                            spec.groupIdsByLanguage && Object.keys(spec.groupIdsByLanguage).length > 0
                                ? spec.groupIdsByLanguage
                                : spec.language
                                    ? { [spec.language]: spec.groupIds || [] }
                                    : {};
                        return Object.entries(byLang)
                            .filter(([language, groupIds]) => language && groupIds.length > 0)
                            .map(([language, groupIds]) => ({
                                type: 'LANGUAGE',
                                language,
                                languageLevel: null,
                                groupIds
                            }));
                    })
                );
            }

            await onAdd({
                ...formData,
                specializations: allSpecializations
            });
        } catch {
            // error toast handled by parent
        } finally {
            setSubmitting(false);
        }
    };

    const addLanguageSpec = () => {
        if (isEditing && !languageEditUnlocked) {
            setShowLanguageConfirm(true);
            return;
        }
        setFormData(prev => ({
            ...prev,
            specializations: [...prev.specializations, { type: 'LANGUAGE', language: '', languageLevel: null, groupIds: [], groupIdsByLanguage: {} }]
        }));
    };

    const removeLanguageSpec = (index: number) => {
        setFormData(prev => ({
            ...prev,
            specializations: prev.specializations.filter((_: any, i: number) => i !== index)
        }));
    };

    const updateLangSpec = (index: number, field: string, value: any) => {
        setFormData(prev => {
            const newSpecs = [...prev.specializations];
            const spec = { ...newSpecs[index] };

            if (field === 'language') {
                const prevLang = spec.language as string;
                const byLang: Record<string, number[]> = { ...(spec.groupIdsByLanguage || {}) };
                if (prevLang) {
                    byLang[prevLang] = [...(spec.groupIds || [])];
                }
                const nextLang = value as string;
                newSpecs[index] = {
                    ...spec,
                    language: nextLang,
                    languageLevel: null,
                    groupIdsByLanguage: byLang,
                    groupIds: [...(byLang[nextLang] || [])]
                };
            } else {
                newSpecs[index] = { ...spec, [field]: value };
            }

            return { ...prev, specializations: newSpecs };
        });
    };

    const toggleLangGroup = (specIdx: number, groupId: number) => {
        setFormData(prev => {
            const newSpecs = [...prev.specializations];
            const spec = newSpecs[specIdx];
            const lang = spec.language as string;
            if (!lang) return prev;

            const current = spec.groupIds || [];
            const next = current.includes(groupId)
                ? current.filter((id: number) => id !== groupId)
                : [...current, groupId];

            newSpecs[specIdx] = {
                ...spec,
                groupIds: next,
                groupIdsByLanguage: { ...(spec.groupIdsByLanguage || {}), [lang]: next }
            };
            return { ...prev, specializations: newSpecs };
        });
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-overlay backdrop-blur-md"
            />
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-5xl bg-card border border-divider rounded-[3rem] p-12 shadow-2xl overflow-y-auto max-h-[95vh]"
            >
                {/* Header */}
                <div className="flex items-center justify-between mb-12">
                    <div>
                        <h3 className="text-4xl font-black text-heading tracking-tight leading-none">
                            {isEditing ? 'Modifier Utilisateur ✏️' : 'Nouvel Utilisateur ✨'}
                        </h3>
                        <p className="text-subtle text-sm font-black uppercase tracking-[0.3em] mt-4">
                            {isEditing ? 'Paramètres et Affectations' : 'Configuration du Compte'}
                        </p>
                    </div>
                    <button onClick={onClose} className="w-14 h-14 rounded-2xl bg-card hover:bg-elevated text-body flex items-center justify-center transition-all">
                        <X size={28} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-12">
                    {/* Identity Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-subtle ml-4">Identité</label>
                            <div className="relative group">
                                <User className="absolute left-6 top-1/2 -translate-y-1/2 text-heading/20 group-focus-within:text-logo-yellow transition-colors" size={22} />
                                <input
                                    required
                                    type="text"
                                    placeholder="Nom complet"
                                    value={formData.fullName}
                                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                    className="w-full bg-white/[0.03] border border-divider-soft rounded-2xl py-6 pl-16 pr-6 text-lg text-heading focus:outline-none focus:border-logo-yellow/30 focus:bg-card transition-all font-bold"
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-subtle ml-4">Contact</label>
                            <div className="relative group/mail">
                                <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-heading/20 group-focus-within/mail:text-logo-blue transition-colors" size={22} />
                                <input
                                    required
                                    type="email"
                                    placeholder="Adresse e-mail"
                                    value={formData.email}
                                    disabled={isEditing}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className={`w-full border rounded-2xl py-6 pl-16 pr-6 text-lg focus:outline-none transition-all font-bold ${isEditing
                                            ? 'bg-white/[0.02] border-divider-soft text-heading/40 cursor-not-allowed'
                                            : 'bg-white/[0.03] border-divider-soft text-heading focus:border-logo-blue/30 focus:bg-card'
                                        }`}
                                />
                                {isEditing && (
                                    <div className="absolute right-6 top-1/2 -translate-y-1/2">
                                        <Lock size={16} className="text-heading/20" />
                                    </div>
                                )}
                            </div>
                            {isEditing && (
                                <p className="text-[10px] font-bold text-heading/20 ml-4">L'email ne peut pas être modifié après la création</p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {!isEditing && (
                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-subtle ml-4">Sécurité</label>
                                <div className="relative group/pass">
                                    <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-heading/20 group-focus-within/pass:text-heading transition-colors" size={22} />
                                    <input
                                        required
                                        type="password"
                                        placeholder="Mot de passe temporaire"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        className="w-full bg-white/[0.03] border border-divider-soft rounded-2xl py-6 pl-16 pr-6 text-lg text-heading focus:outline-none focus:border-divider focus:bg-card transition-all font-bold"
                                    />
                                </div>
                            </div>
                        )}
                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-subtle ml-4">Téléphone</label>
                            <div className="relative group/phone">
                                <span className="absolute left-6 top-1/2 -translate-y-1/2 text-heading/20 group-focus-within/phone:text-logo-blue transition-colors text-lg">📞</span>
                                <input
                                    type="tel"
                                    placeholder="+216 XX XXX XXX"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full bg-white/[0.03] border border-divider-soft rounded-2xl py-6 pl-16 pr-6 text-lg text-heading focus:outline-none focus:border-logo-blue/30 focus:bg-card transition-all font-bold"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Status Bar */}
                    <div className="p-2 bg-card rounded-[2.5rem] border border-divider flex flex-col md:flex-row items-center gap-2">
                        <div className="flex p-2 bg-card rounded-[2rem] gap-1 w-full md:w-auto">
                            {['STUDENT', 'TRAINER', 'ADMIN'].map((role) => (
                                <button
                                    key={role}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, role })}
                                    className={`flex-1 px-8 py-4 rounded-[1.5rem] text-xs font-black uppercase tracking-[0.2em] transition-all ${formData.role === role ? 'bg-logo-yellow text-black shadow-xl shadow-logo-yellow/20' : 'text-subtle hover:text-heading'}`}
                                >
                                    {role === 'STUDENT' ? 'Étudiant' : role === 'TRAINER' ? 'Formateur' : 'Admin'}
                                </button>
                            ))}
                        </div>

                        <div className="flex-1" />

                        <div className="flex items-center px-8 py-4 bg-card rounded-[2rem] border border-divider-soft w-full md:w-auto">
                            <label className="flex items-center gap-6 cursor-pointer group w-full">
                                <span className={`text-xs font-black uppercase tracking-widest transition-colors ${formData.isVerified ? 'text-emerald-400' : 'text-subtle'}`}>
                                    {formData.isVerified ? 'Compte Vérifié' : 'Non Vérifié'}
                                </span>
                                <div className="relative">
                                    <input
                                        type="checkbox"
                                        checked={formData.isVerified}
                                        onChange={(e) => setFormData({ ...formData, isVerified: e.target.checked })}
                                        className="sr-only peer"
                                    />
                                    <div className="w-14 h-7 bg-elevated peer-checked:bg-emerald-500/20 rounded-full border border-divider transition-all" />
                                    <div className="absolute left-1.5 top-1.5 w-4 h-4 bg-white/40 peer-checked:bg-emerald-500 peer-checked:left-8.5 rounded-full transition-all" />
                                </div>
                            </label>
                        </div>
                    </div>

                    {/* ═══════════════════════════════════════ */}
                    {/* TRAINER SECTION                        */}
                    {/* ═══════════════════════════════════════ */}
                    {formData.role === 'TRAINER' && (
                        <div className="space-y-10 pt-10 border-t border-divider-soft">

                            {/* MATIÈRE PRINCIPALE */}
                            <div className="space-y-8">
                                <div>
                                    <h4 className="text-xl font-black text-logo-yellow uppercase tracking-widest leading-none">Matière Principale 📚</h4>
                                    <p className="text-[10px] font-black text-heading/30 uppercase tracking-[0.3em] mt-3">
                                        {isEditing ? 'Spécialité assignée à la création — non modifiable' : 'Choisissez la spécialité unique de ce formateur'}
                                    </p>
                                </div>

                                {/* Subject Selection */}
                                <div className="space-y-4">
                                    <p className="text-[10px] font-black text-heading/20 uppercase tracking-[0.2em] ml-4">1. Sa Matière</p>

                                    {isEditing && formData.mainSubject ? (
                                        <div className="flex items-center gap-4 p-6 bg-white/[0.03] rounded-2xl border border-divider-soft">
                                            <div className="px-8 py-4 rounded-2xl bg-logo-yellow/10 border border-logo-yellow/30 text-logo-yellow text-sm font-black uppercase tracking-widest">
                                                {formData.mainSubject}
                                            </div>
                                            <div className="flex items-center gap-2 text-heading/20">
                                                <Lock size={14} />
                                                <span className="text-[10px] font-black uppercase tracking-widest">Verrouillé</span>
                                            </div>
                                        </div>
                                    ) : !isEditing ? (
                                        <div className="space-y-4">
                                            {/* Category tabs to filter packs */}
                                            <div className="flex gap-2 p-1.5 bg-card rounded-2xl">
                                                {(['PRIMARY', 'COLLÈGE', 'SECOND'] as const).map((cat) => (
                                                    <button
                                                        key={cat}
                                                        type="button"
                                                        onClick={() => setMainSubjectCategory(cat)}
                                                        className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${mainSubjectCategory === cat ? 'bg-logo-yellow text-black shadow-lg' : 'text-subtle hover:bg-card'}`}
                                                    >
                                                        {cat === 'PRIMARY' ? 'Primaire' : cat === 'COLLÈGE' ? 'Collège' : 'Secondaire'}
                                                    </button>
                                                ))}
                                            </div>
                                            <div className="flex flex-wrap gap-3">
                                                {packs.filter(p => p.category === mainSubjectCategory).map(pack => (
                                                    <button
                                                        key={pack.id}
                                                        type="button"
                                                        onClick={() => setFormData(prev => ({ ...prev, mainSubject: pack.name, mainSubjectGroupIds: [] }))}
                                                        className={`px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${formData.mainSubject === pack.name
                                                            ? 'bg-logo-yellow border-logo-yellow text-black shadow-lg shadow-logo-yellow/20'
                                                            : 'bg-card border-divider-soft text-body hover:text-heading hover:border-divider'
                                                            }`}
                                                    >
                                                        {pack.name}
                                                    </button>
                                                ))}
                                                {packs.filter(p => p.category === mainSubjectCategory).length === 0 && (
                                                    <p className="text-xs text-heading/20 italic">Aucune matière disponible pour cette catégorie.</p>
                                                )}
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="text-xs text-heading/30 italic ml-4">Aucune matière principale assignée.</p>
                                    )}
                                </div>

                                {/* Groups for main subject */}
                                {formData.mainSubject && (
                                    <div className="space-y-4">
                                        <p className="text-[10px] font-black text-heading/20 uppercase tracking-[0.2em] ml-4">2. Groupes à Charge</p>

                                        {/* Category Tabs for group filtering */}
                                        <div className="flex gap-2 p-1.5 bg-card rounded-2xl">
                                            {(['PRIMARY', 'COLLÈGE', 'SECOND'] as const).map((cat) => (
                                                <button
                                                    key={cat}
                                                    type="button"
                                                    onClick={() => setMainSubjectCategory(cat)}
                                                    className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${mainSubjectCategory === cat ? 'bg-riot-teal text-black shadow-lg' : 'text-subtle hover:bg-card'}`}
                                                >
                                                    {cat === 'PRIMARY' ? 'Primaire' : cat === 'COLLÈGE' ? 'Collège' : 'Secondaire'}
                                                </button>
                                            ))}
                                        </div>

                                        <div className="space-y-6">
                                            {levels
                                                .filter(l => l.category === mainSubjectCategory && (l.groups?.length || 0) > 0)
                                                .map(level => (
                                                    <div key={level.id} className="relative pl-6 py-2">
                                                        <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-card rounded-full" />
                                                        <p className="text-[10px] font-black text-heading/40 uppercase tracking-widest mb-3">{level.name}</p>
                                                        <div className="flex flex-wrap gap-2">
                                                            {level.groups
                                                                .filter((group: any) => !group.pack || group.pack.name === formData.mainSubject)
                                                                .map((group: any) => (
                                                                    <button
                                                                        key={group.id}
                                                                        type="button"
                                                                        onClick={() => {
                                                                            const current = formData.mainSubjectGroupIds;
                                                                            const isSelected = current.includes(group.id);
                                                                            setFormData(prev => ({
                                                                                ...prev,
                                                                                mainSubjectGroupIds: isSelected
                                                                                    ? current.filter(id => id !== group.id)
                                                                                    : [...current, group.id]
                                                                            }));
                                                                        }}
                                                                        className={`px-6 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest border transition-all ${formData.mainSubjectGroupIds.includes(group.id)
                                                                            ? 'bg-riot-teal border-riot-teal text-black shadow-lg shadow-riot-teal/20'
                                                                            : 'bg-card border-divider-soft text-subtle hover:border-divider'
                                                                            }`}
                                                                    >
                                                                        {group.isIndividual ? '👤 ' : ''}{group.name}{group.pack ? <span className="opacity-60 ml-1 normal-case tracking-normal">· {group.pack.name}</span> : ''}
                                                                    </button>
                                                                ))}
                                                        </div>
                                                    </div>
                                                ))}
                                        </div>

                                        {formData.mainSubjectGroupIds.length > 0 && (
                                            <p className="text-[10px] font-bold text-riot-teal ml-2">
                                                {formData.mainSubjectGroupIds.length} groupe{formData.mainSubjectGroupIds.length > 1 ? 's' : ''} sélectionné{formData.mainSubjectGroupIds.length > 1 ? 's' : ''}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* COMPÉTENCES LINGUISTIQUES */}
                            <div className="space-y-8 pt-10 border-t border-divider-soft relative">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h4 className="text-xl font-black text-emerald-400 uppercase tracking-widest leading-none">Compétences Linguistiques 🌍</h4>
                                        <p className="text-[10px] font-black text-heading/30 uppercase tracking-[0.3em] mt-3">Langues maîtrisées par le formateur</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={addLanguageSpec}
                                        className="px-8 py-4 rounded-2xl bg-emerald-500 text-black text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-emerald-500/20"
                                    >
                                        Ajouter une Langue
                                    </button>
                                </div>



                                <div className="space-y-8">
                                    {formData.specializations.map((spec: any, idx: number) => (
                                        <div key={idx} className="p-10 bg-white/[0.03] rounded-[3.5rem] border border-divider-soft relative group/spec">
                                            <button
                                                type="button"
                                                onClick={() => removeLanguageSpec(idx)}
                                                className="absolute top-8 right-8 w-12 h-12 bg-riot-red/5 text-riot-red/50 hover:bg-riot-red/20 hover:text-riot-red flex items-center justify-center rounded-2xl transition-all"
                                            >
                                                <Trash2 size={24} />
                                            </button>

                                            <div className="space-y-8">
                                                {/* Tier 1: Language */}
                                                <div className="space-y-4">
                                                    <p className="text-[10px] font-black text-heading/20 uppercase tracking-[0.2em] ml-4">1. Langue</p>
                                                    <div className="flex flex-wrap gap-2.5">
                                                        {Array.from(new Set(levels.filter(l => l.category === 'Language').map(l => l.name.split(' ')[0]))).map((lang: string) => (
                                                            <button
                                                                key={lang}
                                                                type="button"
                                                                onClick={() => {
                                                                    updateLangSpec(idx, 'language', lang);
                                                                }}
                                                                className={`px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${spec.language === lang
                                                                    ? 'bg-logo-yellow border-logo-yellow text-black'
                                                                    : 'bg-card border-divider-soft text-subtle hover:text-heading'}`}
                                                            >
                                                                {lang}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>

                                                {/* All CEFR levels + groups (same pattern as matière principale — selections persist across levels) */}
                                                {spec.language && (
                                                    <div className="space-y-6 pt-8 border-t border-divider-soft animate-in fade-in slide-in-from-top-4">
                                                        <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] ml-4">2. Groupes par niveau</p>
                                                        {levels
                                                            .filter(l => l.category === 'Language' && l.name.startsWith(spec.language) && (l.groups?.length || 0) > 0)
                                                            .map(level => (
                                                                <div key={level.id} className="relative pl-6 py-2">
                                                                    <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-card rounded-full" />
                                                                    <p className="text-[10px] font-black text-heading/40 uppercase tracking-widest mb-3">{level.name}</p>
                                                                    <div className="flex flex-wrap gap-2.5">
                                                                        {level.groups.map((group: any) => (
                                                                            <button
                                                                                key={group.id}
                                                                                type="button"
                                                                                onClick={() => toggleLangGroup(idx, group.id)}
                                                                                className={`px-10 py-5 rounded-[1.5rem] text-[12px] font-black uppercase tracking-widest border transition-all ${spec.groupIds?.includes(group.id)
                                                                                    ? 'bg-riot-teal border-riot-teal text-black shadow-xl shadow-riot-teal/20'
                                                                                    : 'bg-card border-divider text-subtle hover:bg-elevated hover:border-divider'}`}
                                                                            >
                                                                                {group.isIndividual ? '👤 ' : ''}{group.name}{group.pack ? <span className="opacity-60 ml-1 normal-case tracking-normal">· {group.pack.name}</span> : ''}
                                                                            </button>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        {(() => {
                                                            const count = spec.groupIdsByLanguage
                                                                ? new Set(Object.values(spec.groupIdsByLanguage).flat()).size
                                                                : (spec.groupIds?.length || 0);
                                                            const onTab = spec.groupIds?.length || 0;
                                                            return count > 0 ? (
                                                                <p className="text-[10px] font-bold text-riot-teal ml-4">
                                                                    {onTab} sur cet onglet
                                                                    {Object.keys(spec.groupIdsByLanguage || {}).length > 1
                                                                        ? ` · ${count} au total (toutes langues)`
                                                                        : ` · ${count} groupe${count > 1 ? 's' : ''}`}
                                                                </p>
                                                            ) : null;
                                                        })()}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}

                                    {formData.specializations.length === 0 && (
                                        <div className="text-center py-10 text-heading/15">
                                            <p className="text-sm font-bold">Aucune compétence linguistique ajoutée</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ═══════════════════════════════════════ */}
                    {/* STUDENT SECTION                        */}
                    {/* ═══════════════════════════════════════ */}
                    {formData.role === 'STUDENT' && (
                        <div className="space-y-8 pt-10 border-t border-divider-soft">
                            <div>
                                <h4 className="text-xl font-black text-logo-blue uppercase tracking-widest">Affectation Académique 🎓</h4>
                                <p className="text-[10px] font-black text-heading/30 uppercase tracking-[0.3em] mt-3">Placer l'élève dans son groupe</p>
                            </div>

                            <div className="bg-white/[0.03] rounded-[3rem] border border-divider-soft overflow-hidden">
                                {/* Category Header */}
                                <div className="flex border-b border-divider-soft p-2 gap-2 bg-card">
                                    {['PRIMARY', 'COLLÈGE', 'SECOND'].map((cat: any) => (
                                        <button
                                            key={cat}
                                            type="button"
                                            onClick={() => {
                                                setActiveTierCategory(cat);
                                                setSelectedTierLevelId(null);
                                            }}
                                            className={`flex-1 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTierCategory === cat ? 'bg-logo-blue text-heading shadow-lg' : 'text-subtle hover:bg-card'}`}
                                        >
                                            {cat === 'PRIMARY' ? 'Primaire' : cat === 'COLLÈGE' ? 'Collège' : 'Secondaire'}
                                        </button>
                                    ))}
                                </div>

                                <div className="p-8 space-y-8">
                                    {/* Level Row */}
                                    <div className="space-y-4">
                                        <p className="text-[10px] font-black text-heading/20 uppercase tracking-[0.2em]">1. Liste des Niveaux</p>
                                        <div className="flex flex-wrap gap-2.5">
                                            {levels.filter(l => l.category === activeTierCategory).map(level => (
                                                <button
                                                    key={level.id}
                                                    type="button"
                                                    onClick={() => setSelectedTierLevelId(level.id)}
                                                    className={`px-8 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest border transition-all ${selectedTierLevelId === level.id ? 'bg-elevated border-divider text-heading' : 'bg-card border-divider-soft text-subtle hover:text-heading'}`}
                                                >
                                                    {level.name}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Group Row */}
                                    {selectedTierLevelId && (
                                        <div className="space-y-4 pt-8 border-t border-divider-soft">
                                            <p className="text-[10px] font-black text-logo-blue uppercase tracking-[0.2em]">2. Choisir le Groupe de Travail</p>
                                            <div className="flex flex-wrap gap-3">
                                                {levels.find(l => l.id === selectedTierLevelId)?.groups.map((group: any) => (
                                                    <button
                                                        key={group.id}
                                                        type="button"
                                                        onClick={() => {
                                                            const currentGroups = formData.groupIds || [];
                                                            const newGroups = currentGroups.includes(group.id)
                                                                ? currentGroups.filter((id: number) => id !== group.id)
                                                                : [...currentGroups, group.id];
                                                            setFormData({ ...formData, groupIds: newGroups });
                                                        }}
                                                        className={`px-10 py-5 rounded-[1.5rem] text-[12px] font-black uppercase tracking-widest border transition-all ${formData.groupIds?.includes(group.id)
                                                            ? 'bg-logo-blue border-logo-blue text-heading shadow-xl shadow-logo-blue/20'
                                                            : 'bg-card border-divider text-body hover:bg-elevated hover:border-divider'
                                                            }`}
                                                    >
                                                        {group.name}{group.pack ? <span className="opacity-60 ml-1 normal-case tracking-normal">· {group.pack.name}</span> : ''}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* --- LANGUAGE TIERED SELECTION --- */}
                            <div className="pt-10 border-t border-divider-soft">
                                <h4 className="text-xl font-black text-emerald-400 uppercase tracking-widest">Affectation Langues 🌍</h4>
                                <p className="text-[10px] font-black text-heading/30 uppercase tracking-[0.3em] mt-3">Inscrire l'élève dans un parcours linguistique</p>
                            </div>

                            <div className="bg-white/[0.03] rounded-[3rem] border border-divider-soft overflow-hidden">
                                {/* Tier 1: Languages */}
                                <div className="flex border-b border-divider-soft p-2 gap-2 bg-card">
                                    {Array.from(new Set(levels.filter(l => l.category === 'Language').map(l => l.name.split(' ')[0]))).map((lang: string) => (
                                        <button
                                            key={lang}
                                            type="button"
                                            onClick={() => {
                                                setActiveLanguageTier(lang);
                                                setSelectedLanguageLevelId(null);
                                            }}
                                            className={`flex-1 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activeLanguageTier === lang ? 'bg-emerald-500 text-heading shadow-lg' : 'text-subtle hover:bg-card'}`}
                                        >
                                            {lang}
                                        </button>
                                    ))}
                                </div>

                                <div className="p-8 space-y-8">
                                    {/* Tier 2: Levels */}
                                    {activeLanguageTier && (
                                        <div className="space-y-4">
                                            <p className="text-[10px] font-black text-heading/20 uppercase tracking-[0.2em]">1. Sélectionner le Niveau</p>
                                            <div className="flex flex-wrap gap-2.5">
                                                {levels.filter(l => l.category === 'Language' && l.name.startsWith(activeLanguageTier)).map(level => (
                                                    <button
                                                        key={level.id}
                                                        type="button"
                                                        onClick={() => setSelectedLanguageLevelId(level.id)}
                                                        className={`px-8 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest border transition-all ${selectedLanguageLevelId === level.id ? 'bg-elevated border-divider text-heading' : 'bg-card border-divider-soft text-subtle hover:text-heading'}`}
                                                    >
                                                        {level.name.replace(activeLanguageTier + ' ', '')}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Tier 3: Groups */}
                                    {selectedLanguageLevelId && (
                                        <div className="space-y-4 pt-8 border-t border-divider-soft">
                                            <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em]">2. Choisir le Groupe</p>
                                            <div className="flex flex-wrap gap-3">
                                                {levels.find(l => l.id === selectedLanguageLevelId)?.groups.map((group: any) => (
                                                    <button
                                                        key={group.id}
                                                        type="button"
                                                        onClick={() => {
                                                            const currentGroups = formData.groupIds || [];
                                                            const newGroups = currentGroups.includes(group.id)
                                                                ? currentGroups.filter((id: number) => id !== group.id)
                                                                : [...currentGroups, group.id];
                                                            setFormData({ ...formData, groupIds: newGroups });
                                                        }}
                                                        className={`px-10 py-5 rounded-[1.5rem] text-[12px] font-black uppercase tracking-widest border transition-all ${formData.groupIds?.includes(group.id)
                                                            ? 'bg-emerald-500 border-emerald-500 text-heading shadow-xl shadow-emerald-500/20'
                                                            : 'bg-card border-divider text-body hover:bg-elevated hover:border-divider'
                                                            }`}
                                                    >
                                                        {group.name}{group.pack ? <span className="opacity-60 ml-1 normal-case tracking-normal">· {group.pack.name}</span> : ''}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Footer Actions */}
                    <div className="pt-12 flex gap-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-6 px-10 rounded-[1.8rem] bg-card text-heading/40 font-black uppercase tracking-[0.3em] text-[10px] hover:bg-elevated hover:text-heading transition-all border border-divider-soft"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="flex-[2] py-6 px-10 rounded-[1.8rem] bg-logo-yellow text-black font-black uppercase tracking-[0.3em] text-xs hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl shadow-logo-yellow/20 disabled:opacity-50"
                        >
                            {submitting ? 'Enregistrement...' : isEditing ? 'Valider les changements' : 'Créer l\'utilisateur'}
                        </button>
                    </div>
                </form>

                {/* Language Edit Confirmation Dialog */}
                <AnimatePresence>
                    {showLanguageConfirm && (
                        <ConfirmDialog
                            title="Modifier les langues ?"
                            message="Vous êtes sur le point de modifier les compétences linguistiques de ce formateur. Cette action peut affecter les groupes et étudiants assignés. Voulez-vous continuer ?"
                            onConfirm={() => {
                                setLanguageEditUnlocked(true);
                                setShowLanguageConfirm(false);
                                setFormData(prev => ({
                                    ...prev,
                                    specializations: [...prev.specializations, { type: 'LANGUAGE', language: '', languageLevel: null, groupIds: [], groupIdsByLanguage: {} }]
                                }));
                            }}
                            onCancel={() => setShowLanguageConfirm(false)}
                        />
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
};


// --- Main Component ---

const UserManagement = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedRole, setSelectedRole] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<any>(null);
    const [levels, setLevels] = useState<any[]>([]);
    const [packs, setPacks] = useState<any[]>([]);

    // Extra filters
    const [showExtraFilters, setShowExtraFilters] = useState(false);
    const [selectedGoal, setSelectedGoal] = useState("");
    const [selectedVerification, setSelectedVerification] = useState("");
    const [selectedLanguage, setSelectedLanguage] = useState("");
    const [selectedMatiere, setSelectedMatiere] = useState("");

    const activeExtraFilterCount = [selectedGoal, selectedVerification, selectedLanguage, selectedMatiere].filter(Boolean).length;

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await adminService.getUsers();
            const levelsRes = await adminService.getClasses();
            const packsRes = await adminService.getPacks();
            setUsers(response.data);
            setLevels(levelsRes.data);
            setPacks(packsRes.data);
        } catch (error) {
            console.error('Failed to fetch users:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleDeleteUser = async (id: number) => {
        if (window.confirm('Voulez-vous vraiment supprimer cet utilisateur ?')) {
            try {
                await adminService.deleteUser(id);
                setUsers(users.filter(u => u.id !== id));
                toast.success('Utilisateur supprimé');
            } catch (error) {
                toast.error('Erreur lors de la suppression');
            }
        }
    };

    const handleToggleSuspension = async (user: any) => {
        try {
            const newStatus = !user.isSuspended;
            await adminService.advancedUpdateUser(user.id, { isSuspended: newStatus });
            setUsers(users.map(u => u.id === user.id ? { ...u, isSuspended: newStatus } : u));
            toast.success(newStatus ? 'Compte suspendu' : 'Compte réactivé');
        } catch (error) {
            toast.error('Erreur lors du changement de statut');
        }
    };

    const handleDeleteSubscription = async (subId: number, userId: number) => {
        if (window.confirm('Voulez-vous vraiment supprimer cet abonnement ?')) {
            try {
                await adminService.deleteSubscription(subId);
                setUsers(users.map(u =>
                    u.id === userId
                        ? { ...u, subscriptions: u.subscriptions.filter((s: any) => s.id !== subId) }
                        : u
                ));
                toast.success('Abonnement supprimé');
            } catch (error) {
                toast.error('Erreur lors de la suppression de l\'abonnement');
            }
        }
    };

    const handleToggleStatus = async (user: any) => {
        try {
            const newStatus = !user.isVerified;
            await adminService.advancedUpdateUser(user.id, { isVerified: newStatus });
            setUsers(users.map(u => u.id === user.id ? { ...u, isVerified: newStatus } : u));
            toast.success(newStatus ? 'Profil vérifié et accepté' : 'Vérification annulée');
        } catch (error) {
            toast.error('Erreur lors du changement de statut');
        }
    };

    const handleCreateUser = async (newData: any) => {
        try {
            const response = await adminService.createUser(newData);
            setUsers([response.data, ...users]);
            setIsAddModalOpen(false);
            toast.success('Utilisateur créé avec succès');
        } catch (error: any) {
            const msg = error?.response?.data?.message || 'Erreur lors de la création';
            toast.error(msg);
        }
    };

    const handleUpdateUser = async (updatedData: any) => {
        try {
            const response = await adminService.advancedUpdateUser(editingUser.id, updatedData);
            setUsers(users.map(u => u.id === editingUser.id ? { ...u, ...response.data } : u));
            setEditingUser(null);
            toast.success('Utilisateur mis à jour');
        } catch (error) {
            toast.error('Erreur lors de la mise à jour avancée');
        }
    };

    const roleOptions = [
        { value: "", label: "Tous les Rôles" },
        { value: "STUDENT", label: "Étudiants" },
        { value: "TRAINER", label: "Formateurs" },
        { value: "ADMIN", label: "Administrateurs" },
    ];

    const goalOptions = [
        { value: "", label: "Tous les Objectifs" },
        { value: "ACADEMIC", label: "🎓 Académique" },
        { value: "LANGUAGES", label: "🌍 Langues" },
        { value: "MIXTE", label: "🎓🌍 Mixte" },
    ];

    const verificationOptions = [
        { value: "", label: "Toutes Vérifications" },
        { value: "verified", label: "✅ Vérifié" },
        { value: "notVerified", label: "❌ Non Vérifié" },
    ];

    const languageOptions = [
        { value: "", label: "Toutes les Langues" },
        { value: "ENGLISH", label: "🇬🇧 Anglais" },
        { value: "FRENCH", label: "🇫🇷 Français" },
        { value: "ITALIAN", label: "🇮🇹 Italien" },
        { value: "SPANISH", label: "🇪🇸 Espagnol" },
        { value: "GERMAN", label: "🇩🇪 Allemand" },
    ];

    const matiereOptions = [
        { value: "", label: "Toutes les Matières" },
        ...Array.from(new Set(packs.filter(p => !['Language', 'Langues'].includes(p.category)).map(p => p.name)))
            .map(name => ({ value: name, label: name }))
    ];

    const filteredUsers = users.filter(user => {
        const matchesRole = !selectedRole || user.role === selectedRole;
        const matchesSearch = user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.email.toLowerCase().includes(searchQuery.toLowerCase());

        let matchesGoal = true;
        if (selectedGoal) {
            if (user.role !== 'STUDENT') {
                matchesGoal = false;
            } else {
                const hasLanguageSub = user.subscriptions?.some((s: any) => s.pack?.category === 'Language' && s.status === 'ACTIVE');
                const hasAcademicSub = user.subscriptions?.some((s: any) => s.pack?.category !== 'Language' && s.status === 'ACTIVE');
                if (selectedGoal === 'ACADEMIC') {
                    matchesGoal = !!hasAcademicSub && !hasLanguageSub;
                } else if (selectedGoal === 'LANGUAGES') {
                    matchesGoal = !!hasLanguageSub && !hasAcademicSub;
                } else if (selectedGoal === 'MIXTE') {
                    matchesGoal = !!hasAcademicSub && !!hasLanguageSub;
                }
            }
        }

        let matchesVerification = true;
        if (selectedVerification === 'verified') matchesVerification = user.isVerified;
        if (selectedVerification === 'notVerified') matchesVerification = !user.isVerified;

        let matchesLanguage = true;
        if (selectedLanguage) {
            const hasLangSub = user.subscriptions?.some((s: any) =>
                s.pack?.name?.toLowerCase().includes(selectedLanguage.toLowerCase()) ||
                s.pack?.category?.toLowerCase() === 'language'
            );
            const hasLangSpec = user.specializations?.some((s: any) =>
                s.language === selectedLanguage
            );
            matchesLanguage = hasLangSub || hasLangSpec;
        }

        let matchesMatiere = true;
        if (selectedMatiere) {
            const hasMatiereSub = user.subscriptions?.some((s: any) => s.pack?.name === selectedMatiere);
            const hasMatiereSpec = user.specializations?.some((s: any) => s.subject === selectedMatiere);
            matchesMatiere = hasMatiereSub || hasMatiereSpec;
        }

        return matchesRole && matchesSearch && matchesGoal && matchesVerification && matchesLanguage && matchesMatiere;
    });

    const resetExtraFilters = () => {
        setSelectedGoal("");
        setSelectedVerification("");
        setSelectedLanguage("");
        setSelectedMatiere("");
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="w-12 h-12 border-4 border-riot-teal border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-12">
            {/* Header Actions */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h2 className="text-4xl font-black text-heading mb-2">Gestion des Utilisateurs 👥</h2>
                    <p className="text-body font-medium">Administrez les comptes, gérez les rôles et contrôlez les accès.</p>
                </div>

                <motion.button
                    whileHover={{
                        backgroundColor: "#ffb700",
                        boxShadow: "0 0 40px rgba(255, 183, 0, 0.4)",
                    }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setIsAddModalOpen(true)}
                    className="group relative flex items-center justify-center gap-4 bg-logo-yellow text-black font-black py-5 px-10 rounded-2xl transition-all duration-500 overflow-hidden border border-divider shadow-lg shadow-black/20"
                >
                    <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                    <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-[1500ms] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg] pointer-events-none" />
                    <UserPlus size={20} className="relative z-10 text-black group-hover:scale-110 transition-transform duration-500" />
                    <span className="relative z-10 uppercase tracking-[0.2em] text-xs font-black text-black">Ajouter un utilisateur</span>
                </motion.button>
            </div>

            <AnimatePresence>
                {(isAddModalOpen || editingUser) && (
                    <AddUserModal
                        initialData={editingUser}
                        levels={levels}
                        packs={packs}
                        onClose={() => {
                            setIsAddModalOpen(false);
                            setEditingUser(null);
                        }}
                        onAdd={(newData) => {
                            if (editingUser) {
                                handleUpdateUser(newData);
                            } else {
                                handleCreateUser(newData);
                            }
                        }}
                    />
                )}
            </AnimatePresence>

            {/* Filters Section */}
            <div className="bg-card border border-divider rounded-[2rem] p-6 space-y-4">
                <div className="flex flex-col lg:flex-row gap-4 items-center">
                    <div className="relative flex-1 w-full group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-heading/30 group-focus-within:text-riot-teal transition-colors" size={18} />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Rechercher par nom, email..."
                            className="w-full bg-card border border-divider rounded-xl py-3 pl-12 pr-4 text-sm text-heading focus:outline-none focus:border-divider transition-all placeholder:text-heading/20 font-bold"
                        />
                    </div>
                    <div className="flex items-center gap-4 w-full lg:w-auto">
                        <Dropdown
                            options={roleOptions}
                            value={selectedRole}
                            onChange={setSelectedRole}
                            placeholder="Filtrer par rôle"
                        />
                        <button
                            onClick={() => setShowExtraFilters(!showExtraFilters)}
                            className={`relative flex items-center space-x-2 border rounded-xl px-4 py-3 text-sm hover:bg-elevated transition-all whitespace-nowrap font-bold ${showExtraFilters || activeExtraFilterCount > 0
                                    ? 'bg-riot-teal/10 border-riot-teal/30 text-riot-teal'
                                    : 'bg-card border-divider text-heading/70'
                                }`}
                        >
                            <Filter size={18} />
                            <span>Plus de filtres</span>
                            {activeExtraFilterCount > 0 && (
                                <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-riot-teal text-black text-[10px] font-black flex items-center justify-center">
                                    {activeExtraFilterCount}
                                </span>
                            )}
                        </button>
                    </div>
                </div>

                {/* Extra Filters Row */}
                <AnimatePresence>
                    {showExtraFilters && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{
                                opacity: 1,
                                height: 'auto',
                                transitionEnd: { overflow: showExtraFilters ? 'visible' : 'hidden' }
                            }}
                            exit={{
                                opacity: 0,
                                height: 0,
                                overflow: 'hidden'
                            }}
                            className="overflow-hidden relative z-50"
                        >
                            <div className="flex flex-col lg:flex-row gap-4 items-center pt-4 border-t border-divider-soft">
                                <Dropdown
                                    options={goalOptions}
                                    value={selectedGoal}
                                    onChange={setSelectedGoal}
                                    placeholder="Objectif"
                                />
                                <Dropdown
                                    options={verificationOptions}
                                    value={selectedVerification}
                                    onChange={setSelectedVerification}
                                    placeholder="Vérification"
                                />
                                <Dropdown
                                    options={languageOptions}
                                    value={selectedLanguage}
                                    onChange={setSelectedLanguage}
                                    placeholder="Langue"
                                />
                                <Dropdown
                                    options={matiereOptions}
                                    value={selectedMatiere}
                                    onChange={setSelectedMatiere}
                                    placeholder="Matière"
                                />
                                {activeExtraFilterCount > 0 && (
                                    <button
                                        onClick={resetExtraFilters}
                                        className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-riot-red/70 hover:text-riot-red hover:bg-riot-red/5 transition-all font-bold"
                                    >
                                        <RotateCcw size={14} />
                                        <span>Réinitialiser</span>
                                    </button>
                                )}
                                <div className="flex-1" />
                                <span className="text-[10px] font-black text-heading/20 uppercase tracking-widest">
                                    {filteredUsers.length} résultat{filteredUsers.length !== 1 ? 's' : ''}
                                </span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Table Container */}
            <div className="bg-card border border-divider rounded-[2rem] overflow-hidden">
                <div className="overflow-x-auto overflow-visible">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-divider-soft">
                                <th className="py-8 px-8 text-xs font-black text-subtle uppercase tracking-[0.2em] min-w-[200px]">Utilisateur</th>
                                <th className="py-8 px-8 text-xs font-black text-subtle uppercase tracking-[0.2em] min-w-[320px]">Abonnements</th>
                                <th className="py-8 px-8 text-xs font-black text-subtle uppercase tracking-[0.2em]">Rôle / Statut</th>
                                <th className="py-8 px-8 text-xs font-black text-subtle uppercase tracking-[0.2em] w-[180px]">Date Inscription</th>
                                <th className="py-8 px-8 text-xs font-black text-subtle uppercase tracking-[0.2em] text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredUsers.map((user) => (
                                <tr key={user.id} className="group hover:bg-white/[0.02] transition-colors">
                                    <td className="py-7 px-8">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-riot-teal/20 to-riot-blue/20 flex items-center justify-center border border-divider-soft group-hover:scale-110 transition-transform shadow-lg shadow-black/20 overflow-hidden">
                                                {user.avatar ? (
                                                    <img src={getImageUrl(user.avatar)} alt={user.fullName} className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="text-riot-teal font-black text-lg">{user.fullName.split(' ').map((n: string) => n[0]).join('')}</span>
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-bold text-heading text-lg group-hover:text-riot-teal transition-colors tracking-tight">{user.fullName}</p>
                                                <p className="text-xs text-heading/30 uppercase tracking-[0.1em] mt-0.5">{user.email}</p>

                                                {user.phone && (
                                                    <p className="text-xs text-heading/20 font-medium mt-0.5 flex items-center gap-1">
                                                        <span className="opacity-50 text-[8px]">📞</span> {user.phone}
                                                    </p>
                                                )}

                                                {user.role === 'STUDENT' && user.groups && user.groups.length > 0 && (
                                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                                        {Array.from(new Set(user.groups.map((g: any) => g.level.name))).map((levelName: any, lIdx: number) => (
                                                            <div key={lIdx} className="flex items-center gap-1.5 px-2 py-0.5 bg-riot-blue/10 border border-riot-blue/20 rounded-md">
                                                                <span className="text-[11px] font-black uppercase tracking-tighter text-riot-blue">
                                                                    {levelName}
                                                                </span>
                                                                <div className="flex gap-1 border-l border-divider pl-1.5">
                                                                    {user.groups
                                                                        .filter((g: any) => g.level.name === levelName)
                                                                        .map((g: any, gIdx: number) => (
                                                                            <span key={gIdx} className="text-[11px] font-bold text-heading/40">
                                                                                {g.name}{g.pack ? <span className="text-heading/25"> · {g.pack.name}</span> : ''}
                                                                            </span>
                                                                        ))}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {user.role === 'TRAINER' && user.specializations && user.specializations.length > 0 && (
                                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                                        {user.specializations.map((spec: any, sIdx: number) => (
                                                            <div key={sIdx} className="flex flex-col gap-1 p-2 bg-card border border-divider rounded-xl">
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-xs font-black uppercase tracking-tighter text-riot-teal">
                                                                        {spec.subject || spec.language}
                                                                    </span>
                                                                    {spec.languageLevel && (
                                                                        <span className="text-[11px] font-black text-riot-teal px-1.5 py-0.5 bg-riot-teal/10 rounded-md border border-riot-teal/20">
                                                                            {spec.languageLevel}
                                                                        </span>
                                                                    )}
                                                                </div>

                                                                {spec.groups && spec.groups.length > 0 && (
                                                                    <div className="flex flex-wrap gap-1.5 mt-0.5">
                                                                        {Array.from(new Set(spec.groups.map((g: any) => g.level.name))).map((levelName: any, lIdx: number) => (
                                                                            <span key={lIdx} className="text-[11px] font-bold text-heading/40 flex items-center gap-1">
                                                                                <span className="text-heading/20">•</span>
                                                                                <span className="text-heading/60">{levelName}</span>
                                                                                <span className="opacity-50">
                                                                                    ({spec.groups
                                                                                        .filter((g: any) => g.level.name === levelName)
                                                                                        .map((g: any) => g.pack ? `${g.name} · ${g.pack.name}` : g.name)
                                                                                        .join(', ')})
                                                                                </span>
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    {/* Abonnements Column */}
                                    <td className="py-7 px-8">
                                        {user.role === 'STUDENT' && user.subscriptions && user.subscriptions.length > 0 ? (
                                            <div className="space-y-2 max-w-[320px]">

                                                {user.role === 'STUDENT' && user.subscriptions?.length > 0 && (
                                                    (() => {
                                                        const hasLanguageSub = user.subscriptions?.some((s: any) => s.pack?.category === 'Language' && s.status === 'ACTIVE');
                                                        const hasAcademicSub = user.subscriptions?.some((s: any) => s.pack?.category !== 'Language' && s.status === 'ACTIVE');
                                                        const isMixed = hasAcademicSub && hasLanguageSub;
                                                        const isLangOnly = hasLanguageSub && !hasAcademicSub;

                                                        return (
                                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-black uppercase tracking-widest border ${isLangOnly ? 'border-amber-500/20 text-amber-400 bg-amber-500/5' :
                                                                isMixed ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10' :
                                                                    'border-indigo-500/20 text-indigo-400 bg-indigo-500/5'
                                                                }`}>
                                                                {isLangOnly ? '🌍 Langues' : isMixed ? '🎓🌍 Mixte' : '🎓 Académique'}
                                                            </span>
                                                        );
                                                    })()
                                                )}

                                                {user.subscriptions.map((sub: any) => (
                                                    <div key={sub.id} className="flex items-center gap-2 flex-wrap">
                                                        <span className="text-xs font-bold text-heading/70 truncate max-w-[160px]">{sub.pack?.name || 'Pack'}</span>

                                                        <span className={`text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${sub.type === 'INDIVIDUAL'
                                                            ? 'border-purple-500/30 text-purple-400 bg-purple-500/10'
                                                            : 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'
                                                            }`}>
                                                            {sub.type === 'INDIVIDUAL' ? 'Individuel' : 'Groupe'}
                                                        </span>
                                                        <span className={`text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${sub.status === 'ACTIVE'
                                                            ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'
                                                            : 'border-amber-500/30 text-amber-400 bg-amber-500/10'
                                                            }`}>
                                                            {sub.status === 'ACTIVE' ? 'Actif' : 'En attente'}
                                                        </span>
                                                        <span className="text-[11px] font-bold text-heading/30">{sub.price} DT</span>
                                                        <button
                                                            onClick={() => handleDeleteSubscription(sub.id, user.id)}
                                                            className="p-1 hover:bg-red-500/10 text-heading/20 hover:text-red-500 rounded-md transition-colors"
                                                            title="Supprimer l'abonnement"
                                                        >
                                                            <XCircle size={14} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (<span className="text-xs text-heading/20 italic">-</span>
                                        )}
                                    </td>
                                    <td className="py-5 px-6">
                                        <div className="space-y-2">
                                            <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-widest border ${user.role === 'ADMIN' ? 'border-riot-gold/20 text-riot-gold bg-riot-gold/5' :
                                                user.role === 'TRAINER' ? 'border-riot-teal/20 text-riot-teal bg-riot-teal/5' :
                                                    'border-riot-blue/20 text-riot-blue bg-riot-blue/5'
                                                }`}>
                                                {user.role}
                                            </span>
                                            <div className="flex items-center">
                                                <div className={`w-1.5 h-1.5 rounded-full mr-2 ${user.isVerified ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]' : 'bg-riot-red shadow-[0_0_8px_rgba(239,68,68,0.6)]'}`} />
                                                <span className="text-xs font-bold text-heading/50 uppercase tracking-tighter">{user.isVerified ? 'Vérifié' : 'Non Vérifié'}</span>
                                            </div>
                                            {user.isSuspended && (
                                                <div className="flex items-center mt-1">
                                                    <Ban size={10} className="text-riot-red mr-1" />
                                                    <span className="text-[10px] font-black text-riot-red uppercase tracking-tighter">SUSPENDU</span>
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td className="py-7 px-8">
                                        <span className="text-xs font-black text-heading/30 tracking-widest">{new Date(user.createdAt).toLocaleDateString()}</span>
                                    </td>
                                    <td className="py-5 px-6 text-right">
                                        <div className="flex items-center justify-end gap-2 text-glow-yellow">
                                            {[
                                                {
                                                    icon: ShieldCheck,
                                                    color: 'text-emerald-500 hover:scale-125',
                                                    label: 'Accepter Profile',
                                                    show: user.role === 'STUDENT' && !user.isVerified,
                                                    action: () => handleToggleStatus(user)
                                                },
                                                { icon: Edit2, color: 'hover:text-riot-teal', label: 'Modifier', show: true, action: () => setEditingUser(user) },
                                                {
                                                    icon: Ban,
                                                    color: user.isSuspended ? 'text-riot-red scale-110 bg-riot-red/10' : 'hover:text-riot-red',
                                                    label: user.isSuspended ? 'Réactiver' : 'Suspendre',
                                                    show: true,
                                                    action: () => handleToggleSuspension(user)
                                                },
                                                { icon: Trash2, color: 'hover:text-riot-red', label: 'Supprimer', show: true, action: () => handleDeleteUser(user.id) }
                                            ].filter(b => b.show).map((btn, idx) => (
                                                <button
                                                    key={idx}
                                                    onClick={btn.action}
                                                    className={`p-2.5 rounded-xl bg-white/0 hover:bg-card text-subtle transition-all duration-300 ${btn.color} hover:scale-110`}
                                                    title={btn.label}
                                                >
                                                    <btn.icon size={18} />
                                                </button>
                                            ))}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default UserManagement;
