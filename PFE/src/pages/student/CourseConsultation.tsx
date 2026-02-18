import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Play,
    FileText,
    Image as ImageIcon,
    Type,
    Headphones,
    Clock,
    ChevronRight,
    Search,
    Filter,
    Loader2,
    Plus,
    Maximize2,
    Minimize2,
    ZoomIn,
    ZoomOut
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
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h2 className="text-3xl font-black text-white">Mes Cours</h2>
                        <p className="text-slate-400 font-medium">Continuez votre apprentissage là où vous vous êtes arrêté.</p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-logo-blue transition-colors" />
                            <input
                                type="text"
                                placeholder="Rechercher un cours..."
                                className="bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-3 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-logo-blue/50 transition-all w-64"
                            />
                        </div>
                        <button className="p-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-colors">
                            <Filter className="w-5 h-5 text-slate-400" />
                        </button>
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
                        ) : courses.length === 0 ? (
                            <div className="col-span-full text-center py-20 text-slate-500">
                                Aucun cours disponible pour votre classe.
                            </div>
                        ) : courses.map((course) => (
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
                                            <span className="text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 bg-logo-blue/10 text-logo-blue rounded-full">
                                                {course.type || 'COURS'}
                                            </span>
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
                ) : (
                    <motion.div
                        key="details"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
                    >
                        {/* Player Area */}
                        <div className="lg:col-span-2 space-y-6">
                            <button
                                onClick={() => setView('grid')}
                                className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors group mb-2"
                            >
                                <ChevronRight className="w-4 h-4 rotate-180" />
                                <span className="text-sm font-bold">Retour aux cours</span>
                            </button>

                            <div
                                ref={playerRef}
                                className={`aspect-video bg-riot-obsidian border border-white/10 rounded-[3rem] overflow-hidden relative shadow-2xl group/player flex flex-col ${isFullscreen ? 'fixed inset-0 z-[9999] rounded-none border-none' : ''}`}
                            >
                                {/* Floating Player Controls */}
                                <div className="absolute top-6 right-6 z-50 flex items-center gap-3 opacity-0 group-hover/player:opacity-100 transition-opacity">
                                    {activeLesson?.type === 'IMAGE' && (
                                        <div className="flex items-center bg-black/80 backdrop-blur-2xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl overflow-hidden p-1 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
                                            <button onClick={() => handleZoom(0.25)} className="p-3 hover:bg-white/10 text-white transition-colors" title="Zoom In"><ZoomIn className="w-6 h-6" /></button>
                                            <div className="w-px h-6 bg-white/10" />
                                            <button onClick={() => handleZoom(-0.25)} className="p-3 hover:bg-white/10 text-white transition-colors" title="Zoom Out"><ZoomOut className="w-6 h-6" /></button>
                                        </div>
                                    )}
                                    <button
                                        onClick={toggleFullscreen}
                                        className="p-4 bg-black/80 backdrop-blur-2xl border border-white/10 text-white rounded-2xl hover:bg-white/10 transition-all shadow-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)]"
                                        title={isFullscreen ? "Quitter le plein écran" : "Plein écran"}
                                    >
                                        {isFullscreen ? <Minimize2 className="w-6 h-6" /> : <Maximize2 className="w-6 h-6" />}
                                    </button>
                                </div>

                                {activeLesson ? (
                                    <div className="flex-1 min-h-0 bg-black flex items-center justify-center">
                                        {activeLesson.type === 'VIDEO' ? (
                                            <div className="w-full h-full relative flex items-center justify-center">
                                                {(activeLesson.url || activeLesson.content)?.includes('youtube.com') || (activeLesson.url || activeLesson.content)?.includes('youtu.be') ? (
                                                    <iframe
                                                        src={`https://www.youtube.com/embed/${(activeLesson.url || activeLesson.content).split('v=')[1]?.split('&')[0] || (activeLesson.url || activeLesson.content).split('/').pop()}?autoplay=0&rel=0`}
                                                        className="w-full h-full"
                                                        allowFullScreen
                                                    />
                                                ) : (
                                                    <video
                                                        src={getImageUrl(activeLesson.url || activeLesson.content)}
                                                        controls
                                                        className="w-full h-full max-h-screen"
                                                        controlsList="nodownload"
                                                    />
                                                )}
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
                                                        className="max-w-full max-h-full object-contain shadow-[0_0_100px_rgba(0,0,0,0.8)] rounded-xl"
                                                    />
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="w-full h-full p-16 bg-white/[0.02] overflow-y-auto custom-scrollbar">
                                                <div className="max-w-4xl mx-auto space-y-8">
                                                    <h3 className="text-5xl font-black text-white leading-tight uppercase tracking-tighter border-b border-white/10 pb-8">{activeLesson.title}</h3>
                                                    <div className="text-xl text-slate-300 font-medium leading-[2] whitespace-pre-wrap">
                                                        {activeLesson.content || "Aucun contenu textuel disponible."}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-logo-blue/20 to-riot-obsidian">
                                        <div className="text-center space-y-6">
                                            <Play className="w-24 h-24 text-white/10 mx-auto" />
                                            <p className="text-slate-500 font-black uppercase tracking-widest text-xs">Sélectionnez une leçon</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="p-12 rounded-[3.5rem] bg-white/[0.03] border border-white/10 backdrop-blur-3xl shadow-2xl">
                                <div className="flex items-center justify-between mb-10">
                                    <div className="space-y-2">
                                        <h2 className="text-4xl font-black text-white tracking-tight">{selectedCourse?.title}</h2>
                                        <p className="text-logo-blue font-bold uppercase tracking-widest text-xs">Par {selectedCourse?.author?.fullName}</p>
                                    </div>
                                    <div className="flex gap-3">
                                        <button className="px-8 py-3 bg-white/5 border border-white/10 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-white/10 hover:scale-105 transition-all">Notes</button>
                                        <button className="px-8 py-3 bg-white/5 border border-white/10 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-white/10 hover:scale-105 transition-all">Ressources</button>
                                    </div>
                                </div>
                                <div className="h-px bg-white/5 w-full mb-10" />
                                <p className="text-slate-400 text-lg leading-[1.8] font-medium max-w-4xl">
                                    {selectedCourse?.description || "Aucune description disponible pour ce cours."}
                                </p>
                            </div>
                        </div>

                        {/* Curriculum Sidebar */}
                        <div className="space-y-6">
                            <div className="flex items-center justify-between px-2">
                                <h3 className="text-2xl font-black text-white uppercase tracking-tight">Programme</h3>
                                <span className="px-3 py-1 bg-white/5 rounded-lg text-[10px] font-black text-slate-500 uppercase">{selectedCourse?.modules?.length || 0} Modules</span>
                            </div>
                            <div className="space-y-8 overflow-y-auto max-h-[75vh] pr-4 custom-scrollbar lg:sticky lg:top-8">
                                {selectedCourse?.modules?.map((module: any, idx: number) => (
                                    <div key={module.id} className="space-y-4">
                                        <div className="flex items-center gap-3 px-2">
                                            <div className="w-10 h-10 rounded-2xl bg-logo-blue/10 border border-logo-blue/20 flex items-center justify-center text-logo-blue font-black text-xs">
                                                {idx + 1}
                                            </div>
                                            <h4 className="text-sm font-black uppercase tracking-widest text-white/50">{module.title}</h4>
                                        </div>
                                        <div className="space-y-3">
                                            {module.lessons?.map((lesson: any) => (
                                                <motion.div
                                                    whileHover={{ x: 4 }}
                                                    key={lesson.id}
                                                    onClick={() => {
                                                        setActiveLesson(lesson);
                                                        setZoom(1);
                                                    }}
                                                    className={`p-5 rounded-3xl border transition-all cursor-pointer group flex items-center gap-4 ${activeLesson?.id === lesson.id
                                                        ? 'bg-logo-blue/10 border-logo-blue/30 shadow-[0_10px_40px_rgba(0,183,235,0.1)]'
                                                        : 'bg-white/[0.02] border-white/5 hover:bg-white/5 hover:border-white/10'}`}
                                                >
                                                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${activeLesson?.id === lesson.id ? 'bg-logo-blue/20' : 'bg-white/5'}`}>
                                                        {lesson.type === 'VIDEO' ? <Play className={`w-4 h-4 ${activeLesson?.id === lesson.id ? 'text-logo-blue' : 'text-slate-500'}`} /> :
                                                            lesson.type === 'PDF' ? <FileText className="w-4 h-4 text-logo-yellow" /> :
                                                                lesson.type === 'IMAGE' ? <ImageIcon className="w-4 h-4 text-riot-teal" /> :
                                                                    <Type className="w-4 h-4 text-slate-500" />}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h5 className={`text-sm font-bold transition-colors truncate ${activeLesson?.id === lesson.id ? 'text-white' : 'text-slate-400 group-hover:text-white'}`}>{lesson.title}</h5>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-600">{lesson.type}</span>
                                                            {lesson.duration && <span className="text-[9px] font-black text-slate-700">• {lesson.duration}</span>}
                                                        </div>
                                                    </div>
                                                    {activeLesson?.id === lesson.id && (
                                                        <div className="w-2 h-2 rounded-full bg-logo-blue shadow-[0_0_15px_rgba(0,183,235,0.8)]" />
                                                    )}
                                                </motion.div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CourseConsultation;
