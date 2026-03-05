import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Plus,
    Video,
    FileText,
    Users,
    ChevronRight,
    Edit3,
    Trash2,
    Eye,
    Loader2
} from 'lucide-react';
import api from '../../lib/api';
import { getImageUrl } from '../../lib/utils';

interface CourseManagementProps {
    initialCourses?: any[];
    classes?: any[];
    hasLoadedInitial?: boolean;
    onUpdateCourses?: (courses: any[]) => void;
    onInitCreate?: () => void;
    onEdit?: (id: number) => void;
    onView?: (id: number) => void;
    filterContext?: {
        levelId?: number;
        groupId?: number;
        groupName?: string;
        className?: string;
        subject?: string;
        language?: string;
        level?: string
    } | null;
}

const CourseManagement: React.FC<CourseManagementProps> = ({
    initialCourses = [],
    hasLoadedInitial = false,
    onUpdateCourses,
    onInitCreate,
    onEdit,
    onView,
    filterContext
}) => {
    const [localCourses, setLocalCourses] = useState<any[]>(initialCourses);
    const [isLoading, setIsLoading] = useState(false);
    const searchQuery = "";

    const fetchData = React.useCallback(async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();

            if (filterContext) {
                if (filterContext.levelId) params.append('levelId', filterContext.levelId.toString());
                if (filterContext.groupId) params.append('groupId', filterContext.groupId.toString());

                if (filterContext.language && !filterContext.subject) {
                    params.append('language', filterContext.language);
                    params.append('category', 'Langues');
                    if (filterContext.level) params.append('languageLevel', filterContext.level);
                } else if (filterContext.subject) {
                    params.append('subject', filterContext.subject);
                }
            }

            if (searchQuery) params.append('title', searchQuery);

            const coursesRes = await api.get(`/courses?${params.toString()}`);
            const data = coursesRes.data.data;
            setLocalCourses(data);
            if (onUpdateCourses) onUpdateCourses(data);
        } catch (error) {
            console.error("Failed to fetch data", error);
        } finally {
            setIsLoading(false);
        }
    }, [filterContext, onUpdateCourses]);

    React.useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleDelete = async (id: number, title: string) => {
        if (!window.confirm(`Êtes-vous sûr de vouloir supprimer le cours "${title}" ? Cette action est irréversible.`)) {
            return;
        }

        try {
            await api.delete(`/courses/${id}`);
            setLocalCourses(prev => prev.filter(c => c.id !== id));
        } catch (error) {
            console.error("Delete failed", error);
            alert("Erreur lors de la suppression du cours.");
        }
    };


    const getThemeColor = () => {
        const sub = filterContext?.subject || filterContext?.language || '';
        const s = sub.toLowerCase();
        if (s.includes('math')) return { primary: 'text-indigo-400', bg: 'bg-indigo-500/10', border: 'border-indigo-500/20', shadow: 'shadow-indigo-500/10' };
        if (s.includes('physique') || s.includes('science')) return { primary: 'text-riot-teal', bg: 'bg-riot-teal/10', border: 'border-riot-teal/20', shadow: 'shadow-riot-teal/10' };
        if (s.includes('informatique')) return { primary: 'text-logo-yellow', bg: 'bg-logo-yellow/10', border: 'border-logo-yellow/20', shadow: 'shadow-logo-yellow/10' };
        if (filterContext?.language) return { primary: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', shadow: 'shadow-amber-500/10' };
        return { primary: 'text-logo-blue', bg: 'bg-white/10', border: 'border-white/10', shadow: 'shadow-white/5' };
    };

    const theme = getThemeColor();

    return (
        <div className="space-y-12 pb-32 pt-4">
            {/* Contextual Header */}
            <div className="relative p-10 rounded-[3rem] bg-white/[0.02] border border-white/10 overflow-hidden shadow-2xl">
                <div className={`absolute top-0 right-0 w-80 h-80 blur-[100px] rounded-full opacity-10 -mr-40 -mt-40 ${theme.primary.replace('text-', 'bg-')}`} />

                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <span className={`px-4 py-1.5 rounded-full ${theme.bg} ${theme.border} ${theme.primary} text-[10px] font-black uppercase tracking-[0.2em]`}>
                                {filterContext?.className || "Espace Formateur"}
                            </span>
                            {filterContext?.groupName && (
                                <span className={`px-4 py-1.5 rounded-full bg-riot-teal/10 border border-riot-teal/20 text-riot-teal text-[10px] font-black uppercase tracking-[0.2em]`}>
                                    Groupe {filterContext.groupName}
                                </span>
                            )}
                            {!filterContext?.groupName && filterContext?.levelId && (
                                <span className={`px-4 py-1.5 rounded-full bg-logo-yellow/10 border border-logo-yellow/20 text-logo-yellow text-[10px] font-black uppercase tracking-[0.2em]`}>
                                    Vue d'ensemble
                                </span>
                            )}
                        </div>

                        <h2 className="text-5xl font-black text-white leading-tight tracking-tight">
                            {filterContext ? (
                                filterContext.language ? `Langue : ${filterContext.language}` : filterContext.subject
                            ) : "Gestion des Cours"}
                        </h2>

                        <p className="text-slate-500 font-medium max-w-xl text-lg">
                            Pilotez votre programme pédagogique et suivez l'évolution de vos contenus en temps réel.
                        </p>
                    </div>

                    <button
                        onClick={() => onInitCreate && onInitCreate()}
                        className="px-8 py-5 bg-logo-yellow text-black rounded-2xl font-black flex items-center justify-center gap-3 hover:scale-105 transition-all shadow-2xl shadow-logo-yellow/20 group shrink-0"
                    >
                        <Plus className="w-6 h-6 group-hover:rotate-90 transition-transform" />
                        <span>Créer un Cours</span>
                    </button>
                </div>
            </div>

            {/* Course Grid */}
            <div className="space-y-6">
                <div className="flex items-center justify-between px-4">
                    <h3 className="text-sm font-black text-slate-500 uppercase tracking-[0.3em]">Vos Publications</h3>
                    <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{localCourses.length} Cours au total</div>
                </div>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-32 space-y-4">
                        <Loader2 className="w-12 h-12 animate-spin text-logo-yellow" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Chargement de votre bibliothèque...</span>
                    </div>
                ) : localCourses.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-32 text-center rounded-[3rem] bg-white/[0.01] border-2 border-dashed border-white/5 mx-2">
                        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
                            <FileText className="w-10 h-10 text-slate-700" />
                        </div>
                        <h4 className="text-xl font-black text-slate-400 uppercase tracking-tighter mb-2">Aucun cours publié ici</h4>
                        <p className="text-slate-600 text-sm font-medium">Commencez par créer votre premier contenu pédagogique pour ce groupe.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6">
                        {localCourses.map((course, idx) => (
                            <motion.div
                                key={course.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className="group p-8 rounded-[3rem] bg-white/[0.03] border border-white/10 hover:border-white/20 hover:bg-white/[0.05] transition-all flex flex-col lg:flex-row lg:items-center gap-10 relative overflow-hidden shadow-xl"
                            >
                                {/* Thumbnail */}
                                <div className="w-full lg:w-64 h-40 rounded-[2rem] bg-riot-obsidian flex items-center justify-center relative overflow-hidden shrink-0 border border-white/10 shadow-2xl">
                                    {course.thumbnailUrl ? (
                                        <img
                                            src={getImageUrl(course.thumbnailUrl)}
                                            alt={course.title}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                        />
                                    ) : (
                                        <div className={`w-full h-full flex items-center justify-center ${theme.bg}`}>
                                            <FileText className={`w-12 h-12 opacity-30 ${theme.primary}`} />
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>

                                {/* Main Info */}
                                <div className="flex-1 space-y-4">
                                    <div className="flex flex-wrap items-center gap-3">
                                        <span className={`px-3 py-1 rounded-lg ${theme.bg} ${theme.border} ${theme.primary} text-[9px] font-black uppercase tracking-widest`}>
                                            {course.category}
                                        </span>
                                        {course.type === 'video' && (
                                            <span className="px-3 py-1 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5">
                                                <Video size={10} /> Video
                                            </span>
                                        )}
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                                            {course.level?.name || 'Général'}
                                        </span>
                                    </div>

                                    <h3 className="text-3xl font-black text-white group-hover:text-logo-yellow transition-colors leading-tight">
                                        {course.title}
                                    </h3>

                                    <div className="flex items-center gap-8 text-sm font-bold text-slate-500">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                                                <Users size={14} className={theme.primary} />
                                            </div>
                                            <span>{course._count?.enrollments || 0} Inscrits</span>
                                        </div>
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                                                <Edit3 size={14} className="text-slate-400" />
                                            </div>
                                            <span>{new Date(course.createdAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Luxury Actions */}
                                <div className="flex items-center gap-4 lg:pl-10 lg:border-l border-white/5">
                                    <div className="grid grid-cols-2 gap-3 lg:flex lg:items-center lg:gap-4">
                                        <button
                                            onClick={() => onView && onView(course.id)}
                                            className="px-6 py-4 rounded-2xl bg-white/5 hover:bg-logo-yellow text-slate-400 hover:text-black transition-all flex items-center justify-center group/act shadow-lg"
                                        >
                                            <Eye size={20} className="group-hover/act:scale-110 transition-transform" />
                                        </button>
                                        <button
                                            onClick={() => onEdit && onEdit(course.id)}
                                            className="px-6 py-4 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all flex items-center justify-center group/act shadow-lg"
                                        >
                                            <Edit3 size={20} className="group-hover/act:scale-110 transition-transform" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(course.id, course.title)}
                                            className="px-6 py-4 rounded-2xl bg-white/5 hover:bg-red-500/10 text-slate-400 hover:text-red-500 transition-all flex items-center justify-center group/act lg:order-last"
                                        >
                                            <Trash2 size={20} className="group-hover/act:scale-110 transition-transform" />
                                        </button>

                                        <div className="hidden lg:block w-px h-10 bg-white/5 mx-2" />

                                        <button className={`hidden lg:flex items-center h-[52px] gap-3 px-8 rounded-2xl ${theme.bg} ${theme.border} ${theme.primary} font-black text-[10px] uppercase tracking-[0.2em] hover:brightness-125 transition-all shadow-xl ${theme.shadow}`}>
                                            Détails <ChevronRight size={14} />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CourseManagement;
