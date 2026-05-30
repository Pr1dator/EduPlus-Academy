import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    Video,
    FileText,
    Image as ImageIcon,
    Type,
    Trash2,
    ChevronDown,
    ChevronUp,
    Save,
    Eye,
    ArrowLeft,
    Headphones,
    Play,
    Loader2,
    Layers,
    GripVertical,
    Send,
    FileEdit
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import { getImageUrl } from '../../lib/utils';

interface Lesson {
    id: string;
    title: string;
    type: 'video' | 'pdf' | 'image' | 'text' | 'audio';
    content: string;
}

interface Module {
    id: string;
    title: string;
    lessons: Lesson[];
    isOpen: boolean;
}

interface CourseCreatorProps {
    courseId?: number | null;
    onCancel?: () => void;
    onView?: (id: number) => void;
    preFillContext?: {
        levelId?: number;
        groupId?: number;
        groupName?: string;
        subject?: string;
        language?: string;
        level?: string;
        className?: string;
    } | null;
}

const CourseCreator: React.FC<CourseCreatorProps> = ({ onCancel, courseId, onView, preFillContext }) => {
    const { user } = useAuth();

    // ── Form state ──
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [thumbnailUrl, setThumbnailUrl] = useState('');
    const [selectedLevelId, setSelectedLevelId] = useState(preFillContext?.levelId?.toString() || '');
    const [selectedGroupId, setSelectedGroupId] = useState(preFillContext?.groupId?.toString() || '');
    const [category, setCategory] = useState<'Scientifique' | 'Informatique' | 'Langues' | ''>(
        preFillContext?.language ? 'Langues' : (preFillContext?.subject ? 'Scientifique' : '')
    );
    const [subject, setSubject] = useState<string>(preFillContext?.subject || '');
    const [language, setLanguage] = useState<string>(preFillContext?.language || '');
    const [languageLevel, setLanguageLevel] = useState<string>((preFillContext?.level as any) || '');

    const [levels, setLevels] = useState<any[]>([]);
    const [groups, setGroups] = useState<any[]>([]);
    const [modules, setModules] = useState<Module[]>([]);

    // ── UI state ──
    const [isFetching, setIsFetching] = useState(false);
    const [isPublishing, setIsPublishing] = useState(false);
    const [isSavingDraft, setIsSavingDraft] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [coursePublished, setCoursePublished] = useState<boolean>(false);

    // ── Fetch levels + groups ──
    React.useEffect(() => {
        const fetchLevels = async () => {
            try {
                const response = await api.get('/classes');
                setLevels(response.data.data);
            } catch (err) {
                console.error("Failed to fetch levels", err);
            }
        };

        const fetchCourse = async () => {
            if (!courseId) return;
            setIsFetching(true);
            try {
                const response = await api.get(`/courses/${courseId}`);
                const c = response.data.data;
                setTitle(c.title);
                setDescription(c.description || '');
                setSelectedLevelId(c.levelId?.toString() || '');
                setThumbnailUrl(c.thumbnailUrl || '');
                setCategory(c.category || '');
                setSubject(c.subject || '');
                setLanguage(c.language || '');
                setLanguageLevel(c.languageLevel || '');
                setCoursePublished(c.published ?? true);

                // Load groups for this level
                if (c.levelId) {
                    try {
                        const groupsRes = await api.get(`/classes/${c.levelId}`);
                        setGroups(groupsRes.data.data?.groups || []);
                    } catch { /* ignore */ }
                }

                // Set groupId from the course's group connections
                if (c.groups?.length > 0) {
                    setSelectedGroupId(c.groups[0].id.toString());
                }

                const mappedModules = c.modules.map((m: any) => ({
                    id: m.id.toString(),
                    title: m.title,
                    isOpen: true,
                    lessons: m.lessons.map((l: any) => ({
                        id: l.id.toString(),
                        title: l.title,
                        type: l.type.toLowerCase(),
                        content: l.type === 'TEXT' ? l.content : (l.url || l.content)
                    }))
                }));
                setModules(mappedModules);
            } catch (err) {
                console.error("Failed to fetch course", err);
                setError("Erreur lors de la récupération du cours.");
            } finally {
                setIsFetching(false);
            }
        };

        fetchLevels();
        fetchCourse();
    }, [courseId]);

    // ── Fetch groups when level changes ──
    React.useEffect(() => {
        if (!selectedLevelId) {
            setGroups([]);
            return;
        }
        const fetchGroups = async () => {
            try {
                const response = await api.get(`/classes/${selectedLevelId}`);
                setGroups(response.data.data?.groups || []);
            } catch (err) {
                console.error("Failed to fetch groups", err);
                setGroups([]);
            }
        };
        fetchGroups();
    }, [selectedLevelId]);

    // ── File upload ──
    const handleFileUpload = async (file: File) => {
        setIsUploading(true);
        setUploadProgress(0);
        const formData = new FormData();
        formData.append('file', file);
        try {
            const response = await api.post('/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                onUploadProgress: (progressEvent: any) => {
                    const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setUploadProgress(progress);
                }
            });
            return response.data.data.url;
        } catch (err) {
            console.error("Upload failed", err);
            setError("Échec du téléchargement du fichier.");
            return null;
        } finally {
            setIsUploading(false);
            setUploadProgress(0);
        }
    };

    const handleUploadThumbnail = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const url = await handleFileUpload(file);
        if (url) setThumbnailUrl(url);
    };

    const handleUploadLesson = async (moduleId: string, lessonId: string, e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const url = await handleFileUpload(file);
        if (url) updateLesson(moduleId, lessonId, { content: url });
    };

    // ── Save (Draft or Publish) ──
    const handleSave = async (publish: boolean) => {
        setError(null);
        setSuccessMsg(null);

        if (!title.trim()) {
            setError("Le titre du cours est requis.");
            return;
        }

        // Only validate category/subject/language when publishing
        if (publish) {
            if (!category) {
                setError("Veuillez sélectionner une catégorie.");
                return;
            }
            if (category === 'Scientifique' && (!selectedLevelId || !subject)) {
                setError("La classe et la matière sont requises pour un cours académique.");
                return;
            }
            if (category === 'Langues' && (!language || !languageLevel)) {
                setError("La langue et le niveau sont requis pour les cours de langues.");
                return;
            }
        }

        if (publish) {
            setIsPublishing(true);
        } else {
            setIsSavingDraft(true);
        }

        // Normalize language codes to French display names for DB consistency
        const LANG_CODE_TO_NAME: Record<string, string> = {
            'FRENCH': 'Français', 'ENGLISH': 'Anglais', 'ITALIAN': 'Italien',
            'SPANISH': 'Espagnol', 'GERMAN': 'Allemand',
        };
        const normalizedLanguage = LANG_CODE_TO_NAME[language] || language;
        const normalizedCategory = category === 'Langues' ? 'Language' : category;

        try {
            const payload = {
                title,
                description,
                authorId: user?.id,
                levelId: category === 'Scientifique' ? parseInt(selectedLevelId) : null,
                groupId: selectedGroupId ? parseInt(selectedGroupId) : null,
                category: normalizedCategory || null,
                subject: (category === 'Scientifique' || category === 'Informatique') ? subject : null,
                language: category === 'Langues' ? normalizedLanguage : null,
                languageLevel: category === 'Langues' ? languageLevel : null,
                type: category === 'Langues' ? 'LANGUAGE' : 'CLASS',
                thumbnailUrl,
                published: publish,
                modules: modules.map(m => ({
                    title: m.title,
                    lessons: m.lessons.map(l => ({
                        title: l.title,
                        type: l.type.toUpperCase(),
                        content: l.content
                    }))
                }))
            };

            if (courseId) {
                await api.put(`/courses/${courseId}`, payload);
                setSuccessMsg(publish ? "Cours publié avec succès !" : "Brouillon enregistré avec succès !");
            } else {
                await api.post('/courses', payload);
                setSuccessMsg(publish ? "Cours publié avec succès !" : "Brouillon enregistré avec succès !");
            }

            setTimeout(() => {
                if (onCancel) onCancel();
            }, 800);
        } catch (err: any) {
            setError(err.response?.data?.message || "Échec de l'enregistrement.");
        } finally {
            setIsPublishing(false);
            setIsSavingDraft(false);
        }
    };

    // ── Module / Lesson CRUD ──
    const addModule = () => {
        setModules([...modules, {
            id: Math.random().toString(36).substr(2, 9),
            title: `Module ${modules.length + 1}`,
            lessons: [],
            isOpen: true
        }]);
    };

    const removeModule = (id: string) => setModules(modules.filter(m => m.id !== id));
    const toggleModule = (id: string) => setModules(modules.map(m => m.id === id ? { ...m, isOpen: !m.isOpen } : m));

    const addLesson = (moduleId: string, type: Lesson['type']) => {
        setModules(modules.map(mod => {
            if (mod.id === moduleId) {
                return {
                    ...mod,
                    lessons: [...mod.lessons, {
                        id: Math.random().toString(36).substr(2, 9),
                        title: `Nouvelle leçon`,
                        type,
                        content: ''
                    }]
                };
            }
            return mod;
        }));
    };

    const removeLesson = (moduleId: string, lessonId: string) => {
        setModules(modules.map(mod =>
            mod.id === moduleId ? { ...mod, lessons: mod.lessons.filter(l => l.id !== lessonId) } : mod
        ));
    };

    const updateLesson = (moduleId: string, lessonId: string, updates: Partial<Lesson>) => {
        setModules(modules.map(mod =>
            mod.id === moduleId
                ? { ...mod, lessons: mod.lessons.map(l => l.id === lessonId ? { ...l, ...updates } : l) }
                : mod
        ));
    };

    // ── Computed ──
    const totalLessons = modules.reduce((sum, m) => sum + m.lessons.length, 0);
    const isEditing = !!courseId;
    const contextLocked = !!preFillContext;

    // ── Context info line ──
    const contextLabel = preFillContext
        ? preFillContext.groupName
            ? `${preFillContext.className || ''} · Groupe ${preFillContext.groupName}`
            : `${preFillContext.className || ''} · Vue d'ensemble`
        : null;

    const lessonTypes: { type: Lesson['type']; label: string; icon: any; color: string }[] = [
        { type: 'video', label: 'Vidéo', icon: Video, color: 'text-blue-400 hover:bg-blue-500/10' },
        { type: 'audio', label: 'Audio', icon: Headphones, color: 'text-purple-400 hover:bg-purple-500/10' },
        { type: 'pdf', label: 'PDF', icon: FileText, color: 'text-amber-400 hover:bg-amber-500/10' },
        { type: 'image', label: 'Image', icon: ImageIcon, color: 'text-teal-400 hover:bg-teal-500/10' },
        { type: 'text', label: 'Texte', icon: Type, color: 'text-body hover:bg-slate-500/10' },
    ];

    // ════════════════════════════════════════
    //  RENDER
    // ════════════════════════════════════════
    return (
        <div className="max-w-4xl mx-auto pb-20 space-y-6">
            {/* ── Header ── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <button
                        onClick={onCancel}
                        className="p-2.5 rounded-xl bg-card border border-divider text-body hover:text-heading transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div>
                        <h2 className="text-2xl font-bold text-heading">
                            {isEditing ? 'Modifier le cours' : 'Nouveau cours'}
                        </h2>
                        <div className="flex items-center gap-2 mt-0.5">
                            {isEditing && !coursePublished && (
                                <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-black uppercase tracking-widest">
                                    Brouillon
                                </span>
                            )}
                            {isEditing && coursePublished && (
                                <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest">
                                    Publié
                                </span>
                            )}
                            {contextLabel && (
                                <p className="text-sm text-subtle">
                                    {contextLabel}
                                    {preFillContext?.subject && <span className="text-indigo-400 ml-1">— {preFillContext.subject}</span>}
                                    {preFillContext?.language && <span className="text-amber-400 ml-1">— {preFillContext.language}</span>}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {courseId && onView && (
                        <button
                            onClick={() => onView(courseId)}
                            className="px-4 py-2.5 rounded-xl bg-card border border-divider text-sm font-medium text-body hover:text-heading transition-colors flex items-center gap-2"
                        >
                            <Eye className="w-4 h-4" /> Aperçu
                        </button>
                    )}
                    {/* Save as Draft button — only show when not already published */}
                    {!(isEditing && coursePublished) && (
                        <button
                            onClick={() => handleSave(false)}
                            disabled={isSavingDraft || isPublishing || isFetching}
                            className={`px-5 py-2.5 rounded-xl bg-card border border-divider text-sm font-medium text-body hover:text-heading hover:border-amber-500/30 transition-all flex items-center gap-2 ${(isSavingDraft || isFetching) ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            <FileEdit className="w-4 h-4" />
                            {isSavingDraft ? 'Enregistrement...' : 'Enregistrer le brouillon'}
                        </button>
                    )}
                    <button
                        onClick={() => handleSave(true)}
                        disabled={isPublishing || isSavingDraft || isFetching}
                        className={`px-6 py-2.5 rounded-xl bg-white text-black text-sm font-bold flex items-center gap-2 hover:bg-white/90 transition-all ${(isPublishing || isFetching) ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {isEditing && coursePublished ? (
                            <><Save className="w-4 h-4" />{isPublishing ? 'Enregistrement...' : 'Enregistrer'}</>
                        ) : (
                            <><Send className="w-4 h-4" />{isPublishing ? 'Publication...' : 'Publier'}</>
                        )}
                    </button>
                </div>
            </div>

            {/* ── Alerts ── */}
            <AnimatePresence>
                {error && (
                    <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium"
                    >{error}</motion.div>
                )}
                {successMsg && (
                    <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium"
                    >{successMsg}</motion.div>
                )}
            </AnimatePresence>

            {/* ── Course Settings Card ── */}
            <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] overflow-hidden">
                <div className="px-6 py-4 border-b border-divider-soft">
                    <h3 className="text-sm font-bold text-heading">Informations du cours</h3>
                </div>

                <div className="p-6 space-y-5">
                    {/* Title */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-subtle">Titre du cours *</label>
                        <input
                            type="text"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            placeholder="ex: Les fonctions trigonométriques"
                            className="w-full bg-white/[0.03] border border-divider rounded-xl px-4 py-3 text-sm text-heading placeholder:text-slate-600 focus:outline-none focus:border-divider transition-all"
                        />
                    </div>

                    {/* Category + Subject/Language row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-subtle">Catégorie *</label>
                            <select
                                value={category}
                                onChange={e => {
                                    setCategory(e.target.value as any);
                                    setSubject('');
                                    setLanguage('');
                                    setLanguageLevel('');
                                    if (e.target.value !== 'Scientifique') {
                                        setSelectedLevelId('');
                                        setSelectedGroupId('');
                                    }
                                }}
                                disabled={contextLocked}
                                className={`w-full bg-white/[0.03] border border-divider rounded-xl px-4 py-3 text-sm text-heading focus:outline-none focus:border-divider transition-all appearance-none ${contextLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                <option value="">Sélectionner</option>
                                <option value="Scientifique">Académique</option>
                                <option value="Informatique">Informatique</option>
                                <option value="Langues">Langues</option>
                            </select>
                        </div>

                        {/* Dynamic second field based on category */}
                        {category === 'Scientifique' && (
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-subtle">Matière *</label>
                                <select
                                    value={subject}
                                    onChange={e => setSubject(e.target.value)}
                                    disabled={contextLocked && !!preFillContext?.subject}
                                    className={`w-full bg-white/[0.03] border border-divider rounded-xl px-4 py-3 text-sm text-heading focus:outline-none focus:border-divider transition-all appearance-none ${contextLocked && preFillContext?.subject ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <option value="">Sélectionner une matière</option>
                                    <option value="Mathématiques">Mathématiques</option>
                                    <option value="Physique-Chimie">Physique-Chimie</option>
                                    <option value="SVT">Sciences de la Vie et de la Terre</option>
                                    <option value="Informatique">Informatique</option>
                                    <option value="Philosophie">Philosophie</option>
                                    <option value="Arabe">Arabe</option>
                                    <option value="Français">Français</option>
                                    <option value="Anglais">Anglais</option>
                                    <option value="Histoire-Géographie">Histoire-Géographie</option>
                                    {/* Show prefilled subject if not in the list */}
                                    {preFillContext?.subject && !['Mathématiques', 'Physique-Chimie', 'SVT', 'Informatique', 'Philosophie', 'Arabe', 'Français', 'Anglais', 'Histoire-Géographie'].includes(preFillContext.subject) && (
                                        <option value={preFillContext.subject}>{preFillContext.subject}</option>
                                    )}
                                </select>
                            </div>
                        )}

                        {category === 'Informatique' && (
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-subtle">Sujet</label>
                                <select
                                    value={subject}
                                    onChange={e => setSubject(e.target.value)}
                                    className="w-full bg-white/[0.03] border border-divider rounded-xl px-4 py-3 text-sm text-heading focus:outline-none focus:border-divider transition-all appearance-none"
                                >
                                    <option value="">Sélectionner</option>
                                    <option value="REACT">React / Frontend</option>
                                    <option value="NODE">Node.js / Backend</option>
                                    <option value="MOBILE">Flutter / Mobile</option>
                                    <option value="AI">Intelligence Artificielle</option>
                                    <option value="DESIGN">UI/UX Design</option>
                                </select>
                            </div>
                        )}

                        {category === 'Langues' && (
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-subtle">Langue *</label>
                                <select
                                    value={language}
                                    onChange={e => setLanguage(e.target.value)}
                                    disabled={contextLocked && !!preFillContext?.language}
                                    className={`w-full bg-white/[0.03] border border-divider rounded-xl px-4 py-3 text-sm text-heading focus:outline-none focus:border-divider transition-all appearance-none ${contextLocked && preFillContext?.language ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <option value="">Sélectionner</option>
                                    <option value="FRENCH">Français</option>
                                    <option value="ENGLISH">Anglais</option>
                                    <option value="ITALIAN">Italien</option>
                                    <option value="SPANISH">Espagnol</option>
                                    <option value="GERMAN">Allemand</option>
                                </select>
                            </div>
                        )}
                    </div>

                    {/* Level + Group row (for academic courses) */}
                    {category === 'Scientifique' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-subtle">Classe (Niveau) *</label>
                                <select
                                    value={selectedLevelId}
                                    onChange={e => {
                                        setSelectedLevelId(e.target.value);
                                        setSelectedGroupId('');
                                    }}
                                    disabled={contextLocked && !!preFillContext?.levelId}
                                    className={`w-full bg-white/[0.03] border border-divider rounded-xl px-4 py-3 text-sm text-heading focus:outline-none focus:border-divider transition-all appearance-none ${contextLocked && preFillContext?.levelId ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <option value="">Sélectionner un niveau</option>
                                    {levels.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                    {/* Show prefilled level if not loaded yet */}
                                    {preFillContext?.className && !levels.find(c => c.id.toString() === selectedLevelId) && (
                                        <option value={selectedLevelId}>{preFillContext.className}</option>
                                    )}
                                </select>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-subtle">
                                    Groupe
                                    <span className="text-slate-600 ml-1">(optionnel — laisser vide = tous les groupes)</span>
                                </label>
                                <select
                                    value={selectedGroupId}
                                    onChange={e => setSelectedGroupId(e.target.value)}
                                    disabled={contextLocked && !!preFillContext?.groupId}
                                    className={`w-full bg-white/[0.03] border border-divider rounded-xl px-4 py-3 text-sm text-heading focus:outline-none focus:border-divider transition-all appearance-none ${contextLocked && preFillContext?.groupId ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <option value="">Tous les groupes</option>
                                    {groups.map((g: any) => (
                                        <option key={g.id} value={g.id}>{g.name}</option>
                                    ))}
                                    {/* Prefilled group fallback */}
                                    {preFillContext?.groupId && preFillContext?.groupName && !groups.find((g: any) => g.id.toString() === selectedGroupId) && (
                                        <option value={preFillContext.groupId.toString()}>{preFillContext.groupName}</option>
                                    )}
                                </select>
                            </div>
                        </div>
                    )}

                    {/* Language Level (for language courses) */}
                    {category === 'Langues' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-subtle">Niveau requis *</label>
                                <select
                                    value={languageLevel}
                                    onChange={e => setLanguageLevel(e.target.value)}
                                    disabled={contextLocked && !!preFillContext?.level}
                                    className={`w-full bg-white/[0.03] border border-divider rounded-xl px-4 py-3 text-sm text-heading focus:outline-none focus:border-divider transition-all appearance-none ${contextLocked && preFillContext?.level ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <option value="">Sélectionner</option>
                                    <option value="A1">A1 - Débutant</option>
                                    <option value="A2">A2 - Élémentaire</option>
                                    <option value="B1">B1 - Intermédiaire</option>
                                    <option value="B2">B2 - Intermédiaire+</option>
                                    <option value="C1">C1 - Avancé</option>
                                    <option value="C2">C2 - Maîtrise</option>
                                </select>
                            </div>
                        </div>
                    )}

                    {/* Description */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-subtle">Description</label>
                        <textarea
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            rows={3}
                            placeholder="Décrivez le contenu et les objectifs de ce cours..."
                            className="w-full bg-white/[0.03] border border-divider rounded-xl px-4 py-3 text-sm text-heading placeholder:text-slate-600 focus:outline-none focus:border-divider transition-all resize-none"
                        />
                    </div>

                    {/* Thumbnail */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-subtle">Miniature</label>
                        <div className="flex items-center gap-4">
                            <div className="w-36 h-20 rounded-xl bg-white/[0.03] border border-divider overflow-hidden flex items-center justify-center shrink-0 group relative">
                                {thumbnailUrl ? (
                                    <>
                                        <img src={getImageUrl(thumbnailUrl)} alt="Thumbnail" className="w-full h-full object-cover" />
                                        <button
                                            onClick={() => setThumbnailUrl('')}
                                            className="absolute inset-0 bg-red-600/80 items-center justify-center hidden group-hover:flex transition-all"
                                        >
                                            <Trash2 className="w-4 h-4 text-heading" />
                                        </button>
                                    </>
                                ) : (
                                    <ImageIcon className="w-6 h-6 text-slate-700" />
                                )}
                            </div>
                            <div className="flex-1 flex items-center gap-3">
                                <input
                                    type="text"
                                    value={thumbnailUrl}
                                    onChange={e => setThumbnailUrl(e.target.value)}
                                    placeholder="URL de l'image..."
                                    className="flex-1 bg-white/[0.03] border border-divider rounded-xl px-4 py-2.5 text-sm text-heading placeholder:text-slate-600 focus:outline-none focus:border-divider transition-all"
                                />
                                <label className="cursor-pointer px-4 py-2.5 rounded-xl bg-card border border-divider text-xs font-medium text-body hover:text-heading transition-all flex items-center gap-2 shrink-0">
                                    <Plus className="w-3.5 h-3.5" />
                                    {isUploading ? `${uploadProgress}%` : 'Upload'}
                                    <input type="file" className="hidden" accept="image/*" onChange={handleUploadThumbnail} disabled={isUploading} />
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Curriculum Builder ── */}
            <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] overflow-hidden">
                <div className="px-6 py-4 border-b border-divider-soft flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Layers className="w-4 h-4 text-subtle" />
                        <h3 className="text-sm font-bold text-heading">Programme</h3>
                        <span className="text-xs text-slate-600">{modules.length} module{modules.length > 1 ? 's' : ''} · {totalLessons} leçon{totalLessons > 1 ? 's' : ''}</span>
                    </div>
                    <button
                        onClick={addModule}
                        className="px-4 py-2 rounded-xl bg-card border border-divider text-xs font-medium text-body hover:text-heading transition-all flex items-center gap-2"
                    >
                        <Plus className="w-3.5 h-3.5" /> Module
                    </button>
                </div>

                <div className="p-4 space-y-3">
                    <AnimatePresence>
                        {modules.map((module, mIndex) => (
                            <motion.div
                                key={module.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, height: 0 }}
                                className="rounded-xl border border-white/[0.06] bg-white/[0.01] overflow-hidden"
                            >
                                {/* Module Header */}
                                <div className="px-4 py-3 flex items-center gap-3 bg-white/[0.02]">
                                    <GripVertical className="w-4 h-4 text-slate-700 shrink-0" />
                                    <span className="text-xs font-bold text-subtle shrink-0">{String(mIndex + 1).padStart(2, '0')}</span>
                                    <div className="flex-1 relative flex items-center group/modinput">
                                        <input
                                            type="text"
                                            value={module.title}
                                            onChange={e => {
                                                const newMods = [...modules];
                                                newMods[mIndex].title = e.target.value;
                                                setModules(newMods);
                                            }}
                                            className="w-full bg-white/[0.02] border border-divider hover:border-divider-strong focus:border-logo-yellow/30 rounded-xl pl-4 pr-10 py-2 text-sm font-bold text-heading focus:outline-none focus:bg-white/[0.04] transition-all"
                                            placeholder="Nom du module (ex: Algèbre)"
                                        />
                                        <FileEdit className="w-3.5 h-3.5 text-slate-600 absolute right-3 pointer-events-none group-focus-within/modinput:text-logo-yellow/50 transition-colors" />
                                    </div>
                                    <div className="flex items-center gap-1 shrink-0">
                                        <span className="text-[10px] text-slate-600 mr-2">{module.lessons.length} leçon{module.lessons.length > 1 ? 's' : ''}</span>
                                        <button onClick={() => toggleModule(module.id)} className="p-1.5 hover:bg-card rounded-lg text-subtle transition-colors">
                                            {module.isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                        </button>
                                        <button onClick={() => removeModule(module.id)} className="p-1.5 hover:bg-red-500/10 rounded-lg text-slate-600 hover:text-red-400 transition-colors">
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>

                                {/* Lessons */}
                                {module.isOpen && (
                                    <div className="p-4 space-y-3 bg-white/[0.01] border-t border-divider-soft">
                                        {module.lessons.map((lesson, lIndex) => (
                                            <div key={lesson.id} className="group/lesson relative p-4 rounded-2xl bg-card border border-divider hover:border-divider-strong transition-all duration-200 space-y-3 shadow-sm">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-[10px] font-black text-slate-500 shrink-0">{mIndex + 1}.{lIndex + 1}</span>
                                                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${lesson.type === 'video' ? 'bg-blue-500/10 text-blue-400' :
                                                        lesson.type === 'audio' ? 'bg-purple-500/10 text-purple-400' :
                                                            lesson.type === 'pdf' ? 'bg-amber-500/10 text-amber-400' :
                                                                lesson.type === 'image' ? 'bg-teal-500/10 text-teal-400' :
                                                                    'bg-slate-500/10 text-body'
                                                        }`}>
                                                        {lesson.type === 'video' && <Video className="w-4 h-4" />}
                                                        {lesson.type === 'audio' && <Headphones className="w-4 h-4" />}
                                                        {lesson.type === 'pdf' && <FileText className="w-4 h-4" />}
                                                        {lesson.type === 'image' && <ImageIcon className="w-4 h-4" />}
                                                        {lesson.type === 'text' && <Type className="w-4 h-4" />}
                                                    </div>
                                                    <div className="flex-1 relative flex items-center group/lesinput">
                                                        <input
                                                            type="text"
                                                            value={lesson.title}
                                                            onChange={e => updateLesson(module.id, lesson.id, { title: e.target.value })}
                                                            className="w-full bg-white/[0.02] border border-divider-soft hover:border-divider rounded-xl pl-4 pr-10 py-2 text-sm text-heading placeholder:text-slate-600 focus:outline-none focus:border-logo-yellow/30 focus:bg-white/[0.04] transition-all"
                                                            placeholder="Nom de la leçon (ex: Introduction)"
                                                        />
                                                        <FileEdit className="w-3.5 h-3.5 text-slate-600 absolute right-3 pointer-events-none group-focus-within/lesinput:text-logo-yellow/50 transition-colors" />
                                                    </div>
                                                    <button 
                                                        onClick={() => removeLesson(module.id, lesson.id)} 
                                                        className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all shrink-0 cursor-pointer"
                                                        title="Supprimer la leçon"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>

                                                {/* Content field */}
                                                {lesson.type === 'text' ? (
                                                    <textarea
                                                        value={lesson.content}
                                                        onChange={e => updateLesson(module.id, lesson.id, { content: e.target.value })}
                                                        placeholder="Saisissez le contenu texte de la leçon..."
                                                        rows={4}
                                                        className="w-full bg-elevated border border-divider rounded-xl px-4 py-3 text-xs text-body placeholder:text-slate-600 focus:outline-none focus:border-divider focus:bg-elevated transition-all resize-none"
                                                    />
                                                ) : (
                                                    <div className="flex items-center gap-3">
                                                        <input
                                                            type="text"
                                                            value={lesson.content}
                                                            onChange={e => updateLesson(module.id, lesson.id, { content: e.target.value })}
                                                            placeholder={
                                                                lesson.type === 'video' ? "Lien vidéo (ex: YouTube, Vimeo, etc.)" :
                                                                    lesson.type === 'audio' ? "Lien du fichier audio (URL)" :
                                                                        lesson.type === 'pdf' ? "Lien du document PDF (URL)" :
                                                                            "Lien de l'image (URL)"
                                                            }
                                                            className="flex-1 bg-elevated border border-divider rounded-xl px-4 py-2 text-xs text-body placeholder:text-slate-600 focus:outline-none focus:border-divider transition-all"
                                                        />
                                                        <button
                                                            disabled={isUploading}
                                                            onClick={() => {
                                                                const input = document.createElement('input');
                                                                input.type = 'file';
                                                                input.accept =
                                                                    lesson.type === 'pdf' ? '.pdf' :
                                                                        lesson.type === 'image' ? 'image/*' :
                                                                            lesson.type === 'video' ? 'video/*' :
                                                                                lesson.type === 'audio' ? 'audio/*' : '*/*';
                                                                input.onchange = (e) => handleUploadLesson(module.id, lesson.id, e as any);
                                                                input.click();
                                                            }}
                                                            className="px-4 py-2.5 rounded-xl bg-card border border-divider hover:border-logo-yellow/20 text-xs font-bold text-body hover:text-heading transition-all flex items-center gap-1.5 shrink-0"
                                                        >
                                                            <Plus className="w-3.5 h-3.5" />
                                                            {lesson.content ? 'Remplacer' : 'Upload'}
                                                        </button>
                                                    </div>
                                                )}

                                                {/* Content preview */}
                                                {lesson.content && lesson.type !== 'text' && (
                                                    <div className="flex items-center gap-2 text-xs text-slate-500 pl-1">
                                                        {lesson.type === 'video' && lesson.content.includes('youtube') && <Play className="w-3.5 h-3.5 text-red-500" />}
                                                        <span className="truncate max-w-lg">Fichier lié : <span className="underline">{lesson.content}</span></span>
                                                    </div>
                                                )}
                                            </div>
                                        ))}

                                        {/* Add Lesson Toolbar */}
                                        <div className="pt-3 border-t border-divider-soft flex flex-col sm:flex-row sm:items-center gap-3">
                                            <span className="text-[10px] font-black uppercase tracking-wider text-slate-600 pl-1">Ajouter une leçon :</span>
                                            <div className="flex flex-wrap gap-2">
                                                {lessonTypes.map(lt => (
                                                    <button
                                                        key={lt.type}
                                                        onClick={() => addLesson(module.id, lt.type)}
                                                        className="px-3.5 py-2 rounded-xl bg-card border border-divider hover:border-logo-yellow/30 hover:bg-logo-yellow/5 text-[10px] font-black uppercase tracking-wider text-body hover:text-heading flex items-center gap-1.5 transition-all"
                                                    >
                                                        <lt.icon className="w-3.5 h-3.5" />
                                                        {lt.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {/* Empty state */}
                    {modules.length === 0 && (
                        <div className="py-16 flex flex-col items-center justify-center text-center">
                            <Layers className="w-12 h-12 text-slate-800 mb-4" />
                            <h4 className="text-base font-bold text-subtle mb-1">Aucun module</h4>
                            <p className="text-sm text-slate-600 mb-6">Commencez par créer votre premier module.</p>
                            <button
                                onClick={addModule}
                                className="px-5 py-2.5 rounded-xl bg-white text-black text-sm font-bold hover:bg-white/90 transition-all"
                            >
                                Créer le premier module
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* ── Upload Overlay ── */}
            <AnimatePresence>
                {isUploading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-overlay backdrop-blur-sm flex items-center justify-center"
                    >
                        <div className="bg-card border border-divider rounded-2xl p-8 text-center space-y-5 w-full max-w-sm">
                            <Loader2 className="w-10 h-10 text-heading animate-spin mx-auto" />
                            <div>
                                <p className="text-sm font-bold text-heading">Téléchargement en cours</p>
                                <p className="text-xs text-subtle mt-1">{uploadProgress}%</p>
                            </div>
                            <div className="w-full h-1.5 bg-card rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${uploadProgress}%` }}
                                    className="h-full bg-white rounded-full"
                                />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CourseCreator;
