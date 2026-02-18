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
    ArrowLeft
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import { getImageUrl } from '../../lib/utils';

interface Lesson {
    id: string;
    title: string;
    type: 'video' | 'pdf' | 'image' | 'text';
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
}

const CourseCreator: React.FC<CourseCreatorProps> = ({ onCancel, courseId, onView }) => {
    const { user } = useAuth();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [thumbnailUrl, setThumbnailUrl] = useState('');
    const [selectedClassId, setSelectedClassId] = useState('');
    const [classes, setClasses] = useState<any[]>([]);
    const [modules, setModules] = useState<Module[]>([]);
    const [isFetching, setIsFetching] = useState(false);
    const [isPublishing, setIsPublishing] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    React.useEffect(() => {
        const fetchClasses = async () => {
            try {
                const response = await api.get('/classes');
                setClasses(response.data.data);
            } catch (err) {
                console.error("Failed to fetch classes", err);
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
                setSelectedClassId(c.classId?.toString() || '');
                setThumbnailUrl(c.thumbnailUrl || '');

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

        fetchClasses();
        fetchCourse();
    }, [courseId]);

    const handleFileUpload = async (file: File) => {
        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file); // Use generic 'file' field

        try {
            const response = await api.post('/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            return response.data.data.url;
        } catch (err) {
            console.error("Upload failed", err);
            setError("Échec du téléchargement du fichier.");
            return null;
        } finally {
            setIsUploading(false);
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
        if (!title.trim() || !selectedClassId) {
            setError("Le titre et la classe sont requis.");
            return;
        }

        setIsPublishing(true);
        setError(null);

        try {
            const payload = {
                title,
                description,
                authorId: user?.id,
                classId: selectedClassId,
                thumbnailUrl,
                modules: modules.map(m => ({
                    title: m.title,
                    lessons: m.lessons.map(l => ({
                        title: l.title,
                        type: l.type,
                        content: l.content
                    }))
                }))
            };

            if (courseId) {
                await api.put(`/courses/${courseId}`, payload);
                alert("Cours mis à jour avec succès !");
            } else {
                await api.post('/courses', payload);
                alert("Cours publié avec succès !");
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
                        <p className="text-slate-400 font-medium text-slate-500 truncate">Structurez votre programme comme sur Coursera.</p>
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
                        <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Catégorie / Classe</label>
                        <select
                            value={selectedClassId}
                            onChange={(e) => setSelectedClassId(e.target.value)}
                            className="w-full bg-riot-obsidian border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-logo-yellow/50 transition-all appearance-none"
                        >
                            <option value="">Sélectionner une classe</option>
                            {classes.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>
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
                                className="rounded-[2rem] border border-white/10 bg-white/[0.03] overflow-hidden"
                            >
                                {/* Module Header */}
                                <div className="p-6 flex items-center justify-between group">
                                    <div className="flex items-center gap-4 flex-1">
                                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center font-black text-logo-yellow border border-white/5">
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
                                            className="bg-transparent border-none text-xl font-black text-white focus:outline-none w-full"
                                        />
                                    </div>
                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => toggleModule(module.id)} className="p-2 hover:bg-white/5 rounded-lg text-slate-400">
                                            {module.isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                        </button>
                                        <button onClick={() => removeModule(module.id)} className="p-2 hover:bg-red-500/10 rounded-lg text-red-500">
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>

                                {/* Lessons List */}
                                {module.isOpen && (
                                    <div className="px-6 pb-6 space-y-3">
                                        <div className="h-px bg-white/5 mb-6" />

                                        {module.lessons.map((lesson, lIndex) => (
                                            <div key={lesson.id} className="p-4 rounded-2xl bg-riot-obsidian border border-white/5 flex items-center gap-4 group/lesson">
                                                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-[10px] font-black text-slate-500">
                                                    {lIndex + 1}
                                                </div>

                                                <div className="flex-1">
                                                    <div className="flex items-center gap-3">
                                                        <div className="text-logo-yellow">
                                                            {lesson.type === 'video' && <Video className="w-4 h-4" />}
                                                            {lesson.type === 'pdf' && <FileText className="w-4 h-4" />}
                                                            {lesson.type === 'image' && <ImageIcon className="w-4 h-4" />}
                                                            {lesson.type === 'text' && <Type className="w-4 h-4" />}
                                                        </div>
                                                        <input
                                                            type="text"
                                                            value={lesson.title}
                                                            onChange={(e) => updateLesson(module.id, lesson.id, { title: e.target.value })}
                                                            className="bg-transparent border-none text-sm font-bold text-white focus:outline-none w-full"
                                                        />
                                                    </div>

                                                    {lesson.type === 'text' ? (
                                                        <textarea
                                                            value={lesson.content}
                                                            onChange={(e) => updateLesson(module.id, lesson.id, { content: e.target.value })}
                                                            placeholder="Saisissez votre texte ici..."
                                                            className="w-full mt-2 bg-black/20 border border-white/5 rounded-xl p-3 text-xs text-slate-400 focus:outline-none focus:border-logo-yellow/30 transition-all resize-none"
                                                            rows={2}
                                                        />
                                                    ) : (
                                                        <div className="mt-3 flex flex-wrap items-center gap-2">
                                                            <div className="flex-1 min-w-[200px] relative group/input">
                                                                <input
                                                                    type="text"
                                                                    value={lesson.content}
                                                                    onChange={(e) => updateLesson(module.id, lesson.id, { content: e.target.value })}
                                                                    placeholder={lesson.type === 'video' ? "Coller un lien (YouTube, Vimeo...)" : "Coller un lien externe..."}
                                                                    className="w-full bg-black/20 border border-white/5 rounded-xl px-4 py-2 text-[10px] text-slate-400 focus:outline-none focus:border-logo-yellow/30 transition-all pl-8"
                                                                />
                                                                <Layout className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-600" />
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-[10px] font-black text-slate-600 uppercase">OU</span>
                                                                <button
                                                                    disabled={isUploading}
                                                                    onClick={() => {
                                                                        const input = document.createElement('input');
                                                                        input.type = 'file';
                                                                        input.accept = lesson.type === 'pdf' ? '.pdf' : lesson.type === 'image' ? 'image/*' : '*/*';
                                                                        input.onchange = (e) => handleUploadLesson(module.id, lesson.id, e as any);
                                                                        input.click();
                                                                    }}
                                                                    className={`px-4 py-2 rounded-xl bg-white/5 border border-white/5 text-[10px] font-black uppercase text-slate-400 hover:bg-white/10 hover:text-white transition-all flex items-center gap-2 ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                                >
                                                                    {isUploading ? (
                                                                        <Save className="w-3 h-3 animate-spin" />
                                                                    ) : (
                                                                        <Plus className="w-3 h-3" />
                                                                    )}
                                                                    {isUploading ? 'Envoi...' : 'Uploader'}
                                                                </button>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-1 opacity-0 group-hover/lesson:opacity-100 transition-opacity">
                                                    <button onClick={() => removeLesson(module.id, lesson.id)} className="p-2 hover:bg-red-500/10 rounded-lg text-red-500">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}

                                        {/* Add Lesson Actions */}
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
                                            {[
                                                { type: 'video', label: 'Vidéo', icon: Video },
                                                { type: 'pdf', label: 'PDF', icon: FileText },
                                                { type: 'image', label: 'Photo', icon: ImageIcon },
                                                { type: 'text', label: 'Texte', icon: Type },
                                            ].map((btn) => (
                                                <button
                                                    key={btn.type}
                                                    onClick={() => addLesson(module.id, btn.type as any)}
                                                    className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/5 hover:border-white/10 transition-all gap-2 group"
                                                >
                                                    <btn.icon className="w-5 h-5 text-slate-500 group-hover:text-logo-yellow transition-colors" />
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-white">{btn.label}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {modules.length === 0 && (
                        <div className="p-20 text-center border-2 border-dashed border-white/5 rounded-[3rem]">
                            <Layout className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                            <p className="text-slate-500 font-medium">Votre programme est vide. Commencez par ajouter un module.</p>
                            <button
                                onClick={addModule}
                                className="mt-6 px-8 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold transition-all"
                            >
                                Créer le premier module
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CourseCreator;
