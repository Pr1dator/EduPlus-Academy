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
    Layout,
    ArrowLeft,
    Headphones,
    Play,
    Loader2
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
        className?: string; // Kept for display if needed
    } | null;
}

const CourseCreator: React.FC<CourseCreatorProps> = ({ onCancel, courseId, onView, preFillContext }) => {
    const { user } = useAuth();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [thumbnailUrl, setThumbnailUrl] = useState('');
    const [selectedLevelId, setSelectedLevelId] = useState(preFillContext?.levelId?.toString() || '');
    const [category, setCategory] = useState<'Scientifique' | 'Informatique' | 'Langues' | ''>(
        preFillContext?.language ? 'Langues' : (preFillContext?.subject ? 'Scientifique' : '')
    );
    const [language, setLanguage] = useState<string>(preFillContext?.subject || preFillContext?.language || ''); // Used as Subject/Language Name

    const [languageLevel, setLanguageLevel] = useState<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | '' | 'ALL'>(
        (preFillContext?.level as any) || ''
    );
    const [levels, setLevels] = useState<any[]>([]);
    const [modules, setModules] = useState<Module[]>([]);
    const [isFetching, setIsFetching] = useState(false);
    const [isPublishing, setIsPublishing] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [uploadProgress, setUploadProgress] = useState(0);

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
                setLanguage(c.subject || c.language || '');
                setLanguageLevel(c.languageLevel || '');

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
        if (url) {
            updateLesson(moduleId, lessonId, { content: url });
        }
    };

    const handlePublish = async () => {
        if (!title.trim()) {
            setError("Le titre est requis.");
            return;
        }

        if (category === 'Scientifique' && (!selectedLevelId || !language)) {
            setError("La classe et la matière sont requises.");
            return;
        }

        if (category === 'Langues' && (!language || !languageLevel)) {
            setError("La langue et le niveau sont requis pour les cours de langues.");
            return;
        }

        setIsPublishing(true);
        setError(null);

        try {
            const payload = {
                title,
                description,
                authorId: user?.id,
                levelId: category === 'Scientifique' ? parseInt(selectedLevelId) : null,
                groupId: preFillContext?.groupId || null,
                category,
                subject: (category === 'Scientifique' || category === 'Informatique') ? language : null,
                language: category === 'Langues' ? language : null, // Added missing language field
                languageLevel: category === 'Langues' ? languageLevel : null,
                type: category === 'Langues' ? 'LANGUAGE' : 'CLASS',
                thumbnailUrl,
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
            } else {
                await api.post('/courses', payload);
            }
            if (onCancel) onCancel();
        } catch (err: any) {
            setError(err.response?.data?.message || "Échec de la publication.");
        } finally {
            setIsPublishing(false);
        }
    };

    const addModule = () => {
        const newModule: Module = {
            id: Math.random().toString(36).substr(2, 9),
            title: `Module ${modules.length + 1}`,
            lessons: [],
            isOpen: true
        };
        setModules([...modules, newModule]);
    };

    const addLesson = (moduleId: string, type: Lesson['type']) => {
        setModules(modules.map(mod => {
            if (mod.id === moduleId) {
                const newLesson: Lesson = {
                    id: Math.random().toString(36).substr(2, 9),
                    title: `Nouvelle leçon (${type})`,
                    type,
                    content: ''
                };
                return { ...mod, lessons: [...mod.lessons, newLesson] };
            }
            return mod;
        }));
    };

    const removeModule = (id: string) => {
        setModules(modules.filter(m => m.id !== id));
    };

    const removeLesson = (moduleId: string, lessonId: string) => {
        setModules(modules.map(mod => {
            if (mod.id === moduleId) {
                return { ...mod, lessons: mod.lessons.filter(l => l.id !== lessonId) };
            }
            return mod;
        }));
    };

    const updateLesson = (moduleId: string, lessonId: string, updates: Partial<Lesson>) => {
        setModules(modules.map(mod => {
            if (mod.id === moduleId) {
                return {
                    ...mod,
                    lessons: mod.lessons.map(l => l.id === lessonId ? { ...l, ...updates } : l)
                };
            }
            return mod;
        }));
    };

    const toggleModule = (id: string) => {
        setModules(modules.map(m => m.id === id ? { ...m, isOpen: !m.isOpen } : m));
    };

    return (
        <div className="space-y-8 pb-20 max-w-5xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4 min-w-0 flex-1">
                    <button
                        onClick={onCancel}
                        className="p-3 bg-white/5 border border-white/10 text-slate-400 rounded-xl hover:text-white transition-all shrink-0"
                        title="Annuler"
                    >
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <div className="truncate">
                        <h2 className="text-3xl font-black text-white truncate">Créer un Nouveau Cours</h2>
                        <div className="flex items-center gap-2 mt-1">
                            <p className="text-slate-400 font-medium text-slate-500 truncate">Structurez votre programme comme sur Coursera.</p>
                            {preFillContext?.groupName && (
                                <>
                                    <span className="text-slate-700">•</span>
                                    <span className="px-2 py-0.5 rounded-md bg-riot-teal/10 border border-riot-teal/20 text-riot-teal text-[10px] font-black uppercase tracking-widest">
                                        Assigné au Groupe: {preFillContext.groupName}
                                    </span>
                                </>
                            )}
                            {!preFillContext?.groupName && preFillContext?.levelId && (
                                <>
                                    <span className="text-slate-700">•</span>
                                    <span className="px-2 py-0.5 rounded-md bg-logo-yellow/10 border border-logo-yellow/20 text-logo-yellow text-[10px] font-black uppercase tracking-widest">
                                        Vue d'ensemble
                                    </span>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                    {courseId && (
                        <button
                            onClick={() => onView && onView(courseId)}
                            className="px-6 py-3 bg-white/5 border border-white/10 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-white/10 transition-all whitespace-nowrap"
                        >
                            <Eye className="w-5 h-5" />
                            Aperçu
                        </button>
                    )}
                    <button
                        onClick={handlePublish}
                        disabled={isPublishing || isFetching}
                        className={`px-8 py-3 bg-logo-yellow text-black rounded-xl font-black flex items-center gap-2 hover:scale-105 transition-transform shadow-xl shadow-logo-yellow/20 whitespace-nowrap ${(isPublishing || isFetching) ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        <Save className="w-5 h-5" />
                        {isPublishing ? 'Publication...' : 'Publier'}
                    </button>
                </div>
            </div>

            {error && (
                <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-bold">
                    {error}
                </div>
            )}

            {/* Course Metadata */}
            <div className="p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/10 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Titre du cours</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="ex: Design System Masterclass"
                            className="w-full bg-riot-obsidian border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-logo-yellow/50 transition-all"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Catégorie</label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value as any)}
                            disabled={!!preFillContext}
                            className={`w-full bg-riot-obsidian border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-logo-yellow/50 transition-all appearance-none ${preFillContext ? 'opacity-50 cursor-not-allowed bg-white/5' : ''}`}
                        >
                            <option value="Informatique">Informatique</option>
                            <option value="Langues">Langues</option>
                            <option value="Scientifique">Académique (Tunisie)</option>
                        </select>
                        {preFillContext && <p className="text-[10px] text-logo-yellow font-black mt-2 uppercase tracking-widest italic animate-pulse flex items-center gap-1">
                            <Plus className="w-3 h-3 rotate-45" /> Assignment Verrouillé
                        </p>}
                    </div>

                    {category === 'Scientifique' && (
                        <>
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Matière</label>
                                <select
                                    value={language}
                                    onChange={(e) => setLanguage(e.target.value)}
                                    disabled={!!preFillContext}
                                    className={`w-full bg-riot-obsidian border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-logo-yellow/50 transition-all appearance-none ${preFillContext ? 'opacity-50 cursor-not-allowed bg-white/5' : ''}`}
                                >
                                    <option value="">Sélectionner une matière</option>
                                    <option value={language}>{language}</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Niveau</label>
                                <select
                                    value={selectedLevelId}
                                    onChange={(e) => setSelectedLevelId(e.target.value)}
                                    disabled={!!preFillContext}
                                    className={`w-full bg-riot-obsidian border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-logo-yellow/50 transition-all appearance-none ${preFillContext ? 'opacity-50 cursor-not-allowed bg-white/5' : ''}`}
                                >
                                    <option value="">Sélectionner un niveau</option>
                                    {levels.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                    {preFillContext?.className && !levels.find(c => c.id.toString() === selectedLevelId) && (
                                        <option value={selectedLevelId}>{preFillContext.className}</option>
                                    )}
                                </select>
                            </div>
                        </>
                    )}

                    {category === 'Informatique' && (
                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Sujet (Tech)</label>
                            <select
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                className="w-full bg-riot-obsidian border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-logo-yellow/50 transition-all appearance-none"
                            >
                                <option value="">Sélectionner un sujet</option>
                                <option value="REACT">React / Frontend</option>
                                <option value="NODE">Node.js / Backend</option>
                                <option value="MOBILE">Flutter / Mobile</option>
                                <option value="AI">Intelligence Artificielle</option>
                                <option value="DESIGN">UI/UX Design</option>
                            </select>
                        </div>
                    )}

                    {category === 'Langues' && (
                        <>
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Langue</label>
                                <select
                                    value={language}
                                    onChange={(e) => setLanguage(e.target.value as any)}
                                    disabled={!!preFillContext}
                                    className={`w-full bg-riot-obsidian border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-logo-yellow/50 transition-all appearance-none ${preFillContext ? 'opacity-50 cursor-not-allowed bg-white/5' : ''}`}
                                >
                                    <option value="">Sélectionner une langue</option>
                                    <option value="FRENCH">Français</option>
                                    <option value="ENGLISH">Anglais</option>
                                    <option value="ITALIAN">Italien</option>
                                    <option value="SPANISH">Espagnol</option>
                                    <option value="GERMAN">Allemand</option>
                                    {preFillContext?.language && (
                                        <option value={preFillContext.language}>{preFillContext.language}</option>
                                    )}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Niveau Requis</label>
                                <select
                                    value={languageLevel}
                                    onChange={(e) => setLanguageLevel(e.target.value as any)}
                                    disabled={!!preFillContext}
                                    className={`w-full bg-riot-obsidian border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-logo-yellow/50 transition-all appearance-none ${preFillContext ? 'opacity-50 cursor-not-allowed bg-white/5' : ''}`}
                                >
                                    <option value="">Sélectionner un niveau</option>
                                    <option value="BEGINNER">Débutant (A1/A2)</option>
                                    <option value="INTERMEDIATE">Intermédiaire (B1/B2)</option>
                                    <option value="ADVANCED">Avancé (C1/C2)</option>
                                    {preFillContext?.level && (
                                        <option value={preFillContext.level}>{preFillContext.level}</option>
                                    )}
                                </select>
                            </div>
                        </>
                    )}
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Description</label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={3}
                        placeholder="Brève description du cours..."
                        className="w-full bg-riot-obsidian border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-logo-yellow/50 transition-all resize-none"
                    />
                </div>

                {/* Thumbnail Management */}
                <div className="space-y-4 pt-4 border-t border-white/5">
                    <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Miniature du cours (Thumbnail)</label>
                    <div className="flex flex-wrap items-center gap-6">
                        <div className="w-48 h-28 rounded-3xl bg-black/20 border border-white/10 overflow-hidden flex items-center justify-center group relative shrink-0">
                            {thumbnailUrl ? (
                                <>
                                    <img
                                        src={getImageUrl(thumbnailUrl)}
                                        alt="Thumbnail"
                                        className="w-full h-full object-cover"
                                    />
                                    <button
                                        onClick={() => setThumbnailUrl('')}
                                        className="absolute inset-0 bg-red-600/80 items-center justify-center hidden group-hover:flex transition-all"
                                    >
                                        <Trash2 className="w-6 h-6 text-white" />
                                    </button>
                                </>
                            ) : (
                                <div className="text-center space-y-2">
                                    {isUploading ? (
                                        <div className="animate-spin text-logo-yellow">
                                            <Save className="w-8 h-8 mx-auto" />
                                        </div>
                                    ) : (
                                        <>
                                            <ImageIcon className="w-8 h-8 text-slate-600 mx-auto" />
                                            <span className="text-[10px] font-black text-slate-600 uppercase">Aucune image</span>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                        <div className="flex-1 min-w-[300px] space-y-4">
                            <div className="relative group/input">
                                <input
                                    type="text"
                                    value={thumbnailUrl}
                                    onChange={(e) => setThumbnailUrl(e.target.value)}
                                    placeholder="Lien de l'image (URL)..."
                                    className="w-full bg-riot-obsidian border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:outline-none focus:border-logo-yellow/50 transition-all"
                                />
                                <Layout className="absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                            </div>
                            <div className="flex items-center gap-4">
                                <span className="text-[10px] font-black text-slate-600 uppercase">OU</span>
                                <label className="cursor-pointer px-8 py-3 rounded-2xl bg-white/5 border border-white/10 text-xs font-black uppercase tracking-widest text-slate-400 hover:bg-white/10 hover:text-white transition-all flex items-center gap-2">
                                    <Plus className="w-4 h-4" />
                                    {isUploading ? 'Téléchargement...' : 'Uploader une image'}
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handleUploadThumbnail}
                                        disabled={isUploading}
                                    />
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Curriculum Builder */}
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-black flex items-center gap-3">
                        <Layout className="w-6 h-6 text-logo-yellow" />
                        Programme d'études
                    </h3>
                    <button
                        onClick={addModule}
                        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-logo-yellow/10 text-logo-yellow font-black text-xs uppercase tracking-widest hover:bg-logo-yellow/20 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Ajouter un Module
                    </button>
                </div>

                <div className="space-y-4">
                    <AnimatePresence>
                        {modules.map((module, mIndex) => (
                            <motion.div
                                key={module.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="rounded-[2rem] border border-white/10 bg-white/[0.03] backdrop-blur-3xl overflow-hidden shadow-2xl"
                            >
                                {/* Module Header */}
                                <div className="p-6 flex items-center justify-between group bg-white/[0.02]">
                                    <div className="flex items-center gap-4 flex-1">
                                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-logo-yellow/20 to-transparent flex items-center justify-center font-black text-logo-yellow border border-logo-yellow/20 shadow-lg shadow-logo-yellow/5">
                                            {mIndex + 1}
                                        </div>
                                        <input
                                            type="text"
                                            value={module.title}
                                            onChange={(e) => {
                                                const newMods = [...modules];
                                                newMods[mIndex].title = e.target.value;
                                                setModules(newMods);
                                            }}
                                            className="bg-transparent border-none text-xl font-black text-white focus:outline-none w-full placeholder:text-slate-600"
                                            placeholder="Titre du Module"
                                        />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => toggleModule(module.id)} className="p-2 hover:bg-white/5 rounded-xl text-slate-400 transition-colors">
                                            {module.isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                        </button>
                                        <button onClick={() => removeModule(module.id)} className="p-2 hover:bg-red-500/10 rounded-xl text-red-500 transition-colors">
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>

                                {/* Lessons List */}
                                {module.isOpen && (
                                    <div className="px-6 pb-6 space-y-4">
                                        <div className="h-px bg-white/5 mb-6" />

                                        {module.lessons.map((lesson, lIndex) => (
                                            <div key={lesson.id} className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all group/lesson relative overflow-hidden">
                                                <div className="absolute top-0 left-0 w-1 h-full bg-logo-yellow/20 opacity-0 group-hover/lesson:opacity-100 transition-opacity" />

                                                <div className="flex gap-6">
                                                    {/* Lesson Preview */}
                                                    {lesson.type !== 'text' && (
                                                        <div className="w-32 h-20 rounded-2xl bg-black/40 border border-white/5 flex items-center justify-center overflow-hidden shrink-0 group/preview transition-transform hover:scale-105">
                                                            {lesson.content ? (
                                                                lesson.type === 'video' ? (
                                                                    <div className="relative w-full h-full flex items-center justify-center">
                                                                        {lesson.content.includes('youtube') ? (
                                                                            <img src={`https://img.youtube.com/vi/${lesson.content.split('v=')[1]?.split('&')[0] || lesson.content.split('/').pop()}/0.jpg`} className="w-full h-full object-cover opacity-50" alt="" />
                                                                        ) : (
                                                                            <Video className="w-8 h-8 text-white/20" />
                                                                        )}
                                                                        <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                                                                            <Play className="w-6 h-6 text-white" />
                                                                        </div>
                                                                    </div>
                                                                ) : lesson.type === 'image' ? (
                                                                    <img src={getImageUrl(lesson.content)} className="w-full h-full object-cover" alt="" />
                                                                ) : lesson.type === 'pdf' ? (
                                                                    <div className="flex flex-col items-center gap-1">
                                                                        <FileText className="w-8 h-8 text-logo-yellow" />
                                                                        <span className="text-[10px] font-black text-logo-yellow/50">PDF</span>
                                                                    </div>
                                                                ) : lesson.type === 'audio' ? (
                                                                    <div className="flex flex-col items-center gap-1">
                                                                        <Headphones className="w-8 h-8 text-purple-400" />
                                                                        <span className="text-[10px] font-black text-purple-400/50">AUDIO</span>
                                                                    </div>
                                                                ) : null
                                                            ) : (
                                                                <div className="flex flex-col items-center gap-2 text-slate-700">
                                                                    {lesson.type === 'video' && <Video className="w-6 h-6" />}
                                                                    {lesson.type === 'pdf' && <FileText className="w-6 h-6" />}
                                                                    {lesson.type === 'image' && <ImageIcon className="w-6 h-6" />}
                                                                    {lesson.type === 'audio' && <Headphones className="w-6 h-6" />}
                                                                    <span className="text-[8px] font-black uppercase">En attente</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}

                                                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                                                        <div className="flex items-center gap-4 mb-3">
                                                            <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-[10px] font-black text-slate-500 border border-white/5">
                                                                {lIndex + 1}
                                                            </div>
                                                            <div className="flex-1">
                                                                <input
                                                                    type="text"
                                                                    value={lesson.title}
                                                                    onChange={(e) => updateLesson(module.id, lesson.id, { title: e.target.value })}
                                                                    className="bg-transparent border-none text-base font-bold text-white focus:outline-none w-full placeholder:text-slate-600"
                                                                    placeholder="Titre de la leçon"
                                                                />
                                                            </div>
                                                            <div className="flex items-center gap-1 opacity-0 group-hover/lesson:opacity-100 transition-opacity">
                                                                <button onClick={() => removeLesson(module.id, lesson.id)} className="p-2 hover:bg-red-500/10 rounded-xl text-red-500 transition-colors">
                                                                    <Trash2 className="w-4 h-4" />
                                                                </button>
                                                            </div>
                                                        </div>

                                                        {lesson.type === 'text' ? (
                                                            <textarea
                                                                value={lesson.content}
                                                                onChange={(e) => updateLesson(module.id, lesson.id, { content: e.target.value })}
                                                                placeholder="Saisissez votre texte ici..."
                                                                className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-sm text-slate-300 focus:outline-none focus:border-logo-yellow/50 transition-all resize-none min-h-[100px]"
                                                                rows={3}
                                                            />
                                                        ) : (
                                                            <div className="flex flex-wrap items-center gap-3">
                                                                <div className="flex-1 min-w-[200px] relative">
                                                                    <input
                                                                        type="text"
                                                                        value={lesson.content}
                                                                        onChange={(e) => updateLesson(module.id, lesson.id, { content: e.target.value })}
                                                                        placeholder={
                                                                            lesson.type === 'video' ? "Lien (YouTube, Vimeo...)" :
                                                                                lesson.type === 'audio' ? "Lien vers fichier audio..." :
                                                                                    "Lien externe..."
                                                                        }
                                                                        className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-3 text-xs text-slate-400 focus:outline-none focus:border-logo-yellow/50 transition-all"
                                                                    />
                                                                </div>
                                                                <div className="flex items-center gap-3">
                                                                    <span className="text-[10px] font-black text-slate-600">OU</span>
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
                                                                        className={`px-6 py-3 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase text-slate-300 hover:bg-white/10 hover:text-white transition-all flex items-center gap-2 shadow-lg ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                                    >
                                                                        <Plus className="w-3.5 h-3.5" />
                                                                        {lesson.content ? 'Remplacer' : 'Uploader'}
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}

                                        {/* Add Lesson Actions */}
                                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-8">
                                            {[
                                                { type: 'video', label: 'Vidéo', icon: Video, color: 'hover:bg-blue-500/10 hover:border-blue-500/30' },
                                                { type: 'audio', label: 'Audio', icon: Headphones, color: 'hover:bg-purple-500/10 hover:border-purple-500/30' },
                                                { type: 'pdf', label: 'PDF', icon: FileText, color: 'hover:bg-amber-500/10 hover:border-amber-500/30' },
                                                { type: 'image', label: 'Photo', icon: ImageIcon, color: 'hover:bg-teal-500/10 hover:border-teal-500/30' },
                                                { type: 'text', label: 'Texte', icon: Type, color: 'hover:bg-slate-500/10 hover:border-slate-500/30' },
                                            ].map((btn) => (
                                                <button
                                                    key={btn.type}
                                                    onClick={() => addLesson(module.id, btn.type as any)}
                                                    className={`flex flex-col items-center justify-center p-6 rounded-[2rem] bg-white/[0.02] border border-white/5 shadow-lg transition-all gap-3 group ${btn.color}`}
                                                >
                                                    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                                                        <btn.icon className="w-6 h-6 text-slate-500 group-hover:text-white transition-colors" />
                                                    </div>
                                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 group-hover:text-white">{btn.label}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {modules.length === 0 && (
                        <div className="p-32 text-center border-2 border-dashed border-white/5 rounded-[4rem] bg-white/[0.01]">
                            <Layout className="w-20 h-20 text-slate-800 mx-auto mb-8" />
                            <h4 className="text-2xl font-black text-white/20 mb-2">Structure Vide</h4>
                            <p className="text-slate-600 font-medium text-lg">Votre programme est prêt à être construit.</p>
                            <button
                                onClick={addModule}
                                className="mt-10 px-10 py-4 bg-logo-yellow text-black rounded-2xl font-black hover:scale-105 transition-transform shadow-2xl shadow-logo-yellow/20"
                            >
                                Créer le premier module
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Uploading Overlay */}
            <AnimatePresence>
                {isUploading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-6"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="w-full max-w-md bg-riot-obsidian border border-white/10 rounded-[3rem] p-10 text-center space-y-8 shadow-[0_50px_100px_rgba(0,0,0,0.5)]"
                        >
                            <div className="relative w-24 h-24 mx-auto">
                                <Loader2 className="w-full h-full text-logo-yellow animate-spin" />
                                <div className="absolute inset-0 flex items-center justify-center text-xs font-black text-white">
                                    {uploadProgress}%
                                </div>
                            </div>
                            <div className="space-y-4">
                                <h3 className="text-2xl font-black text-white">Téléchargement en cours</h3>
                                <p className="text-slate-500 font-medium">Veuillez patienter pendant que nous traitons votre média.</p>
                            </div>
                            <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden p-1 shadow-inner border border-white/5">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${uploadProgress}%` }}
                                    className="h-full bg-gradient-to-r from-logo-yellow to-amber-500 rounded-full shadow-[0_0_20px_rgba(255,183,0,0.4)]"
                                />
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CourseCreator;
