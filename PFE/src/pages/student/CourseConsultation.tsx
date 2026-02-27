import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Play,
    Image as ImageIcon,
    Clock,
    Search,
    Loader2,
    SkipBack,
    SkipForward,
    Headphones,
    RotateCcw,
    RotateCw,
    BookOpen,
    Circle,
    CheckCircle2,
    Info,
    ArrowLeft,
    ZoomIn,
    ZoomOut,
    Maximize2,
    Minimize2
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import { getImageUrl } from '../../lib/utils';


interface CourseConsultationProps {
    previewId?: number | null;
}

const CourseConsultation: React.FC<CourseConsultationProps> = ({ previewId }) => {
    const { user } = useAuth();
    const [view, setView] = useState<'grid' | 'details'>(previewId ? 'details' : 'grid');
    const [courses, setCourses] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedCourse, setSelectedCourse] = useState<any>(null);
    const [activeLesson, setActiveLesson] = useState<any>(null);
    const [zoom, setZoom] = useState(1);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [languageFilter, setLanguageFilter] = useState('all');
    const playerRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, []);

    const toggleFullscreen = () => {
        if (!playerRef.current) return;
        if (!document.fullscreenElement) {
            playerRef.current.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    };

    const handleZoom = (delta: number) => {
        setZoom(prev => Math.min(Math.max(prev + delta, 0.5), 3));
    };

    React.useEffect(() => {
        const fetchCourses = async () => {
            try {
                const classFilter = user?.role === 'STUDENT' ? `?userId=${user.id}` : '';
                const response = await api.get(`/courses${classFilter}`);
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

        fetchCourses();
        if (previewId) fetchPreview();
    }, [user, previewId]);

    const filteredCourses = React.useMemo(() => {
        return courses.filter(course => {
            const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesCategory = categoryFilter === 'all' || course.category === categoryFilter;
            const matchesLanguage = languageFilter === 'all' || course.language === languageFilter;
            return matchesSearch && matchesCategory && matchesLanguage;
        });
    }, [courses, searchQuery, categoryFilter, languageFilter]);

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


    return (
        <div className="space-y-8 pb-20">
            {/* Header / Filter Section */}
            {view === 'grid' && (
                <div className="space-y-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <h2 className="text-4xl font-black text-white tracking-tight">Mes Cours</h2>
                            <p className="text-slate-400 font-medium">Continuez votre apprentissage là où vous vous êtes arrêté.</p>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="relative group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-logo-blue transition-colors" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Rechercher un cours..."
                                    className="bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-3 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-logo-blue/50 transition-all w-64"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Filter Bar */}
                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            onClick={() => { setCategoryFilter('all'); setLanguageFilter('all'); }}
                            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${categoryFilter === 'all' ? 'bg-logo-blue text-white shadow-lg shadow-logo-blue/20' : 'bg-white/5 text-slate-500 hover:bg-white/10'}`}
                        >
                            Tout
                        </button>
                        {[
                            { label: 'Scientifique', value: 'Scientifique' },
                            { label: 'Informatique', value: 'Informatique' },
                            { label: 'Langues', value: 'Langues' }
                        ].map(cat => (
                            <button
                                key={cat.value}
                                onClick={() => { setCategoryFilter(cat.value); setLanguageFilter('all'); }}
                                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${categoryFilter === cat.value ? 'bg-logo-blue text-white shadow-lg shadow-logo-blue/20' : 'bg-white/5 text-slate-500 hover:bg-white/10'}`}
                            >
                                {cat.label}
                            </button>
                        ))}

                        {/* Sub-filters for Scientifique */}
                        {categoryFilter === 'Scientifique' && (
                            <div className="flex flex-wrap items-center gap-2 md:gap-3 md:ml-4 md:pl-4 md:border-l border-white/10 w-full md:w-auto pt-4 md:pt-0">
                                {['MATH', 'PHYSIQUE', 'CHIMIE', 'SVT'].map(subject => (
                                    <button
                                        key={subject}
                                        onClick={() => setLanguageFilter(subject)}
                                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${languageFilter === subject ? 'bg-riot-teal text-white shadow-lg shadow-riot-teal/20' : 'bg-white/5 text-slate-500 hover:bg-white/10'}`}
                                    >
                                        {subject === 'MATH' ? 'Mathématiques' : subject}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Sub-filters for Informatique */}
                        {categoryFilter === 'Informatique' && (
                            <div className="flex flex-wrap items-center gap-2 md:gap-3 md:ml-4 md:pl-4 md:border-l border-white/10 w-full md:w-auto pt-4 md:pt-0">
                                {['REACT', 'NODE', 'MOBILE', 'AI', 'DESIGN'].map(subject => (
                                    <button
                                        key={subject}
                                        onClick={() => setLanguageFilter(subject)}
                                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${languageFilter === subject ? 'bg-riot-teal text-white shadow-lg shadow-riot-teal/20' : 'bg-white/5 text-slate-500 hover:bg-white/10'}`}
                                    >
                                        {subject}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Sub-filters for Langues */}
                        {categoryFilter === 'Langues' && (
                            <div className="flex flex-wrap items-center gap-2 md:gap-3 md:ml-4 md:pl-4 md:border-l border-white/10 w-full md:w-auto pt-4 md:pt-0">
                                {['ENGLISH', 'FRENCH', 'ITALIAN', 'SPANISH', 'GERMAN'].map(lang => (
                                    <button
                                        key={lang}
                                        onClick={() => setLanguageFilter(lang)}
                                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${languageFilter === lang ? 'bg-riot-teal text-white shadow-lg shadow-riot-teal/20' : 'bg-white/5 text-slate-500 hover:bg-white/10'}`}
                                    >
                                        {lang}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            <AnimatePresence mode="wait">
                {view === 'grid' ? (
                    <motion.div
                        key="grid"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8"
                    >
                        {isLoading ? (
                            <div className="col-span-full flex justify-center py-20">
                                <Loader2 className="w-10 h-10 animate-spin text-logo-blue" />
                            </div>
                        ) : filteredCourses.length === 0 ? (
                            <div className="col-span-full text-center py-20 text-slate-500">
                                Aucun cours ne correspond à votre recherche.
                            </div>
                        ) : filteredCourses.map((course) => (
                            <motion.div
                                key={course.id}
                                whileHover={{ scale: 1.02 }}
                                onClick={() => handleCourseClick(course)}
                                className="group relative bg-white/5 border border-white/10 rounded-[2.5rem] p-6 cursor-pointer hover:border-white/20 transition-all overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-logo-blue/5 blur-[50px] rounded-full -mr-10 -mt-10" />

                                <div className="relative z-10 flex gap-6">
                                    <div className="w-48 h-32 rounded-3xl bg-riot-obsidian border border-white/5 flex items-center justify-center overflow-hidden shrink-0 relative">
                                        {course.thumbnailUrl ? (
                                            <img
                                                src={getImageUrl(course.thumbnailUrl)}
                                                alt={course.title}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="text-slate-700">
                                                <ImageIcon className="w-12 h-12" />
                                            </div>
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-br from-logo-blue/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>

                                    <div className="flex-1 flex flex-col pt-2">
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 bg-logo-blue/10 text-logo-blue rounded-full">
                                                    {course.category || course.type || 'COURS'}
                                                </span>
                                                {course.language && (
                                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 bg-riot-teal/10 text-riot-teal rounded-full">
                                                        {course.language}
                                                    </span>
                                                )}
                                                {course.class?.name && (
                                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 bg-white/5 text-slate-400 rounded-full border border-white/5">
                                                        {course.class.name}
                                                    </span>
                                                )}
                                            </div>
                                            <span className="text-slate-500 text-xs font-bold flex items-center gap-1">
                                                <Clock className="w-3 h-3" /> {course.duration || 'N/A'}
                                            </span>
                                        </div>

                                        <h3 className="text-xl font-bold text-white mb-1 group-hover:text-logo-blue transition-colors line-clamp-1">{course.title}</h3>
                                        <p className="text-slate-500 text-sm font-medium mb-4">Par {course.author?.fullName}</p>

                                        <div className="mt-auto space-y-2">
                                            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
                                                <span>Progression</span>
                                                <span className="text-white">{course.progress || 0}%</span>
                                            </div>
                                            <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${course.progress || 0}%` }}
                                                    className={`h-full ${(course.progress || 0) === 100 ? 'bg-riot-teal' : 'bg-logo-blue'}`}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                ) : isLoading ? (
                    <div className="flex justify-center py-40">
                        <Loader2 className="w-12 h-12 animate-spin text-logo-blue" />
                    </div>
                ) : (
                    <motion.div
                        key="details"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="grid grid-cols-1 lg:grid-cols-4 gap-8"
                    >
                        {/* Player Area */}
                        <div className="lg:col-span-3 space-y-6">
                            <button
                                onClick={() => setView('grid')}
                                className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors group mb-6 px-2"
                            >
                                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                                <span className="text-xs font-black uppercase tracking-widest">Retour aux formations</span>
                            </button>

                            {/* Focused Content Area */}
                            <div className="bg-riot-obsidian/50 border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl backdrop-blur-md">
                                {/* Content Header/Breadcrumb */}
                                <div className="px-4 md:px-8 py-4 border-b border-white/5 flex items-center justify-between bg-white/[0.02] gap-4">
                                    <div className="flex items-center gap-3 md:gap-4 min-w-0">
                                        <div className="w-8 h-8 rounded-xl bg-logo-blue/10 flex items-center justify-center shrink-0">
                                            <BookOpen className="w-4 h-4 text-logo-blue" />
                                        </div>
                                        <div className="min-w-0">
                                            <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">{activeLesson?.type}</span>
                                            <h2 className="text-sm font-black text-white truncate">{activeLesson?.title}</h2>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 md:gap-3 shrink-0">
                                        {activeLesson?.type === 'IMAGE' && (
                                            <div className="hidden sm:flex items-center bg-white/5 border border-white/10 rounded-xl overflow-hidden p-0.5">
                                                <button onClick={() => handleZoom(0.25)} className="p-2 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"><ZoomIn className="w-4 h-4" /></button>
                                                <div className="w-px h-4 bg-white/10" />
                                                <button onClick={() => handleZoom(-0.25)} className="p-2 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"><ZoomOut className="w-4 h-4" /></button>
                                            </div>
                                        )}
                                        <button
                                            onClick={toggleFullscreen}
                                            className="p-2 bg-white/5 border border-white/10 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                                        >
                                            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                                        </button>
                                        <div className="w-px h-6 bg-white/5 mx-1 hidden sm:block" />
                                        <button
                                            onClick={() => {
                                                if (!selectedCourse || !activeLesson) return;
                                                const currentIdx = selectedCourse.modules.flatMap((m: any) => m.lessons).findIndex((l: any) => l.id === activeLesson.id);
                                                const allLessons = selectedCourse.modules.flatMap((m: any) => m.lessons);
                                                if (currentIdx > 0) setActiveLesson(allLessons[currentIdx - 1]);
                                            }}
                                            className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white hover:bg-white/10 transition-all group"
                                        >
                                            <SkipBack className="w-3 h-3 group-hover:-translate-x-1 transition-transform" />
                                            <span className="hidden md:inline">Précédent</span>
                                        </button>
                                        <button
                                            onClick={() => {
                                                if (!selectedCourse || !activeLesson) return;
                                                const currentIdx = selectedCourse.modules.flatMap((m: any) => m.lessons).findIndex((l: any) => l.id === activeLesson.id);
                                                const allLessons = selectedCourse.modules.flatMap((m: any) => m.lessons);
                                                if (currentIdx < allLessons.length - 1) setActiveLesson(allLessons[currentIdx + 1]);
                                            }}
                                            className="px-4 py-2 bg-logo-blue text-black text-[10px] font-black uppercase tracking-widest rounded-xl hover:scale-105 transition-all flex items-center gap-2 group shadow-lg shadow-logo-blue/10"
                                        >
                                            <span className="hidden md:inline">Suivant</span> <SkipForward className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                                        </button>
                                    </div>
                                </div>

                                {/* Media Container */}
                                <div
                                    ref={playerRef}
                                    className={`relative aspect-video bg-black flex items-center justify-center ${isFullscreen ? 'fixed inset-0 z-[9999] aspect-auto' : ''}`}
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
                                                <div className="relative z-10 w-full max-w-lg space-y-10">
                                                    {/* Study Minimal Audio UI */}
                                                    <div className="relative w-48 h-48 mx-auto">
                                                        <div className="absolute inset-0 bg-white/5 rounded-[2.5rem] p-4">
                                                            <div className="w-full h-full rounded-[2rem] bg-gradient-to-br from-[#1a1c1e] to-black flex items-center justify-center border border-white/10">
                                                                <Headphones className="w-16 h-16 text-logo-blue/50" />
                                                            </div>
                                                        </div>
                                                        {/* Static Waveform */}
                                                        <div className="absolute -bottom-4 left-0 right-0 flex items-center justify-center gap-0.5 h-8">
                                                            {[...Array(24)].map((_, i) => (
                                                                <div key={i} className="w-1 bg-logo-blue/20 rounded-full" style={{ height: `${Math.random() * 100}%` }} />
                                                            ))}
                                                        </div>
                                                    </div>

                                                    <div className="text-center space-y-2">
                                                        <h3 className="text-xl font-black text-white">{activeLesson?.title}</h3>
                                                        <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Session Audio</p>
                                                    </div>

                                                    {/* Utilitarian Audio Player */}
                                                    <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-6 space-y-4">
                                                        <audio id="eduplus-audio" src={getImageUrl(activeLesson?.url || activeLesson?.content)} className="hidden" />

                                                        <div className="space-y-2">
                                                            <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden relative cursor-pointer group/seek">
                                                                <div className="absolute inset-y-0 left-0 bg-logo-blue w-1/4" />
                                                            </div>
                                                            <div className="flex justify-between text-[9px] font-black text-slate-500">
                                                                <span>0:00</span>
                                                                <span>12:45</span>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center justify-center gap-6">
                                                            <button className="text-slate-500 hover:text-white transition-colors"><RotateCcw className="w-4 h-4" /></button>
                                                            <button
                                                                onClick={() => {
                                                                    const audio = document.getElementById('eduplus-audio') as HTMLAudioElement;
                                                                    if (audio) audio.paused ? audio.play() : audio.pause();
                                                                }}
                                                                className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 text-white flex items-center justify-center hover:bg-logo-blue hover:text-black transition-all hover:scale-105"
                                                            >
                                                                <Play className="w-5 h-5 fill-current" />
                                                            </button>
                                                            <button className="text-slate-500 hover:text-white transition-colors"><RotateCw className="w-4 h-4" /></button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : activeLesson.type === 'PDF' ? (
                                            <div className="w-full h-full flex flex-col bg-[#525659]">
                                                <iframe
                                                    src={`${getImageUrl(activeLesson.url || activeLesson.content)}#toolbar=0&navpanes=0&scrollbar=1`}
                                                    className="w-full flex-1 border-none shadow-[inset_0_0_100px_rgba(0,0,0,0.5)]"
                                                    title={activeLesson.title}
                                                />
                                            </div>
                                        ) : activeLesson.type === 'IMAGE' ? (
                                            <div className="w-full h-full overflow-auto flex items-center justify-center p-8 custom-scrollbar">
                                                <div
                                                    style={{ transform: `scale(${zoom})`, transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)' }}
                                                    className="flex items-center justify-center min-w-full min-h-full"
                                                >
                                                    <img
                                                        src={getImageUrl(activeLesson.url || activeLesson.content)}
                                                        alt={activeLesson.title}
                                                        className="max-w-full max-h-full object-contain shadow-2xl rounded-xl"
                                                    />
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="w-full h-full p-16 bg-white/[0.02] overflow-y-auto custom-scrollbar">
                                                <div className="max-w-4xl mx-auto space-y-8">
                                                    <h3 className="text-5xl font-black text-white leading-tight uppercase tracking-tighter border-b border-white/10 pb-8">{activeLesson?.title}</h3>
                                                    <div className="text-xl text-slate-300 font-medium leading-[2] whitespace-pre-wrap">
                                                        {activeLesson?.content || "Aucun contenu textuel disponible."}
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    ) : (
                                        <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-logo-blue/20 to-riot-obsidian">
                                            <div className="text-center space-y-6">
                                                <Play className="w-24 h-24 text-white/10 mx-auto" />
                                                <p className="text-slate-500 font-black uppercase tracking-widest text-xs">Sélectionnez une leçon</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="p-6 md:p-12 rounded-[2rem] md:rounded-[3.5rem] bg-white/[0.03] border border-white/10 backdrop-blur-3xl shadow-2xl">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-10">
                                    <div className="space-y-4">
                                        <div className="flex flex-wrap items-center gap-2 md:gap-3">
                                            <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-500">
                                                {selectedCourse?.category}
                                            </span>
                                            {selectedCourse?.language && (
                                                <span className="px-3 py-1 rounded-full bg-riot-teal/10 border border-riot-teal/20 text-[10px] font-black uppercase tracking-widest text-riot-teal">
                                                    {selectedCourse?.language}
                                                </span>
                                            )}
                                            {selectedCourse?.languageLevel && (
                                                <span className="px-3 py-1 rounded-full bg-logo-blue/10 border border-logo-blue/20 text-[10px] font-black uppercase tracking-widest text-logo-blue font-outfit">
                                                    Niveau: {selectedCourse?.languageLevel}
                                                </span>
                                            )}
                                        </div>
                                        <h2 className="text-3xl md:text-6xl font-black text-white tracking-tighter title-font leading-tight">{selectedCourse?.title}</h2>
                                        <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-[10px] md:text-xs">Par {selectedCourse?.author?.fullName}</p>
                                    </div>
                                    <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end gap-3 md:gap-4 shrink-0">
                                        <button className="w-full sm:w-auto px-6 md:px-10 py-4 md:py-5 bg-logo-blue text-riot-obsidian rounded-2xl text-[10px] md:text-xs font-black uppercase tracking-widest hover:scale-105 transition-all shadow-2xl shadow-logo-blue/30 flex items-center justify-center gap-3 group">
                                            <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5 group-hover:scale-110 transition-transform" />
                                            Marquer comme terminé
                                        </button>
                                        <div className="flex items-center gap-3 w-full sm:w-auto">
                                            <button className="flex-1 sm:flex-none px-4 md:px-6 py-2 md:py-3 bg-white/5 border border-white/10 rounded-xl md:rounded-2xl text-[9px] md:text-[10px] font-black uppercase tracking-widest hover:bg-white/10 hover:scale-105 transition-all">Notes</button>
                                            <button className="flex-1 sm:flex-none px-4 md:px-6 py-2 md:py-3 bg-white/5 border border-white/10 rounded-xl md:rounded-2xl text-[9px] md:text-[10px] font-black uppercase tracking-widest hover:bg-white/10 hover:scale-105 transition-all">Ressources</button>
                                        </div>
                                    </div>
                                </div>
                                <div className="h-px bg-white/5 w-full mb-10" />
                                <p className="text-slate-400 text-lg leading-[1.8] font-medium max-w-4xl">
                                    {selectedCourse?.description || "Aucune description disponible pour ce cours."}
                                </p>
                            </div>
                        </div>

                        {/* Academic Curriculum Sidebar */}
                        <div className="space-y-4">
                            <div className="bg-riot-obsidian/50 border border-white/10 rounded-[2rem] p-6 backdrop-blur-md">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-sm font-black text-white uppercase tracking-widest">Contenu du cours</h3>
                                    <span className="text-[10px] font-black text-logo-blue bg-logo-blue/10 px-2 py-1 rounded-lg border border-logo-blue/20">
                                        {selectedCourse?.modules?.flatMap((m: any) => m.lessons).length || 0} Leçons
                                    </span>
                                </div>

                                <div className="space-y-6 overflow-y-auto max-h-[calc(100vh-300px)] lg:sticky lg:top-8 custom-scrollbar pr-2">
                                    {selectedCourse?.modules?.map((module: any, mIdx: number) => (
                                        <div key={module.id} className="space-y-3">
                                            <div className="flex items-center gap-3">
                                                <div className="px-2 py-1 bg-white/5 rounded-md border border-white/10 text-[10px] font-black text-slate-500 uppercase tracking-tighter shrink-0">
                                                    Partie {mIdx + 1}
                                                </div>
                                                <h4 className="text-[11px] font-black text-white uppercase tracking-widest truncate">{module.title}</h4>
                                            </div>

                                            <div className="space-y-2">
                                                {module.lessons?.map((lesson: any) => {
                                                    const isActive = activeLesson?.id === lesson.id;
                                                    return (
                                                        <div
                                                            key={lesson.id}
                                                            onClick={() => setActiveLesson(lesson)}
                                                            className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-4 group ${isActive
                                                                ? 'bg-logo-blue/5 border-logo-blue/20 shadow-[0_5px_15px_rgba(0,183,235,0.05)]'
                                                                : 'bg-white/[0.02] border-white/5 hover:border-white/10 hover:bg-white/[0.04]'}`}
                                                        >
                                                            <div className="shrink-0 relative">
                                                                {/* Mock Completion State - In a real app this would reflect user progress */}
                                                                {mIdx === 0 && lesson.id % 2 === 0 ? (
                                                                    <CheckCircle2 className="w-4 h-4 text-engagement-green shadow-[0_0_10px_rgba(34,197,94,0.3)]" />
                                                                ) : (
                                                                    <Circle className={`w-4 h-4 ${isActive ? 'text-logo-blue' : 'text-slate-700'}`} />
                                                                )}
                                                                {isActive && <div className="absolute inset-0 bg-logo-blue/20 blur-sm rounded-full" />}
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <div className="flex items-center gap-2 mb-1.5">
                                                                    <h5 className={`text-[13px] font-bold truncate leading-none ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`}>
                                                                        {lesson.title}
                                                                    </h5>
                                                                    {mIdx === 0 && lesson.id % 2 === 0 && (
                                                                        <span className="text-[7px] font-black uppercase text-engagement-green/50 tracking-widest bg-engagement-green/5 px-1 rounded">Terminé</span>
                                                                    )}
                                                                </div>
                                                                <div className="flex items-center gap-2">
                                                                    <span className={`text-[9px] font-black uppercase tracking-tighter px-1.5 py-0.5 rounded ${isActive ? 'bg-logo-blue text-black' : 'bg-white/5 text-slate-600'}`}>
                                                                        {lesson.type}
                                                                    </span>
                                                                    {lesson.duration && <span className="text-[9px] font-black text-slate-700">• {lesson.duration}</span>}
                                                                </div>
                                                            </div>
                                                            {lesson.type === 'VIDEO' && <Play className={`w-3 h-3 ${isActive ? 'text-logo-blue' : 'text-slate-700'}`} />}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Supplementary Info */}
                            <div className="bg-white/5 border border-white/10 rounded-[2rem] p-6 backdrop-blur-sm space-y-4">
                                <div className="flex items-center gap-3 text-slate-400">
                                    <Info className="w-4 h-4 shrink-0" />
                                    <p className="text-[10px] font-medium leading-relaxed">
                                        Pour valider ce module, terminez toutes les leçons et réussissez le quiz final.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div >
    );
};

export default CourseConsultation;
