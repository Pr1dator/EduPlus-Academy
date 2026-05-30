import React, { useState, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    Plus,
    FileText,
    Users,
    ChevronRight,
    Edit3,
    Trash2,
    Eye,
    Loader2,
    Search,
    X,
    UserCircle,
    Rocket,
    FileEdit
} from 'lucide-react';
import api from '../../lib/api';
import { getImageUrl } from '../../lib/utils';
import { toast } from 'react-hot-toast';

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
        displayLanguage?: string;
        level?: string;
        isIndividual?: boolean;
        languageLevel?: string;
        category?: string;
        published?: boolean;
    } | null;
}

const CourseCardSkeleton = () => (
    <div className="p-8 rounded-[3rem] bg-white/[0.03] border border-divider-soft flex flex-col lg:flex-row lg:items-center gap-10 relative overflow-hidden animate-pulse">
        <div className="w-full lg:w-64 h-40 rounded-[2rem] bg-white/5 shrink-0" />
        <div className="flex-1 space-y-4">
            <div className="flex gap-3">
                <div className="w-16 h-4 bg-white/5 rounded-lg" />
                <div className="w-20 h-4 bg-white/5 rounded-lg" />
            </div>
            <div className="w-3/4 h-8 bg-white/5 rounded-xl" />
            <div className="flex gap-8">
                <div className="w-24 h-4 bg-white/5 rounded-lg" />
                <div className="w-24 h-4 bg-white/5 rounded-lg" />
            </div>
        </div>
        <div className="hidden lg:block w-32 h-12 bg-white/5 rounded-2xl" />
    </div>
);

const CourseManagement: React.FC<CourseManagementProps> = ({
    initialCourses = [],
    onUpdateCourses,
    onInitCreate,
    onEdit,
    onView,
    filterContext
}) => {
    const [localCourses, setLocalCourses] = useState<any[]>(initialCourses);
    const [isLoading, setIsLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState<"newest" | "oldest" | "students">("newest");
    const [groupStudents, setGroupStudents] = useState<any[]>([]);
    const [isLoadingStudents, setIsLoadingStudents] = useState(false);
    const [showStudentsModal, setShowStudentsModal] = useState(false);
    const [publishFilter, setPublishFilter] = useState<'all' | 'published' | 'draft'>('all');

    const onUpdateCoursesRef = useRef(onUpdateCourses);
    onUpdateCoursesRef.current = onUpdateCourses;

    const fetchData = React.useCallback(async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();

            if (filterContext) {
                if (filterContext.levelId) params.append('levelId', filterContext.levelId.toString());
                if (filterContext.groupId) params.append('groupId', filterContext.groupId.toString());

                if (filterContext.language && !filterContext.subject) {
                    params.append('language', filterContext.language);
                    params.append('category', 'Language');
                    if (filterContext.level) params.append('languageLevel', filterContext.level);
                } else if (filterContext.subject) {
                    params.append('subject', filterContext.subject);
                }
            }

            if (searchQuery) params.append('title', searchQuery);

            const coursesRes = await api.get(`/courses?${params.toString()}`);
            const data = coursesRes.data.data;
            setLocalCourses(data);
            if (onUpdateCoursesRef.current) onUpdateCoursesRef.current(data);
        } catch (error) {
            console.error("Failed to fetch data", error);
        } finally {
            setIsLoading(false);
        }
    }, [filterContext, searchQuery]);

    React.useEffect(() => {
        // Clear old results immediately when context filters change to show skeleton
        if (filterContext) setLocalCourses([]);

        const timeoutId = setTimeout(() => {
            fetchData();
        }, 300);
        return () => clearTimeout(timeoutId);
    }, [fetchData, filterContext]); // Added filterContext to dependency to clear immediately on change

    const sortedCourses = React.useMemo(() => {
        let filtered = [...localCourses];

        // Apply publish filter
        if (publishFilter === 'published') {
            filtered = filtered.filter(c => c.published !== false);
        } else if (publishFilter === 'draft') {
            filtered = filtered.filter(c => c.published === false);
        }

        return filtered.sort((a, b) => {
            if (sortBy === "newest") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            if (sortBy === "oldest") return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
            if (sortBy === "students") return (b._count?.students || 0) - (a._count?.students || 0);
            return 0;
        });
    }, [localCourses, sortBy, publishFilter]);

    const handleDelete = async (id: number, title: string) => {
        if (!window.confirm(`Êtes-vous sûr de vouloir supprimer le cours "${title}" ? Cette action est irréversible.`)) {
            return;
        }

        try {
            await api.delete(`/courses/${id}`);
            setLocalCourses(prev => prev.filter(c => c.id !== id));
            toast.success("Cours supprimé avec succès");
        } catch (error) {
            console.error("Delete failed", error);
            toast.error("Erreur lors de la suppression du cours.");
        }
    };

    const handleTogglePublish = async (id: number, currentPublished: boolean) => {
        try {
            await api.patch(`/courses/${id}/publish`);
            setLocalCourses(prev => prev.map(c =>
                c.id === id ? { ...c, published: !currentPublished } : c
            ));
            toast.success(currentPublished ? "Cours repassé en brouillon" : "Cours publié avec succès !");
        } catch (error) {
            console.error("Toggle publish failed", error);
            toast.error("Erreur lors du changement de statut.");
        }
    };

    const fetchGroupStudents = async () => {
        if (!filterContext?.groupId) return;
        setIsLoadingStudents(true);
        try {
            const res = await api.get(`/trainer/groups/${filterContext.groupId}/students`);
            if (res.data.status === 'success') {
                setGroupStudents(res.data.data);
            }
        } catch (err) {
            console.error('Failed to fetch group students:', err);
        } finally {
            setIsLoadingStudents(false);
        }
    };


    const getThemeColor = () => {
        const sub = filterContext?.subject || filterContext?.language || '';
        const s = sub.toLowerCase();
        if (s.includes('math')) return { primary: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-500/10', border: 'border-indigo-500/20', shadow: 'shadow-indigo-500/10' };
        if (s.includes('physique') || s.includes('science')) return { primary: 'text-riot-teal dark:text-teal-400', bg: 'bg-riot-teal/10', border: 'border-riot-teal/20', shadow: 'shadow-riot-teal/10' };
        if (s.includes('informatique')) return { primary: 'text-yellow-700 dark:text-logo-yellow', bg: 'bg-logo-yellow/10', border: 'border-logo-yellow/20', shadow: 'shadow-logo-yellow/10' };
        if (filterContext?.language) return { primary: 'text-amber-700 dark:text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', shadow: 'shadow-amber-500/10' };
        return { primary: 'text-indigo-600 dark:text-logo-blue', bg: 'bg-elevated', border: 'border-divider', shadow: 'shadow-white/5' };
    };

    const theme = getThemeColor();

    return (
        <div className="space-y-12 pb-32 pt-4">
            {/* Contextual Header */}
            <div className="relative p-10 rounded-[3rem] bg-white/[0.02] border border-divider overflow-hidden shadow-2xl">
                <div className={`absolute top-0 right-0 w-80 h-80 blur-[100px] rounded-full opacity-10 -mr-40 -mt-40 ${theme.primary.replace('text-', 'bg-')}`} />

                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            {filterContext?.language ? (
                                <>
                                    <span className={`px-4 py-1.5 rounded-full ${theme.bg} ${theme.border} ${theme.primary} text-[10px] font-black uppercase tracking-[0.2em]`}>
                                        Formation Linguistique
                                    </span>
                                    {filterContext.level && (
                                        <span className="px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-black uppercase tracking-[0.2em]">
                                            Niveau {filterContext.level}
                                        </span>
                                    )}
                                </>
                            ) : (
                                <>
                                    <span className={`px-4 py-1.5 rounded-full ${theme.bg} ${theme.border} ${theme.primary} text-[10px] font-black uppercase tracking-[0.2em]`}>
                                        {filterContext?.className || "Espace Formateur"}
                                    </span>
                                    {filterContext?.groupName && (
                                        <span className={`px-4 py-1.5 rounded-full ${filterContext.isIndividual ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' : 'bg-riot-teal/10 border border-riot-teal/20 text-riot-teal'} text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2`}>
                                            {filterContext.isIndividual && <span>👤</span>}
                                            {filterContext.isIndividual ? `Étudiant Individuel (${filterContext.groupName})` : `Groupe ${filterContext.groupName}`}
                                        </span>
                                    )}
                                    {!filterContext?.groupName && filterContext?.levelId && (
                                        <span className={`px-4 py-1.5 rounded-full bg-logo-yellow/10 border border-logo-yellow/20 text-logo-yellow text-[10px] font-black uppercase tracking-[0.2em]`}>
                                            Vue d'ensemble
                                        </span>
                                    )}
                                </>
                            )}
                        </div>

                        <h2 className="text-4xl font-black text-heading leading-tight uppercase tracking-tighter">
                            {filterContext?.subject ? filterContext.subject : (filterContext?.displayLanguage || filterContext?.language) ? `Langue : ${filterContext.displayLanguage || filterContext.language}` : "Gestion des Cours"}
                            {filterContext?.isIndividual && (
                                <span className="ml-4 text-amber-500/50 text-2xl font-bold uppercase tracking-widest">(Individuel)</span>
                            )}
                        </h2>

                        <p className="text-subtle font-medium max-w-xl text-lg">
                            {filterContext?.className && filterContext?.subject
                                ? `${filterContext.className} — ${filterContext.subject}`
                                : filterContext?.language
                                    ? `Cours de ${filterContext.displayLanguage || filterContext.language}${filterContext.level ? ` — Niveau ${filterContext.level}` : ''}`
                                    : 'Pilotez votre programme pédagogique et suivez l\'évolution de vos contenus en temps réel.'}
                        </p>
                    </div>

                    <div className="flex flex-col gap-4 shrink-0">
                        <button
                            onClick={() => onInitCreate && onInitCreate()}
                            className="px-8 py-5 bg-logo-yellow text-black rounded-2xl font-black flex items-center justify-center gap-3 hover:scale-105 transition-all shadow-2xl shadow-logo-yellow/20 group"
                        >
                            <Plus className="w-6 h-6 group-hover:rotate-90 transition-transform" />
                            <span>Créer un Cours</span>
                        </button>

                        {filterContext?.groupId && (
                            <button
                                onClick={() => {
                                    setShowStudentsModal(true);
                                    fetchGroupStudents();
                                }}
                                className="px-8 py-4 bg-white/5 border border-white/10 text-heading rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-white/10 transition-all hover:scale-[1.02]"
                            >
                                <Users className="w-5 h-5 text-logo-yellow" />
                                <span>Voir les élèves</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Students Modal ── */}
            <AnimatePresence>
                {showStudentsModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowStudentsModal(false)}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-md bg-riot-obsidian border border-divider rounded-[2rem] overflow-hidden shadow-2xl"
                        >
                            <div className="p-6 border-b border-divider flex items-center justify-between bg-card/50">
                                <div>
                                    <h3 className="text-xl font-bold text-heading">Élèves inscrits</h3>
                                    <p className="text-xs text-subtle font-medium">{filterContext?.className} · {filterContext?.groupName ? `Groupe ${filterContext.groupName}` : 'Individuel'}</p>
                                </div>
                                <button
                                    onClick={() => setShowStudentsModal(false)}
                                    className="p-2 rounded-xl hover:bg-white/5 text-subtle hover:text-heading transition-all"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="p-4 max-h-[60vh] overflow-y-auto space-y-2">
                                {isLoadingStudents ? (
                                    <div className="flex flex-col items-center justify-center py-12 gap-3">
                                        <Loader2 className="w-8 h-8 animate-spin text-logo-yellow" />
                                        <p className="text-xs font-bold text-subtle uppercase tracking-widest">Chargement...</p>
                                    </div>
                                ) : groupStudents.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-12 text-center">
                                        <Users className="w-12 h-12 text-divider mb-3 opacity-20" />
                                        <p className="text-sm font-bold text-subtle">Aucun élève trouvé</p>
                                    </div>
                                ) : (
                                    groupStudents.map((student) => (
                                        <div key={student.id} className="flex items-center gap-4 p-3 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all group">
                                            <div className="w-10 h-10 rounded-xl overflow-hidden bg-divider border border-white/10">
                                                {student.avatar ? (
                                                    <img src={getImageUrl(student.avatar)} className="w-full h-full object-cover" alt="" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center bg-logo-yellow/10">
                                                        <UserCircle className="w-6 h-6 text-logo-yellow" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-bold text-heading truncate">{student.fullName}</p>
                                                <p className="text-[10px] text-slate-500 font-medium truncate">{student.email}</p>
                                            </div>
                                            <div className={`w-2 h-2 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/20`} />
                                        </div>
                                    ))
                                )}
                            </div>

                            <div className="p-4 bg-card/30 border-t border-divider">
                                <button
                                    onClick={() => setShowStudentsModal(false)}
                                    className="w-full py-3 rounded-xl bg-elevated border border-divider text-heading font-bold text-xs uppercase tracking-widest hover:bg-white/5 transition-all"
                                >
                                    Fermer
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Controls Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-4 bg-white/[0.02] border border-divider-soft p-6 rounded-[2rem] backdrop-blur-xl">
                <div className="relative flex-1 max-w-md group">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                        <Search className="w-5 h-5 text-subtle group-focus-within:text-logo-yellow transition-colors" />
                    </div>
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Rechercher par titre..."
                        className="w-full bg-white/[0.03] border border-divider rounded-2xl py-4 pl-12 pr-4 text-heading font-bold placeholder:text-slate-600 focus:outline-none focus:border-logo-yellow/50 transition-all shadow-inner"
                    />
                </div>

                <div className="flex items-center gap-4">
                    {/* Publish filter toggle */}
                    <div className="flex items-center gap-1 bg-white/[0.02] border border-divider rounded-2xl p-1">
                        {[
                            { key: 'all' as const, label: 'Tous' },
                            { key: 'published' as const, label: 'Publiés' },
                            { key: 'draft' as const, label: 'Brouillons' },
                        ].map(f => (
                            <button
                                key={f.key}
                                onClick={() => setPublishFilter(f.key)}
                                className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                    publishFilter === f.key
                                        ? 'bg-logo-yellow text-black shadow-lg'
                                        : 'text-subtle hover:text-heading hover:bg-white/5'
                                }`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Trier par</span>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as any)}
                            className="bg-white/[0.03] border border-divider rounded-2xl py-4 px-6 text-heading font-bold text-sm focus:outline-none focus:border-logo-yellow/50 transition-all appearance-none cursor-pointer hover:bg-card shadow-inner pr-12 relative"
                            style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%2364748b\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1.5rem center', backgroundSize: '1.2rem' }}
                        >
                            <option className="font-semibold" value="newest">Plus Récents</option>
                            <option className="font-semibold" value="oldest">Plus Anciens</option>
                            <option className="font-semibold" value="students">Plus d'Inscrits</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Course Grid */}
            <div className="space-y-6">
                <div className="flex items-center justify-between px-4">
                    <h3 className="text-sm font-black text-subtle uppercase tracking-[0.3em]">Vos Publications</h3>
                    <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{sortedCourses.length} Cours au total</div>
                </div>

                {isLoading && localCourses.length === 0 ? (
                    <div className="grid grid-cols-1 gap-6">
                        {[1, 2, 3].map(i => <CourseCardSkeleton key={i} />)}
                    </div>
                ) : sortedCourses.length === 0 && !isLoading ? (
                    <div className="flex flex-col items-center justify-center py-32 text-center rounded-[3rem] bg-white/[0.01] border-2 border-dashed border-divider-soft mx-2">
                        <div className="w-20 h-20 bg-card rounded-full flex items-center justify-center mb-6">
                            <FileText className="w-10 h-10 text-slate-700" />
                        </div>
                        <h4 className="text-xl font-black text-body uppercase tracking-tighter mb-2">Aucun cours trouvé</h4>
                        <p className="text-slate-600 text-sm font-medium">Réessayez avec d'autres critères de recherche.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 relative">
                        {isLoading && localCourses.length > 0 && (
                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 z-10">
                                <Loader2 className="w-5 h-5 animate-spin text-logo-yellow" />
                            </div>
                        )}
                        <AnimatePresence mode="popLayout" initial={false}>
                            {sortedCourses.map((course, idx) => (
                                <motion.div
                                    key={course.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ duration: 0.3, delay: idx * 0.05 }}
                                    className={`group p-8 rounded-[3rem] bg-white/[0.03] border transition-all flex flex-col lg:flex-row lg:items-center gap-10 relative overflow-hidden shadow-xl ${
                                        course.published === false
                                            ? 'border-dashed border-amber-500/20 hover:border-amber-500/30 hover:bg-amber-500/[0.02]'
                                            : 'border-divider hover:border-divider hover:bg-white/[0.05]'
                                    }`}
                                >
                                    {/* Thumbnail */}
                                    <div className="w-full lg:w-64 h-40 rounded-[2rem] bg-riot-obsidian flex items-center justify-center relative overflow-hidden shrink-0 border border-divider shadow-2xl">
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
                                            {/* Draft/Published badge */}
                                            {course.published === false ? (
                                                <span className="px-3 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5">
                                                    <FileEdit size={10} /> Brouillon
                                                </span>
                                            ) : (
                                                <span className="px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] font-black uppercase tracking-widest">
                                                    Publié
                                                </span>
                                            )}
                                            {course.level?.name && (
                                                <span className={`px-3 py-1 rounded-lg ${theme.bg} ${theme.border} ${theme.primary} text-[9px] font-black uppercase tracking-widest`}>
                                                    {course.level.name}
                                                </span>
                                            )}
                                            {course.category && !['Scientifique', 'Langues', 'Informatique'].includes(course.category) && (
                                                <span className={`px-3 py-1 rounded-lg bg-riot-teal/10 border border-riot-teal/20 text-riot-teal text-[9px] font-black uppercase tracking-widest`}>
                                                    {course.category}
                                                </span>
                                            )}
                                            {course.subject && (
                                                <span className={`px-3 py-1 rounded-lg bg-white/[0.03] border border-divider text-heading text-[9px] font-black uppercase tracking-widest`}>
                                                    {course.subject}
                                                </span>
                                            )}
                                            {course.language && (
                                                <span className={`px-3 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[9px] font-black uppercase tracking-widest`}>
                                                    {course.language}
                                                </span>
                                            )}
                                            {course.languageLevel && (
                                                <span className={`px-3 py-1 rounded-lg ${theme.bg} ${theme.border} ${theme.primary} text-[9px] font-black uppercase tracking-widest`}>
                                                    {course.languageLevel}
                                                </span>
                                            )}
                                            {!course.level?.name && !course.subject && !course.language && !course.languageLevel && (
                                                <span className="px-3 py-1 rounded-lg bg-card border border-divider text-subtle text-[9px] font-black uppercase tracking-widest">
                                                    Général
                                                </span>
                                            )}
                                        </div>

                                        <h3 className="text-3xl font-black text-heading group-hover:text-logo-yellow transition-colors leading-tight">
                                            {course.title}
                                        </h3>

                                        <div className="flex items-center gap-8 text-sm font-bold text-subtle">
                                            <div className="flex items-center gap-2.5">
                                                <div className="w-8 h-8 rounded-full bg-card flex items-center justify-center border border-divider">
                                                    <Users size={14} className={theme.primary} />
                                                </div>
                                                <span>{course._count?.students || 0} Inscrits</span>
                                            </div>
                                            <div className="flex items-center gap-2.5">
                                                <div className="w-8 h-8 rounded-full bg-card flex items-center justify-center border border-divider">
                                                    <Edit3 size={14} className="text-body" />
                                                </div>
                                                <span>{new Date(course.createdAt).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Luxury Actions */}
                                    <div className="flex items-center gap-4 lg:pl-10 lg:border-l border-divider-soft">
                                        <div className="grid grid-cols-2 gap-3 lg:flex lg:items-center lg:gap-4">
                                            <button
                                                onClick={() => onView && onView(course.id)}
                                                className="px-6 py-4 rounded-2xl bg-card hover:bg-logo-yellow text-body hover:text-black transition-all flex items-center justify-center group/act shadow-lg"
                                            >
                                                <Eye size={20} className="group-hover/act:scale-110 transition-transform" />
                                            </button>
                                            <button
                                                onClick={() => onEdit && onEdit(course.id)}
                                                className="px-6 py-4 rounded-2xl bg-card hover:bg-elevated text-body hover:text-heading transition-all flex items-center justify-center group/act shadow-lg"
                                            >
                                                <Edit3 size={20} className="group-hover/act:scale-110 transition-transform" />
                                            </button>
                                            {/* Publish/Unpublish toggle */}
                                            <button
                                                onClick={() => handleTogglePublish(course.id, course.published !== false)}
                                                title={course.published === false ? 'Publier ce cours' : 'Repasser en brouillon'}
                                                className={`px-6 py-4 rounded-2xl transition-all flex items-center justify-center group/act shadow-lg ${
                                                    course.published === false
                                                        ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300'
                                                        : 'bg-card hover:bg-amber-500/10 text-body hover:text-amber-400'
                                                }`}
                                            >
                                                <Rocket size={20} className="group-hover/act:scale-110 transition-transform" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(course.id, course.title)}
                                                className="px-6 py-4 rounded-2xl bg-card hover:bg-red-500/10 text-body hover:text-red-500 transition-all flex items-center justify-center group/act lg:order-last"
                                            >
                                                <Trash2 size={20} className="group-hover/act:scale-110 transition-transform" />
                                            </button>

                                            <div className="hidden lg:block w-px h-10 bg-card mx-2" />

                                            <button className={`hidden lg:flex items-center h-[52px] gap-3 px-8 rounded-2xl ${theme.bg} ${theme.border} ${theme.primary} font-black text-[10px] uppercase tracking-[0.2em] hover:brightness-125 transition-all shadow-xl ${theme.shadow}`}>
                                                Détails <ChevronRight size={14} />
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CourseManagement;
