import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Plus,
    Search,
    MoreVertical,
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
}

const CourseManagement: React.FC<CourseManagementProps> = ({
    initialCourses = [],
    classes = [],
    hasLoadedInitial = false,
    onUpdateCourses,
    onInitCreate,
    onEdit,
    onView
}) => {
    const [courses, setCourses] = useState<any[]>(initialCourses);
    const [isLoading, setIsLoading] = useState(!hasLoadedInitial);
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedSubFilter, setSelectedSubFilter] = useState("");
    const [selectedLevel, setSelectedLevel] = useState("");
    const [selectedClassId, setSelectedClassId] = useState("");
    const [searchQuery, setSearchQuery] = useState("");

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            if (selectedCategory) params.append('category', selectedCategory);
            if (selectedSubFilter) params.append('language', selectedSubFilter);
            if (selectedLevel) params.append('level', selectedLevel);
            if (selectedClassId) params.append('classId', selectedClassId);
            if (searchQuery) params.append('title', searchQuery);

            const coursesRes = await api.get(`/courses?${params.toString()}`);
            const data = coursesRes.data.data;
            setCourses(data);
            if (onUpdateCourses) onUpdateCourses(data);
        } catch (error) {
            console.error("Failed to fetch data", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id: number, title: string) => {
        if (!window.confirm(`Êtes-vous sûr de vouloir supprimer le cours "${title}" ? Cette action est irréversible.`)) {
            return;
        }

        try {
            await api.delete(`/courses/${id}`);
            fetchData(); // Refresh list
        } catch (error) {
            console.error("Delete failed", error);
            alert("Erreur lors de la suppression du cours.");
        }
    };

    React.useEffect(() => {
        // Only fetch if we haven't loaded yet OR if filters are active
        if (!hasLoadedInitial || selectedCategory || selectedSubFilter || selectedLevel || selectedClassId) {
            fetchData();
        }
    }, [selectedCategory, selectedSubFilter, selectedLevel, selectedClassId]);

    // Separate effect for search to avoid too many requests
    React.useEffect(() => {
        if (!searchQuery && hasLoadedInitial && !selectedCategory && !selectedSubFilter && !selectedLevel && !selectedClassId) return; // Skip initial empty search if already loaded or filters active

        const timer = setTimeout(() => {
            fetchData();
        }, 500);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    return (
        <div className="space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black text-white">Gestion des Cours</h2>
                    <p className="text-slate-400 font-medium">Créez, éditez et organisez votre contenu pédagogique.</p>
                </div>

                <button
                    onClick={() => onInitCreate && onInitCreate()}
                    className="px-8 py-4 bg-logo-yellow text-black rounded-2xl font-black flex items-center gap-3 hover:scale-105 transition-transform shadow-xl shadow-logo-yellow/20"
                >
                    <Plus className="w-5 h-5" />
                    Nouveau Cours
                </button>
            </div>

            {/* Filter Section */}
            <div className="space-y-6">
                <div className="flex items-center gap-4 bg-white/5 p-2 rounded-[2rem] border border-white/10">
                    <div className="flex-1 relative">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Rechercher par titre..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-transparent border-none pl-14 pr-6 py-4 text-sm text-white focus:outline-none"
                        />
                    </div>
                </div>

                <div className="space-y-4">
                    {/* Category Pills */}
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            onClick={() => { setSelectedCategory(""); setSelectedSubFilter(""); setSelectedLevel(""); setSelectedClassId(""); }}
                            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${!selectedCategory ? 'bg-logo-yellow text-black shadow-lg shadow-logo-yellow/20' : 'bg-white/5 text-slate-500 hover:bg-white/10'}`}
                        >
                            Tout
                        </button>
                        {['Scientifique', 'Informatique', 'Langues'].map(cat => (
                            <button
                                key={cat}
                                onClick={() => { setSelectedCategory(cat); setSelectedSubFilter(""); setSelectedLevel(""); setSelectedClassId(""); }}
                                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedCategory === cat ? 'bg-logo-yellow text-black shadow-lg shadow-logo-yellow/20' : 'bg-white/5 text-slate-500 hover:bg-white/10'}`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    {/* Sub-filters (Matière/Langue) */}
                    {selectedCategory && (
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/5">
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest mr-2">Matière / Langue:</span>
                            <button
                                onClick={() => setSelectedSubFilter("")}
                                className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${!selectedSubFilter ? 'bg-riot-teal text-white' : 'bg-white/5 text-slate-500'}`}
                            >
                                Toutes
                            </button>
                            {selectedCategory === 'Scientifique' && ['MATH', 'PHYSIQUE', 'CHIMIE', 'SVT'].map(s => (
                                <button
                                    key={s}
                                    onClick={() => setSelectedSubFilter(s)}
                                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${selectedSubFilter === s ? 'bg-riot-teal text-white' : 'bg-white/5 text-slate-500'}`}
                                >
                                    {s === 'MATH' ? 'Mathématiques' : s}
                                </button>
                            ))}
                            {selectedCategory === 'Informatique' && ['REACT', 'NODE', 'MOBILE', 'AI', 'DESIGN'].map(s => (
                                <button
                                    key={s}
                                    onClick={() => setSelectedSubFilter(s)}
                                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${selectedSubFilter === s ? 'bg-riot-teal text-white' : 'bg-white/5 text-slate-500'}`}
                                >
                                    {s}
                                </button>
                            ))}
                            {selectedCategory === 'Langues' && ['ENGLISH', 'FRENCH', 'ITALIAN', 'SPANISH', 'GERMAN'].map(s => (
                                <button
                                    key={s}
                                    onClick={() => setSelectedSubFilter(s)}
                                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${selectedSubFilter === s ? 'bg-riot-teal text-white' : 'bg-white/5 text-slate-500'}`}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Level Filters */}
                    {selectedCategory && (
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                onClick={() => { setSelectedLevel(""); setSelectedClassId(""); }}
                                className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${(!selectedLevel && !selectedClassId) ? 'bg-logo-blue text-white' : 'bg-white/5 text-slate-500'}`}
                            >
                                Tous
                            </button>
                            {selectedCategory === 'Langues' ? (
                                ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'].map(l => (
                                    <button
                                        key={l}
                                        onClick={() => { setSelectedLevel(l); setSelectedClassId(""); }}
                                        className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${selectedLevel === l ? 'bg-logo-blue text-white' : 'bg-white/5 text-slate-500'}`}
                                    >
                                        {l === 'BEGINNER' ? 'Débutant' : l === 'INTERMEDIATE' ? 'Intermédiaire' : 'Avancé'}
                                    </button>
                                ))
                            ) : (
                                classes.map(c => (
                                    <button
                                        key={c.id}
                                        onClick={() => { setSelectedClassId(c.id.toString()); setSelectedLevel(""); }}
                                        className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${selectedClassId === c.id.toString() ? 'bg-logo-blue text-white' : 'bg-white/5 text-slate-500'}`}
                                    >
                                        {c.name}
                                    </button>
                                ))
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Course List */}
            <div className="grid grid-cols-1 gap-4">
                {isLoading ? (
                    <div className="flex justify-center py-20">
                        <Loader2 className="w-10 h-10 animate-spin text-logo-yellow" />
                    </div>
                ) : courses.length === 0 ? (
                    <div className="text-center py-20 text-slate-500 bg-white/5 border border-white/10 rounded-[3rem]">
                        Aucun cours trouvé.
                    </div>
                ) : courses.map((course) => (
                    <motion.div
                        key={course.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-6 rounded-[2.5rem] bg-white/[0.03] border border-white/10 hover:border-white/20 transition-all group"
                    >
                        <div className="flex flex-col lg:flex-row lg:items-center gap-8">
                            {/* Thumbnail */}
                            <div className="w-full lg:w-48 h-32 rounded-3xl bg-riot-obsidian flex items-center justify-center relative overflow-hidden shrink-0">
                                {course.thumbnailUrl ? (
                                    <img
                                        src={getImageUrl(course.thumbnailUrl)}
                                        alt={course.title}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <>
                                        <div className="absolute inset-0 bg-gradient-to-br from-logo-yellow/20 to-transparent" />
                                        {course.type === 'video' ? <Video className="w-10 h-10 text-logo-yellow opacity-50" /> : <FileText className="w-10 h-10 text-logo-yellow opacity-50" />}
                                    </>
                                )}
                            </div>

                            {/* Info */}
                            <div className="flex-1 space-y-2">
                                <div className="flex flex-wrap items-center gap-3">
                                    <span className="px-3 py-1 rounded-full bg-riot-teal/10 text-riot-teal text-[10px] font-black uppercase tracking-widest border border-riot-teal/20">
                                        {course.category}
                                    </span>
                                    {course.language && (
                                        <span className="px-3 py-1 rounded-full bg-logo-yellow/10 text-logo-yellow text-[10px] font-black uppercase tracking-widest border border-logo-yellow/20">
                                            {course.language}
                                        </span>
                                    )}
                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                                        {course.class?.name || (course.category === 'Scientifique' ? 'Général' : '')}
                                    </span>
                                </div>
                                <h3 className="text-2xl font-black group-hover:text-logo-yellow transition-colors">{course.title}</h3>
                                <div className="flex items-center gap-6 text-sm font-medium text-slate-500">
                                    <span className="flex items-center gap-2">
                                        <Users className="w-4 h-4" />
                                        {course._count?.enrollments || 0} Étudiants
                                    </span>
                                    <span>Mis le {new Date(course.createdAt).toLocaleDateString()}</span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-3 lg:border-l lg:border-white/5 lg:pl-8">
                                <button
                                    className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors text-slate-400 hover:text-white"
                                    title="Voir"
                                    onClick={() => onView && onView(course.id)}
                                >
                                    <Eye className="w-5 h-5" />
                                </button>
                                <button
                                    className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors text-slate-400 hover:text-white"
                                    title="Editer"
                                    onClick={() => onEdit && onEdit(course.id)}
                                >
                                    <Edit3 className="w-5 h-5" />
                                </button>
                                <button
                                    className="p-4 rounded-2xl bg-white/5 hover:bg-red-500/10 transition-colors text-slate-400 hover:text-red-500"
                                    title="Supprimer"
                                    onClick={() => handleDelete(course.id, course.title)}
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                                <div className="h-8 w-px bg-white/5 mx-2 hidden lg:block" />
                                <button className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors text-slate-400 hover:text-white lg:hidden">
                                    <MoreVertical className="w-5 h-5" />
                                </button>
                                <button className="hidden lg:flex items-center gap-2 px-6 py-4 rounded-2xl bg-logo-yellow/10 text-logo-yellow font-black text-xs uppercase tracking-widest hover:bg-logo-yellow/20 transition-colors">
                                    Stats <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Direct Launch Banner */}
            <div className="p-10 rounded-[3rem] bg-gradient-to-r from-red-600/20 to-transparent border border-red-500/20 relative overflow-hidden mt-12 group">
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="space-y-2 text-center md:text-left">
                        <div className="flex items-center gap-3 justify-center md:justify-start text-red-500">
                            <Video className="w-6 h-6 animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] underline">Prêt pour le Direct ?</span>
                        </div>
                        <h3 className="text-3xl font-black">Lancer une session en direct</h3>
                        <p className="text-slate-400 font-medium">Interagissez avec vos étudiants en temps réel et répondez à leurs questions.</p>
                    </div>
                    <button className="px-10 py-5 bg-red-600 text-white rounded-[2rem] font-black hover:bg-red-500 hover:scale-105 transition-all shadow-xl shadow-red-600/20">
                        Démarrer Maintenant
                    </button>
                </div>
                <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/10 blur-[60px] rounded-full -mr-32 -mt-32" />
            </div>
        </div>
    );
};

export default CourseManagement;
