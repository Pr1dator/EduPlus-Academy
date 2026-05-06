import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowRight,
    Loader2,
    CheckCircle2,
    Hourglass,
    MessageSquare,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { testService } from '../../services/testService';
import { isLanguageCategory, packNameToLanguageCode } from '../../lib/utils';
import { toast } from 'react-hot-toast';

interface LanguageTestProps {
    initialLanguage?: 'FRENCH' | 'ENGLISH' | 'ITALIAN' | 'SPANISH' | 'GERMAN';
    allowedLanguages?: ('FRENCH' | 'ENGLISH' | 'ITALIAN' | 'SPANISH' | 'GERMAN')[];
    onComplete?: (result: any) => void;
}

const LanguageTest: React.FC<LanguageTestProps> = ({ initialLanguage, allowedLanguages, onComplete }) => {
    const { user, refreshUser } = useAuth();
    const [status, setStatus] = useState<'LOADING' | 'DASHBOARD' | 'SELECT' | 'TEST' | 'RESULT'>('LOADING');
    const [availability, setAvailability] = useState<Record<string, boolean>>({});
    const [test, setTest] = useState<any>(null);
    const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
    const [answers, setAnswers] = useState<Record<number, number | string>>({});
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState<any>(null);

    // Self-populate allowedLanguages if not provided via props (e.g. direct route access)
    const effectiveAllowedLanguages = useMemo(() => {
        if (allowedLanguages) return allowedLanguages;
        if (!user?.subscriptions) return undefined;

        return user.subscriptions
            .filter((sub: any) => isLanguageCategory(sub.pack?.category))
            .map((sub: any) => packNameToLanguageCode(sub.pack?.name || ''))
            .filter((lang): lang is ('FRENCH' | 'ENGLISH' | 'ITALIAN' | 'SPANISH' | 'GERMAN') => lang !== null);
    }, [allowedLanguages, user?.subscriptions]);

    useEffect(() => {
        if (initialLanguage) {
            startTest(initialLanguage);
        } else if (user?.testResults && user.testResults.length > 0) {
            setStatus('DASHBOARD');
            fetchAvailability();
        } else {
            fetchAvailability();
        }
    }, [initialLanguage, user]);

    const fetchAvailability = async () => {
        try {
            const res = await testService.getAvailability();
            setAvailability(res.data);
            setStatus(current => current === 'LOADING' ? 'SELECT' : current);
        } catch (error) {
            console.error('Failed to fetch availability:', error);
            setStatus(current => current === 'LOADING' ? 'SELECT' : current);
        }
    };

    const startTest = async (lang: 'FRENCH' | 'ENGLISH' | 'ITALIAN' | 'SPANISH' | 'GERMAN') => {
        const langMap: Record<string, string> = {
            'FRENCH': 'le Français',
            'ENGLISH': "l'Anglais",
            'ITALIAN': "l'Italien",
            'SPANISH': "l'Espagnol",
            'GERMAN': "l'Allemand"
        };
        try {
            setStatus('LOADING');
            const res = await testService.getActiveTest(lang);
            if (res.data) {
                if (!res.data.questions || res.data.questions.length === 0) {
                    toast.error(`Le test pour ${langMap[lang]} a été publié mais il ne contient aucune question. Contactez un administrateur.`);
                    setStatus('SELECT');
                    return;
                }
                setTest(res.data);
                setStatus('TEST');
            } else {
                toast.error(`Aucun test disponible pour ${langMap[lang]}.`);
                if (onComplete) {
                    onComplete(null);
                } else {
                    setStatus('SELECT');
                }
            }
        } catch (error) {
            console.error('Failed to start test:', error);
            if (onComplete) onComplete(null);
            else setStatus('SELECT');
        }
    };

    const handleAnswerSelect = (optionIdx: number) => {
        const questionId = test.questions[currentQuestionIdx].id;
        setAnswers({ ...answers, [questionId]: optionIdx });
    };

    const handleOpenEndedAnswer = (text: string) => {
        const questionId = test.questions[currentQuestionIdx].id;
        setAnswers({ ...answers, [questionId]: text });
    };

    const nextQuestion = () => {
        if (currentQuestionIdx < test.questions.length - 1) {
            setCurrentQuestionIdx(currentQuestionIdx + 1);
        }
    };

    const prevQuestion = () => {
        if (currentQuestionIdx > 0) {
            setCurrentQuestionIdx(currentQuestionIdx - 1);
        }
    };

    const handleSubmitTest = async () => {
        try {
            setSubmitting(true);
            const res = await testService.submitTest({
                testId: test.id,
                answers: answers
            });
            const resultWithLang = { ...res.data, language: test.language };
            setResult(resultWithLang);
            await refreshUser();
            setStatus('RESULT');
            toast.success("Test soumis avec succès !");
        } catch (error) {
            console.error('Submission failed:', error);
            toast.error("Erreur lors de la soumission du test");
        } finally {
            setSubmitting(false);
        }
    };

    if (status === 'LOADING') {
        return (
            <div className="min-h-screen bg-riot-obsidian flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-logo-blue animate-spin" />
            </div>
        );
    }

    if (status === 'DASHBOARD') {
        return (
            <div className="min-h-screen bg-riot-obsidian p-6 md:p-12">
                <div className="max-w-6xl mx-auto space-y-12">
                    <div className="space-y-4">
                        <h2 className="text-4xl md:text-5xl font-black text-heading tracking-tighter">Mes Résultats <span className="text-logo-blue">de Niveau</span></h2>
                        <p className="text-body font-medium text-lg max-w-2xl">
                            Voici le récapitulatif de vos tests de placement. Vos cours sont débloqués en fonction de ces niveaux.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {(effectiveAllowedLanguages || []).map(lang => {
                            const result = user?.testResults?.find((r: any) => r.language === lang);
                            const isAvailable = availability[lang];
                            const langNames: Record<string, string> = {
                                'FRENCH': 'Français', 'ENGLISH': 'Anglais', 'ITALIAN': 'Italien', 'SPANISH': 'Espagnol', 'GERMAN': 'Allemand'
                            };

                            return (
                                <div key={lang} className="p-8 rounded-[2.5rem] bg-white/[0.03] border border-divider flex flex-col justify-between min-h-[250px] relative overflow-hidden group">
                                    <div className="relative z-10 space-y-6">
                                        <div className="flex justify-between items-start">
                                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl ${result ? 'bg-logo-blue text-heading shadow-lg shadow-logo-blue/20' : 'bg-card text-subtle'}`}>
                                                {lang.substring(0, 2)}
                                            </div>
                                            {result && (
                                                <div className={`px-4 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest ${
                                                    result.status === 'PENDING_REVIEW'
                                                        ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                                                        : 'bg-green-500/10 border-green-500/20 text-green-400'
                                                }`}>
                                                    {result.status === 'PENDING_REVIEW' ? 'En Correction' : 'Complété'}
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-black text-heading">{langNames[lang]}</h3>
                                            {result ? (
                                                result.status === 'PENDING_REVIEW' ? (
                                                    <div className="mt-2 space-y-1">
                                                        <div className="flex items-center gap-2">
                                                            <Hourglass size={14} className="text-amber-400" />
                                                            <p className="text-amber-400 font-bold uppercase text-[11px] tracking-widest">En attente de correction</p>
                                                        </div>
                                                        <p className="text-subtle text-xs font-medium">Score QCM: {result.score} pts</p>
                                                    </div>
                                                ) : (
                                                    <div className="mt-2 space-y-1">
                                                        <p className="text-body font-bold uppercase text-[11px] tracking-widest">Niveau Assigné</p>
                                                        <p className="text-3xl font-black text-logo-blue">{result.assignedLevel}</p>
                                                        <p className="text-subtle text-xs font-medium">Score: {result.score} pts</p>
                                                    </div>
                                                )
                                            ) : (
                                                <p className="text-subtle font-medium mt-2">Test non effectué</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="mt-8 relative z-10">
                                        {result ? (
                                            <div className="w-full py-4 bg-card text-subtle rounded-2xl font-black text-xs text-center uppercase tracking-widest flex items-center justify-center gap-2">
                                                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                                Score Validé
                                            </div>
                                        ) : isAvailable ? (
                                            <button
                                                onClick={() => startTest(lang as any)}
                                                className="w-full py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 bg-logo-blue text-heading hover:scale-105 shadow-xl shadow-logo-blue/20"
                                            >
                                                Commencer le test
                                                <ArrowRight className="w-4 h-4" />
                                            </button>
                                        ) : (
                                            <div className="w-full py-4 bg-card text-slate-600 rounded-2xl font-black text-sm text-center">
                                                Indisponible
                                            </div>
                                        )}
                                    </div>
                                    <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-logo-blue/5 rounded-full blur-3xl group-hover:bg-logo-blue/10 transition-all" />
                                </div>
                            );
                        })}
                    </div>

                    {!onComplete && (
                        <div className="mt-40 flex justify-center pb-12">
                            <button
                                onClick={() => window.location.href = '/student-dashboard'}
                                className="px-12 py-5 rounded-xl bg-logo-blue text-heading lg:text-lg font-bold text-base shadow-lg shadow-logo-blue/30 flex items-center gap-2 group hover:scale-105 transition-all"
                            >
                                Accéder au Dashboard
                                <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    )}

                    {/* Removed bottom button to see other tests */}
                </div>
            </div>
        );
    }

    if (status === 'SELECT') {
        return (
            <div className="min-h-screen bg-riot-obsidian flex flex-col items-center justify-center p-6 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-4xl w-full space-y-12"
                >
                    <div className="space-y-4">
                        <h1 className="text-5xl md:text-7xl font-black text-heading uppercase tracking-tighter italic">Choisissez une Langue</h1>
                        <p className="text-body font-medium max-w-lg mx-auto leading-relaxed">
                            Évaluez vos compétences pour déterminer votre groupe d'apprentissage.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[
                            { id: 'FRENCH', label: 'Français', sub: 'Évaluation Initial', icon: 'FR' },
                            { id: 'ENGLISH', label: 'Anglais', sub: 'Placement Test', icon: 'EN' },
                            { id: 'ITALIAN', label: 'Italien', sub: 'Placement Test', icon: 'IT' },
                            { id: 'SPANISH', label: 'Espagnol', sub: 'Placement Test', icon: 'ES' },
                            { id: 'GERMAN', label: 'Allemand', sub: 'Placement Test', icon: 'DE' }
                        ]
                            .filter(lang => {
                                if (!effectiveAllowedLanguages || effectiveAllowedLanguages.length === 0) return true;
                                return effectiveAllowedLanguages.includes(lang.id as any);
                            })
                            .map((lang) => (
                                <motion.button
                                    key={lang.id}
                                    whileHover={{ scale: 1.02, y: -5 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => availability[lang.id] && startTest(lang.id as any)}
                                    className={`relative p-10 rounded-[3rem] border-2 text-left transition-all overflow-hidden ${availability[lang.id]
                                        ? 'bg-card border-divider hover:border-logo-blue/50 group'
                                        : 'bg-white/[0.02] border-divider-soft opacity-60 cursor-not-allowed'
                                        }`}
                                >
                                    <div className="flex justify-between items-start mb-12">
                                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black ${availability[lang.id] ? 'bg-logo-blue/20 text-logo-blue' : 'bg-card text-slate-700'
                                            }`}>
                                            {lang.icon}
                                        </div>
                                        <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${availability[lang.id]
                                            ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                                            : 'bg-riot-red/10 text-riot-red border border-riot-red/20'
                                            }`}>
                                            {availability[lang.id] ? '• Disponible' : '• Indisponible'}
                                        </span>
                                    </div>
                                    <div className="space-y-2 relative z-10">
                                        <h3 className="text-3xl font-black text-heading italic group-hover:text-logo-blue transition-colors">{lang.label}</h3>
                                        <p className="text-subtle text-xs font-black uppercase tracking-widest">{lang.sub}</p>
                                    </div>

                                    {availability[lang.id] && (
                                        <ArrowRight className="absolute bottom-10 right-10 w-8 h-8 text-logo-blue opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                                    )}
                                </motion.button>
                            ))}
                    </div>

                    {!onComplete && (
                        <button
                            onClick={() => window.location.href = '/student-dashboard'}
                            className="text-subtle font-black uppercase text-xs tracking-[0.3em] hover:text-heading transition-colors"
                        >
                            Retour au Dashboard
                        </button>
                    )}
                    <button
                        onClick={fetchAvailability}
                        className="block mx-auto text-[9px] font-black text-slate-700 uppercase tracking-widest hover:text-body transition-colors"
                    >
                        Rafraîchir les disponibilités
                    </button>
                </motion.div>
            </div>
        );
    }

    if (status === 'TEST') {
        const currentQuestion = test.questions[currentQuestionIdx];
        const isLastQuestion = currentQuestionIdx === test.questions.length - 1;
        const progress = ((currentQuestionIdx + 1) / test.questions.length) * 100;

        return (
            <div className="min-h-screen bg-riot-obsidian flex flex-col p-6 lg:p-12 relative overflow-hidden">
                <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col">
                    <div className="flex justify-between items-center mb-12">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-logo-blue/20 flex items-center justify-center text-logo-blue font-black">
                                {test.language === 'FRENCH' ? 'FR' :
                                    test.language === 'ENGLISH' ? 'EN' :
                                        test.language === 'ITALIAN' ? 'IT' :
                                            test.language === 'SPANISH' ? 'ES' :
                                                test.language === 'GERMAN' ? 'DE' : '??'}
                            </div>
                            <div>
                                <h2 className="text-xl font-black text-heading uppercase tracking-tighter">{test.title}</h2>
                                <p className="text-[10px] text-subtle font-black uppercase tracking-widest leading-none">
                                    Question {currentQuestionIdx + 1} sur {test.questions.length}
                                </p>
                            </div>
                        </div>
                        <div className="w-48 h-2 bg-elevated rounded-full overflow-hidden">
                            <motion.div
                                className="h-full bg-logo-blue"
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                            />
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentQuestion.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="bg-white/[0.03] border border-divider rounded-[3rem] p-10 md:p-16 flex-1 flex flex-col justify-center"
                        >
                            <h3 className="text-3xl md:text-4xl font-black text-heading mb-12 leading-tight">
                                {currentQuestion.questionText}
                            </h3>

                            {currentQuestion.questionType === 'OPEN_ENDED' ? (
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2 mb-3">
                                        <MessageSquare size={16} className="text-purple-400" />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-purple-400">Réponse libre</span>
                                    </div>
                                    <textarea
                                        value={typeof answers[currentQuestion.id] === 'string' ? (answers[currentQuestion.id] as string) : ''}
                                        onChange={(e) => handleOpenEndedAnswer(e.target.value)}
                                        placeholder="Rédigez votre réponse ici..."
                                        rows={8}
                                        className="w-full p-6 rounded-3xl border-2 border-divider-soft bg-card text-heading font-medium text-base resize-none focus:border-logo-blue focus:outline-none transition-colors placeholder:text-subtle/50"
                                        style={{ minHeight: '180px' }}
                                    />
                                    <p className="text-[10px] text-subtle font-bold text-right">
                                        {typeof answers[currentQuestion.id] === 'string' ? (answers[currentQuestion.id] as string).length : 0} caractères
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {currentQuestion.options.map((option: string, idx: number) => (
                                        <button
                                            key={idx}
                                            onClick={() => handleAnswerSelect(idx)}
                                            className={`p-6 rounded-3xl border-2 text-left transition-all duration-300 group ${answers[currentQuestion.id] === idx
                                                ? 'bg-logo-blue/20 border-logo-blue text-heading shadow-xl shadow-logo-blue/20'
                                                : 'bg-card border-divider-soft text-body hover:border-divider hover:text-heading'
                                                }`}
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black transition-colors ${answers[currentQuestion.id] === idx ? 'bg-logo-blue text-heading' : 'bg-card text-subtle group-hover:bg-elevated'
                                                    }`}>
                                                    {String.fromCharCode(65 + idx)}
                                                </div>
                                                <span className="font-bold text-lg">{option}</span>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>

                    <div className="flex justify-between items-center mt-12 mb-8">
                        <button
                            onClick={prevQuestion}
                            disabled={currentQuestionIdx === 0}
                            className="px-8 py-4 rounded-2xl bg-card text-body font-black uppercase text-xs border border-divider-soft hover:bg-elevated hover:text-heading transition-all disabled:opacity-0"
                        >
                            Précédent
                        </button>

                        <div className="flex gap-4">
                            {isLastQuestion ? (
                                <button
                                    onClick={handleSubmitTest}
                                    disabled={submitting || answers[currentQuestion.id] === undefined}
                                    className="px-12 py-4 rounded-2xl bg-emerald-500 text-heading font-black uppercase text-xs shadow-xl shadow-emerald-500/20 hover:scale-105 transition-all flex items-center gap-2 disabled:opacity-50"
                                >
                                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Terminer le Test"}
                                </button>
                            ) : (
                                <button
                                    onClick={nextQuestion}
                                    disabled={answers[currentQuestion.id] === undefined}
                                    className="px-12 py-4 rounded-2xl bg-logo-blue text-heading font-black uppercase text-xs shadow-xl shadow-logo-blue/30 hover:scale-105 transition-all flex items-center gap-2 disabled:opacity-50"
                                >
                                    Suivant
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (status === 'RESULT') {
        const isPending = result?.reviewStatus === 'PENDING_REVIEW';

        return (
            <div className="min-h-screen bg-riot-obsidian flex flex-col items-center justify-center p-6 text-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="max-w-2xl w-full bg-white/[0.03] border border-divider rounded-[3rem] p-12 md:p-20 space-y-10 shadow-2xl backdrop-blur-md"
                >
                    <div className={`w-32 h-32 rounded-full border-4 flex items-center justify-center mx-auto mb-6 p-2 ${
                        isPending ? 'border-amber-500/30' : 'border-emerald-500/30'
                    }`}>
                        <div className={`w-full h-full rounded-full flex flex-col items-center justify-center shadow-2xl ${
                            isPending ? 'bg-amber-500 shadow-amber-500/50' : 'bg-emerald-500 shadow-emerald-500/50'
                        }`}>
                            {isPending ? (
                                <>
                                    <Hourglass className="w-8 h-8 text-heading mb-1" />
                                    <span className="text-[10px] uppercase font-black text-amber-100">En attente</span>
                                </>
                            ) : (
                                <>
                                    <span className="text-[10px] uppercase font-black text-emerald-100">Score</span>
                                    <span className="text-2xl font-black text-heading mt-1 leading-none">{result?.score} / {result?.totalQuestions}</span>
                                    <span className="text-[10px] font-bold text-emerald-100/60 mt-1">{result?.percentage}%</span>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h1 className="text-4xl font-black text-heading uppercase tracking-tighter">
                            {isPending ? 'Test Soumis !' : 'Test Terminé !'}
                        </h1>
                        <p className="text-body font-medium leading-relaxed italic font-serif">
                            {isPending
                                ? 'Votre test contient des questions ouvertes. Il sera corrigé par l\'administration avant l\'attribution de votre niveau.'
                                : 'Félicitations ! Votre niveau a été évalué avec succès.'
                            }
                        </p>
                    </div>

                    {isPending ? (
                        <div className="p-6 rounded-[2rem] bg-amber-500/10 border border-amber-500/20 text-center space-y-3">
                            <Hourglass className="w-8 h-8 text-amber-400 mx-auto" />
                            <p className="text-amber-300 text-sm font-bold">En attente de correction manuelle</p>
                            <p className="text-subtle text-xs">Score QCM automatique: {result?.score} / {result?.totalQuestions}</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-8 rounded-[2rem] bg-white/[0.03] border border-divider text-center">
                                <p className="text-[10px] font-black text-subtle uppercase tracking-widest mb-2">Niveau Assigné</p>
                                <h4 className="text-4xl font-black text-logo-blue uppercase">{result?.assignedLevel}</h4>
                            </div>
                            <div className="p-8 rounded-[2rem] bg-white/[0.03] border border-divider text-center flex flex-col items-center justify-center">
                                <CheckCircle2 className="text-emerald-500 mb-2" size={32} />
                                <p className="text-xs text-heading font-bold">Compte Vérifié</p>
                            </div>
                        </div>
                    )}

                    <button
                        onClick={() => {
                            if (onComplete) {
                                onComplete(result);
                            } else {
                                window.location.href = '/student-dashboard';
                            }
                        }}
                        className="w-full py-6 rounded-2xl bg-logo-blue text-heading font-black text-xl shadow-xl shadow-logo-blue/30 flex items-center justify-center gap-3 group"
                    >
                        {onComplete ? 'Continuer' : 'Accéder au Dashboard'}
                        <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                    </button>
                </motion.div>
            </div>
        );
    }

    return null;
};

export default LanguageTest;
