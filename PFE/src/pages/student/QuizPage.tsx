import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Clock,
    ChevronRight,
    CheckCircle2,
    ArrowRight,
    ArrowLeft,
    Target,
    FileText,
    Loader2,
    Users,
    BookOpen,
    Bot,
    AlertTriangle,
    MessageSquare,
    Hourglass,
} from 'lucide-react';
import { quizService } from '../../services/quizService';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

interface QuizListItem {
    id: number;
    title: string;
    description?: string;
    type: string;
    duration: number;
    isAiGenerated: boolean;
    createdAt: string;
    _count: { questions: number };
    author: { fullName: string };
    group?: { name: string; level: { name: string } } | null;
    course?: { title: string } | null;
    attempts: Array<{ score: number | null; finalScore: number | null; totalQuestions: number; completedAt: string | null; status?: string; reviewerComments?: string }>;
}

interface QuizDetail {
    id: number;
    title: string;
    description?: string;
    duration: number;
    _count: { questions: number };
    author: { fullName: string };
    questions: Array<{
        id: number;
        questionText: string;
        questionType: 'QCM' | 'OPEN_ENDED';
        options: string[];
        order: number;
    }>;
}

interface QuizResult {
    score: number;
    totalQuestions: number;
    qcmQuestions?: number;
    openEndedQuestions?: number;
    percentage: number;
    reviewStatus?: string;
    pdfUrl?: string;
}

type ViewState = 'LIST' | 'INTRO' | 'ACTIVE' | 'RESULT';

const QuizPage: React.FC = () => {
    const [view, setView] = useState<ViewState>('LIST');
    const [quizzes, setQuizzes] = useState<QuizListItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedQuizMeta, setSelectedQuizMeta] = useState<QuizListItem | null>(null);
    const [quizDetail, setQuizDetail] = useState<QuizDetail | null>(null);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [answers, setAnswers] = useState<Record<number, number | string>>({});
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState<QuizResult | null>(null);
    const [timeLeft, setTimeLeft] = useState(0);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const submitRef = useRef<((autoSubmit?: boolean) => Promise<void>) | null>(null);
    const { user } = useAuth();

    const getPersistKey = useCallback(() => {
        return `eduplus_ongoing_quiz_${user?.id}`;
    }, [user?.id]);

    const clearPersistedState = useCallback(() => {
        localStorage.removeItem(getPersistKey());
    }, [getPersistKey]);

    const savePersistedState = useCallback((detail: QuizDetail, meta: QuizListItem, currentIdx: number, answers: Record<number, number | string>, startTime: number) => {
        localStorage.setItem(getPersistKey(), JSON.stringify({
            detail,
            meta,
            currentIdx,
            answers,
            startTime
        }));
    }, [getPersistKey]);

    const fetchQuizzes = useCallback(async () => {
        try {
            setLoading(true);
            const res = await quizService.getStudentQuizzes();
            setQuizzes(res.data);
        } catch {
            toast.error('Erreur lors du chargement des examens');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchQuizzes();

        // Recovery logic
        const saved = localStorage.getItem(getPersistKey());
        if (saved) {
            try {
                const { detail, meta, currentIdx: savedIdx, answers: savedAnswers, startTime } = JSON.parse(saved);
                const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
                const remaining = (detail.duration * 60) - elapsedSeconds;

                if (remaining > 0) {
                    setQuizDetail(detail);
                    setSelectedQuizMeta(meta);
                    setCurrentIdx(savedIdx);
                    setAnswers(savedAnswers);
                    setTimeLeft(remaining);
                    setView('ACTIVE');

                    // Restart timer
                    if (timerRef.current) clearInterval(timerRef.current);
                    timerRef.current = setInterval(() => {
                        setTimeLeft(prev => {
                            if (prev <= 1) {
                                if (timerRef.current) clearInterval(timerRef.current);
                                timerRef.current = null;
                                submitRef.current?.(true);
                                return 0;
                            }
                            return prev - 1;
                        });
                    }, 1000);
                } else {
                    // Time expired while away
                    clearPersistedState();
                }
            } catch (err) {
                console.error('Failed to recover quiz state', err);
                clearPersistedState();
            }
        }
    }, [fetchQuizzes, getPersistKey, clearPersistedState]);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, []);

    const startQuiz = async (quiz: QuizListItem) => {
        try {
            setSelectedQuizMeta(quiz);
            setLoading(true);
            const res = await quizService.getStudentQuizDetail(quiz.id);
            setQuizDetail(res.data);
            setView('INTRO');
        } catch (err: any) {
            const msg = err?.response?.data?.message || 'Erreur de chargement';
            if (msg.includes('déjà complété')) {
                toast.error('Vous avez déjà complété ce quiz.');
            } else {
                toast.error(msg);
            }
        } finally {
            setLoading(false);
        }
    };

    const beginAttempt = () => {
        if (!quizDetail || !selectedQuizMeta) return;
        const startTime = Date.now();
        setCurrentIdx(0);
        setAnswers({});
        setTimeLeft(quizDetail.duration * 60);
        setView('ACTIVE');
        
        savePersistedState(quizDetail, selectedQuizMeta, 0, {}, startTime);

        timerRef.current = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    if (timerRef.current) clearInterval(timerRef.current);
                    timerRef.current = null;
                    submitRef.current?.(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    const handleSubmit = async (autoSubmit = false) => {
        if (!quizDetail) return;
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = null;

        if (!autoSubmit) {
            const unanswered = quizDetail.questions.length - Object.keys(answers).length;
            if (unanswered > 0) {
                if (!window.confirm(`Vous avez ${unanswered} question(s) sans réponse. Soumettre quand même ?`)) return;
            }
        }

        try {
            setSubmitting(true);
            const res = await quizService.submitQuiz({ quizId: quizDetail.id, answers });
            setResult(res.data);
            setView('RESULT');
            clearPersistedState();
            if (autoSubmit) toast('⏰ Temps écoulé ! Quiz soumis automatiquement.');
        } catch {
            toast.error('Erreur lors de la soumission');
        } finally {
            setSubmitting(false);
        }
    };

    useEffect(() => { submitRef.current = handleSubmit; });

    const backToList = () => {
        setView('LIST');
        setQuizDetail(null);
        setSelectedQuizMeta(null);
        setResult(null);
        setAnswers({});
        setCurrentIdx(0);
        if (timerRef.current) clearInterval(timerRef.current);
        clearPersistedState();
        fetchQuizzes();
    };

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    // Auto-save answers and progress
    useEffect(() => {
        if (view === 'ACTIVE' && quizDetail && selectedQuizMeta) {
            const saved = localStorage.getItem(getPersistKey());
            if (saved) {
                try {
                    const parsed = JSON.parse(saved);
                    savePersistedState(quizDetail, selectedQuizMeta, currentIdx, answers, parsed.startTime);
                } catch (e) {
                    console.error('Failed to parse saved quiz state during auto-save', e);
                }
            }
        }
    }, [view, quizDetail, selectedQuizMeta, currentIdx, answers, getPersistKey, savePersistedState]);

    if (view === 'LIST') {
        return (
            <div className="space-y-8 pb-20">
                <div>
                    <h2 className="text-4xl font-black text-heading mb-2">Mes Examens 📝</h2>
                    <p className="text-body font-medium">Consultez et passez les examens assignés par vos formateurs.</p>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-24">
                        <Loader2 className="w-10 h-10 text-logo-blue animate-spin" />
                    </div>
                ) : quizzes.length === 0 ? (
                    <div className="p-16 text-center border-2 border-dashed border-divider-soft rounded-[3rem]">
                        <FileText className="w-16 h-16 mx-auto mb-4 text-slate-600 opacity-30" />
                        <h3 className="text-2xl font-black text-heading mb-2">Aucun examen disponible</h3>
                        <p className="text-subtle font-medium max-w-sm mx-auto">
                            Vos examens apparaîtront ici dès que vos formateurs les publieront.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {quizzes.map((quiz) => {
                            const attempt = quiz.attempts?.[0];
                            const isCompleted = attempt?.completedAt != null;
                            const isPending = attempt?.status === 'PENDING_REVIEW';
                            
                            let scorePercent: number | null = null;
                            if (attempt && isCompleted && !isPending) {
                                const currentScore = attempt.finalScore ?? attempt.score;
                                if (currentScore !== null) {
                                    scorePercent = Math.round((currentScore / attempt.totalQuestions) * 100);
                                }
                            }

                            return (
                                <motion.div
                                    key={quiz.id}
                                    whileHover={{ scale: 1.01, y: -2 }}
                                    className={`group relative p-6 rounded-[2.5rem] border transition-all cursor-pointer overflow-hidden ${
                                        isCompleted
                                            ? 'bg-white/[0.02] border-divider-soft'
                                            : 'bg-card border-divider hover:border-logo-blue/30'
                                    }`}
                                    onClick={() => !isCompleted && startQuiz(quiz)}
                                >
                                    {/* Background glow */}
                                    {!isCompleted && (
                                        <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-logo-blue/5 rounded-full blur-3xl group-hover:bg-logo-blue/10 transition-all" />
                                    )}

                                    <div className="relative z-10 space-y-5">
                                        {/* Top badges */}
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                {quiz.isAiGenerated && (
                                                    <div className="w-6 h-6 rounded-lg bg-purple-500/20 flex items-center justify-center" title="Généré par IA">
                                                        <Bot size={12} className="text-purple-400" />
                                                    </div>
                                                )}
                                                <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${quiz.type === 'GENERAL' ? 'bg-logo-yellow/15 text-logo-yellow' : 'bg-logo-blue/15 text-logo-blue'}`}>
                                                    {quiz.type === 'GENERAL' ? 'Examen Général' : 'Quiz de Cours'}
                                                </span>
                                                <span className="text-[10px] font-black text-subtle uppercase tracking-widest">
                                                    {quiz._count.questions} Questions
                                                </span>
                                            </div>
                                            {isCompleted ? (
                                                isPending ? (
                                                    <div className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border bg-logo-blue/10 text-logo-blue border-logo-blue/20">
                                                        <Hourglass size={10} className="inline mr-1 animate-pulse" />
                                                        En attente
                                                    </div>
                                                ) : (
                                                    <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                                                        scorePercent !== null && scorePercent >= 70
                                                            ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                                                            : scorePercent !== null && scorePercent >= 50
                                                                ? 'bg-logo-yellow/10 text-logo-yellow border-logo-yellow/20'
                                                                : 'bg-red-500/10 text-red-400 border-red-500/20'
                                                    }`}>
                                                        <CheckCircle2 size={10} className="inline mr-1" />
                                                        {scorePercent}%
                                                    </div>
                                                )
                                            ) : (
                                                <div className="px-3 py-1 rounded-full bg-logo-blue/10 text-logo-blue text-[10px] font-black uppercase tracking-widest border border-logo-blue/20">
                                                    À passer
                                                </div>
                                            )}
                                        </div>

                                        {/* Title & meta */}
                                        <div>
                                            <h3 className={`text-xl font-black mb-1 transition-colors ${
                                                isCompleted ? 'text-subtle' : 'text-heading group-hover:text-logo-blue'
                                            }`}>
                                                {quiz.title}
                                            </h3>
                                            {quiz.description && (
                                                <p className="text-subtle text-sm font-medium line-clamp-2 mb-2">{quiz.description}</p>
                                            )}
                                            <div className="flex items-center gap-4 text-[10px] text-subtle font-black uppercase tracking-widest">
                                                <span className="flex items-center gap-1"><Clock size={10} /> {quiz.duration} min</span>
                                                <span>Par {quiz.author.fullName}</span>
                                            </div>
                                        </div>

                                        {/* Assignment context */}
                                        {(quiz.group || quiz.course) && (
                                            <div className="flex items-center gap-2 text-[10px] font-bold">
                                                {quiz.group ? (
                                                    <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-logo-blue/10 text-logo-blue">
                                                        <Users size={10} /> {quiz.group.level.name} — {quiz.group.name}
                                                    </span>
                                                ) : quiz.course ? (
                                                    <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-logo-yellow/10 text-logo-yellow">
                                                        <BookOpen size={10} /> {quiz.course.title}
                                                    </span>
                                                ) : null}
                                            </div>
                                        )}

                                        {/* Score display for completed */}
                                        {isCompleted && attempt && (attempt.finalScore ?? attempt.score) !== null && !isPending && (
                                            <div className="pt-2 border-t border-divider-soft flex items-center justify-between">
                                                <span className="text-subtle text-xs font-bold">Score: {attempt.finalScore ?? attempt.score}/{attempt.totalQuestions}</span>
                                                <span className="text-subtle text-[10px] font-medium">
                                                    {attempt.completedAt && new Date(attempt.completedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </span>
                                            </div>
                                        )}
                                        {isCompleted && isPending && attempt && (
                                            <div className="pt-2 border-t border-divider-soft flex items-center justify-between">
                                                <span className="text-subtle text-xs font-bold text-logo-blue flex items-center gap-1">
                                                    <Hourglass size={12} className="animate-pulse" />
                                                    Correction en cours...
                                                </span>
                                                <span className="text-subtle text-[10px] font-medium">
                                                    {attempt.completedAt && new Date(attempt.completedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </span>
                                            </div>
                                        )}

                                        {/* Trainer Comments */}
                                        {isCompleted && !isPending && attempt.reviewerComments && (
                                            <div className="mt-3 p-4 rounded-2xl bg-logo-blue/5 border border-logo-blue/10">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <MessageSquare size={12} className="text-logo-blue" />
                                                    <span className="text-[10px] font-black uppercase text-logo-blue tracking-widest">Feedback du formateur</span>
                                                </div>
                                                <p className="text-xs text-body font-medium italic">"{attempt.reviewerComments}"</p>
                                            </div>
                                        )}

                                        {/* Action arrow */}
                                        {!isCompleted && (
                                            <ArrowRight className="absolute bottom-6 right-6 w-6 h-6 text-logo-blue opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                                        )}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>
        );
    }

    // --- INTRO VIEW ---
    if (view === 'INTRO' && quizDetail && selectedQuizMeta) {
        return (
            <div className="max-w-3xl mx-auto pb-20">
                <button
                    onClick={backToList}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-card text-body font-bold hover:text-heading transition-colors mb-8"
                >
                    <ArrowLeft size={16} /> Retour aux examens
                </button>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-12 rounded-[3rem] bg-white/[0.03] border border-divider text-center space-y-8"
                >
                    <div className="w-20 h-20 bg-logo-blue/20 rounded-3xl flex items-center justify-center text-logo-blue mx-auto">
                        <FileText className="w-10 h-10" />
                    </div>

                    <div className="space-y-3">
                        <h2 className="text-4xl font-black text-heading tracking-tight">{quizDetail.title}</h2>
                        {quizDetail.description && (
                            <p className="text-body font-medium max-w-lg mx-auto leading-relaxed">{quizDetail.description}</p>
                        )}
                        <p className="text-subtle text-xs font-black uppercase tracking-widest">
                            Par {quizDetail.author.fullName}
                            {selectedQuizMeta.group && ` • ${selectedQuizMeta.group.level.name} — ${selectedQuizMeta.group.name}`}
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-6 max-w-md mx-auto">
                        <div className="p-6 rounded-3xl bg-card border border-divider-soft flex flex-col items-center">
                            <Clock className="w-6 h-6 text-logo-blue mb-2" />
                            <span className="text-[10px] font-black uppercase text-subtle mb-1">Durée</span>
                            <span className="font-bold text-heading">{quizDetail.duration} Minutes</span>
                        </div>
                        <div className="p-6 rounded-3xl bg-card border border-divider-soft flex flex-col items-center">
                            <Target className="w-6 h-6 text-logo-yellow mb-2" />
                            <span className="text-[10px] font-black uppercase text-subtle mb-1">Questions</span>
                            <span className="font-bold text-heading">{quizDetail.questions.length}</span>
                        </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-orange-400/10 border border-orange-400/20 flex items-center gap-3 max-w-md mx-auto">
                        <AlertTriangle className="w-5 h-5 text-orange-400 flex-shrink-0" />
                        <p className="text-orange-300 text-xs font-bold text-left">
                            Une fois démarré, le chronomètre se lance. Vous ne pouvez passer ce quiz qu'une seule fois.
                        </p>
                    </div>

                    <button
                        onClick={beginAttempt}
                        className="px-12 py-5 bg-logo-blue text-heading rounded-2xl font-black text-xl hover:scale-105 transition-all shadow-xl shadow-logo-blue/20 flex items-center gap-4 mx-auto"
                    >
                        Démarrer l'Examen
                        <ArrowRight className="w-6 h-6" />
                    </button>
                </motion.div>
            </div>
        );
    }

    // --- ACTIVE VIEW ---
    if (view === 'ACTIVE' && quizDetail) {
        const question = quizDetail.questions[currentIdx];
        if (!question) {
            return (
                <div className="max-w-4xl mx-auto py-20 text-center bg-card border border-divider rounded-[3rem]">
                    <h2 className="text-2xl font-black text-heading mb-4">Oups ! 😕</h2>
                    <p className="text-subtle font-bold mb-8">Cet examen ne contient pas de questions ou une erreur est survenue lors du chargement.</p>
                    <button 
                        onClick={backToList} 
                        className="px-8 py-3 bg-logo-blue text-white font-black rounded-2xl hover:scale-105 transition-all uppercase tracking-tighter"
                    >
                        Retour aux examens
                    </button>
                </div>
            );
        }
        const isLast = currentIdx === quizDetail.questions.length - 1;
        const progress = ((currentIdx + 1) / quizDetail.questions.length) * 100;
        const isLowTime = timeLeft <= 60;

        return (
            <div className="max-w-4xl mx-auto pb-12 flex flex-col min-h-[70vh]">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-logo-blue/20 flex items-center justify-center text-logo-blue font-black">
                            <FileText size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-black text-heading uppercase tracking-tighter">{quizDetail.title}</h2>
                            <p className="text-[10px] text-subtle font-black uppercase tracking-widest">
                                Question {currentIdx + 1} sur {quizDetail.questions.length}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Progress bar */}
                        <div className="w-32 h-2 bg-elevated rounded-full overflow-hidden hidden md:block">
                            <motion.div
                                className="h-full bg-logo-blue"
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                            />
                        </div>
                        {/* Timer */}
                        <div className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-black border ${
                            isLowTime
                                ? 'bg-red-500/10 border-red-500/20 text-red-400 animate-pulse'
                                : 'bg-card border-divider text-heading'
                        }`}>
                            <Clock size={16} />
                            <span>{formatTime(timeLeft)}</span>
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
                        className="bg-white/[0.03] border border-divider rounded-[3rem] p-10 md:p-14 flex-1 flex flex-col justify-center"
                    >
                        <h3 className="text-2xl md:text-3xl font-black text-heading mb-10 leading-tight">
                            {question.questionText}
                        </h3>

                        {question.questionType === 'OPEN_ENDED' ? (
                            /* OPEN-ENDED: Textarea */
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 mb-3">
                                    <MessageSquare size={16} className="text-purple-400" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-purple-400">Réponse libre</span>
                                </div>
                                <textarea
                                    value={typeof answers[question.id] === 'string' ? (answers[question.id] as string) : ''}
                                    onChange={(e) => setAnswers(prev => ({ ...prev, [question.id]: e.target.value }))}
                                    placeholder="Rédigez votre réponse ici..."
                                    rows={8}
                                    className="w-full p-6 rounded-3xl border-2 border-divider-soft bg-card text-heading font-medium text-base resize-none focus:border-logo-blue focus:outline-none transition-colors placeholder:text-subtle/50"
                                    style={{ minHeight: '180px' }}
                                />
                                <p className="text-[10px] text-subtle font-bold text-right">
                                    {typeof answers[question.id] === 'string' ? (answers[question.id] as string).length : 0} caractères
                                </p>
                            </div>
                        ) : (
                            /* QCM: Option buttons */
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {question.options.map((option, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setAnswers(prev => ({ ...prev, [question.id]: idx }))}
                                        className={`p-5 rounded-3xl border-2 text-left transition-all duration-300 group/opt ${
                                            answers[question.id] === idx
                                                ? 'bg-logo-blue/20 border-logo-blue text-heading shadow-xl shadow-logo-blue/10'
                                                : 'bg-card border-divider-soft text-body hover:border-divider hover:text-heading'
                                        }`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black transition-colors ${
                                                answers[question.id] === idx
                                                    ? 'bg-logo-blue text-heading'
                                                    : 'bg-elevated text-subtle group-hover/opt:bg-card'
                                            }`}>
                                                {String.fromCharCode(65 + idx)}
                                            </div>
                                            <span className="font-bold text-base">{option}</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>

                {/* Navigation */}
                <div className="flex justify-between items-center mt-8">
                    <button
                        onClick={() => setCurrentIdx(prev => prev - 1)}
                        disabled={currentIdx === 0}
                        className="px-8 py-4 rounded-2xl bg-card text-body font-black uppercase text-xs border border-divider-soft hover:bg-elevated hover:text-heading transition-all disabled:opacity-0"
                    >
                        Précédent
                    </button>

                    {/* Question dots */}
                    <div className="hidden md:flex items-center gap-1.5">
                        {quizDetail.questions.map((q, i) => (
                            <button
                                key={q.id}
                                onClick={() => setCurrentIdx(i)}
                                className={`w-3 h-3 rounded-full transition-all ${
                                    i === currentIdx
                                        ? 'bg-logo-blue scale-125'
                                        : answers[q.id] !== undefined
                                            ? 'bg-logo-blue/40'
                                            : 'bg-elevated'
                                }`}
                            />
                        ))}
                    </div>

                    {isLast ? (
                        <button
                            onClick={() => handleSubmit(false)}
                            disabled={submitting}
                            className="px-10 py-4 rounded-2xl bg-emerald-500 text-heading font-black uppercase text-xs shadow-xl shadow-emerald-500/20 hover:scale-105 transition-all flex items-center gap-2 disabled:opacity-50"
                        >
                            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Soumettre'}
                        </button>
                    ) : (
                        <button
                            onClick={() => setCurrentIdx(prev => prev + 1)}
                            disabled={answers[question.id] === undefined || (question.questionType === 'OPEN_ENDED' && (typeof answers[question.id] !== 'string' || (answers[question.id] as string).trim().length === 0))}
                            className="px-10 py-4 rounded-2xl bg-logo-blue text-heading font-black uppercase text-xs shadow-xl shadow-logo-blue/20 hover:scale-105 transition-all flex items-center gap-2 disabled:opacity-50"
                        >
                            Suivant
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>
        );
    }

    // --- RESULT VIEW ---
    if (view === 'RESULT' && result) {
        const isPending = result.reviewStatus === 'PENDING_REVIEW';
        const passed = !isPending && result.percentage >= 70;

        return (
            <div className="max-w-2xl mx-auto pb-20">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-12 md:p-16 rounded-[3.5rem] bg-card border border-divider relative overflow-hidden text-center space-y-10"
                >
                    <div className={`absolute inset-0 pointer-events-none bg-gradient-to-t ${
                        isPending ? 'from-amber-500/10' : passed ? 'from-emerald-500/10' : 'from-orange-400/10'
                    } to-transparent`} />

                    <div className="relative z-10 space-y-10">
                        <div className={`w-28 h-28 rounded-full flex items-center justify-center mx-auto ${
                            isPending ? 'bg-amber-500/20' : passed ? 'bg-emerald-500/20' : 'bg-orange-400/20'
                        }`}>
                            {isPending ? (
                                <Hourglass className="w-14 h-14 text-amber-400 drop-shadow-[0_0_20px_rgba(245,158,11,0.5)]" />
                            ) : passed ? (
                                <CheckCircle2 className="w-14 h-14 text-emerald-500 drop-shadow-[0_0_20px_rgba(16,185,129,0.5)]" />
                            ) : (
                                <Target className="w-14 h-14 text-orange-400 drop-shadow-[0_0_20px_rgba(251,146,60,0.5)]" />
                            )}
                        </div>

                        <div className="space-y-3">
                            <h2 className="text-4xl font-black text-heading">
                                {isPending ? 'Examen Soumis' : passed ? 'Félicitations !' : 'Examen Terminé'}
                            </h2>
                            <p className="text-body font-medium max-w-sm mx-auto">
                                {isPending
                                    ? 'Votre examen contient des questions ouvertes. Il sera corrigé manuellement par votre formateur.'
                                    : passed
                                        ? 'Vous avez brillamment réussi cet examen.'
                                        : 'Continuez vos révisions pour améliorer votre score.'
                                }
                            </p>
                        </div>

                        {isPending ? (
                            <div className="space-y-4">
                                <div className="inline-block p-8 rounded-[2.5rem] bg-elevated border border-divider-soft">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-subtle mb-2">Score QCM (automatique)</p>
                                    <h3 className="text-4xl font-black text-amber-400">{result.percentage}%</h3>
                                    <p className="text-subtle text-sm font-bold mt-2">{result.score} / {result.qcmQuestions || result.totalQuestions} QCM correctes</p>
                                </div>
                                <div className="p-4 rounded-2xl bg-amber-400/10 border border-amber-400/20 flex items-center gap-3 max-w-md mx-auto">
                                    <Hourglass className="w-5 h-5 text-amber-400 flex-shrink-0" />
                                    <p className="text-amber-300 text-xs font-bold text-left">
                                        {result.openEndedQuestions} question(s) ouverte(s) en attente de correction. Vous recevrez votre note finale après examen.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="inline-block p-8 rounded-[2.5rem] bg-elevated border border-divider-soft">
                                <p className="text-[10px] font-black uppercase tracking-widest text-subtle mb-2">Votre Score</p>
                                <h3 className={`text-6xl font-black ${
                                    passed ? 'text-emerald-500' : result.percentage >= 50 ? 'text-logo-yellow' : 'text-red-400'
                                }`}>
                                    {result.percentage}%
                                </h3>
                                <p className="text-subtle text-sm font-bold mt-2">{result.score} / {result.totalQuestions} correctes</p>
                            </div>
                        )}

                        <button
                            onClick={backToList}
                            className="px-10 py-5 bg-white text-black rounded-2xl font-black shadow-lg shadow-white/5 hover:scale-105 transition-transform flex items-center gap-3 mx-auto"
                        >
                            Retour aux Examens
                            <ArrowRight className="w-5 h-5" />
                        </button>
                    </div>
                </motion.div>
            </div>
        );
    }

    // Fallback loading
    return (
        <div className="flex items-center justify-center py-24">
            <Loader2 className="w-10 h-10 text-logo-blue animate-spin" />
        </div>
    );
};

export default QuizPage;
