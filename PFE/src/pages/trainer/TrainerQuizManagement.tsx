import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus, Trash2, Edit3, X, Save, FileText, Sparkles,
    Clock, Users, BookOpen, Loader2, Eye, EyeOff, Bot, BarChart3
} from 'lucide-react';
import { quizService } from '../../services/quizService';
import { toast } from 'react-hot-toast';

interface Quiz {
    id: number;
    title: string;
    description?: string;
    type: string;
    duration: number;
    isPublished: boolean;
    isAiGenerated: boolean;
    createdAt: string;
    _count?: { questions: number; attempts: number };
    group?: { name: string; level: { name: string } } | null;
    course?: { title: string } | null;
}

interface QuizAnalytics {
    totalAttempts: number;
    avgScore: number;
    avgPercentage: number;
    passRate: number;
    questionStats: Array<{ id: number; questionText: string; correctCount: number; totalAnswered: number; successRate: number }>;
    distribution: { excellent: number; good: number; average: number; poor: number };
}

interface AssignmentOptions {
    groups: Array<{ id: number; name: string; levelName: string }>;
    courses: Array<{ id: number; title: string }>;
}

const TrainerQuizManagement: React.FC = () => {
    const [quizzes, setQuizzes] = useState<Quiz[]>([]);
    const [selectedQuiz, setSelectedQuiz] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [options, setOptions] = useState<AssignmentOptions>({ groups: [], courses: [] });

    // Create form
    const [newTitle, setNewTitle] = useState('');
    const [newDescription, setNewDescription] = useState('');
    const [newDuration, setNewDuration] = useState(30);
    const [newAssignType, setNewAssignType] = useState<'group' | 'course'>('group');
    const [newGroupId, setNewGroupId] = useState<number | null>(null);
    const [newCourseId, setNewCourseId] = useState<number | null>(null);

    // Question editing
    const [editingQuestionId, setEditingQuestionId] = useState<number | null>(null);
    const [editBuffer, setEditBuffer] = useState<any>(null);

    // AI generation
    const [aiLoading, setAiLoading] = useState(false);
    const [showAiModal, setShowAiModal] = useState(false);
    const [aiQcmCount, setAiQcmCount] = useState(10);
    const [aiOpenCount, setAiOpenCount] = useState(2);
    const [aiLang, setAiLang] = useState('fr');
    const [aiFile, setAiFile] = useState<File | null>(null);

    // Quiz type
    const [newQuizType, setNewQuizType] = useState<'COURSE' | 'GENERAL'>('COURSE');

    // Analytics
    const [analyticsData, setAnalyticsData] = useState<QuizAnalytics | null>(null);
    const [analyticsLoading, setAnalyticsLoading] = useState(false);
    const [showAnalytics, setShowAnalytics] = useState(false);

    useEffect(() => {
        fetchQuizzes();
        fetchOptions();
    }, []);

    const fetchQuizzes = async () => {
        try {
            setLoading(true);
            const res = await quizService.getTrainerQuizzes();
            setQuizzes(res.data);
        } catch { toast.error('Erreur de chargement'); }
        finally { setLoading(false); }
    };

    const fetchOptions = async () => {
        try {
            const res = await quizService.getAssignmentOptions();
            setOptions(res.data);
        } catch { /* silent */ }
    };

    const handleCreateQuiz = async () => {
        if (!newTitle.trim()) return toast.error('Titre requis');
        try {
            await quizService.createQuiz({
                title: newTitle,
                description: newDescription || undefined,
                duration: newDuration,
                type: newQuizType,
                groupId: newAssignType === 'group' && newGroupId ? newGroupId : undefined,
                courseId: newAssignType === 'course' && newCourseId ? newCourseId : undefined,
            });
            setNewTitle(''); setNewDescription(''); setNewDuration(30);
            setNewGroupId(null); setNewCourseId(null); setNewQuizType('COURSE');
            setIsCreating(false);
            fetchQuizzes();
            toast.success('Quiz créé !');
        } catch { toast.error('Erreur de création'); }
    };

    const handleSelectQuiz = async (quiz: Quiz) => {
        try {
            const res = await quizService.getQuizById(quiz.id);
            setSelectedQuiz(res.data);
            setEditingQuestionId(null);
            setShowAnalytics(false);
            setAnalyticsData(null);
        } catch { toast.error('Erreur de chargement'); }
    };

    const handleTogglePublish = async (quizId: number, currentStatus: boolean) => {
        try {
            await quizService.updateQuiz(quizId, { isPublished: !currentStatus });
            if (selectedQuiz?.id === quizId) setSelectedQuiz({ ...selectedQuiz, isPublished: !currentStatus });
            fetchQuizzes();
            toast.success(currentStatus ? 'Quiz dépublié' : 'Quiz publié !');
        } catch { toast.error('Erreur'); }
    };

    const handleDeleteQuiz = async (quizId: number) => {
        if (!window.confirm('Supprimer ce quiz et toutes ses questions ?')) return;
        try {
            await quizService.deleteQuiz(quizId);
            if (selectedQuiz?.id === quizId) setSelectedQuiz(null);
            fetchQuizzes();
            toast.success('Quiz supprimé');
        } catch { toast.error('Erreur de suppression'); }
    };

    const handleAddQuestion = async () => {
        if (!selectedQuiz) return;
        try {
            const res = await quizService.addQuestion(selectedQuiz.id, {
                questionText: 'Nouvelle Question ?',
                questionType: 'QCM',
                options: ['Option A', 'Option B', 'Option C', 'Option D'],
                correctOption: 0,
                order: (selectedQuiz.questions?.length || 0) + 1,
            });
            const updated = { ...selectedQuiz, questions: [...(selectedQuiz.questions || []), res.data] };
            setSelectedQuiz(updated);
            startEditing(res.data);
            toast.success('Question ajoutée');
        } catch { toast.error('Erreur'); }
    };

    const startEditing = (q: any) => {
        setEditingQuestionId(q.id);
        setEditBuffer({ ...q });
    };

    const handleUpdateQuestion = async () => {
        if (!editBuffer) return;
        try {
            await quizService.updateQuestion(editBuffer.id, editBuffer);
            const updated = selectedQuiz.questions.map((q: any) => q.id === editBuffer.id ? editBuffer : q);
            setSelectedQuiz({ ...selectedQuiz, questions: updated });
            setEditingQuestionId(null);
            toast.success('Question mise à jour');
        } catch { toast.error('Erreur'); }
    };

    const handleDeleteQuestion = async (id: number) => {
        try {
            await quizService.deleteQuestion(id);
            const updated = selectedQuiz.questions.filter((q: any) => q.id !== id);
            setSelectedQuiz({ ...selectedQuiz, questions: updated });
            if (editingQuestionId === id) setEditingQuestionId(null);
            toast.success('Question supprimée');
        } catch { toast.error('Erreur'); }
    };

    const handleAiGenerate = async () => {
        if (!aiFile || !selectedQuiz) return;
        try {
            setAiLoading(true);
            const res = await quizService.generateFromPdf(selectedQuiz.id, aiFile, aiQcmCount, aiOpenCount, aiLang);
            toast.success(res.message || 'Questions générées par IA !');
            handleSelectQuiz(selectedQuiz);
            setShowAiModal(false);
            setAiFile(null);
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Erreur lors de la génération IA');
        } finally {
            setAiLoading(false);
        }
    };

    const fetchAnalytics = async (quizId: number) => {
        try {
            setAnalyticsLoading(true);
            const res = await quizService.getQuizAnalytics(quizId);
            setAnalyticsData(res.data);
            setShowAnalytics(true);
        } catch { toast.error('Erreur de chargement des statistiques'); }
        finally { setAnalyticsLoading(false); }
    };

    return (
        <div className="space-y-8 pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-4xl font-black text-heading mb-2">Examens & Quiz 📝</h2>
                    <p className="text-body font-medium">Créez et gérez vos examens. Utilisez l'IA pour générer automatiquement des questions.</p>
                </div>
                <button
                    onClick={() => setIsCreating(true)}
                    className="flex items-center gap-2 bg-logo-yellow text-black font-black px-6 py-3 rounded-2xl hover:bg-logo-yellow/90 transition-all uppercase tracking-tighter"
                >
                    <Plus size={20} /> Nouveau Quiz
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Quiz List */}
                <div className="space-y-4">
                    <h3 className="text-xs font-black text-subtle uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                        <FileText size={14} /> Mes Quiz
                    </h3>
                    {loading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map(i => <div key={i} className="bg-card animate-pulse h-28 rounded-2xl border border-divider" />)}
                        </div>
                    ) : quizzes.length === 0 ? (
                        <div className="p-8 text-center border-2 border-dashed border-divider-soft rounded-2xl text-subtle">
                            <FileText className="w-10 h-10 mx-auto mb-3 opacity-20" />
                            <p className="font-bold">Aucun quiz créé</p>
                            <p className="text-sm mt-1">Cliquez sur "Nouveau Quiz" pour commencer.</p>
                        </div>
                    ) : (
                        quizzes.map((quiz) => (
                            <motion.div
                                key={quiz.id}
                                whileHover={{ scale: 1.01 }}
                                onClick={() => handleSelectQuiz(quiz)}
                                className={`p-5 rounded-2xl border cursor-pointer transition-all ${selectedQuiz?.id === quiz.id
                                    ? 'bg-logo-yellow/10 border-logo-yellow'
                                    : 'bg-card border-divider hover:border-divider'
                                    }`}
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <div className="flex items-center gap-2">
                                        {quiz.isAiGenerated && (
                                            <div className="w-6 h-6 rounded-lg bg-purple-500/20 flex items-center justify-center" title="Généré par IA">
                                                <Bot size={12} className="text-purple-400" />
                                            </div>
                                        )}
                                        <div className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase flex items-center gap-1 border ${quiz.isPublished
                                            ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                                            : 'bg-orange-400/10 text-orange-400 border-orange-400/20'
                                            }`}>
                                            <div className={`w-1.5 h-1.5 rounded-full ${quiz.isPublished ? 'bg-emerald-500' : 'bg-orange-400'}`} />
                                            {quiz.isPublished ? 'Publié' : 'Brouillon'}
                                        </div>
                                    </div>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleDeleteQuiz(quiz.id); }}
                                        className="p-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-all border border-red-500/20"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                                <div className="flex items-center gap-2 mb-1">
                                    <h4 className="font-bold text-heading truncate">{quiz.title}</h4>
                                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase shrink-0 ${quiz.type === 'GENERAL' ? 'bg-logo-yellow/20 text-logo-yellow' : 'bg-logo-blue/20 text-logo-blue'}`}>
                                        {quiz.type === 'GENERAL' ? 'Général' : 'Cours'}
                                    </span>
                                </div>
                                <div className="flex items-center gap-3 text-[10px] text-subtle font-black uppercase tracking-widest">
                                    <span>{quiz._count?.questions || 0} Q</span>
                                    <span>•</span>
                                    <span className="flex items-center gap-1"><Clock size={10} /> {quiz.duration} min</span>
                                    <span>•</span>
                                    <span>{quiz._count?.attempts || 0} tentatives</span>
                                </div>
                                {(quiz.group || quiz.course) && (
                                    <div className="mt-2 text-[10px] font-bold text-logo-blue truncate">
                                        {quiz.group ? `${quiz.group.level.name} — ${quiz.group.name}` : quiz.course?.title}
                                    </div>
                                )}
                            </motion.div>
                        ))
                    )}
                </div>

                {/* Quiz Detail / Editor */}
                <div className="lg:col-span-2 space-y-6">
                    {selectedQuiz ? (
                        <div className="bg-card border border-divider rounded-[2.5rem] p-8">
                            {/* Quiz Header */}
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
                                <div>
                                    <h3 className="text-2xl font-black text-heading tracking-tighter mb-1 uppercase italic">{selectedQuiz.title}</h3>
                                    <p className="text-xs font-black text-subtle uppercase tracking-[0.2em]">
                                        {selectedQuiz.duration} min • {selectedQuiz.questions?.length || 0} questions
                                        {selectedQuiz.isAiGenerated && ' • Généré par IA'}
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-3">
                                    {/* Analytics Button */}
                                    <button
                                        onClick={() => showAnalytics ? setShowAnalytics(false) : fetchAnalytics(selectedQuiz.id)}
                                        disabled={analyticsLoading}
                                        className={`flex items-center gap-2 font-black py-2.5 px-5 rounded-xl transition-all text-xs uppercase tracking-tighter border ${showAnalytics
                                            ? 'bg-logo-blue/10 border-logo-blue/30 text-logo-blue'
                                            : 'bg-card border-divider text-subtle hover:text-heading hover:bg-elevated'
                                            }`}
                                    >
                                        {analyticsLoading ? <Loader2 size={14} className="animate-spin" /> : <BarChart3 size={14} />}
                                        {showAnalytics ? 'Masquer' : 'Statistiques'}
                                    </button>

                                    {/* AI Generate Button */}
                                    <button
                                        onClick={() => setShowAiModal(true)}
                                        className="flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 text-purple-400 font-black py-2.5 px-5 rounded-xl hover:bg-purple-500/20 transition-all text-xs uppercase tracking-tighter shadow-[0_0_15px_rgba(168,85,247,0.15)] hover:shadow-[0_0_25px_rgba(168,85,247,0.25)]"
                                    >
                                        <Sparkles size={14} />
                                        Générateur IA
                                    </button>

                                    {/* Publish Toggle */}
                                    <button
                                        onClick={() => handleTogglePublish(selectedQuiz.id, selectedQuiz.isPublished)}
                                        className={`flex items-center gap-2 font-black py-2.5 px-5 rounded-xl transition-all text-xs uppercase tracking-tighter border ${selectedQuiz.isPublished
                                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/20'
                                            : 'bg-orange-400/10 border-orange-400/30 text-orange-400 hover:bg-orange-400/20'
                                            }`}
                                    >
                                        {selectedQuiz.isPublished ? <EyeOff size={14} /> : <Eye size={14} />}
                                        {selectedQuiz.isPublished ? 'Dépublier' : 'Publier'}
                                    </button>

                                    {/* Add Question */}
                                    <button
                                        onClick={handleAddQuestion}
                                        className="flex items-center gap-2 bg-card border border-divider text-heading font-black py-2.5 px-5 rounded-xl hover:bg-elevated transition-all text-xs uppercase tracking-tighter"
                                    >
                                        <Plus size={14} /> Question
                                    </button>
                                </div>
                            </div>

                            {/* Analytics Panel */}
                            {showAnalytics && (
                                <div className="mb-8 space-y-4">
                                    {analyticsLoading ? (
                                        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-logo-blue" /></div>
                                    ) : analyticsData ? (
                                        <>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                {[
                                                    { label: 'Tentatives', value: analyticsData.totalAttempts.toString(), color: 'text-logo-blue', bg: 'bg-logo-blue/10', border: 'border-logo-blue/20' },
                                                    { label: 'Moyenne', value: `${analyticsData.avgPercentage}%`, color: 'text-logo-yellow', bg: 'bg-logo-yellow/10', border: 'border-logo-yellow/20' },
                                                    { label: 'Taux Réussite', value: `${analyticsData.passRate}%`, color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
                                                    { label: 'Score Moyen', value: `${analyticsData.avgScore}/${selectedQuiz.questions?.length || '?'}`, color: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-400/20' },
                                                ].map((stat, i) => (
                                                    <div key={i} className={`p-4 rounded-2xl ${stat.bg} border ${stat.border} text-center`}>
                                                        <p className="text-[10px] font-black uppercase tracking-widest text-subtle mb-1">{stat.label}</p>
                                                        <p className={`text-2xl font-black ${stat.color}`}>{stat.value}</p>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="p-5 rounded-2xl bg-elevated border border-divider-soft">
                                                <h4 className="text-xs font-black text-subtle uppercase tracking-widest mb-4">Distribution des Scores</h4>
                                                <div className="grid grid-cols-4 gap-3">
                                                    {[
                                                        { label: 'Excellent', sub: '≥80%', count: analyticsData.distribution.excellent, color: 'text-emerald-500' },
                                                        { label: 'Bien', sub: '60-79%', count: analyticsData.distribution.good, color: 'text-logo-blue' },
                                                        { label: 'Moyen', sub: '40-59%', count: analyticsData.distribution.average, color: 'text-logo-yellow' },
                                                        { label: 'Faible', sub: '<40%', count: analyticsData.distribution.poor, color: 'text-red-400' },
                                                    ].map((d, i) => (
                                                        <div key={i} className="text-center">
                                                            <div className={`text-2xl font-black ${d.color}`}>{d.count}</div>
                                                            <div className="text-[10px] font-black uppercase text-subtle">{d.label}</div>
                                                            <div className="text-[9px] text-subtle">{d.sub}</div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {analyticsData.questionStats.length > 0 && (
                                                <div className="p-5 rounded-2xl bg-elevated border border-divider-soft">
                                                    <h4 className="text-xs font-black text-subtle uppercase tracking-widest mb-4">Performance par Question</h4>
                                                    <div className="space-y-3">
                                                        {analyticsData.questionStats.map((q, idx) => (
                                                            <div key={q.id} className="space-y-1">
                                                                <div className="flex justify-between text-xs">
                                                                    <span className="font-bold text-heading truncate max-w-[70%]">Q{idx + 1}: {q.questionText}</span>
                                                                    <span className={`font-black ${q.successRate >= 70 ? 'text-emerald-500' : q.successRate >= 50 ? 'text-logo-yellow' : 'text-red-400'}`}>
                                                                        {q.successRate}% ({q.correctCount}/{q.totalAnswered})
                                                                    </span>
                                                                </div>
                                                                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                                                                    <div
                                                                        className={`h-full rounded-full transition-all ${q.successRate >= 70 ? 'bg-emerald-500' : q.successRate >= 50 ? 'bg-logo-yellow' : 'bg-red-400'}`}
                                                                        style={{ width: `${q.successRate}%` }}
                                                                    />
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    ) : null}
                                </div>
                            )}

                            {/* Student Attempts Summary */}
                            {selectedQuiz.attempts && selectedQuiz.attempts.length > 0 && (
                                <div className="mb-8 p-5 rounded-2xl bg-elevated border border-divider-soft">
                                    <h4 className="text-xs font-black text-subtle uppercase tracking-widest mb-3 flex items-center gap-2">
                                        <Users size={12} /> Résultats des Étudiants ({selectedQuiz.attempts.length})
                                    </h4>
                                    <div className="space-y-2 max-h-40 overflow-y-auto">
                                        {selectedQuiz.attempts.map((a: any) => (
                                            <div key={a.user.id} className="flex items-center justify-between text-sm">
                                                <span className="font-bold text-heading">{a.user.fullName}</span>
                                                <span className={`font-black ${a.score !== null
                                                    ? (a.score / a.totalQuestions >= 0.7 ? 'text-emerald-500' : a.score / a.totalQuestions >= 0.5 ? 'text-logo-yellow' : 'text-red-400')
                                                    : 'text-subtle'
                                                    }`}>
                                                    {a.score !== null ? `${a.score}/${a.totalQuestions}` : 'En cours'}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Questions Editor */}
                            <div className="space-y-6">
                                {selectedQuiz.questions?.map((q: any, idx: number) => (
                                    <motion.div
                                        key={q.id}
                                        layout
                                        className={`rounded-2xl border transition-all ${editingQuestionId === q.id
                                            ? 'bg-elevated border-logo-yellow/40 p-8 shadow-2xl'
                                            : 'bg-white/[0.03] border-divider-soft p-6 group hover:border-white/15'
                                            }`}
                                    >
                                        <div className="flex justify-between items-center mb-4">
                                            <span className="text-xs font-black text-logo-yellow uppercase tracking-[0.3em]"># {idx + 1}</span>
                                            <div className="flex items-center gap-2">
                                                {editingQuestionId === q.id ? (
                                                    <>
                                                        <button onClick={() => setEditingQuestionId(null)} className="p-2 text-subtle hover:text-heading transition-colors"><X size={16} /></button>
                                                        <button onClick={handleUpdateQuestion} className="p-2 bg-logo-yellow text-black rounded-lg hover:scale-105 transition-all"><Save size={16} /></button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <button onClick={() => startEditing(q)} className="p-2 text-subtle hover:text-logo-yellow transition-colors opacity-0 group-hover:opacity-100"><Edit3 size={16} /></button>
                                                        <button onClick={() => handleDeleteQuestion(q.id)} className="p-2 text-subtle hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"><Trash2 size={16} /></button>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        {editingQuestionId === q.id ? (
                                            <div className="space-y-6">
                                                <div>
                                                    <label className="text-xs font-black text-subtle uppercase tracking-widest block mb-2">Type de Question</label>
                                                    <select
                                                        value={editBuffer.questionType || 'QCM'}
                                                        onChange={(e) => setEditBuffer({ ...editBuffer, questionType: e.target.value })}
                                                        className="w-full bg-elevated border border-divider rounded-xl px-4 py-3 text-heading focus:border-logo-yellow transition-all text-sm font-bold mb-4"
                                                    >
                                                        <option value="QCM" className="text-black">QCM (Choix Multiple)</option>
                                                        <option value="OPEN_ENDED" className="text-black">Question Ouverte</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="text-xs font-black text-subtle uppercase tracking-widest block mb-2">Texte de la Question</label>
                                                    <textarea
                                                        value={editBuffer.questionText}
                                                        onChange={(e) => setEditBuffer({ ...editBuffer, questionText: e.target.value })}
                                                        className="w-full bg-elevated border border-divider rounded-xl px-4 py-3 text-heading focus:border-logo-yellow transition-all text-sm font-bold min-h-[80px]"
                                                    />
                                                </div>
                                                {editBuffer.questionType !== 'OPEN_ENDED' && (
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        {editBuffer.options.map((opt: string, optIdx: number) => (
                                                            <div key={optIdx} className="space-y-2">
                                                                <div className="flex items-center justify-between">
                                                                    <label className="text-xs font-black text-subtle uppercase tracking-widest">Option {optIdx + 1}</label>
                                                                    <button
                                                                        onClick={() => setEditBuffer({ ...editBuffer, correctOption: optIdx })}
                                                                        className={`text-[11px] font-black px-2 py-0.5 rounded-full border transition-all ${editBuffer.correctOption === optIdx
                                                                            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-500'
                                                                            : 'bg-card border-divider text-slate-600'
                                                                            }`}
                                                                    >
                                                                        CORRECTE
                                                                    </button>
                                                                </div>
                                                                <input
                                                                    type="text"
                                                                    value={opt}
                                                                    onChange={(e) => {
                                                                        const newOpts = [...editBuffer.options];
                                                                        newOpts[optIdx] = e.target.value;
                                                                        setEditBuffer({ ...editBuffer, options: newOpts });
                                                                    }}
                                                                    className="w-full bg-riot-obsidian border border-divider-soft rounded-xl px-4 py-3 text-heading focus:border-logo-yellow transition-all text-xs"
                                                                />
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                            </div>
                                        ) : (
                                            <div>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${q.questionType === 'OPEN_ENDED' ? 'bg-purple-500/10 text-purple-400' : 'bg-logo-blue/10 text-logo-blue'}`}>
                                                        {q.questionType === 'OPEN_ENDED' ? 'Ouverte' : 'QCM'}
                                                    </span>
                                                </div>
                                                <p className="text-heading font-black mb-4 text-lg italic tracking-tight">{q.questionText}</p>
                                                {q.questionType !== 'OPEN_ENDED' ? (
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                        {q.options.map((opt: string, optIdx: number) => (
                                                            <div
                                                                key={optIdx}
                                                                className={`p-3 rounded-xl border text-sm font-bold transition-all ${optIdx === q.correctOption
                                                                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                                                                    : 'bg-card border-divider-soft text-subtle'
                                                                    }`}
                                                            >
                                                                <span className="opacity-30 mr-2">{String.fromCharCode(65 + optIdx)}.</span> {opt}
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="p-4 rounded-xl border border-dashed border-divider-soft text-sm font-bold text-subtle italic bg-white/[0.02]">
                                                        L'étudiant devra rédiger une réponse libre à cette question.
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </motion.div>
                                ))}
                                {(!selectedQuiz.questions || selectedQuiz.questions.length === 0) && (
                                    <div className="text-center py-20 border-2 border-dashed border-divider-soft rounded-[2rem]">
                                        <Sparkles className="w-12 h-12 mx-auto mb-4 text-purple-400 opacity-30" />
                                        <p className="text-subtle font-bold text-lg mb-2">Aucune question</p>
                                        <p className="text-slate-600 text-sm mb-6">Ajoutez manuellement ou importez un PDF pour générer avec l'IA</p>
                                        <div className="flex items-center justify-center gap-4">
                                            <button onClick={handleAddQuestion} className="px-6 py-3 bg-card border border-divider rounded-xl font-black text-xs uppercase tracking-tighter hover:bg-elevated transition-all">
                                                <Plus size={14} className="inline mr-2" /> Manuelle
                                            </button>
                                            <label className="px-6 py-3 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-xl font-black text-xs uppercase tracking-tighter cursor-pointer hover:bg-purple-500/20 transition-all">
                                                <Sparkles size={14} className="inline mr-2" /> IA depuis PDF
                                                <input type="file" className="hidden" onChange={handleAiGenerate} accept=".pdf" disabled={aiLoading} />
                                            </label>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-600 border-2 border-dashed border-divider-soft rounded-[2.5rem] py-24">
                            <FileText size={48} className="mb-4 opacity-20" />
                            <p className="font-bold italic">Sélectionnez un quiz pour le modifier.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Create Quiz Modal */}
            <AnimatePresence>
                {isCreating && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setIsCreating(false)}
                            className="absolute inset-0 bg-riot-obsidian/80 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="bg-riot-obsidian border border-divider p-8 rounded-[2rem] w-full max-w-lg relative z-10 shadow-2xl"
                        >
                            <h3 className="text-2xl font-black text-heading mb-6 uppercase tracking-tighter">Nouveau Quiz</h3>
                            <div className="space-y-5">
                                <div>
                                    <label className="text-xs font-black text-subtle uppercase tracking-widest block mb-2">Titre</label>
                                    <input
                                        type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)}
                                        placeholder="Ex: Examen Chapitre 3 — Maths"
                                        className="w-full bg-card border border-divider rounded-xl px-4 py-3 text-heading focus:outline-none focus:border-logo-yellow transition-all font-bold placeholder:text-heading/20"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-black text-subtle uppercase tracking-widest block mb-2">Description (optionnel)</label>
                                    <textarea
                                        value={newDescription} onChange={(e) => setNewDescription(e.target.value)}
                                        placeholder="Instructions pour les étudiants..."
                                        className="w-full bg-card border border-divider rounded-xl px-4 py-3 text-heading focus:outline-none focus:border-logo-yellow transition-all font-bold placeholder:text-heading/20 min-h-[60px]"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-black text-subtle uppercase tracking-widest block mb-2">
                                        Durée <span className="text-logo-yellow">{newDuration} min</span>
                                    </label>
                                    <input
                                        type="range" min={5} max={120} step={5} value={newDuration}
                                        onChange={(e) => setNewDuration(parseInt(e.target.value))}
                                        className="w-full accent-logo-yellow"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-black text-subtle uppercase tracking-widest block mb-2">Type de Quiz</label>
                                    <div className="flex gap-3 mb-5">
                                        <button
                                            onClick={() => { setNewQuizType('COURSE'); setNewAssignType('course'); }}
                                            className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase border transition-all ${newQuizType === 'COURSE'
                                                ? 'bg-logo-blue/10 border-logo-blue text-logo-blue'
                                                : 'bg-card border-divider text-subtle'
                                                }`}
                                        >
                                            <BookOpen size={14} className="inline mr-2" /> Quiz de Cours
                                        </button>
                                        <button
                                            onClick={() => { setNewQuizType('GENERAL'); setNewAssignType('group'); setNewCourseId(null); }}
                                            className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase border transition-all ${newQuizType === 'GENERAL'
                                                ? 'bg-logo-yellow/10 border-logo-yellow text-logo-yellow'
                                                : 'bg-card border-divider text-subtle'
                                                }`}
                                        >
                                            <FileText size={14} className="inline mr-2" /> Examen Général
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-black text-subtle uppercase tracking-widest block mb-2">
                                        {newQuizType === 'GENERAL' ? 'Assigner au Groupe' : 'Assigner à'}
                                    </label>
                                    {newQuizType === 'COURSE' && (
                                        <div className="flex gap-3 mb-3">
                                            <button
                                                onClick={() => setNewAssignType('group')}
                                                className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase border transition-all ${newAssignType === 'group'
                                                    ? 'bg-logo-blue/10 border-logo-blue text-logo-blue'
                                                    : 'bg-card border-divider text-subtle'
                                                    }`}
                                            >
                                                <Users size={14} className="inline mr-2" /> Groupe
                                            </button>
                                            <button
                                                onClick={() => setNewAssignType('course')}
                                                className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase border transition-all ${newAssignType === 'course'
                                                    ? 'bg-logo-yellow/10 border-logo-yellow text-logo-yellow'
                                                    : 'bg-card border-divider text-subtle'
                                                    }`}
                                            >
                                                <BookOpen size={14} className="inline mr-2" /> Cours
                                            </button>
                                        </div>
                                    )}
                                    {(newQuizType === 'GENERAL' || newAssignType === 'group') ? (
                                        <select
                                            value={newGroupId || ''} onChange={(e) => setNewGroupId(e.target.value ? parseInt(e.target.value) : null)}
                                            className="w-full bg-card border border-divider rounded-xl px-4 py-3 text-heading focus:outline-none focus:border-logo-yellow transition-all font-bold appearance-none"
                                        >
                                            <option value="" className="text-white">Sélectionner un groupe...</option>
                                            {options.groups.map(g => (
                                                <option key={g.id} value={g.id} className="text-white">{g.levelName} — {g.name}</option>
                                            ))}
                                        </select>
                                    ) : (
                                        <select
                                            value={newCourseId || ''} onChange={(e) => setNewCourseId(e.target.value ? parseInt(e.target.value) : null)}
                                            className="w-full bg-card border border-divider rounded-xl px-4 py-3 text-heading focus:outline-none focus:border-logo-yellow transition-all font-bold appearance-none"
                                        >
                                            <option value="" className="text-white">Sélectionner un cours...</option>
                                            {options.courses.map(c => (
                                                <option key={c.id} value={c.id} className="text-white">{c.title}</option>
                                            ))}
                                        </select>
                                    )}
                                </div>
                                <div className="flex gap-4 pt-4">
                                    <button onClick={() => setIsCreating(false)} className="flex-1 px-6 py-4 rounded-xl font-black bg-card text-body hover:text-heading transition-all uppercase text-xs">
                                        Annuler
                                    </button>
                                    <button onClick={handleCreateQuiz} className="flex-1 px-6 py-4 rounded-xl font-black bg-logo-yellow text-black hover:bg-logo-yellow/90 transition-all uppercase text-xs">
                                        Créer
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
            {/* AI Generation Modal */}
            <AnimatePresence>
                {showAiModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                        onClick={() => !aiLoading && setShowAiModal(false)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-xl bg-card border border-purple-500/20 rounded-[2.5rem] p-8 md:p-10 shadow-2xl relative overflow-hidden"
                        >
                            {/* Decorative background glow */}
                            <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/20 blur-[100px] rounded-full pointer-events-none" />

                            <div className="flex items-center justify-between mb-8 relative z-10">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center">
                                        <Bot size={24} className="text-purple-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-black text-heading">Générateur IA</h3>
                                        <p className="text-subtle text-xs font-bold uppercase tracking-widest mt-1">Créez votre quiz en un clic</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setShowAiModal(false)}
                                    disabled={aiLoading}
                                    className="p-2 rounded-xl bg-elevated text-subtle hover:text-heading transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="space-y-6 relative z-10">
                                {/* File Upload Area */}
                                <div className="group relative">
                                    <input
                                        type="file"
                                        id="ai-pdf-upload"
                                        accept=".pdf"
                                        onChange={(e) => setAiFile(e.target.files?.[0] || null)}
                                        className="hidden"
                                        disabled={aiLoading}
                                    />
                                    <label
                                        htmlFor="ai-pdf-upload"
                                        className={`flex flex-col items-center justify-center w-full p-8 border-2 border-dashed rounded-3xl transition-all cursor-pointer ${
                                            aiFile
                                                ? 'border-purple-500 bg-purple-500/5'
                                                : 'border-divider-soft hover:border-purple-500/50 bg-elevated'
                                        }`}
                                    >
                                        <FileText size={32} className={aiFile ? 'text-purple-400 mb-3' : 'text-subtle mb-3 group-hover:text-purple-400 transition-colors'} />
                                        <span className="text-sm font-bold text-heading">
                                            {aiFile ? aiFile.name : 'Cliquez pour importer un PDF'}
                                        </span>
                                        <span className="text-[10px] text-subtle font-black uppercase tracking-widest mt-1">
                                            {aiFile ? 'PDF Sélectionné' : 'Sera analysé par l\'IA'}
                                        </span>
                                    </label>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    {/* QCM Count */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-subtle">
                                            Questions QCM
                                        </label>
                                        <select
                                            value={aiQcmCount}
                                            onChange={(e) => setAiQcmCount(Number(e.target.value))}
                                            className="w-full bg-elevated border border-divider-soft rounded-2xl px-4 py-3 text-heading font-bold outline-none focus:border-purple-500/50 transition-all appearance-none"
                                            disabled={aiLoading}
                                        >
                                            {[0, 5, 10, 15, 20].map(n => (
                                                <option key={n} value={n}>{n} {n === 0 ? 'QCM' : 'QCM'}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Open-Ended Count */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-subtle">
                                            Questions Ouvertes
                                        </label>
                                        <select
                                            value={aiOpenCount}
                                            onChange={(e) => setAiOpenCount(Number(e.target.value))}
                                            className="w-full bg-elevated border border-divider-soft rounded-2xl px-4 py-3 text-heading font-bold outline-none focus:border-purple-500/50 transition-all appearance-none"
                                            disabled={aiLoading}
                                        >
                                            {[0, 2, 5, 10].map(n => (
                                                <option key={n} value={n}>{n} {n === 1 ? 'Ouverte' : 'Ouvertes'}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {/* Language */}
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-subtle">
                                        Langue
                                    </label>
                                    <div className="flex gap-2">
                                        {[
                                            { id: 'fr', label: 'Français' },
                                            { id: 'en', label: 'English' }
                                        ].map(lang => (
                                            <button
                                                key={lang.id}
                                                onClick={() => setAiLang(lang.id)}
                                                disabled={aiLoading}
                                                className={`flex-1 py-3 rounded-2xl font-bold text-sm transition-all border ${
                                                    aiLang === lang.id
                                                        ? 'bg-purple-500 text-white border-purple-500 shadow-lg shadow-purple-500/20'
                                                        : 'bg-elevated text-subtle border-divider-soft hover:text-heading hover:border-purple-500/50'
                                                }`}
                                            >
                                                {lang.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 pt-6 border-t border-divider-soft flex justify-end gap-3 relative z-10">
                                <button
                                    onClick={() => setShowAiModal(false)}
                                    disabled={aiLoading}
                                    className="px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest text-subtle hover:bg-elevated transition-colors"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={handleAiGenerate}
                                    disabled={!aiFile || aiLoading || (aiQcmCount === 0 && aiOpenCount === 0)}
                                    className="px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest bg-purple-500 text-white hover:bg-purple-400 transition-colors shadow-lg shadow-purple-500/20 flex items-center gap-2 disabled:opacity-50 disabled:pointer-events-none"
                                >
                                    {aiLoading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                                    {aiLoading ? 'Génération...' : 'Magie IA'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default TrainerQuizManagement;
