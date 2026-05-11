import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Hourglass,
    CheckCircle2,
    Loader2,
    MessageSquare,
    ArrowRight,
    Download,
    Star,
    User,
    Send,
    X
} from 'lucide-react';
import { testService } from '../../../services/testService';
import { getImageUrl } from '../../../lib/utils';
import { toast } from 'react-hot-toast';

interface PendingAttempt {
    id: number;
    score: number;
    status: string;
    pdfUrl?: string;
    language: string;
    createdAt: string; // Placement test doesn't have completedAt, but it has createdAt in some tables? Wait, LanguageTestResult doesn't have createdAt, but it might not be needed. Let's use `id` or omit date.
    answers: string | Record<string, any>; // answers is stringified JSON
    user: { id: number; fullName: string; email: string };
    test?: {
        id: number;
        title: string;
        language: string;
        questions: Array<{
            id: number;
            questionText: string;
            questionType: string;
            options: string[];
            correctOption: number;
        }>;
    };
}

const AdminPendingReviews: React.FC = () => {
    const [attempts, setAttempts] = useState<PendingAttempt[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedAttempt, setSelectedAttempt] = useState<PendingAttempt | null>(null);
    const [openEndedScores, setOpenEndedScores] = useState<Record<number, number>>({});
    const [reviewerComments, setReviewerComments] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const fetchPending = useCallback(async () => {
        try {
            setLoading(true);
            const res = await testService.getPendingReviews();
            setAttempts(res.data || []);
        } catch {
            toast.error('Erreur lors du chargement des corrections');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchPending();
    }, [fetchPending]);

    const openReview = (attempt: PendingAttempt) => {
        setSelectedAttempt(attempt);
        setOpenEndedScores({});
        setReviewerComments('');
    };

    const getOpenEndedQuestions = (attempt: PendingAttempt) => {
        return attempt.test?.questions.filter(q => q.questionType === 'OPEN_ENDED') || [];
    };

    const getQcmQuestions = (attempt: PendingAttempt) => {
        return attempt.test?.questions.filter(q => q.questionType === 'QCM') || [];
    };

    const handleSubmitReview = async () => {
        if (!selectedAttempt) return;

        const openEnded = getOpenEndedQuestions(selectedAttempt);
        const unscored = openEnded.filter(q => openEndedScores[q.id] === undefined);

        if (unscored.length > 0) {
            toast.error(`Veuillez noter toutes les ${openEnded.length} questions ouvertes`);
            return;
        }

        // Calculate final score
        const openEndedTotal = Object.values(openEndedScores).reduce((sum, s) => sum + s, 0);
        
        // Placement tests require an assigned level
        const finalScore = (selectedAttempt.score || 0) + openEndedTotal;

        try {
            setSubmitting(true);
            await testService.reviewTest(selectedAttempt.id, {
                openEndedScores,
                reviewerComments,
                finalScore,
                assignedLevel: 'A1', // Admin will choose this in UI, but we need to add a dropdown for assignedLevel!
            });
            toast.success('Correction soumise avec succès !');
            setSelectedAttempt(null);
            fetchPending();
        } catch {
            toast.error('Erreur lors de la soumission');
        } finally {
            setSubmitting(false);
        }
    };

    const [assignedLevel, setAssignedLevel] = useState('A1');

    if (selectedAttempt && selectedAttempt.test) {
        const openEnded = getOpenEndedQuestions(selectedAttempt);
        const qcm = getQcmQuestions(selectedAttempt);
        const parsedAnswers = typeof selectedAttempt.answers === 'string' ? JSON.parse(selectedAttempt.answers) : (selectedAttempt.answers || {});

        return (
            <div className="space-y-8 pb-20">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <button
                            onClick={() => setSelectedAttempt(null)}
                            className="text-subtle text-xs font-black uppercase tracking-widest hover:text-heading transition-colors mb-3 block"
                        >
                            ← Retour aux corrections
                        </button>
                        <h2 className="text-3xl font-black text-heading">{selectedAttempt.test.title}</h2>
                        <div className="flex items-center gap-3 mt-2">
                            <div className="flex items-center gap-2 text-body text-sm">
                                <User size={14} />
                                <span className="font-bold">{selectedAttempt.user.fullName}</span>
                            </div>
                        </div>
                    </div>
                    {selectedAttempt.pdfUrl && (
                        <a
                            href={getImageUrl(selectedAttempt.pdfUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-6 py-3 rounded-2xl bg-card border border-divider text-body font-bold text-xs uppercase tracking-widest hover:text-heading hover:border-logo-blue transition-all flex items-center gap-2"
                        >
                            <Download size={14} />
                            Télécharger PDF
                        </a>
                    )}
                </div>

                {/* QCM Summary */}
                <div className="p-6 rounded-[2rem] bg-emerald-500/5 border border-emerald-500/15">
                    <div className="flex items-center gap-3 mb-4">
                        <CheckCircle2 size={18} className="text-emerald-500" />
                        <h3 className="text-lg font-black text-heading">QCM — Corrigé automatiquement</h3>
                        <span className="ml-auto px-4 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-black">
                            {selectedAttempt.score} / {qcm.length} correct{selectedAttempt.score > 1 ? 'es' : 'e'}
                        </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {qcm.map((q, i) => {
                            const studentAnswer = parsedAnswers[q.id];
                            const isCorrect = studentAnswer === q.correctOption;
                            return (
                                <div key={q.id} className={`p-4 rounded-2xl border ${isCorrect ? 'bg-emerald-500/5 border-emerald-500/15' : 'bg-red-500/5 border-red-500/15'}`}>
                                    <p className="text-xs font-bold text-subtle mb-1">Q{i + 1}</p>
                                    <p className="text-sm font-bold text-heading mb-2 line-clamp-2">{q.questionText}</p>
                                    <div className="flex items-center gap-2">
                                        <span className={`text-[10px] font-black uppercase ${isCorrect ? 'text-emerald-400' : 'text-red-400'}`}>
                                            {isCorrect ? '✓ Correct' : `✗ Réponse: ${q.options[studentAnswer] || 'N/A'}`}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Open-Ended Questions to Grade */}
                <div className="space-y-6">
                    <div className="flex items-center gap-3">
                        <MessageSquare size={18} className="text-purple-400" />
                        <h3 className="text-lg font-black text-heading">Questions Ouvertes — À corriger</h3>
                        <span className="ml-auto px-4 py-1 rounded-full bg-purple-500/15 text-purple-400 text-xs font-black">
                            {openEnded.length} question{openEnded.length > 1 ? 's' : ''}
                        </span>
                    </div>

                    {openEnded.map((q, i) => {
                        const studentAnswer = parsedAnswers[q.id];
                        return (
                            <motion.div
                                key={q.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="p-8 rounded-[2rem] bg-card border border-divider space-y-5"
                            >
                                <div className="flex items-start justify-between">
                                    <div>
                                        <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Question Ouverte {i + 1}</span>
                                        <h4 className="text-xl font-black text-heading mt-2">{q.questionText}</h4>
                                    </div>
                                </div>

                                {/* Student Answer */}
                                <div className="p-5 rounded-2xl bg-elevated border border-divider-soft">
                                    <p className="text-[10px] font-black text-subtle uppercase tracking-widest mb-2">Réponse de l'étudiant</p>
                                    <p className="text-body font-medium whitespace-pre-wrap leading-relaxed">
                                        {typeof studentAnswer === 'string' ? studentAnswer : <span className="text-subtle italic">Aucune réponse fournie</span>}
                                    </p>
                                </div>

                                {/* Score Input */}
                                <div className="flex items-center gap-6">
                                    <div className="flex items-center gap-3">
                                        <Star size={16} className="text-logo-yellow" />
                                        <span className="text-sm font-bold text-heading">Note :</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {[0, 0.25, 0.5, 0.75, 1].map(score => (
                                            <button
                                                key={score}
                                                onClick={() => setOpenEndedScores(prev => ({ ...prev, [q.id]: score }))}
                                                className={`px-4 py-2 rounded-xl font-black text-sm transition-all ${
                                                    openEndedScores[q.id] === score
                                                        ? 'bg-logo-blue text-heading shadow-lg shadow-logo-blue/20'
                                                        : 'bg-elevated text-subtle hover:text-heading hover:bg-card border border-divider-soft'
                                                }`}
                                            >
                                                {score}
                                            </button>
                                        ))}
                                        <span className="text-subtle text-xs font-bold ml-2">/ 1</span>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Comments & Submit */}
                <div className="p-8 rounded-[2rem] bg-card border border-divider space-y-6">
                    <h4 className="text-lg font-black text-heading mt-6">Niveau Attribué</h4>
                    <select
                        value={assignedLevel}
                        onChange={(e) => setAssignedLevel(e.target.value)}
                        className="w-full p-4 rounded-2xl border-2 border-divider-soft bg-elevated text-heading font-medium focus:border-logo-blue focus:outline-none transition-colors mb-6"
                    >
                        <option value="A1">A1</option>
                        <option value="A2">A2</option>
                        <option value="B1">B1</option>
                        <option value="B2">B2</option>
                        <option value="C1">C1</option>
                        <option value="C2">C2</option>
                    </select>

                    <h4 className="text-lg font-black text-heading">Commentaires du correcteur</h4>
                    <textarea
                        value={reviewerComments}
                        onChange={(e) => setReviewerComments(e.target.value)}
                        placeholder="Ajoutez vos commentaires généraux sur la copie de l'étudiant..."
                        rows={4}
                        className="w-full p-5 rounded-2xl border-2 border-divider-soft bg-elevated text-heading font-medium resize-none focus:border-logo-blue focus:outline-none transition-colors placeholder:text-subtle/50"
                    />

                    <div className="flex items-center justify-between">
                        <div className="text-sm text-subtle font-bold">
                            Score total estimé: <span className="text-heading text-lg font-black ml-2">
                                {(selectedAttempt.score || 0) + Object.values(openEndedScores).reduce((s, v) => s + v, 0)} / {qcm.length + openEnded.length}
                            </span>
                        </div>
                        <button
                            onClick={handleSubmitReview}
                            disabled={submitting}
                            className="px-10 py-4 rounded-2xl bg-emerald-500 text-heading font-black uppercase text-xs shadow-xl shadow-emerald-500/20 hover:scale-105 transition-all flex items-center gap-2 disabled:opacity-50"
                        >
                            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                                <>
                                    <Send size={14} />
                                    Valider la Correction
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // --- LIST VIEW ---
    return (
        <div className="space-y-8 pb-20">
            <div>
                <h2 className="text-4xl font-black text-heading mb-2">Corrections en Attente ✏️</h2>
                <p className="text-body font-medium">Corrigez les questions ouvertes et attribuez une note finale aux examens de vos étudiants.</p>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-24">
                    <Loader2 className="w-10 h-10 text-logo-blue animate-spin" />
                </div>
            ) : attempts.length === 0 ? (
                <div className="p-16 text-center border-2 border-dashed border-divider-soft rounded-[3rem]">
                    <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-emerald-500 opacity-30" />
                    <h3 className="text-2xl font-black text-heading mb-2">Tout est corrigé !</h3>
                    <p className="text-subtle font-medium max-w-sm mx-auto">
                        Aucun examen en attente de correction. Les nouvelles soumissions apparaîtront ici.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {attempts.map((attempt) => {
                        const openEndedCount = attempt.test?.questions.filter(q => q.questionType === 'OPEN_ENDED').length || 0;
                        const qcmCount = attempt.test?.questions.filter(q => q.questionType === 'QCM').length || 0;

                        return (
                            <motion.div
                                key={attempt.id}
                                whileHover={{ scale: 1.005, y: -1 }}
                                className="group p-6 rounded-[2rem] bg-card border border-divider hover:border-amber-500/30 transition-all cursor-pointer"
                                onClick={() => openReview(attempt)}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-5">
                                        <div className="w-14 h-14 rounded-2xl bg-amber-500/15 flex items-center justify-center">
                                            <Hourglass size={22} className="text-amber-400" />
                                        </div>
                                        <div>
                                            <h4 className="text-lg font-black text-heading group-hover:text-amber-400 transition-colors">
                                                {attempt.test?.title || `Test de niveau ${attempt.language}`}
                                            </h4>
                                            <div className="flex items-center gap-3 mt-1">
                                                <span className="flex items-center gap-1 text-subtle text-xs font-bold">
                                                    <User size={12} />
                                                    {attempt.user.fullName}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <div className="text-right hidden md:block">
                                            <div className="flex items-center gap-2">
                                                <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-black">
                                                    {qcmCount} QCM
                                                </span>
                                                <span className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 text-[10px] font-black">
                                                    {openEndedCount} Ouvertes
                                                </span>
                                            </div>
                                            <p className="text-subtle text-[10px] font-bold mt-1">
                                                Score QCM: {attempt.score}/{qcmCount}
                                            </p>
                                        </div>
                                        <ArrowRight size={18} className="text-subtle group-hover:text-amber-400 transition-colors" />
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default AdminPendingReviews;
