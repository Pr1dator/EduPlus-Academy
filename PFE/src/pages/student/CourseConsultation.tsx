import React, { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Play,
    Clock,
    Search,
    Eye,
    Loader2,
    SkipBack,
    SkipForward,
    Headphones,
    RotateCcw,
    RotateCw,
    BookOpen,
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
    Compass,
    ArrowLeft,
    Layers,
    Award,
    ChevronRight,
    Zap,
    CheckCircle2,
    X,
    UserCircle,
    Target,
    ArrowRight,
    AlertTriangle,
    Bot,
    Hourglass,
    MessageSquare,
    Edit3
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import { getImageUrl } from '../../lib/utils';
import { toast } from 'react-hot-toast';
import CourseCompletionModal from '../../components/dashboard/CourseCompletionModal';
import { quizService } from '../../services/quizService';
import type { Achievement } from '../../types/gamification';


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
    onEdit?: (id: number) => void;
}

const CourseConsultation: React.FC<CourseConsultationProps> = ({ previewId, filterContext, onEdit }) => {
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
    const [completedLessonIds, setCompletedLessonIds] = useState<Set<number>>(new Set());
    const [showCelebration, setShowCelebration] = useState(false);
    const [celebrationData, setCelebrationData] = useState<{ courseName: string; xpEarned: number; newAchievements: Achievement[] }>({ courseName: '', xpEarned: 0, newAchievements: [] });

    // ── Course Exam State ──
    const [courseQuizzes, setCourseQuizzes] = useState<any[]>([]);
    const [courseQuizView, setCourseQuizView] = useState<'HIDDEN' | 'BANNER' | 'INTRO' | 'ACTIVE' | 'RESULT'>('HIDDEN');
    const [activeQuiz, setActiveQuiz] = useState<any>(null);
    const [activeQuizDetail, setActiveQuizDetail] = useState<any>(null);
    const [quizCurrentIdx, setQuizCurrentIdx] = useState(0);
    const [quizAnswers, setQuizAnswers] = useState<Record<number, number | string>>({});
    const [quizSubmitting, setQuizSubmitting] = useState(false);
    const [quizResult, setQuizResult] = useState<any>(null);
    const [quizTimeLeft, setQuizTimeLeft] = useState(0);
    const quizTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const quizSubmitRef = useRef<((autoSubmit?: boolean) => Promise<void>) | null>(null);

    const getQuizPersistKey = useCallback(() => {
        return `eduplus_ongoing_course_quiz_${user?.id}`;
    }, [user?.id]);

    const clearQuizPersistedState = useCallback(() => {
        localStorage.removeItem(getQuizPersistKey());
    }, [getQuizPersistKey]);

    const saveQuizPersistedState = useCallback((detail: any, meta: any, currentIdx: number, answers: any, startTime: number, courseId: number) => {
        localStorage.setItem(getQuizPersistKey(), JSON.stringify({
            detail,
            meta,
            currentIdx,
            answers,
            startTime,
            courseId
        }));
    }, [getQuizPersistKey]);

    const [activeHub, setActiveHub] = useState<'academic' | 'languages'>(
        (filterContext?.language || user?.studentGoal === 'LANGUAGES') ? 'languages' : 'academic'
    );
    const [groupStudents, setGroupStudents] = useState<any[]>([]);
    const [isLoadingStudents, setIsLoadingStudents] = useState(false);
    const [showStudentsModal, setShowStudentsModal] = useState(false);

    const handleHubChange = (hub: 'academic' | 'languages') => {
        setActiveHub(hub);
        setLanguageFilter('all');
    };

    const [languageFilter, setLanguageFilter] = useState(filterContext?.subject || filterContext?.language || 'all');

    const playerRef = React.useRef<HTMLDivElement>(null);

    // ── Fullscreen handlers ──
    React.useEffect(() => {
        let timeoutId: number;
        const handleFullscreenChange = () => {
            if (timeoutId) clearTimeout(timeoutId);
            setIsTransitioning(true);
            timeoutId = window.setTimeout(() => {
                setIsFullscreen(!!document.fullscreenElement);
                setIsTransitioning(false);
            }, 100);
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        document.addEventListener('fullscreenerror', () => setIsTransitioning(false));
        return () => {
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
            document.removeEventListener('fullscreenerror', () => { });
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

    // ── Fetch courses / preview ──
    const fetchCourses = React.useCallback(async () => {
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
    }, [filterContext, user?.id, user?.role]);

    const fetchPreview = React.useCallback(async () => {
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
    }, [previewId]);

    React.useEffect(() => {
        if (previewId) {
            fetchPreview();
        } else {
            fetchCourses();
        }
    }, [previewId, fetchPreview, fetchCourses]);

    // ── Filtering ──
    const filteredCourses = React.useMemo(() => {
        return courses.filter(course => {
            const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase());
            const isLanguageHub = course.type === 'LANGUAGE' || course.category === 'Language' || course.category === 'Langues';
            const isAcademicHub = !isLanguageHub;

            if (activeHub === 'academic' && !isAcademicHub) return false;
            if (activeHub === 'languages' && !isLanguageHub) return false;

            const isMatch = (val1: string | null, val2: string | null) => {
                if (!val1 || !val2) return false;
                const s1 = val1.toLowerCase(), s2 = val2.toLowerCase();
                if (s1 === s2 || s1.includes(s2) || s2.includes(s1)) return true;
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

    // ── Course click → details ──
    const handleCourseClick = async (course: any) => {
        setIsLoading(true);
        try {
            const [response, progressRes] = await Promise.all([
                api.get(`/courses/${course.id}`),
                api.get(`/courses/${course.id}/progress`).catch(() => ({ data: { data: { completedLessonIds: [] } } }))
            ]);
            const fullCourse = response.data.data;
            setSelectedCourse(fullCourse);
            setCompletedLessonIds(new Set(progressRes.data.data.completedLessonIds));
            if (fullCourse.modules?.length > 0 && fullCourse.modules[0].lessons?.length > 0) {
                setActiveLesson(fullCourse.modules[0].lessons[0]);
            }
            setView('details');

            // Fetch course-specific quizzes
            if (user?.role === 'STUDENT') {
                try {
                    const quizRes = await quizService.getStudentCourseQuizzes(course.id);
                    setCourseQuizzes(quizRes.data || []);
                    setCourseQuizView(quizRes.data?.length > 0 ? 'BANNER' : 'HIDDEN');
                } catch { setCourseQuizzes([]); setCourseQuizView('HIDDEN'); }
            }
        } catch (error) {
            console.error("Failed to fetch course details", error);
        } finally {
            setIsLoading(false);
        }
    };

    // ── Course Quiz Handlers ──
    const startCourseQuiz = async (quiz: any) => {
        try {
            const res = await quizService.getStudentQuizDetail(quiz.id);
            setActiveQuiz(quiz);
            setActiveQuizDetail(res.data);
            setCourseQuizView('INTRO');
        } catch (err: any) {
            const msg = err?.response?.data?.message || 'Erreur de chargement';
            if (msg.includes('déjà complété')) {
                toast.error('Vous avez déjà complété cet examen.');
            } else {
                toast.error(msg);
            }
        }
    };

    const beginCourseQuizAttempt = () => {
        if (!activeQuizDetail || !activeQuiz || !selectedCourse) return;
        const startTime = Date.now();
        setQuizCurrentIdx(0);
        setQuizAnswers({});
        setQuizTimeLeft(activeQuizDetail.duration * 60);
        setCourseQuizView('ACTIVE');
        
        saveQuizPersistedState(activeQuizDetail, activeQuiz, 0, {}, startTime, selectedCourse.id);

        quizTimerRef.current = setInterval(() => {
            setQuizTimeLeft(prev => {
                if (prev <= 1) {
                    if (quizTimerRef.current) clearInterval(quizTimerRef.current);
                    quizTimerRef.current = null;
                    quizSubmitRef.current?.(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    const handleCourseQuizSubmit = async (autoSubmit = false) => {
        if (!activeQuizDetail) return;
        if (quizTimerRef.current) clearInterval(quizTimerRef.current);
        quizTimerRef.current = null;

        if (!autoSubmit) {
            const unanswered = activeQuizDetail.questions.length - Object.keys(quizAnswers).length;
            if (unanswered > 0) {
                if (!window.confirm(`Vous avez ${unanswered} question(s) sans réponse. Soumettre quand même ?`)) return;
            }
        }

        try {
            setQuizSubmitting(true);
            const res = await quizService.submitQuiz({ quizId: activeQuizDetail.id, answers: quizAnswers });
            setQuizResult(res.data);
            setCourseQuizView('RESULT');
            clearQuizPersistedState();
            if (autoSubmit) toast('⏰ Temps écoulé ! Examen soumis automatiquement.');
        } catch {
            toast.error('Erreur lors de la soumission');
        } finally {
            setQuizSubmitting(false);
        }
    };

    React.useEffect(() => { quizSubmitRef.current = handleCourseQuizSubmit; });

    React.useEffect(() => {
        return () => { if (quizTimerRef.current) clearInterval(quizTimerRef.current); };
    }, []);

    // Recovery logic for course quizzes
    useEffect(() => {
        const saved = localStorage.getItem(getQuizPersistKey());
        if (saved) {
            try {
                const { detail, meta, currentIdx, answers, startTime, courseId } = JSON.parse(saved);
                const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
                const remaining = (detail.duration * 60) - elapsedSeconds;

                if (remaining > 0) {
                    // We need to fetch the course first to be in the right view
                    const restoreState = async () => {
                        try {
                            const [response, progressRes] = await Promise.all([
                                api.get(`/courses/${courseId}`),
                                api.get(`/courses/${courseId}/progress`).catch(() => ({ data: { data: { completedLessonIds: [] } } }))
                            ]);
                            const fullCourse = response.data.data;
                            setSelectedCourse(fullCourse);
                            setCompletedLessonIds(new Set(progressRes.data.data.completedLessonIds));
                            if (fullCourse.modules?.length > 0 && fullCourse.modules[0].lessons?.length > 0) {
                                setActiveLesson(fullCourse.modules[0].lessons[0]);
                            }
                            setView('details');

                            // Restore quiz state
                            setActiveQuiz(meta);
                            setActiveQuizDetail(detail);
                            setQuizCurrentIdx(currentIdx);
                            setQuizAnswers(answers);
                            setQuizTimeLeft(remaining);
                            setCourseQuizView('ACTIVE');

                            // Restart timer
                            if (quizTimerRef.current) clearInterval(quizTimerRef.current);
                            quizTimerRef.current = setInterval(() => {
                                setQuizTimeLeft(prev => {
                                    if (prev <= 1) {
                                        if (quizTimerRef.current) clearInterval(quizTimerRef.current);
                                        quizTimerRef.current = null;
                                        quizSubmitRef.current?.(true);
                                        return 0;
                                    }
                                    return prev - 1;
                                });
                            }, 1000);
                        } catch (err) {
                            console.error('Failed to restore course context', err);
                            clearQuizPersistedState();
                        }
                    };
                    restoreState();
                } else {
                    clearQuizPersistedState();
                }
            } catch (err) {
                console.error('Failed to recover quiz state', err);
                clearQuizPersistedState();
            }
        }
    }, [getQuizPersistKey, clearQuizPersistedState]);

    // Auto-save quiz progress
    useEffect(() => {
        if (courseQuizView === 'ACTIVE' && activeQuizDetail && activeQuiz && selectedCourse) {
            const saved = localStorage.getItem(getQuizPersistKey());
            if (saved) {
                try {
                    const parsed = JSON.parse(saved);
                    saveQuizPersistedState(activeQuizDetail, activeQuiz, quizCurrentIdx, quizAnswers, parsed.startTime, selectedCourse.id);
                } catch (e) {
                    console.error('Auto-save failed', e);
                }
            }
        }
    }, [courseQuizView, activeQuizDetail, activeQuiz, quizCurrentIdx, quizAnswers, getQuizPersistKey, saveQuizPersistedState, selectedCourse]);

    const closeCourseQuiz = () => {
        setCourseQuizView('BANNER');
        setActiveQuiz(null);
        setActiveQuizDetail(null);
        setQuizResult(null);
        setQuizAnswers({});
        setQuizCurrentIdx(0);
        if (quizTimerRef.current) clearInterval(quizTimerRef.current);
        // Refresh quizzes to show updated attempt status
        if (selectedCourse?.id && user?.role === 'STUDENT') {
            quizService.getStudentCourseQuizzes(selectedCourse.id).then(res => setCourseQuizzes(res.data || [])).catch(() => {});
        }
        // Also refresh the main courses list to update grid badges
        fetchCourses();
    };

    const formatQuizTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    // ── Theme engine ──
    const getThemeColor = (courseSubject?: string) => {
        const sub = courseSubject || filterContext?.subject || filterContext?.language || '';
        const s = sub.toLowerCase();
        if (s.includes('math')) return { primary: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-500/10', border: 'border-indigo-500/20', glow: 'from-indigo-500/20', accent: '#6366f1', icon: Brain };
        if (s.includes('physique') || s.includes('science')) return { primary: 'text-riot-teal dark:text-teal-400', bg: 'bg-teal-500/10', border: 'border-teal-500/20', glow: 'from-teal-500/20', accent: '#2dd4bf', icon: Zap };
        if (s.includes('svt') || s.includes('nature')) return { primary: 'text-emerald-700 dark:text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', glow: 'from-emerald-500/20', accent: '#34d399', icon: Microscope };
        if (s.includes('arabe') || s.includes('histoire') || s.includes('géo')) return { primary: 'text-amber-700 dark:text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', glow: 'from-amber-500/20', accent: '#fbbf24', icon: Book };
        if (s.includes('informatique')) return { primary: 'text-yellow-700 dark:text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', glow: 'from-yellow-500/20', accent: '#facc15', icon: Cpu };
        if (filterContext?.language || s.includes('français') || s.includes('anglais') || s.includes('espagnol') || s.includes('allemand') || s.includes('italien')) return { primary: 'text-sky-700 dark:text-sky-400', bg: 'bg-sky-500/10', border: 'border-sky-500/20', glow: 'from-sky-500/20', accent: '#38bdf8', icon: Languages };
        return { primary: 'text-body', bg: 'bg-card', border: 'border-divider', glow: 'from-white/10', accent: '#94a3b8', icon: BookOpen };
    };

    const theme = getThemeColor(selectedCourse?.subject || selectedCourse?.language);

    // ── Lesson navigation ──
    const allLessons = selectedCourse?.modules?.flatMap((m: any) => m.lessons) || [];
    const currentLessonIdx = allLessons.findIndex((l: any) => l.id === activeLesson?.id);
    const totalLessons = allLessons.length;

    const goToPrevLesson = () => {
        if (currentLessonIdx > 0) setActiveLesson(allLessons[currentLessonIdx - 1]);
    };
    const goToNextLesson = () => {
        if (currentLessonIdx < totalLessons - 1) setActiveLesson(allLessons[currentLessonIdx + 1]);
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

    const handleToggleComplete = async () => {
        if (!activeLesson) return;
        try {
            const res = await api.post(`/courses/lessons/${activeLesson.id}/toggle-complete`);
            const { completed, courseCompleted, xpEarned, newAchievements } = res.data.data;

            setCompletedLessonIds(prev => {
                const next = new Set(prev);
                if (completed) next.add(activeLesson.id);
                else next.delete(activeLesson.id);
                return next;
            });

            if (completed) {
                if (courseCompleted) {
                    // Show full celebration modal
                    setCelebrationData({
                        courseName: selectedCourse?.title || '',
                        xpEarned: xpEarned || 0,
                        newAchievements: newAchievements || [],
                    });
                    setShowCelebration(true);
                } else {
                    // Show XP toast for regular lesson completion
                    if (xpEarned > 0) {
                        toast(`✨ +${xpEarned} XP`, { style: { background: '#1a1d23', color: '#fff', border: '1px solid rgba(0,102,255,0.3)', fontWeight: 'bold' } });
                    }
                    // Show achievement toasts
                    if (newAchievements?.length > 0) {
                        newAchievements.forEach((a: Achievement) => {
                            toast(`${a.icon} Badge débloqué : ${a.title}`, {
                                duration: 4000,
                                style: { background: '#1a1d23', color: '#fff', border: '1px solid rgba(255,183,0,0.3)', fontWeight: 'bold' },
                            });
                        });
                    }
                }
            }
        } catch (err) {
            console.error('Toggle complete failed:', err);
        }
    };

    const completedCount = completedLessonIds.size;

    // ── Get lesson icon ──
    const getLessonIcon = (type: string) => {
        const t = type?.toUpperCase();
        if (t === 'VIDEO') return Play;
        if (t === 'AUDIO') return Headphones;
        if (t === 'PDF') return FileText;
        if (t === 'IMAGE') return Eye;
        return BookOpen;
    };

    // ════════════════════════════════════════════════
    //  RENDER: GRID VIEW
    // ════════════════════════════════════════════════
    const renderGridView = () => (
        <div className="space-y-10">
            {/* ── Trainer Preview Banner ── */}
            {filterContext && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between p-5 px-8 rounded-2xl bg-white/[0.02] border border-dashed border-divider"
                >
                    <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl ${theme.bg} ${theme.border} flex items-center justify-center`}>
                            <Eye className={`w-5 h-5 ${theme.primary}`} />
                        </div>
                        <div>
                            <span className="text-[9px] font-bold uppercase text-subtle tracking-widest block">Aperçu Formateur</span>
                            <span className="text-sm font-bold text-heading">
                                {filterContext.className} {filterContext.groupName ? `· Groupe ${filterContext.groupName}` : "· Vue d'ensemble"}
                                {filterContext.subject && <span className={`ml-2 ${theme.primary}`}>— {filterContext.subject}</span>}
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => {
                                setShowStudentsModal(true);
                                fetchGroupStudents();
                            }}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-heading font-bold text-[11px] hover:bg-white/10 transition-all"
                        >
                            <Users className="w-4 h-4" /> Voir les élèves
                        </button>
                        <span className="text-[9px] font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            Simulation Active
                        </span>
                    </div>
                </motion.div>
            )}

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

            {/* ── Header ── */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                <div className="space-y-5">
                    <div className="flex items-center gap-4">
                        <div className={`w-14 h-14 rounded-2xl ${activeHub === 'academic' ? 'bg-logo-blue/10 border-logo-blue/20' : 'bg-amber-500/10 border-amber-500/20'} border flex items-center justify-center`}>
                            {activeHub === 'academic' ? <GraduationCap className="w-7 h-7 text-logo-blue" /> : <Globe className="w-7 h-7 text-amber-400" />}
                        </div>
                        <div>
                            <h2 className="text-4xl font-black text-heading tracking-tight">
                                {activeHub === 'academic' ? 'Mes Cours' : 'Espace Langues'}
                            </h2>
                            <p className="text-subtle text-sm font-medium mt-1">
                                {activeHub === 'academic' ? 'Continuez votre parcours académique' : 'Explorez vos cours de langues'}
                            </p>
                        </div>
                    </div>

                    {/* Hub Switcher */}
                    {user?.studentGoal !== 'LANGUAGES' && (
                        <div className="flex items-center p-1.5 bg-white/[0.03] border border-divider-soft rounded-2xl w-fit">
                            <button
                                onClick={() => handleHubChange('academic')}
                                className={`px-5 py-2.5 rounded-xl text-[11px] font-bold flex items-center gap-2.5 transition-all ${activeHub === 'academic' ? 'bg-logo-blue text-heading shadow-lg shadow-logo-blue/20' : 'text-subtle hover:text-heading'}`}
                            >
                                <GraduationCap className="w-4 h-4" />
                                Académique
                            </button>
                            <button
                                onClick={() => handleHubChange('languages')}
                                className={`px-5 py-2.5 rounded-xl text-[11px] font-bold flex items-center gap-2.5 transition-all ${activeHub === 'languages' ? 'bg-amber-500 text-heading shadow-lg shadow-amber-500/20' : 'text-subtle hover:text-heading'}`}
                            >
                                <Globe className="w-4 h-4" />
                                Langues
                            </button>
                        </div>
                    )}
                </div>

                {/* Search */}
                <div className="relative w-full sm:w-80">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-subtle" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Rechercher un cours..."
                        className="w-full bg-white/[0.03] border border-divider rounded-xl pl-11 pr-5 py-3.5 text-sm text-heading placeholder:text-slate-600 focus:outline-none focus:border-divider transition-all"
                    />
                </div>
            </div>

            {/* ── Subject Filters ── */}
            {activeHub === 'academic' ? (
                <div className="flex flex-wrap items-center gap-2.5">
                    {['all', 'Mathématiques', 'Physique-Chimie', 'SVT', 'Informatique', 'Arabe', 'Français', 'Anglais'].map(sub => {
                        const subTheme = getThemeColor(sub === 'all' ? '' : sub);
                        const isActive = languageFilter === sub;
                        if (sub !== 'all' && !courses.some(c => (c.subject === sub || c.language === sub) && (c.category !== 'Language'))) return null;
                        return (
                            <button
                                key={sub}
                                onClick={() => setLanguageFilter(sub)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all border ${isActive ? `${subTheme.bg} ${subTheme.primary} ${subTheme.border}` : 'bg-white/[0.02] border-divider-soft text-subtle hover:border-divider hover:text-heading'}`}
                            >
                                {sub === 'all' ? <Compass className="w-3.5 h-3.5" /> : <subTheme.icon className="w-3.5 h-3.5" />}
                                {sub === 'all' ? 'Tous' : sub}
                            </button>
                        );
                    })}
                </div>
            ) : (
                <div className="flex flex-wrap items-center gap-2.5">
                    {['all', 'Français', 'Anglais', 'Allemand', 'Espagnol', 'Italien'].map(lang => {
                        const isActive = languageFilter === lang;
                        if (lang !== 'all' && !courses.some(c => (c.language === lang || c.subject === lang) && (c.type === 'LANGUAGE' || c.category === 'Language'))) return null;
                        return (
                            <button
                                key={lang}
                                onClick={() => setLanguageFilter(lang)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all border ${isActive ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-white/[0.02] border-divider-soft text-subtle hover:border-divider hover:text-heading'}`}
                            >
                                {lang === 'all' ? <Compass className="w-3.5 h-3.5" /> : <Languages className="w-3.5 h-3.5" />}
                                {lang === 'all' ? 'Toutes' : lang}
                            </button>
                        );
                    })}
                </div>
            )}

            {/* ── Course Cards ── */}
            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-32 gap-4">
                    <Loader2 className="w-10 h-10 animate-spin text-heading/20" />
                    <span className="text-sm text-slate-600 font-medium">Chargement des cours...</span>
                </div>
            ) : filteredCourses.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-32 rounded-3xl bg-white/[0.01] border border-dashed border-divider-soft">
                    <BookOpen className="w-14 h-14 text-slate-800 mb-5" />
                    <h3 className="text-lg font-bold text-subtle">Aucun cours trouvé</h3>
                    <p className="text-slate-600 text-sm mt-1">Modifiez vos filtres ou revenez plus tard.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredCourses.map((course, index) => {
                        const courseTheme = getThemeColor(course.subject || course.language);
                        const moduleCount = course._count?.modules || course.modules?.length || 0;

                        // Check for unpassed quizzes
                        const pendingQuizzes = course.quizzes?.filter((q: any) => {
                            const attempt = q.attempts?.[0];
                            return attempt?.status === 'PENDING_REVIEW';
                        }) || [];
                        const unpassedQuizzes = course.quizzes?.filter((q: any) => {
                            const attempt = q.attempts?.[0];
                            if (!attempt) return true;
                            if (attempt.status === 'PENDING_REVIEW') return false; 
                            const currentScore = attempt.finalScore ?? attempt.score;
                            const score = (currentScore / attempt.totalQuestions) * 100;
                            return score < 70;
                        }) || [];
                        
                        const hasPendingAlert = pendingQuizzes.length > 0;
                        const hasAlert = unpassedQuizzes.length > 0 && !hasPendingAlert;

                        return (
                            <motion.div
                                key={course.id}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0, transition: { delay: index * 0.04 } }}
                                onClick={() => handleCourseClick(course)}
                                className="group relative bg-card border border-divider rounded-2xl cursor-pointer overflow-hidden hover:border-logo-blue/30 transition-all duration-300 hover:bg-elevated"
                            >
                                 {/* Thumbnail */}
                                 <div className="relative h-44 overflow-hidden">
                                     {/* Alert Dot */}
                                     {hasPendingAlert ? (
                                         <div className="absolute bottom-4 left-4 z-30 flex items-center gap-2 px-2 py-1 rounded-lg bg-logo-blue/90 backdrop-blur-md border border-logo-blue/50 shadow-xl shadow-logo-blue/20">
                                             <Hourglass size={10} className="text-white animate-pulse" />
                                             <span className="text-[9px] font-black text-white uppercase tracking-tighter">Examen en attente</span>
                                         </div>
                                     ) : hasAlert ? (
                                         <div className="absolute bottom-4 left-4 z-30 flex items-center gap-2 px-2 py-1 rounded-lg bg-orange-500/90 backdrop-blur-md border border-orange-400/50 shadow-xl shadow-orange-500/20">
                                             <motion.div 
                                                 animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
                                                 transition={{ duration: 2, repeat: Infinity }}
                                                 className="w-2 h-2 rounded-full bg-white"
                                             />
                                             <span className="text-[9px] font-black text-white uppercase tracking-tighter">Examen Requis</span>
                                         </div>
                                     ) : null}
                                    {course.thumbnailUrl ? (
                                        <img
                                            src={getImageUrl(course.thumbnailUrl)}
                                            alt={course.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    ) : (
                                        <div className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-white/[0.03] to-transparent ${courseTheme.bg}`}>
                                            <courseTheme.icon className={`w-16 h-16 ${courseTheme.primary} opacity-20`} />
                                        </div>
                                    )}
                                    {/* Gradient overlay */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#0d0f13] via-transparent to-transparent" />

                                    {/* Subject badge */}
                                    <div className="absolute top-4 left-4">
                                        <span className={`px-3 py-1.5 rounded-lg text-[10px] font-bold ${courseTheme.bg} ${courseTheme.primary} ${courseTheme.border} border backdrop-blur-md`}>
                                            {course.subject || course.language || 'Général'}
                                        </span>
                                    </div>

                                    {/* Level badge */}
                                    {course.level?.name && (
                                        <div className="absolute top-4 right-4">
                                            <span className="px-3 py-1.5 rounded-lg text-[10px] font-bold bg-black/60 text-white/90 border border-white/10 backdrop-blur-md shadow-xl">
                                                {course.level.name}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {/* Content */}
                                <div className="p-5 space-y-4">
                                    <div>
                                        <h3 className="text-lg font-bold text-heading leading-snug group-hover:text-heading/90 transition-colors line-clamp-2">
                                            {course.title}
                                        </h3>
                                        {course.description && (
                                            <p className="text-sm text-subtle mt-2 line-clamp-2">{course.description}</p>
                                        )}
                                    </div>

                                    {/* Author */}
                                    <div className="flex items-center gap-3 pt-2 border-t border-divider-soft">
                                        <div className="w-8 h-8 rounded-full bg-card border border-divider flex items-center justify-center">
                                            <Users className="w-4 h-4 text-slate-600" />
                                        </div>
                                        <span className="text-xs font-medium text-subtle">{course.author?.fullName || 'Formateur'}</span>
                                        <div className="ml-auto flex items-center gap-1.5 text-slate-600">
                                            <Layers className="w-3.5 h-3.5" />
                                            <span className="text-[11px] font-medium">{moduleCount} module{moduleCount > 1 ? 's' : ''}</span>
                                        </div>
                                    </div>

                                    {/* CTA */}
                                    <div className="flex items-center justify-between pt-1">
                                        <div className="flex items-center gap-1.5 text-slate-600">
                                            <Clock className="w-3.5 h-3.5" />
                                            <span className="text-[11px] font-medium">{course.duration || 'Variable'}</span>
                                        </div>
                                        <span className={`text-xs font-bold ${courseTheme.primary} flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity`}>
                                            Consulter <ChevronRight className="w-3.5 h-3.5" />
                                        </span>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </div>
    );

    // ════════════════════════════════════════════════
    //  RENDER: DETAILS VIEW (Player + Sidebar)
    // ════════════════════════════════════════════════
    const renderDetailsView = () => {
        if (isLoading) {
            return (
                <div className="flex justify-center py-32">
                    <Loader2 className="w-10 h-10 animate-spin text-heading/20" />
                </div>
            );
        }

        return (
            <div className="space-y-6">
                {/* ── Back + Course Header ── */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        {!previewId && (
                            <button
                                onClick={() => { setView('grid'); setSelectedCourse(null); setActiveLesson(null); }}
                                className="p-2.5 rounded-xl bg-card border border-divider text-body hover:text-heading transition-colors"
                            >
                                <ArrowLeft className="w-4 h-4" />
                            </button>
                        )}
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                {selectedCourse?.level?.name && (
                                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold ${theme.bg} ${theme.primary} ${theme.border} border`}>
                                        {selectedCourse.level.name}
                                    </span>
                                )}
                                {(selectedCourse?.subject || selectedCourse?.language) && (
                                    <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-card border border-divider text-heading">
                                        {selectedCourse.subject || selectedCourse.language}
                                    </span>
                                )}
                            </div>
                            <h1 className="text-2xl font-bold text-heading">{selectedCourse?.title}</h1>
                        </div>
                    </div>

                    {/* Lesson counter + trainer edit button */}
                    <div className="flex items-center gap-3">
                        {onEdit && selectedCourse && (
                            <button
                                onClick={() => onEdit(selectedCourse.id)}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-logo-yellow text-black text-xs font-black uppercase tracking-tight hover:scale-105 transition-all shadow-lg shadow-logo-yellow/20"
                            >
                                <Edit3 className="w-3.5 h-3.5" />
                                Modifier
                            </button>
                        )}
                        <span className="text-xs text-subtle font-medium">
                            {completedCount}/{totalLessons} complétées
                        </span>
                        <div className="w-24 h-1.5 bg-card rounded-full overflow-hidden">
                            <div
                                className="h-full rounded-full transition-all duration-500 bg-emerald-500"
                                style={{ width: totalLessons > 0 ? `${(completedCount / totalLessons) * 100}%` : '0%' }}
                            />
                        </div>
                    </div>
                </div>

                {/* ── Main Layout: Player + Sidebar ── */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Player Column */}
                    <div className="lg:col-span-8 space-y-5">
                        {/* Media Player */}
                        <div className="rounded-2xl bg-card border border-divider-soft overflow-hidden">
                            {/* Player Header Bar */}
                            <div className="px-5 py-3.5 border-b border-divider-soft flex items-center justify-between bg-elevated/50">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className={`w-8 h-8 rounded-lg ${theme.bg} ${theme.border} border flex items-center justify-center shrink-0`}>
                                        {(() => {
                                            const Icon = getLessonIcon(activeLesson?.type);
                                            return <Icon className={`w-4 h-4 ${theme.primary}`} />;
                                        })()}
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="text-sm font-bold text-heading truncate">{activeLesson?.title || 'Sélectionner une leçon'}</h3>
                                        <span className="text-[10px] text-subtle font-medium uppercase">{activeLesson?.type}</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    {(activeLesson?.type === 'IMAGE' || activeLesson?.type === 'image') && (
                                        <div className="flex items-center bg-elevated border border-divider rounded-lg p-0.5">
                                            <button onClick={() => handleZoom(0.2)} className="p-2 hover:bg-card text-body hover:text-heading transition-colors rounded"><ZoomIn className="w-3.5 h-3.5" /></button>
                                            <button onClick={() => handleZoom(-0.2)} className="p-2 hover:bg-card text-body hover:text-heading transition-colors rounded"><ZoomOut className="w-3.5 h-3.5" /></button>
                                        </div>
                                    )}
                                    <button
                                        onClick={toggleFullscreen}
                                        disabled={isTransitioning}
                                        className="p-2 rounded-lg bg-white/[0.03] border border-divider text-body hover:text-heading transition-colors"
                                    >
                                        {isTransitioning ? <Loader2 className="w-4 h-4 animate-spin" /> : isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            {/* Media Container */}
                            <div ref={playerRef} className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
                                {activeLesson ? (
                                    renderMediaContent()
                                ) : (
                                    <div className="flex flex-col items-center justify-center gap-4 text-slate-700">
                                        <Play className="w-12 h-12" />
                                        <p className="text-sm font-medium">Sélectionnez une leçon pour commencer</p>
                                    </div>
                                )}
                            </div>

                            {/* Navigation Bar */}
                            <div className="px-5 py-3.5 border-t border-divider-soft flex items-center justify-between bg-white/[0.01]">
                                <button
                                    onClick={goToPrevLesson}
                                    disabled={currentLessonIdx <= 0}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${currentLessonIdx <= 0 ? 'text-slate-700 cursor-not-allowed' : 'text-body hover:text-heading hover:bg-card'}`}
                                >
                                    <SkipBack className="w-4 h-4" /> Précédent
                                </button>
                                {activeLesson && !previewId && (
                                    <button
                                        onClick={handleToggleComplete}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${completedLessonIds.has(activeLesson.id)
                                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                            : 'bg-white/[0.03] text-body hover:text-heading hover:bg-card border border-divider-soft'
                                        }`}
                                    >
                                        <CheckCircle2 className="w-4 h-4" />
                                        {completedLessonIds.has(activeLesson.id) ? 'Complétée ✓' : 'Marquer terminée'}
                                    </button>
                                )}
                                <button
                                    onClick={goToNextLesson}
                                    disabled={currentLessonIdx >= totalLessons - 1}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${currentLessonIdx >= totalLessons - 1 ? 'text-slate-700 cursor-not-allowed' : 'text-body hover:text-heading hover:bg-card'}`}
                                >
                                    Suivant <SkipForward className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* ── Course Info Panel ── */}
                        <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] p-6 lg:p-8 space-y-6">
                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                                <div className="space-y-3">
                                    <h2 className="text-2xl font-bold text-heading">{selectedCourse?.title}</h2>
                                    <p className="text-body text-sm leading-relaxed max-w-2xl">
                                        {selectedCourse?.description || "Explorez le contenu de ce cours préparé par votre formateur."}
                                    </p>
                                </div>

                                {/* Instructor card */}
                                <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.03] border border-divider-soft shrink-0">
                                    <div className="w-10 h-10 rounded-full bg-card border border-divider flex items-center justify-center">
                                        <Users className="w-5 h-5 text-slate-600" />
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-slate-600 font-medium block">Formateur</span>
                                        <span className="text-sm font-bold text-heading">{selectedCourse?.author?.fullName}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Stats row */}
                            <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-divider-soft">
                                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.03] border border-divider-soft">
                                    <Layers className="w-4 h-4 text-subtle" />
                                    <span className="text-xs font-medium text-body">{selectedCourse?.modules?.length || 0} modules</span>
                                </div>
                                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.03] border border-divider-soft">
                                    <BookOpen className="w-4 h-4 text-subtle" />
                                    <span className="text-xs font-medium text-body">{totalLessons} leçons</span>
                                </div>
                                {selectedCourse?.languageLevel && (
                                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.03] border border-divider-soft">
                                        <Award className="w-4 h-4 text-subtle" />
                                        <span className="text-xs font-medium text-body">Niveau {selectedCourse.languageLevel}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                        {/* ── Course Exam Entry (Banner) ── */}
                        {courseQuizView !== 'HIDDEN' && courseQuizzes.length > 0 && (
                            <div className="mt-8">
                                <div className="space-y-3">
                                    {courseQuizzes
                                        .filter((q: any) => q.type === 'COURSE')
                                        .map((quiz: any) => {
                                            const attempt = quiz.attempts?.[0];
                                            const isCompleted = attempt?.completedAt != null;
                                            const isPending = attempt?.status === 'PENDING_REVIEW';
                                            const currentScore = attempt?.finalScore ?? attempt?.score;
                                            const scorePercent = isCompleted && !isPending && currentScore !== null
                                                ? Math.round((currentScore / attempt.totalQuestions) * 100)
                                                : null;
                                            const passed = scorePercent !== null && scorePercent >= 70;

                                            return (
                                                <motion.div
                                                    key={quiz.id}
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    whileHover={{ scale: isCompleted ? 1 : 1.005 }}
                                                    className={`relative p-6 rounded-2xl border overflow-hidden transition-all ${
                                                        isCompleted
                                                            ? isPending
                                                                ? 'bg-logo-blue/5 border-logo-blue/20'
                                                                : passed
                                                                    ? 'bg-emerald-500/5 border-emerald-500/20'
                                                                    : 'bg-orange-400/5 border-orange-400/20'
                                                            : 'bg-gradient-to-r from-logo-blue/10 to-logo-blue/5 border-logo-blue/20 cursor-pointer hover:border-logo-blue/40'
                                                    }`}
                                                    onClick={() => !isCompleted && startCourseQuiz(quiz)}
                                                >
                                                    {!isCompleted && (
                                                        <div className="absolute top-4 right-4 flex items-center gap-2">
                                                            <motion.span 
                                                                animate={{ scale: [1, 1.2, 1] }}
                                                                transition={{ repeat: Infinity, duration: 2 }}
                                                                className="w-2 h-2 rounded-full bg-logo-blue shadow-[0_0_8px_rgba(0,102,255,0.8)]"
                                                            />
                                                            <span className="text-[10px] font-black text-logo-blue uppercase tracking-widest">Disponible</span>
                                                        </div>
                                                    )}
                                                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                                                        <div className="flex items-center gap-4">
                                                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                                                                isCompleted
                                                                    ? isPending ? 'bg-logo-blue/20' : passed ? 'bg-emerald-500/20' : 'bg-orange-400/20'
                                                                    : 'bg-logo-blue/20'
                                                            }`}>
                                                                {isCompleted ? (
                                                                    isPending ? <Hourglass className="w-6 h-6 text-logo-blue animate-pulse" /> : passed ? <CheckCircle2 className="w-6 h-6 text-emerald-400" /> : <Target className="w-6 h-6 text-orange-400" />
                                                                ) : (
                                                                    <FileText className="w-6 h-6 text-logo-blue" />
                                                                )}
                                                            </div>
                                                            <div>
                                                                <div className="flex items-center gap-2 mb-1">
                                                                    <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-logo-blue/15 text-logo-blue">Examen du Cours</span>
                                                                    {quiz.isAiGenerated && (
                                                                        <div className="w-5 h-5 rounded-md bg-purple-500/20 flex items-center justify-center" title="Généré par IA">
                                                                            <Bot size={10} className="text-purple-400" />
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <h4 className={`font-bold text-lg ${
                                                                    isCompleted ? 'text-subtle' : 'text-heading'
                                                                }`}>{quiz.title}</h4>
                                                                <div className="flex items-center gap-3 text-[10px] text-subtle font-bold uppercase tracking-widest mt-1">
                                                                    <span className="flex items-center gap-1"><Clock size={10} /> {quiz.duration} min</span>
                                                                    <span>{quiz._count.questions} Questions</span>
                                                                    <span>Par {quiz.author.fullName}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        {isCompleted ? (
                                                            isPending ? (
                                                                <div className="px-4 py-2 rounded-xl text-sm font-black border bg-logo-blue/10 text-logo-blue border-logo-blue/20">
                                                                    <Hourglass size={14} className="inline mr-1.5 animate-pulse" />
                                                                    En attente de correction
                                                                </div>
                                                            ) : (
                                                                <div className={`px-4 py-2 rounded-xl text-sm font-black border ${
                                                                    passed
                                                                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                                                        : 'bg-orange-400/10 text-orange-400 border-orange-400/20'
                                                                }`}>
                                                                    <CheckCircle2 size={14} className="inline mr-1.5" />
                                                                    Score: {scorePercent}% ({currentScore}/{attempt.totalQuestions})
                                                                </div>
                                                            )
                                                        ) : (
                                                            <button className="px-6 py-3 rounded-xl bg-logo-blue text-white font-black text-sm hover:scale-105 transition-all shadow-lg shadow-logo-blue/20 flex items-center gap-2">
                                                                Passer l'examen
                                                                <ArrowRight size={16} />
                                                            </button>
                                                        )}
                                                    </div>

                                                    {/* Trainer Comments in Detail View */}
                                                    {isCompleted && !isPending && attempt.reviewerComments && (
                                                        <div className="mt-4 p-4 rounded-xl bg-white/5 border border-white/10">
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <MessageSquare size={12} className="text-logo-blue" />
                                                                <span className="text-[10px] font-black uppercase text-logo-blue tracking-widest">Feedback du formateur</span>
                                                            </div>
                                                            <p className="text-xs text-body font-medium italic">"{attempt.reviewerComments}"</p>
                                                        </div>
                                                    )}
                                                </motion.div>
                                            );
                                        })}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ── Quiz Modal Overlay ── */}
                    <AnimatePresence>
                        {['INTRO', 'ACTIVE', 'RESULT'].includes(courseQuizView) && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8"
                            >
                                <div className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={() => courseQuizView !== 'ACTIVE' && closeCourseQuiz()} />
                                
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                                    className="relative w-full max-w-4xl bg-card border border-white/10 rounded-[2.5rem] shadow-2xl shadow-black/50 overflow-hidden flex flex-col max-h-[90vh]"
                                >
                                    <div className="absolute top-8 right-8 z-20">
                                        <button 
                                            onClick={closeCourseQuiz}
                                            disabled={courseQuizView === 'ACTIVE'}
                                            className="p-3 rounded-2xl bg-white/5 border border-white/10 text-subtle hover:text-heading hover:bg-white/10 transition-all disabled:opacity-0"
                                        >
                                            <X size={20} />
                                        </button>
                                    </div>

                                    <div className="flex-1 overflow-y-auto p-8 md:p-12">
                                        <AnimatePresence mode="wait">
                                            {/* INTRO: Quiz overview before starting */}
                                            {courseQuizView === 'INTRO' && activeQuizDetail && activeQuiz && (
                                                <motion.div
                                                    key="exam-intro"
                                                    initial={{ opacity: 0, y: 20 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -20 }}
                                                    className="text-center space-y-8 py-4"
                                                >
                                                    <div className="w-20 h-20 bg-logo-blue/20 rounded-3xl flex items-center justify-center text-logo-blue mx-auto">
                                                        <FileText className="w-10 h-10" />
                                                    </div>
                                                    <div className="space-y-3">
                                                        <h2 className="text-4xl font-black text-heading tracking-tight">{activeQuizDetail.title}</h2>
                                                        {activeQuizDetail.description && (
                                                            <p className="text-body text-lg font-medium max-w-xl mx-auto leading-relaxed">{activeQuizDetail.description}</p>
                                                        )}
                                                        <div className="flex items-center justify-center gap-3 pt-2">
                                                            <div className="w-8 h-8 rounded-full bg-logo-blue/10 flex items-center justify-center overflow-hidden border border-logo-blue/20">
                                                                <UserCircle size={16} className="text-logo-blue" />
                                                            </div>
                                                            <p className="text-subtle text-sm font-black uppercase tracking-widest">Par {activeQuizDetail.author.fullName}</p>
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                                                        <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/5 flex flex-col items-center">
                                                            <div className="w-12 h-12 rounded-2xl bg-logo-blue/10 flex items-center justify-center text-logo-blue mb-4">
                                                                <Clock size={24} />
                                                            </div>
                                                            <span className="text-[10px] font-black uppercase text-subtle mb-1 tracking-widest">Durée</span>
                                                            <span className="font-black text-2xl text-heading">{activeQuizDetail.duration}m</span>
                                                        </div>
                                                        <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/5 flex flex-col items-center">
                                                            <div className="w-12 h-12 rounded-2xl bg-logo-yellow/10 flex items-center justify-center text-logo-yellow mb-4">
                                                                <Target size={24} />
                                                            </div>
                                                            <span className="text-[10px] font-black uppercase text-subtle mb-1 tracking-widest">Questions</span>
                                                            <span className="font-black text-2xl text-heading">{activeQuizDetail.questions.length}</span>
                                                        </div>
                                                    </div>

                                                    <div className="p-6 rounded-2xl bg-orange-400/5 border border-orange-400/20 flex items-center gap-4 max-w-lg mx-auto">
                                                        <div className="w-10 h-10 rounded-xl bg-orange-400/20 flex items-center justify-center text-orange-400 flex-shrink-0">
                                                            <AlertTriangle size={20} />
                                                        </div>
                                                        <p className="text-orange-200/70 text-sm font-bold text-left leading-snug">
                                                            Le chronomètre commencera dès que vous cliquerez sur le bouton ci-dessous. Bonne chance !
                                                        </p>
                                                    </div>

                                                    <button
                                                        onClick={beginCourseQuizAttempt}
                                                        className="px-12 py-5 bg-logo-blue text-white rounded-2xl font-black text-xl hover:scale-105 transition-all shadow-2xl shadow-logo-blue/30 flex items-center gap-4 mx-auto group mt-4"
                                                    >
                                                        Démarrer l'Examen
                                                        <ArrowRight className="w-6 h-6 transition-transform group-hover:translate-x-1" />
                                                    </button>
                                                </motion.div>
                                            )}

                                            {/* ACTIVE: Quiz in progress */}
                                            {courseQuizView === 'ACTIVE' && activeQuizDetail && (() => {
                                                const question = activeQuizDetail.questions[quizCurrentIdx];
                                                if (!question) {
                                                    return (
                                                        <div className="text-center py-20">
                                                            <p className="text-subtle font-bold">Cet examen ne contient pas de questions.</p>
                                                            <button onClick={closeCourseQuiz} className="mt-4 px-6 py-2 bg-logo-blue text-white rounded-xl">Fermer</button>
                                                        </div>
                                                    );
                                                }
                                                const isLast = quizCurrentIdx === activeQuizDetail.questions.length - 1;
                                                const progress = ((quizCurrentIdx + 1) / activeQuizDetail.questions.length) * 100;
                                                const isLowTime = quizTimeLeft <= 60;

                                                return (
                                                    <motion.div
                                                        key="exam-active"
                                                        initial={{ opacity: 0 }}
                                                        animate={{ opacity: 1 }}
                                                        exit={{ opacity: 0 }}
                                                        className="space-y-10"
                                                    >
                                                        {/* Header */}
                                                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-8 border-b border-white/5">
                                                            <div className="flex items-center gap-5">
                                                                <div className="w-14 h-14 rounded-2xl bg-logo-blue/20 flex items-center justify-center text-logo-blue border border-logo-blue/20">
                                                                    <FileText size={28} />
                                                                </div>
                                                                <div>
                                                                    <h2 className="text-xl font-black text-heading uppercase tracking-tighter line-clamp-1">{activeQuizDetail.title}</h2>
                                                                    <div className="flex items-center gap-3 mt-1">
                                                                        <span className="text-[10px] text-logo-blue font-black uppercase tracking-widest px-2 py-0.5 bg-logo-blue/10 rounded-md border border-logo-blue/10">Question {quizCurrentIdx + 1} / {activeQuizDetail.questions.length}</span>
                                                                        <span className="w-1 h-1 rounded-full bg-white/20" />
                                                                        <span className="text-[10px] text-subtle font-black uppercase tracking-widest">{activeQuizDetail.questions.length - quizCurrentIdx - 1} restantes</span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-6 w-full md:w-auto">
                                                                <div className="flex-1 md:w-40 h-2 bg-white/5 rounded-full overflow-hidden">
                                                                    <motion.div className="h-full bg-logo-blue shadow-[0_0_10px_rgba(0,102,255,0.5)]" initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
                                                                </div>
                                                                <div className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-black border-2 transition-all ${
                                                                    isLowTime ? 'bg-red-500/10 border-red-500/30 text-red-400 animate-pulse' : 'bg-white/5 border-white/5 text-heading'
                                                                }`}>
                                                                    <Clock size={18} className={isLowTime ? 'text-red-400' : 'text-logo-blue'} />
                                                                    <span className="text-xl tabular-nums">{formatQuizTime(quizTimeLeft)}</span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Question Card */}
                                                        <AnimatePresence mode="wait">
                                                            <motion.div
                                                                key={question.id}
                                                                initial={{ opacity: 0, x: 20 }}
                                                                animate={{ opacity: 1, x: 0 }}
                                                                exit={{ opacity: 0, x: -20 }}
                                                                className="py-4"
                                                            >
                                                                <h3 className="text-2xl md:text-3xl font-black text-heading mb-10 leading-tight">{question.questionText}</h3>
                                                                {question.questionType === 'OPEN_ENDED' ? (
                                                                    <div className="space-y-4">
                                                                        <div className="flex items-center gap-2 mb-2">
                                                                            <Brain size={16} className="text-purple-400" />
                                                                            <span className="text-[10px] font-black uppercase tracking-widest text-purple-400">Réponse libre</span>
                                                                        </div>
                                                                        <textarea
                                                                            value={typeof quizAnswers[question.id] === 'string' ? (quizAnswers[question.id] as string) : ''}
                                                                            onChange={(e) => setQuizAnswers(prev => ({ ...prev, [question.id]: e.target.value }))}
                                                                            placeholder="Rédigez votre réponse ici..."
                                                                            rows={8}
                                                                            className="w-full p-6 rounded-3xl border-2 border-white/5 bg-white/[0.02] text-heading font-medium text-base resize-none focus:border-logo-blue focus:outline-none transition-colors placeholder:text-slate-600"
                                                                            style={{ minHeight: '200px' }}
                                                                        />
                                                                        <p className="text-[10px] text-subtle font-bold text-right italic">
                                                                            {typeof quizAnswers[question.id] === 'string' ? (quizAnswers[question.id] as string).length : 0} caractères
                                                                        </p>
                                                                    </div>
                                                                ) : (
                                                                    <div className="grid grid-cols-1 gap-4">
                                                                        {question.options.map((option: string, idx: number) => (
                                                                            <button
                                                                                key={idx}
                                                                                onClick={() => setQuizAnswers(prev => ({ ...prev, [question.id]: idx }))}
                                                                                className={`group p-6 rounded-3xl border-2 text-left transition-all relative overflow-hidden ${
                                                                                    quizAnswers[question.id] === idx
                                                                                        ? 'bg-logo-blue/10 border-logo-blue text-heading'
                                                                                        : 'bg-white/[0.02] border-white/5 text-body hover:bg-white/[0.04] hover:border-white/10'
                                                                                }`}
                                                                            >
                                                                                <div className="flex items-center gap-5 relative z-10">
                                                                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg transition-all ${
                                                                                        quizAnswers[question.id] === idx ? 'bg-logo-blue text-white' : 'bg-white/5 text-subtle group-hover:bg-white/10'
                                                                                    }`}>
                                                                                        {String.fromCharCode(65 + idx)}
                                                                                    </div>
                                                                                    <span className="font-bold text-lg">{option}</span>
                                                                                </div>
                                                                                {quizAnswers[question.id] === idx && (
                                                                                    <motion.div 
                                                                                        layoutId="active-bg" 
                                                                                        className="absolute inset-0 bg-gradient-to-r from-logo-blue/5 to-transparent pointer-events-none" 
                                                                                    />
                                                                                )}
                                                                            </button>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </motion.div>
                                                        </AnimatePresence>

                                                        {/* Navigation */}
                                                        <div className="flex justify-between items-center pt-8 border-t border-white/5 mt-auto">
                                                            <button
                                                                onClick={() => setQuizCurrentIdx(prev => prev - 1)}
                                                                disabled={quizCurrentIdx === 0}
                                                                className="px-8 py-4 rounded-2xl bg-white/5 text-subtle font-black uppercase text-xs tracking-widest border border-white/5 hover:bg-white/10 hover:text-heading disabled:opacity-0 transition-all flex items-center gap-2"
                                                            >
                                                                <ChevronRight className="w-4 h-4 rotate-180" />
                                                                Précédent
                                                            </button>
                                                            
                                                            <div className="hidden lg:flex items-center gap-2">
                                                                {activeQuizDetail.questions.map((q: any, i: number) => (
                                                                    <button
                                                                        key={q.id}
                                                                        onClick={() => setQuizCurrentIdx(i)}
                                                                        className={`w-3 h-3 rounded-full transition-all ${
                                                                            i === quizCurrentIdx ? 'bg-logo-blue scale-150 ring-4 ring-logo-blue/20'
                                                                                : quizAnswers[q.id] !== undefined ? 'bg-logo-blue/40 hover:bg-logo-blue/60' : 'bg-white/10 hover:bg-white/20'
                                                                        }`}
                                                                        title={`Question ${i + 1}`}
                                                                    />
                                                                ))}
                                                            </div>

                                                            {isLast ? (
                                                                <button
                                                                    onClick={() => handleCourseQuizSubmit(false)}
                                                                    disabled={quizSubmitting}
                                                                    className="px-10 py-4 rounded-2xl bg-emerald-500 text-white font-black uppercase text-xs tracking-widest shadow-xl shadow-emerald-500/20 hover:scale-105 transition-all flex items-center gap-3 disabled:opacity-50"
                                                                >
                                                                    {quizSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                                                                        <>
                                                                            Finaliser <CheckCircle2 size={16} />
                                                                        </>
                                                                    )}
                                                                </button>
                                                            ) : (
                                                                <button
                                                                    onClick={() => setQuizCurrentIdx(prev => prev + 1)}
                                                                    disabled={quizAnswers[question.id] === undefined || (question.questionType === 'OPEN_ENDED' && (typeof quizAnswers[question.id] !== 'string' || (quizAnswers[question.id] as string).trim().length === 0))}
                                                                    className="px-10 py-4 rounded-2xl bg-logo-blue text-white font-black uppercase text-xs tracking-widest shadow-xl shadow-logo-blue/20 hover:scale-105 transition-all flex items-center gap-3 disabled:opacity-50"
                                                                >
                                                                    Suivant <ChevronRight className="w-4 h-4" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </motion.div>
                                                );
                                            })()}

                                            {/* RESULT: Quiz completed */}
                                            {courseQuizView === 'RESULT' && quizResult && (() => {
                                                const passed = quizResult.percentage >= 70;
                                                return (
                                                    <motion.div
                                                        key="exam-result"
                                                        initial={{ opacity: 0, scale: 0.95 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        exit={{ opacity: 0 }}
                                                        className="text-center space-y-10 py-8"
                                                    >
                                                        {quizResult.reviewStatus === 'PENDING_REVIEW' ? (
                                                            /* PENDING REVIEW VIEW */
                                                            <div className="space-y-10">
                                                                <div className="w-32 h-32 rounded-[2.5rem] bg-amber-500/20 text-amber-500 flex items-center justify-center mx-auto shadow-[0_0_50px_rgba(245,158,11,0.2)]">
                                                                    <Hourglass className="w-16 h-16 animate-pulse" />
                                                                </div>
                                                                <div className="space-y-4">
                                                                    <h2 className="text-4xl font-black text-heading">Examen Soumis</h2>
                                                                    <p className="text-body text-lg font-medium max-w-sm mx-auto">
                                                                        Votre examen contient des questions ouvertes. Il sera corrigé manuellement par votre formateur.
                                                                    </p>
                                                                </div>
                                                                <div className="inline-block p-10 rounded-[2.5rem] bg-elevated border border-divider shadow-inner">
                                                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-subtle mb-3">Score QCM (automatique)</p>
                                                                    <h3 className="text-6xl font-black text-amber-400 tabular-nums">{quizResult.percentage}%</h3>
                                                                    <p className="text-subtle text-sm font-bold mt-4">
                                                                        {quizResult.score} / {quizResult.qcmQuestions || quizResult.totalQuestions} QCM correctes
                                                                    </p>
                                                                </div>
                                                                <div className="p-5 rounded-2xl bg-amber-400/10 border border-amber-400/20 flex items-center gap-4 max-w-md mx-auto">
                                                                    <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0" />
                                                                    <p className="text-amber-200/70 text-xs font-bold text-left">
                                                                        {quizResult.openEndedQuestions} question(s) ouverte(s) en attente de correction. Votre note finale sera mise à jour prochainement.
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            /* COMPLETED VIEW */
                                                            <>
                                                                <div className="relative">
                                                                    <div className={`w-32 h-32 rounded-[2.5rem] flex items-center justify-center mx-auto relative z-10 transition-transform hover:rotate-3 ${
                                                                        passed ? 'bg-emerald-500/20 text-emerald-500 shadow-[0_0_50px_rgba(16,185,129,0.3)]' : 'bg-orange-400/20 text-orange-400 shadow-[0_0_50px_rgba(251,146,60,0.3)]'
                                                                    }`}>
                                                                        {passed ? (
                                                                            <CheckCircle2 className="w-16 h-16" />
                                                                        ) : (
                                                                            <Target className="w-16 h-16" />
                                                                        )}
                                                                    </div>
                                                                    {passed && (
                                                                        <motion.div 
                                                                            initial={{ opacity: 0, scale: 0 }}
                                                                            animate={{ opacity: 1, scale: 1.5 }}
                                                                            className="absolute inset-0 bg-emerald-500/10 blur-3xl rounded-full"
                                                                        />
                                                                    )}
                                                                </div>
                                                                <div className="space-y-4">
                                                                    <h2 className="text-5xl font-black text-heading tracking-tight">
                                                                        {passed ? 'Félicitations !' : 'Examen Terminé'}
                                                                    </h2>
                                                                    <p className="text-body text-xl font-medium max-w-sm mx-auto leading-relaxed">
                                                                        {passed
                                                                            ? 'Vous avez brillamment réussi l\'examen final de ce cours.'
                                                                            : 'Il vous manque quelques points pour valider. Révisez les leçons et réessayez !'
                                                                        }
                                                                    </p>
                                                                </div>
                                                                <div className="flex flex-col md:flex-row items-center justify-center gap-6">
                                                                    <div className="px-10 py-8 rounded-[2rem] bg-elevated border border-divider shadow-inner">
                                                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-subtle mb-3">Taux de réussite</p>
                                                                        <h3 className={`text-6xl font-black tabular-nums ${
                                                                            passed ? 'text-emerald-500 dark:text-emerald-400' : 'text-orange-500 dark:text-orange-400'
                                                                        }`}>
                                                                            {quizResult.percentage}%
                                                                        </h3>
                                                                    </div>
                                                                    <div className="flex flex-col gap-3 text-left">
                                                                        <div className="flex items-center gap-3 text-body font-bold">
                                                                            <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                                                            <span>{quizResult.score} Réponses correctes</span>
                                                                        </div>
                                                                        <div className="flex items-center gap-3 text-body font-bold">
                                                                            <div className="w-2 h-2 rounded-full bg-red-500" />
                                                                            <span>{quizResult.totalQuestions - quizResult.score} Erreurs</span>
                                                                        </div>
                                                                        <div className="flex items-center gap-3 text-body font-bold">
                                                                            <div className="w-2 h-2 rounded-full bg-logo-blue" />
                                                                            <span>Seuil de réussite: 70%</span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </>
                                                        )}

                                                        <div className="pt-6 space-y-4">
                                                            {courseQuizzes.filter(q => q.id !== activeQuiz?.id && q.attempts?.length === 0).length > 0 && passed && (
                                                                <motion.div 
                                                                    initial={{ opacity: 0, y: 10 }}
                                                                    animate={{ opacity: 1, y: 0 }}
                                                                    className="flex items-center justify-center gap-2 text-logo-blue mb-4"
                                                                >
                                                                    <div className="w-2 h-2 rounded-full bg-logo-blue animate-pulse" />
                                                                    <span className="text-xs font-black uppercase tracking-widest">Un autre défi vous attend dans ce cours !</span>
                                                                </motion.div>
                                                            )}
                                                            <button
                                                                onClick={closeCourseQuiz}
                                                                className="px-12 py-5 bg-heading text-card rounded-2xl font-black text-lg shadow-2xl hover:scale-105 transition-all flex items-center gap-4 mx-auto group"
                                                            >
                                                                Fermer l'Examen
                                                                <ArrowRight className="w-6 h-6 transition-transform group-hover:translate-x-1" />
                                                            </button>
                                                        </div>
                                                    </motion.div>
                                                );
                                            })()}
                                        </AnimatePresence>
                                    </div>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* ── Curriculum Sidebar ── */}
                    <div className="lg:col-span-4">
                        <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] overflow-hidden lg:sticky lg:top-6 max-h-[85vh] flex flex-col">
                            {/* Sidebar Header */}
                            <div className="px-5 py-4 border-b border-divider-soft flex items-center justify-between">
                                <h3 className="text-sm font-bold text-heading flex items-center gap-2">
                                    <Layers className="w-4 h-4 text-subtle" />
                                    Programme
                                </h3>
                                <span className="text-[11px] text-slate-600 font-medium">
                                    {completedCount}/{totalLessons}
                                </span>
                            </div>

                            {/* Progress bar */}
                            <div className="px-5 py-2">
                                <div className="w-full h-1 bg-card rounded-full overflow-hidden">
                                    <div
                                        className="h-full rounded-full transition-all duration-500 bg-emerald-500"
                                        style={{ width: totalLessons > 0 ? `${(completedCount / totalLessons) * 100}%` : '0%' }}
                                    />
                                </div>
                            </div>

                            {/* Modules & Lessons */}
                            <div className="flex-1 overflow-y-auto p-3 space-y-1" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.1) transparent' }}>
                                {selectedCourse?.modules?.map((module: any, mIdx: number) => (
                                    <div key={module.id} className="space-y-0.5">
                                        {/* Module header */}
                                        <div className="flex items-center gap-2 px-3 py-2.5">
                                            <span className={`text-[10px] font-bold ${theme.primary}`}>{String(mIdx + 1).padStart(2, '0')}</span>
                                            <h4 className="text-xs font-bold text-body truncate">{module.title}</h4>
                                        </div>

                                        {/* Lessons */}
                                        {module.lessons?.map((lesson: any) => {
                                            const isActive = activeLesson?.id === lesson.id;
                                            const LessonIcon = getLessonIcon(lesson.type);

                                            return (
                                                <motion.button
                                                    key={lesson.id}
                                                    onClick={() => setActiveLesson(lesson)}
                                                    className={`w-full text-left px-3 py-3 rounded-xl flex items-center gap-3 transition-all ${isActive
                                                            ? `${theme.bg} ${theme.border} border`
                                                            : 'hover:bg-white/[0.03] border border-transparent'
                                                        }`}
                                                >
                                                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${isActive ? `${theme.bg} ${theme.border} border` : 'bg-white/[0.03] border border-divider-soft'
                                                        }`}>
                                                        <LessonIcon className={`w-3.5 h-3.5 ${isActive ? theme.primary : 'text-slate-600'}`} />
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <span className={`text-[12px] font-medium block truncate ${isActive ? 'text-heading' : 'text-subtle'}`}>
                                                            {lesson.title}
                                                        </span>
                                                        <span className={`text-[9px] uppercase font-medium ${isActive ? theme.primary : 'text-slate-700'}`}>
                                                            {lesson.type}
                                                        </span>
                                                    </div>
                                                    {completedLessonIds.has(lesson.id) ? (
                                                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                                    ) : isActive ? (
                                                        <div className={`w-1.5 h-1.5 rounded-full ${theme.primary.replace('text-', 'bg-')} shrink-0`} />
                                                    ) : null}
                                                </motion.button>
                                            );
                                        })}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    // ════════════════════════════════════════════════
    //  RENDER: Media Content Player
    // ════════════════════════════════════════════════
    const renderMediaContent = () => {
        if (!activeLesson) return null;
        const type = (activeLesson.type || '').toUpperCase();
        const source = activeLesson.url || activeLesson.content;

        // VIDEO
        if (type === 'VIDEO') {
            const isYouTube = source?.includes('youtube.com') || source?.includes('youtu.be');
            if (isYouTube) {
                const videoId = source.includes('v=')
                    ? source.split('v=')[1]?.split('&')[0]
                    : source.split('/').pop();
                return (
                    <iframe
                        src={`https://www.youtube.com/embed/${videoId}?autoplay=1&modestbranding=1&rel=0`}
                        className="w-full h-full border-none"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    />
                );
            }
            return <video src={getImageUrl(source)} className="w-full h-full" controls autoPlay />;
        }

        // AUDIO
        if (type === 'AUDIO') {
            return (
                <div className="w-full h-full flex flex-col items-center justify-center p-10 bg-gradient-to-br from-[#0d0f13] to-[#07080a]">
                    <div className="relative w-40 h-40 mb-8">
                        <motion.div
                            animate={{ scale: [1, 1.03, 1] }}
                            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                            className={`w-full h-full rounded-3xl ${theme.bg} ${theme.border} border flex items-center justify-center`}
                        >
                            <Headphones className={`w-16 h-16 ${theme.primary} opacity-40`} />
                        </motion.div>
                    </div>
                    <h3 className="text-xl font-bold text-heading mb-2">{activeLesson.title}</h3>
                    <span className={`px-3 py-1 rounded-lg ${theme.bg} ${theme.border} border ${theme.primary} text-[10px] font-bold uppercase mb-6`}>Audio</span>
                    <div className="w-full max-w-md space-y-4">
                        <audio id="eduplus-audio" src={getImageUrl(source)} className="hidden" />
                        <div className="flex items-center justify-center gap-8">
                            <button className="text-subtle hover:text-heading transition-colors"><RotateCcw className="w-5 h-5" /></button>
                            <button
                                onClick={() => {
                                    const audio = document.getElementById('eduplus-audio') as HTMLAudioElement;
                                    if (audio) audio.paused ? audio.play() : audio.pause();
                                }}
                                className={`w-16 h-16 rounded-2xl ${theme.bg} ${theme.border} border flex items-center justify-center hover:scale-105 transition-all`}
                            >
                                <Play className={`w-6 h-6 ${theme.primary}`} />
                            </button>
                            <button className="text-subtle hover:text-heading transition-colors"><RotateCw className="w-5 h-5" /></button>
                        </div>
                    </div>
                </div>
            );
        }

        // PDF
        if (type === 'PDF') {
            return (
                <iframe
                    src={`${getImageUrl(source)}#toolbar=0&navpanes=0&scrollbar=1`}
                    className="w-full h-full border-none"
                    title={activeLesson.title}
                />
            );
        }

        // IMAGE
        if (type === 'IMAGE') {
            return (
                <div className="w-full h-full overflow-auto flex items-center justify-center p-8 bg-riot-obsidian">
                    <div
                        style={{ transform: `scale(${zoom})`, transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}
                        className="flex items-center justify-center"
                    >
                        <img
                            src={getImageUrl(source)}
                            alt={activeLesson.title}
                            className="max-w-full max-h-[80vh] object-contain rounded-xl border border-divider-soft"
                        />
                    </div>
                </div>
            );
        }

        // TEXT (default)
        return (
            <div className="w-full h-full p-8 lg:p-16 bg-card overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.1) transparent' }}>
                <div className="max-w-3xl mx-auto space-y-8">
                    <div className="space-y-3">
                        <div className={`w-10 h-1 ${theme.primary.replace('text-', 'bg-')} rounded-full`} />
                        <h3 className="text-3xl font-bold text-heading leading-tight">{activeLesson.title}</h3>
                    </div>
                    <div className="text-lg text-body leading-[1.9] whitespace-pre-wrap selection:bg-indigo-500/20">
                        {activeLesson.content || "Contenu en cours de préparation par votre formateur."}
                    </div>
                </div>
            </div>
        );
    };

    // ════════════════════════════════════════════════
    //  MAIN RENDER
    // ════════════════════════════════════════════════
    return (
        <div className="pb-20">
            <AnimatePresence mode="wait">
                <motion.div
                    key={view}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                >
                    {view === 'grid' ? renderGridView() : renderDetailsView()}
                </motion.div>
            </AnimatePresence>

            {/* Course Completion Celebration */}
            <CourseCompletionModal
                isOpen={showCelebration}
                onClose={() => setShowCelebration(false)}
                courseName={celebrationData.courseName}
                xpEarned={celebrationData.xpEarned}
                newAchievements={celebrationData.newAchievements}
                onTakeExam={
                    courseQuizzes.some((q: any) => !q.attempts?.[0]?.completedAt)
                        ? () => {
                            const pendingQuiz = courseQuizzes.find((q: any) => !q.attempts?.[0]?.completedAt);
                            if (pendingQuiz) startCourseQuiz(pendingQuiz);
                        }
                        : undefined
                }
            />
        </div>
    );
};

export default CourseConsultation;
