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
    Loader2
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

    React.useEffect(() => {
        const fetchCourses = async () => {
            try {
                // Filter by classId if student
                const classFilter = user?.role === 'STUDENT' ? `?classId=${user.classId}` : '';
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
            // Default to first lesson of first module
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
                                {/* Background Ambient */}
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
                                            <>
                                                {course.type === 'video' && <Play className="w-10 h-10 text-logo-blue opacity-50" />}
                                                {course.type === 'pdf' && <FileText className="w-10 h-10 text-logo-yellow opacity-50" />}
                                                {course.type === 'audio' && <Headphones className="w-10 h-10 text-riot-teal opacity-50" />}
                                            </>
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-br from-logo-blue/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>

                                    <div className="flex-1 flex flex-col pt-2">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className={`text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full ${course.type === 'video' ? 'bg-logo-blue/10 text-logo-blue' :
                                                course.type === 'pdf' ? 'bg-logo-yellow/10 text-logo-yellow' :
                                                    'bg-riot-teal/10 text-riot-teal'
                                                }`}>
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

                            <div className="aspect-video bg-riot-obsidian border border-white/10 rounded-[3rem] overflow-hidden relative shadow-2xl group/player">
                                {activeLesson ? (
                                    <div className="w-full h-full">
                                        {activeLesson.type === 'VIDEO' ? (
                                            <div className="w-full h-full bg-black relative">
                                                {/* Simple Video Embed / Native Player */}
                                                {(activeLesson.url || activeLesson.content)?.includes('youtube.com') || (activeLesson.url || activeLesson.content)?.includes('youtu.be') ? (
                                                    <iframe
                                                        src={`https://www.youtube.com/embed/${(activeLesson.url || activeLesson.content).split('v=')[1]?.split('&')[0] || (activeLesson.url || activeLesson.content).split('/').pop()}`}
                                                        className="w-full h-full"
                                                        allowFullScreen
                                                    />
                                                ) : (
                                                    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-logo-blue/20 to-riot-obsidian">
                                                        <div className="text-center space-y-4">
                                                            <Play className="w-16 h-16 text-logo-blue mx-auto" />
                                                            <p className="text-white font-black text-xs uppercase tracking-widest">Contenu Vidéo : {activeLesson.title}</p>
                                                            <a href={activeLesson.url || activeLesson.content} target="_blank" rel="noreferrer" className="inline-block px-6 py-3 bg-logo-blue text-white rounded-xl text-xs font-black uppercase tracking-widest">Ouvrir la Vidéo</a>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ) : activeLesson.type === 'PDF' ? (
                                            <div className="w-full h-full bg-white flex flex-col">
                                                <div className="bg-slate-100 p-2 flex items-center justify-between border-b border-slate-200">
                                                    <span className="text-slate-600 text-[10px] font-black uppercase ml-4">{activeLesson.title} (Aperçu PDF)</span>
                                                    <a href={getImageUrl(activeLesson.url || activeLesson.content)} target="_blank" rel="noreferrer" className="px-4 py-1.5 bg-logo-yellow text-black rounded-lg text-[10px] font-black uppercase">Télécharger</a>
                                                </div>
                                                <iframe
                                                    src={getImageUrl(activeLesson.url || activeLesson.content)}
                                                    className="w-full flex-1"
                                                />
                                            </div>
                                        ) : activeLesson.type === 'IMAGE' ? (
                                            <div className="w-full h-full flex items-center justify-center bg-riot-obsidian p-10">
                                                <img
                                                    src={getImageUrl(activeLesson.url || activeLesson.content)}
                                                    alt={activeLesson.title}
                                                    className="max-w-full max-h-full rounded-2xl shadow-2xl transition-all hover:scale-105 duration-700"
                                                />
                                            </div>
                                        ) : (
                                            <div className="w-full h-full p-12 bg-white/[0.02] overflow-y-auto prose prose-invert">
                                                <h3 className="text-2xl font-black text-white mb-6 uppercase tracking-tight">{activeLesson.title}</h3>
                                                <div className="text-slate-300 font-medium leading-relaxed">
                                                    {activeLesson.content || "Aucun contenu textuel disponible."}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="absolute inset-0 bg-gradient-to-br from-logo-blue/30 to-riot-obsidian flex items-center justify-center">
                                        <Play className="w-20 h-20 text-white drop-shadow-2xl group-hover/player:scale-110 transition-transform duration-500" />
                                    </div>
                                )}
                            </div>

                            <div className="p-10 rounded-[3rem] bg-white/[0.03] border border-white/10">
                                <div className="flex items-center justify-between mb-8">
                                    <h2 className="text-3xl font-black">{selectedCourse?.title}</h2>
                                    <div className="flex gap-2">
                                        <button className="px-6 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-white/10">Notes</button>
                                        <button className="px-6 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-white/10">Ressources</button>
                                    </div>
                                </div>
                                <p className="text-slate-400 leading-relaxed font-medium">
                                    {selectedCourse?.description || "Aucune description disponible pour ce cours."}
                                </p>
                            </div>

                        </div>

                        {/* Curriculum Sidebar */}
                        <div className="space-y-6">
                            <h3 className="text-xl font-black px-2">Programme du cours</h3>
                            <div className="space-y-6 overflow-y-auto max-h-[70vh] pr-2 custom-scrollbar">
                                {selectedCourse?.modules?.map((module: any, idx: number) => (
                                    <div key={module.id} className="space-y-3">
                                        <h4 className="text-xs font-black uppercase tracking-widest text-logo-blue flex items-center gap-2">
                                            <span className="w-6 h-6 rounded-lg bg-logo-blue/10 flex items-center justify-center text-[10px]">{idx + 1}</span>
                                            {module.title}
                                        </h4>
                                        <div className="space-y-2">
                                            {module.lessons?.map((lesson: any) => (
                                                <div
                                                    key={lesson.id}
                                                    onClick={() => setActiveLesson(lesson)}
                                                    className={`p-4 rounded-2xl border transition-all cursor-pointer group ${activeLesson?.id === lesson.id
                                                        ? 'bg-logo-blue/10 border-logo-blue/30 shadow-lg shadow-logo-blue/5'
                                                        : 'bg-white/5 border-white/10 hover:border-white/20'}`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${activeLesson?.id === lesson.id ? 'bg-logo-blue/20' : 'bg-white/5'}`}>
                                                            {lesson.type === 'VIDEO' ? <Play className={`w-3.5 h-3.5 ${activeLesson?.id === lesson.id ? 'text-logo-blue' : 'text-slate-500'}`} /> :
                                                                lesson.type === 'PDF' ? <FileText className="w-3.5 h-3.5 text-logo-yellow" /> :
                                                                    lesson.type === 'IMAGE' ? <ImageIcon className="w-3.5 h-3.5 text-riot-teal" /> :
                                                                        <Type className="w-3.5 h-3.5 text-slate-500" />}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <h5 className={`text-sm font-bold transition-colors truncate ${activeLesson?.id === lesson.id ? 'text-white' : 'text-slate-300 group-hover:text-white'}`}>{lesson.title}</h5>
                                                            <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase">
                                                                <span>{lesson.type}</span>
                                                                {lesson.duration && <span>• {lesson.duration}</span>}
                                                            </div>
                                                        </div>
                                                        {activeLesson?.id === lesson.id && (
                                                            <div className="w-1.5 h-1.5 rounded-full bg-logo-blue animate-pulse" />
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                                {(!selectedCourse?.modules || selectedCourse.modules.length === 0) && (
                                    <p className="text-sm text-slate-500 italic text-center py-10">Aucun programme défini pour ce cours.</p>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CourseConsultation;
