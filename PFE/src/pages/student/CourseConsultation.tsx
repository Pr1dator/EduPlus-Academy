import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Play,
    Clock,
    Search,
    Eye,
    Target,
    Zap,
    Trophy,
    Loader2,
    SkipBack,
    SkipForward,
    Headphones,
    RotateCcw,
    RotateCw,
    BookOpen,
    CheckCircle2,
    ZoomIn,
    ZoomOut,
    Maximize2,
    Minimize2,
    Users,
    FileText,
    GraduationCap,
    Globe,
    Brain,
    Microscope,
    Cpu,
    Languages,
    Book,
    Compass
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import { getImageUrl } from '../../lib/utils';


interface CourseConsultationProps {
    previewId?: number | null;
    filterContext?: {
        levelId?: number;
        groupId?: number;
        groupName?: string;
        className?: string;
        subject?: string;
        language?: string;
        level?: string;
    } | null;
}

const CourseConsultation: React.FC<CourseConsultationProps> = ({ previewId, filterContext }) => {
    const { user } = useAuth();
    const [view, setView] = useState<'grid' | 'details'>(previewId ? 'details' : 'grid');
    const [courses, setCourses] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedCourse, setSelectedCourse] = useState<any>(null);
    const [activeLesson, setActiveLesson] = useState<any>(null);
    const [zoom, setZoom] = useState(1);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Hub Switcher: 'academic' | 'languages'
    const [activeHub, setActiveHub] = useState<'academic' | 'languages'>(
        filterContext?.language ? 'languages' : 'academic'
    );

    const handleHubChange = (hub: 'academic' | 'languages') => {
        setActiveHub(hub);
        setLanguageFilter('all');
    };

    // Preset filters from context
    const [languageFilter, setLanguageFilter] = useState(filterContext?.subject || filterContext?.language || 'all');

    const playerRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        let timeoutId: number;
        
        const handleFullscreenChange = () => {
            // Clear any existing timeout
            if (timeoutId) clearTimeout(timeoutId);
            
            // Set transitioning state to prevent flicker
            setIsTransitioning(true);
            
            // Delay state update to allow browser to complete transition
            timeoutId = window.setTimeout(() => {
                setIsFullscreen(!!document.fullscreenElement);
                setIsTransitioning(false);
            }, 100);
        };
        
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        document.addEventListener('fullscreenerror', () => {
            setIsTransitioning(false);
        });
        
        return () => {
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
            document.removeEventListener('fullscreenerror', () => {});
            if (timeoutId) clearTimeout(timeoutId);
        };
    }, []);

    const toggleFullscreen = async () => {
        if (!playerRef.current || isTransitioning) return;
        
        setIsTransitioning(true);
        
        try {
            if (!document.fullscreenElement) {
                await playerRef.current.requestFullscreen({ navigationUI: 'hide' });
            } else {
                await document.exitFullscreen();
            }
        } catch (error) {
            console.error('Fullscreen toggle failed:', error instanceof Error ? error.message : String(error));
            setIsTransitioning(false);
        }
    };
    const handleZoom = (delta: number) => {
        setZoom(prev => Math.min(Math.max(prev + delta, 0.5), 3));
    };

    React.useEffect(() => {
        const fetchCourses = async () => {
            setIsLoading(true);
            try {
                const params = new URLSearchParams();

                if (filterContext) {
                    if (filterContext.levelId) params.append('levelId', filterContext.levelId.toString());
                    if (filterContext.groupId) params.append('groupId', filterContext.groupId.toString());
                    if (filterContext.subject) params.append('subject', filterContext.subject);
                    if (filterContext.language) params.append('language', filterContext.language);
                } else if (user?.role === 'STUDENT') {
                    params.append('userId', user.id.toString());
                }

                const response = await api.get(`/courses?${params.toString()}`);
                setCourses(response.data.data);
            } catch (error) {
                console.error("Failed to fetch courses", error);
            } finally {
                setIsLoading(false);
            }
        };

        const fetchPreview = async () => {
            if (!previewId) return;
            setIsLoading(true);
            try {
                const response = await api.get(`/courses/${previewId}`);
                const fullCourse = response.data.data;
                setSelectedCourse(fullCourse);
                if (fullCourse.modules?.length > 0 && fullCourse.modules[0].lessons?.length > 0) {
                    setActiveLesson(fullCourse.modules[0].lessons[0]);
                }
                setView('details');
            } catch (error) {
                console.error("Preview load failed", error);
            } finally {
                setIsLoading(false);
            }
        };

        if (previewId) fetchPreview();
        else fetchCourses();
    }, [user, previewId, filterContext]);

    const filteredCourses = React.useMemo(() => {
        return courses.filter(course => {
            const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase());

            const isLanguageHub = course.type === 'LANGUAGE' || course.category === 'Language' || course.category === 'Langues';
            const isAcademicHub = !isLanguageHub;

            if (activeHub === 'academic' && !isAcademicHub) return false;
            if (activeHub === 'languages' && !isLanguageHub) return false;

            const isMatch = (val1: string | null, val2: string | null) => {
                if (!val1 || !val2) return false;
                const s1 = val1.toLowerCase();
                const s2 = val2.toLowerCase();
                if (s1 === s2) return true;
                if (s1.includes(s2) || s2.includes(s1)) return true;
                if (s1.includes('math') && s2.includes('math')) return true;
                if (s1.includes('phys') && s2.includes('phys')) return true;
                if (s1.includes('science') && s2.includes('science')) return true;
                return false;
            };

            const matchesLanguage = languageFilter === 'all' ||
                isMatch(course.language, languageFilter) ||
                isMatch(course.subject, languageFilter);

            return matchesSearch && matchesLanguage;
        });
    }, [courses, searchQuery, activeHub, languageFilter]);

    const handleCourseClick = async (course: any) => {
        setIsLoading(true);
        try {
            const response = await api.get(`/courses/${course.id}`);
            const fullCourse = response.data.data;
            setSelectedCourse(fullCourse);
            if (fullCourse.modules?.length > 0 && fullCourse.modules[0].lessons?.length > 0) {
                setActiveLesson(fullCourse.modules[0].lessons[0]);
            }
            setView('details');
        } catch (error) {
            console.error("Failed to fetch course details", error);
        } finally {
            setIsLoading(false);
        }
    };


    const getThemeColor = (courseSubject?: string) => {
        const sub = courseSubject || filterContext?.subject || filterContext?.language || '';
        const s = sub.toLowerCase();

        if (s.includes('math')) return {
            primary: 'text-indigo-400',
            bg: 'bg-indigo-500/10',
            border: 'border-indigo-500/20',
            glow: 'from-indigo-500/20',
            shadow: 'shadow-indigo-500/10',
            icon: Brain
        };
        if (s.includes('physique') || s.includes('science')) return {
            primary: 'text-riot-teal',
            bg: 'bg-riot-teal/10',
            border: 'border-riot-teal/20',
            glow: 'from-riot-teal/20',
            shadow: 'shadow-riot-teal/10',
            icon: Zap
        };
        if (s.includes('svt') || s.includes('nature')) return {
            primary: 'text-emerald-400',
            bg: 'bg-emerald-500/10',
            border: 'border-emerald-500/20',
            glow: 'from-emerald-500/20',
            shadow: 'shadow-emerald-500/10',
            icon: Microscope
        };
        if (s.includes('arabe') || s.includes('histoire') || s.includes('géo')) return {
            primary: 'text-amber-400',
            bg: 'bg-amber-500/10',
            border: 'border-amber-500/20',
            glow: 'from-amber-500/20',
            shadow: 'shadow-amber-500/10',
            icon: Book
        };
        if (s.includes('informatique')) return {
            primary: 'text-logo-yellow',
            bg: 'bg-logo-yellow/10',
            border: 'border-logo-yellow/20',
            glow: 'from-logo-yellow/20',
            shadow: 'shadow-logo-yellow/10',
            icon: Cpu
        };
        if (filterContext?.language || s.includes('français') || s.includes('anglais')) return {
            primary: 'text-blue-400',
            bg: 'bg-blue-500/10',
            border: 'border-blue-500/20',
            glow: 'from-blue-500/20',
            shadow: 'shadow-blue-500/10',
            icon: Languages
        };

        return {
            primary: 'text-logo-blue',
            bg: 'bg-white/10',
            border: 'border-white/10',
            glow: 'from-logo-blue/20',
            shadow: 'shadow-logo-blue/10',
            icon: Target
        };
    };

    const theme = getThemeColor();

    const goToPrevLesson = () => {
        if (!selectedCourse || !activeLesson) return;
        const allLessons = selectedCourse.modules.flatMap((m: any) => m.lessons);
        const currentIdx = allLessons.findIndex((l: any) => l.id === activeLesson.id);
        if (currentIdx > 0) setActiveLesson(allLessons[currentIdx - 1]);
    };

    const goToNextLesson = () => {
        if (!selectedCourse || !activeLesson) return;
        const allLessons = selectedCourse.modules.flatMap((m: any) => m.lessons);
        const currentIdx = allLessons.findIndex((l: any) => l.id === activeLesson.id);
        if (currentIdx < allLessons.length - 1) setActiveLesson(allLessons[currentIdx + 1]);
    };

    return (
        <div className="space-y-12 pb-32">
            {/* POV Banner for Trainers */}
            {filterContext && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between p-4 px-8 rounded-3xl bg-white/[0.02] border border-white/5 backdrop-blur-xl shadow-2xl relative overflow-hidden group"
                >
                    <div className={`absolute inset-0 bg-gradient-to-r ${theme.glow} to-transparent opacity-5`} />

                    <div className="flex items-center gap-6 relative z-10">
                        <div className={`w-12 h-12 rounded-2xl ${theme.bg} ${theme.border} flex items-center justify-center`}>
                            <Eye className={`w-6 h-6 ${theme.primary}`} />
                        </div>
                        <div>
                            <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] mb-1 block">Mode Aperçu</span>
                            <h4 className="text-sm font-black text-white flex items-center gap-2">
                                Vue Étudiante :
                                <span className={theme.primary}>
                                    {filterContext.className} {filterContext.groupName ? `(G${filterContext.groupName})` : "(Vue d'ensemble)"}
                                </span>
                            </h4>
                        </div>
                    </div>

                    <div className="hidden md:flex flex-col items-end relative z-10">
                        <span className="text-[9px] font-medium text-slate-600 uppercase tracking-widest">{filterContext.subject || filterContext.language}</span>
                        <span className="text-engagement-green text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-engagement-green animate-pulse" />
                            Simulation Active
                        </span>
                    </div>
                </motion.div>
            )}

            {/* Header / Filter Section */}
            {view === 'grid' && (
                <div className="space-y-10">
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
                        <div className="space-y-6">
                            <div className="flex items-center gap-4">
                                <div className={`w-14 h-14 rounded-3xl ${activeHub === 'academic' ? 'bg-logo-blue/10 border-logo-blue/20' : 'bg-amber-500/10 border-amber-500/20'} border flex items-center justify-center shadow-2xl transition-all duration-500`}>
                                    {activeHub === 'academic' ? (
                                        <GraduationCap className="w-7 h-7 text-logo-blue" />
                                    ) : (
                                        <Globe className="w-7 h-7 text-amber-400" />
                                    )}
                                </div>
                                <div>
                                    <h2 className="text-5xl font-black text-white tracking-tighter leading-none">
                                        {activeHub === 'academic' ? 'Mon Parcours' : 'Espace Langues'}
                                    </h2>
                                    <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-[10px] mt-2 flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-engagement-green animate-pulse" />
                                        {user?.level?.name || user?.academicLevel || 'Étudiant'} • {activeHub === 'academic' ? 'Classes & Matières' : 'Apprentissage Linguistique'}
                                    </p>
                                </div>
                            </div>

                            {/* Hub Switcher Tabs */}
                            <div className="flex items-center p-1 bg-white/[0.03] border border-white/5 rounded-2xl w-fit">
                                <button
                                    onClick={() => handleHubChange('academic')}
                                    className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-3 transition-all ${activeHub === 'academic' ? 'bg-logo-blue text-black shadow-lg shadow-logo-blue/20' : 'text-slate-500 hover:text-slate-300'}`}
                                >
                                    <GraduationCap className="w-3.5 h-3.5" />
                                    Académique
                                </button>
                                <button
                                    onClick={() => handleHubChange('languages')}
                                    className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-3 transition-all ${activeHub === 'languages' ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : 'text-slate-500 hover:text-slate-300'}`}
                                >
                                    <Globe className="w-3.5 h-3.5" />
                                    Langues
                                </button>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center gap-6">
                            <div className="relative group w-full sm:w-80">
                                <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-logo-blue transition-colors" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Une compétence à trouver ?"
                                    className="w-full bg-white/[0.03] border border-white/10 rounded-2xl pl-12 pr-6 py-4 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-logo-blue/50 focus:bg-white/[0.05] transition-all"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Simplified Subject Filters */}
                    {activeHub === 'academic' ? (
                        <div className="flex flex-wrap items-center gap-3">
                            {['all', 'Mathématiques', 'Physique-Chimie', 'SVT', 'Informatique', 'Arabe', 'Français', 'Anglais'].map(sub => {
                                const subTheme = getThemeColor(sub === 'all' ? '' : sub);
                                const isActive = languageFilter === sub;
                                if (sub !== 'all' && !courses.some(c => (c.subject === sub || c.language === sub) && (c.category !== 'Language'))) return null;

                                return (
                                    <button
                                        key={sub}
                                        onClick={() => setLanguageFilter(sub)}
                                        className={`px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2.5 transition-all border ${isActive ? `${subTheme.bg.replace('/10', '/30')} ${subTheme.primary} ${subTheme.border.replace('/20', '/40')}` : 'bg-white/[0.03] border-white/5 text-slate-500 hover:border-white/10 hover:text-white'}`}
                                    >
                                        {sub === 'all' ? <Compass className="w-3 h-3" /> : <subTheme.icon className="w-3 h-3" />}
                                        {sub === 'all' ? 'Toutes les matières' : sub}
                                    </button>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-wrap items-center gap-3">
                            {['all', 'Français', 'Anglais', 'Allemand', 'Espagnol', 'Italien'].map(lang => {
                                const subTheme = getThemeColor(lang === 'all' ? '' : lang);
                                const isActive = languageFilter === lang;
                                if (lang !== 'all' && !courses.some(c => (c.language === lang || c.subject === lang) && (c.type === 'LANGUAGE' || c.category === 'Language'))) return null;

                                return (
                                    <button
                                        key={lang}
                                        onClick={() => setLanguageFilter(lang)}
                                        className={`px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2.5 transition-all border ${isActive ? `${subTheme.bg.replace('/10', '/30')} ${subTheme.primary} ${subTheme.border.replace('/20', '/40')}` : 'bg-white/[0.03] border-white/5 text-slate-500 hover:border-white/10 hover:text-white'}`}
                                    >
                                        {lang === 'all' ? <Compass className="w-3 h-3" /> : <Languages className="w-3 h-3" />}
                                        {lang === 'all' ? 'Toutes les langues' : lang}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {view === 'grid' ? (
                <div
                    className="grid grid-cols-1 md:grid-cols-2 gap-10"
                >
                    {isLoading ? (
                        <div className="col-span-full flex flex-col items-center justify-center py-40 gap-6">
                            <Loader2 className="w-12 h-12 animate-spin text-logo-blue" />
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600">Synchronisation du Lounge...</span>
                        </div>
                    ) : filteredCourses.length === 0 ? (
                        <div className="col-span-full flex flex-col items-center justify-center py-40 rounded-[4rem] bg-white/[0.01] border-2 border-dashed border-white/5">
                            <Target className="w-16 h-16 text-slate-800 mb-6" />
                            <h3 className="text-xl font-bold text-slate-500 uppercase tracking-widest">Aucune mission trouvée</h3>
                            <p className="text-slate-700 text-sm mt-2">Ajustez vos filtres pour découvrir de nouveaux défis.</p>
                        </div>
                    ) : filteredCourses.map((course, index) => {
                        const isCompleted = course.progress === 100;
                        const courseTheme = getThemeColor(course.subject || course.language);

                        return (
                            <motion.div
                                key={course.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0, transition: { delay: index * 0.05 } }}
                                whileHover={{ y: -10 }}
                                onClick={() => handleCourseClick(course)}
                                className="group relative bg-[#0A0C10] border border-white/10 rounded-[3rem] p-8 cursor-pointer overflow-hidden shadow-2xl"
                            >
                                <div className={`absolute top-0 right-0 w-64 h-64 bg-logo-blue/5 blur-[100px] rounded-full -mr-20 -mt-20 group-hover:bg-logo-blue/10 transition-colors`} />

                                <div className="relative z-10 flex flex-col gap-8">
                                    <div className="flex items-start justify-between">
                                        <div className="flex gap-4">
                                            <div className="w-48 h-32 rounded-[2rem] bg-riot-obsidian border border-white/10 overflow-hidden relative shadow-2xl group-hover:border-white/20 transition-all">
                                                {course.thumbnailUrl ? (
                                                    <img
                                                        src={getImageUrl(course.thumbnailUrl)}
                                                        alt={course.title}
                                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                                    />
                                                ) : (
                                                    <div className={`w-full h-full flex items-center justify-center ${courseTheme.bg} bg-gradient-to-br from-white/[0.02] to-transparent`}>
                                                        <courseTheme.icon className={`w-12 h-12 ${courseTheme.primary} opacity-40`} />
                                                    </div>
                                                )}
                                                <div className={`absolute top-4 left-4 p-2 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 ${courseTheme.primary}`}>
                                                    <courseTheme.icon className="w-4 h-4" />
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-3 py-1">
                                                <div className="flex flex-wrap gap-2">
                                                    <span className={`px-3 py-1.5 rounded-xl ${courseTheme.bg} ${courseTheme.border} text-[9px] font-black uppercase tracking-widest ${courseTheme.primary}`}>
                                                        {course.subject || course.language || course.category || "Mission"}
                                                    </span>
                                                </div>
                                                <h3 className="text-2xl font-black text-white leading-tight group-hover:text-logo-blue transition-colors duration-300">
                                                    {course.title}
                                                </h3>
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-6 h-6 rounded-lg ${courseTheme.bg} ${courseTheme.border} flex items-center justify-center`}>
                                                        <Users className={`w-3 h-3 ${courseTheme.primary}`} />
                                                    </div>
                                                    <span className="text-[10px] font-bold text-slate-500">{course.author?.fullName}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {isCompleted && (
                                            <div className="w-10 h-10 rounded-full bg-engagement-green/10 border border-engagement-green/20 flex items-center justify-center shadow-lg shadow-engagement-green/10">
                                                <Trophy className="w-5 h-5 text-engagement-green" />
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-4 pt-4 border-t border-white/5">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="flex flex-col">
                                                    <span className="text-[8px] font-black text-slate-600 uppercase tracking-[0.2em] mb-1">Status</span>
                                                    <div className="flex items-center gap-2">
                                                        <div className={`w-1.5 h-1.5 rounded-full ${isCompleted ? 'bg-engagement-green shadow-[0_0_8px_rgba(34,197,94,0.5)]' : 'bg-logo-blue shadow-[0_0_8px_rgba(0,183,235,0.5)]'}`} />
                                                        <span className={`text-[10px] font-black uppercase tracking-widest ${isCompleted ? 'text-engagement-green' : 'text-logo-blue'}`}>
                                                            {isCompleted ? 'Terminée' : 'En Cours'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="text-right">
                                                <span className="text-[8px] font-black text-slate-600 uppercase tracking-[0.2em] mb-1 block">Progression</span>
                                                <span className="text-lg font-black text-white tracking-tighter">{course.progress || 0}%</span>
                                            </div>
                                        </div>

                                        <div className="relative h-2 bg-white/5 rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${course.progress || 0}%` }}
                                                transition={{ duration: 1, ease: "easeOut" }}
                                                className={`absolute inset-y-0 left-0 rounded-full shadow-[0_0_15px_rgba(0,183,235,0.3)] ${isCompleted ? 'bg-engagement-green' : 'bg-logo-blue'}`}
                                            />
                                        </div>

                                        <div className="flex items-center justify-between pt-2">
                                            <div className="flex items-center gap-4 text-[10px] font-black text-slate-600 uppercase tracking-widest">
                                                <div className="flex items-center gap-1.5">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    {course.duration || '24h'}
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <BookOpen className="w-3.5 h-3.5" />
                                                    {course.modules?.length || 8} Missions
                                                </div>
                                            </div>

                                            <div className="px-5 py-2.5 bg-white text-black rounded-xl text-[10px] font-black uppercase tracking-widest scale-90 group-hover:scale-100 transition-all shadow-xl opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0">
                                                Continuer
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            ) : isLoading ? (
                <div className="flex justify-center py-40">
                    <Loader2 className="w-12 h-12 animate-spin text-logo-blue" />
                </div>
            ) : (
                <div
                    className="grid grid-cols-1 lg:grid-cols-4 gap-12"
                >
                    {/* Player Area */}
                    <div className="lg:col-span-3 space-y-8">
                        <div className="relative rounded-[3.5rem] p-1 bg-[#0A0C10] border border-white/10 shadow-[0_40px_100px_rgba(0,0,0,0.5)] overflow-hidden">
                            <div className={`absolute -top-40 -left-40 w-96 h-96 bg-gradient-to-br ${theme.glow} to-transparent blur-[120px] opacity-40`} />

                            <div className="relative z-10 bg-[#07080A] rounded-[3rem] overflow-hidden border border-white/5">
                                {/* Player Header */}
                                <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between bg-white/[0.01] backdrop-blur-3xl">
                                    <div className="flex items-center gap-5">
                                        <div className={`w-12 h-12 rounded-2xl ${theme.bg} ${theme.border} flex items-center justify-center shadow-2xl`}>
                                            <Zap className={`w-6 h-6 ${theme.primary}`} />
                                        </div>
                                        <div>
                                            <span className={`text-[9px] font-black uppercase tracking-[0.4em] ${theme.primary} opacity-80 mb-1 block`}>MISSION EN COURS</span>
                                            <h2 className="text-lg font-black text-white tracking-tight">{activeLesson?.title}</h2>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <div className="hidden sm:flex items-center bg-white/[0.03] border border-white/10 rounded-2xl p-1">
                                            <button onClick={() => handleZoom(0.2)} className="p-2.5 hover:bg-white/5 text-slate-400 hover:text-white transition-colors"><ZoomIn className="w-4 h-4" /></button>
                                            <div className="w-px h-5 bg-white/10 mx-1" />
                                            <button onClick={() => handleZoom(-0.2)} className="p-2.5 hover:bg-white/5 text-slate-400 hover:text-white transition-colors"><ZoomOut className="w-4 h-4" /></button>
                                        </div>
                                        <button
                                            onClick={toggleFullscreen}
                                            disabled={isTransitioning}
                                            className={`p-3 border rounded-2xl transition-all shadow-xl ${
                                                isTransitioning 
                                                    ? 'bg-white/[0.01] border-white/5 cursor-not-allowed'
                                                    : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white hover:bg-white/5'
                                            }`}
                                        >
                                            {isTransitioning ? (
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                            ) : isFullscreen ? (
                                                <Minimize2 className="w-5 h-5" />
                                            ) : (
                                                <Maximize2 className="w-5 h-5" />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {/* Main Media Container */}
                                <div
                                    ref={playerRef}
                                    className="relative aspect-video bg-black flex items-center justify-center group overflow-hidden"
                                >
                                    {activeLesson ? (
                                        activeLesson.type === 'VIDEO' || activeLesson.type === 'video' ? (
                                            <div className="w-full h-full">
                                                {(() => {
                                                    const videoSource = activeLesson.url || activeLesson.content;
                                                    const isYouTube = videoSource?.includes('youtube.com') || videoSource?.includes('youtu.be');

                                                    if (isYouTube) {
                                                        const videoId = videoSource.includes('v=')
                                                            ? videoSource.split('v=')[1]?.split('&')[0]
                                                            : videoSource.split('/').pop();

                                                        return (
                                                            <iframe
                                                                src={`https://www.youtube.com/embed/${videoId}?autoplay=1&modestbranding=1&rel=0`}
                                                                className="w-full h-full border-none"
                                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                                allowFullScreen
                                                            />
                                                        );
                                                    }

                                                    return (
                                                        <video
                                                            src={getImageUrl(videoSource)}
                                                            className="w-full h-full"
                                                            controls
                                                            autoPlay
                                                        />
                                                    );
                                                })()}
                                            </div>
                                        ) : activeLesson.type === 'AUDIO' || activeLesson.type === 'audio' ? (
                                            <div className="w-full h-full flex flex-col items-center justify-center bg-riot-obsidian p-12 relative overflow-hidden">
                                                <div className={`absolute top-0 right-0 w-96 h-96 ${theme.bg} blur-[120px] rounded-full -mr-40 -mt-40 opacity-20`} />
                                                <div className="relative z-10 w-full max-w-lg space-y-12">
                                                    <div className="relative w-56 h-56 mx-auto">
                                                        <motion.div
                                                            animate={{ scale: [1, 1.05, 1], rotate: [0, 5, -5, 0] }}
                                                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                                            className="absolute inset-0 bg-white/5 rounded-[3rem] p-5 shadow-2xl"
                                                        >
                                                            <div className="w-full h-full rounded-[2.5rem] bg-gradient-to-br from-[#1a1c1e] to-black flex items-center justify-center border border-white/10">
                                                                <Headphones className={`w-20 h-20 ${theme.primary} opacity-50`} />
                                                            </div>
                                                        </motion.div>
                                                    </div>

                                                    <div className="text-center space-y-3">
                                                        <h3 className="text-2xl font-black text-white tracking-tight">{activeLesson?.title}</h3>
                                                        <span className={`px-4 py-1.5 rounded-full ${theme.bg} ${theme.border} ${theme.primary} text-[9px] font-black uppercase tracking-[0.3em]`}>Audio Session</span>
                                                    </div>

                                                    <div className="bg-white/[0.03] border border-white/10 rounded-[2.5rem] p-8 space-y-6 backdrop-blur-xl">
                                                        <audio id="eduplus-audio" src={getImageUrl(activeLesson?.url || activeLesson?.content)} className="hidden" />
                                                        <div className="space-y-3">
                                                            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden cursor-pointer group/seek relative">
                                                                <div className={`absolute inset-y-0 left-0 ${theme.primary.replace('text-', 'bg-')} w-1/3 shadow-[0_0_15px_rgba(0,183,235,0.4)]`} />
                                                            </div>
                                                            <div className="flex justify-between text-[10px] font-black text-slate-600 tracking-widest">
                                                                <span>04:12</span>
                                                                <span>15:00</span>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center justify-center gap-10">
                                                            <button className="text-slate-500 hover:text-white transition-colors hover:scale-110"><RotateCcw className="w-5 h-5" /></button>
                                                            <button
                                                                onClick={() => {
                                                                    const audio = document.getElementById('eduplus-audio') as HTMLAudioElement;
                                                                    if (audio) audio.paused ? audio.play() : audio.pause();
                                                                }}
                                                                className={`w-20 h-20 rounded-3xl ${theme.bg} ${theme.border} text-white flex items-center justify-center hover:scale-110 transition-all shadow-2xl ${theme.shadow}`}
                                                            >
                                                                <Play className={`w-7 h-7 fill-current ${theme.primary}`} />
                                                            </button>
                                                            <button className="text-slate-500 hover:text-white transition-colors hover:scale-110"><RotateCw className="w-5 h-5" /></button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : activeLesson.type === 'PDF' ? (
                                            <div className="w-full h-full flex flex-col bg-[#2D2E30]">
                                                <iframe
                                                    src={`${getImageUrl(activeLesson.url || activeLesson.content)}#toolbar=0&navpanes=0&scrollbar=1`}
                                                    className="w-full flex-1 border-none"
                                                    title={activeLesson.title}
                                                />
                                            </div>
                                        ) : activeLesson.type === 'IMAGE' ? (
                                            <div className="w-full h-full overflow-auto flex items-center justify-center p-12 bg-[#050607]">
                                                <div
                                                    style={{ transform: `scale(${zoom})`, transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}
                                                    className="flex items-center justify-center min-w-full min-h-full"
                                                >
                                                    <img
                                                        src={getImageUrl(activeLesson.url || activeLesson.content)}
                                                        alt={activeLesson.title}
                                                        className="max-w-[90%] max-h-[85vh] object-contain shadow-[0_0_100px_rgba(0,0,0,0.8)] rounded-3xl border border-white/5"
                                                    />
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="w-full h-full p-20 bg-[#07080A] overflow-y-auto custom-scrollbar">
                                                <div className="max-w-4xl mx-auto space-y-12">
                                                    <div className="space-y-4">
                                                        <div className={`w-12 h-1.5 ${theme.primary.replace('text-', 'bg-')} rounded-full shadow-[0_0_15px_rgba(0,183,235,0.3)]`} />
                                                        <h3 className="text-6xl font-black text-white leading-tight uppercase tracking-tighter">{activeLesson?.title}</h3>
                                                    </div>
                                                    <div className="text-xl text-slate-400 font-medium leading-[2.2] whitespace-pre-wrap selection:bg-logo-blue/30">
                                                        {activeLesson?.content || "Défini par vos professeurs pour une expérience d'étude optimale."}
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    ) : (
                                        <div className="flex-1 flex flex-col items-center justify-center bg-gradient-to-br from-[#0A0C10] to-[#050607] gap-8">
                                            <div className="w-24 h-24 rounded-[2.5rem] bg-white/[0.02] border border-white/10 flex items-center justify-center">
                                                <Play className="w-10 h-10 text-slate-800" />
                                            </div>
                                            <p className="text-slate-600 font-black uppercase tracking-[0.4em] text-xs">Initialisation de la leçon...</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Info Section */}
                        <div className="p-12 md:p-16 rounded-[4rem] bg-[#0A0C10] border border-white/10 relative overflow-hidden group shadow-2xl">
                            <div className={`absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl ${theme.glow} to-transparent blur-[120px] opacity-10 -mr-40 -mt-40`} />

                            <div className="relative z-10 space-y-12">
                                <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
                                    <div className="space-y-6">
                                        <div className="flex flex-wrap items-center gap-3">
                                            <span className={`px-4 py-1.5 rounded-full ${theme.bg} ${theme.border} ${theme.primary} text-[10px] font-black uppercase tracking-widest font-outfit`}>
                                                {selectedCourse?.category || "Mission"}
                                            </span>
                                            <span className="px-4 py-1.5 rounded-full bg-white/[0.03] border border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-500">
                                                NIVEAU: {selectedCourse?.languageLevel || filterContext?.level || "B1"}
                                            </span>
                                        </div>
                                        <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter leading-tight drop-shadow-2xl">{selectedCourse?.title}</h2>
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center p-2">
                                                {selectedCourse?.author?.profilePic ? (
                                                    <img src={getImageUrl(selectedCourse.author.profilePic)} className="w-full h-full object-cover rounded-xl" />
                                                ) : (
                                                    <Users className="w-6 h-6 text-slate-700" />
                                                )}
                                            </div>
                                            <div>
                                                <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest block mb-1">Instructeur Principal</span>
                                                <p className="text-white font-black text-lg">{selectedCourse?.author?.fullName}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Simplified Static Navigation Controls */}
                                    <div className="flex flex-col items-end gap-6 shrink-0">
                                        <div className="flex items-center gap-4">
                                            <button
                                                onClick={goToPrevLesson}
                                                className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all flex items-center gap-3 text-[10px] font-black uppercase tracking-widest"
                                            >
                                                <SkipBack className="w-4 h-4" /> Précédent
                                            </button>
                                            <button
                                                onClick={goToNextLesson}
                                                className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all flex items-center gap-3 text-[10px] font-black uppercase tracking-widest"
                                            >
                                                Suivant <SkipForward className="w-4 h-4" />
                                            </button>
                                        </div>
                                        <button className="px-12 py-5 bg-white/[0.02] border border-white/10 text-slate-500 rounded-2xl text-[9px] font-black uppercase tracking-widest hover:text-white hover:bg-white/5 transition-all flex items-center gap-3">
                                            <CheckCircle2 className="w-4 h-4" /> Terminer la Mission
                                        </button>
                                    </div>
                                </div>

                                <div className="h-px bg-white/5 w-full" />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                                    <div className="space-y-6">
                                        <h3 className="text-sm font-black text-white uppercase tracking-[0.3em] flex items-center gap-3">
                                            <div className={`w-2 h-6 ${theme.primary.replace('text-', 'bg-')} rounded-full`} />
                                            Objectifs du Module
                                        </h3>
                                        <p className="text-slate-400 text-lg leading-[1.8] font-medium">
                                            {selectedCourse?.description || "Cette mission est conçue pour approfondir vos compétences et valider vos acquis dans ce domaine spécifique."}
                                        </p>
                                    </div>

                                    <div className="bg-white/[0.02] border border-white/5 rounded-[3rem] p-10 space-y-8">
                                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Ressources Tactiques</h4>
                                        <div className="grid grid-cols-2 gap-4">
                                            <button className="p-5 rounded-2xl bg-white/[0.03] border border-white/5 text-[10px] font-black text-white uppercase tracking-widest hover:bg-white/10 transition-all flex flex-col items-center gap-3">
                                                <FileText className="w-6 h-6 text-riot-teal" /> PDF Note
                                            </button>
                                            <button className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 text-[10px] font-black text-white uppercase tracking-widest hover:bg-white/10 transition-all flex flex-col items-center gap-3">
                                                <Zap className="w-6 h-6 text-logo-yellow" /> Exercices
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Curriculum Sidebar - The Mission Control */}
                    <div className="space-y-6">
                        <div className="bg-[#0A0C10] border border-white/10 rounded-[3.5rem] p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden group/sidebar lg:sticky lg:top-8 max-h-[90vh] flex flex-col">
                            <div className={`absolute -bottom-20 -right-20 w-64 h-64 bg-gradient-to-tl ${theme.glow} to-transparent blur-[80px] opacity-10`} />

                            <div className="relative z-10 flex flex-col gap-8 h-full">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-[11px] font-black text-white uppercase tracking-[0.4em]">MISSION CONTROL</h3>
                                        <div className={`w-8 h-8 rounded-xl ${theme.bg} ${theme.border} flex items-center justify-center`}>
                                            <Target className={`w-4 h-4 ${theme.primary}`} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-[9px] font-black text-slate-600 uppercase tracking-widest">
                                            <span>Progression d'étude</span>
                                            <span className="text-white">40%</span>
                                        </div>
                                        <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                                            <div className={`h-full w-[40%] ${theme.primary.replace('text-', 'bg-')} shadow-[0_0_10px_rgba(0,183,235,0.4)]`} />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex-1 overflow-y-auto custom-scrollbar-mini pr-4 -mr-4 space-y-10">
                                    {selectedCourse?.modules?.map((module: any, mIdx: number) => (
                                        <div key={module.id} className="space-y-5">
                                            <div className="flex items-center gap-4">
                                                <span className={`text-[9px] font-black ${theme.primary} uppercase tracking-tighter bg-white/[0.03] px-2 py-1 rounded-lg border border-white/5`}>PHASE {mIdx + 1}</span>
                                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">{module.title}</h4>
                                            </div>

                                            <div className="space-y-3">
                                                {module.lessons?.map((lesson: any) => {
                                                    const isActive = activeLesson?.id === lesson.id;
                                                    return (
                                                        <motion.div
                                                            key={lesson.id}
                                                            whileHover={{ x: 5 }}
                                                            onClick={() => setActiveLesson(lesson)}
                                                            className={`p-5 rounded-3xl border-2 transition-all cursor-pointer flex items-center gap-5 relative group/item ${isActive
                                                                ? `${theme.border} ${theme.bg} shadow-[0_10px_30px_rgba(0,0,0,0.3)]`
                                                                : 'bg-white/[0.01] border-white/[0.03] hover:border-white/10 hover:bg-white/[0.04]'}`}
                                                        >
                                                            <div className="shrink-0 relative">
                                                                {isActive && (
                                                                    <motion.div
                                                                        layoutId="active-indicator"
                                                                        className={`absolute inset-0 ${theme.primary.replace('text-', 'bg-')} blur-lg opacity-40 rounded-full`}
                                                                    />
                                                                )}
                                                                {lesson.progress === 100 ? (
                                                                    <CheckCircle2 className="w-5 h-5 text-engagement-green relative z-10" />
                                                                ) : (
                                                                    <div className={`w-5 h-5 rounded-full border-2 ${isActive ? `${theme.border.replace('border-', 'border-')}` : 'border-slate-800'} flex items-center justify-center relative z-10`}>
                                                                        {isActive && <div className={`w-2 h-2 rounded-full ${theme.primary.replace('text-', 'bg-')}`} />}
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <h5 className={`text-[12px] font-black truncate leading-tight mb-1.5 ${isActive ? 'text-white' : 'text-slate-500 group-hover/item:text-slate-300 transition-colors'}`}>
                                                                    {lesson.title}
                                                                </h5>
                                                                <div className="flex items-center gap-3">
                                                                    <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${isActive ? `${theme.bg} ${theme.primary}` : 'bg-white/5 text-slate-600'}`}>
                                                                        {lesson.type}
                                                                    </span>
                                                                    {lesson.duration && <span className="text-[8px] font-bold text-slate-700 tracking-tighter uppercase">{lesson.duration}</span>}
                                                                </div>
                                                            </div>
                                                            {lesson.type === 'VIDEO' && <Play className={`w-4 h-4 ${isActive ? theme.primary : 'text-slate-800 group-hover/item:text-slate-700'}`} />}
                                                        </motion.div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="pt-6 border-t border-white/5">
                                    <button className="w-full py-4 rounded-2xl bg-white/5 border border-white/10 text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] hover:bg-white/10 hover:text-white transition-all flex items-center justify-center gap-3">
                                        <Trophy className="w-4 h-4" /> Certificat
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CourseConsultation;
