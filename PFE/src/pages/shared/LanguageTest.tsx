import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowRight,
    Loader2,
    CheckCircle2,
    Clock,
    AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { testService } from '../../services/testService';

const LanguageTest: React.FC = () => {
    const { refreshUser } = useAuth();
    const [status, setStatus] = useState<'LOADING' | 'WAITING' | 'TEST' | 'RESULT'>('LOADING');
    const [test, setTest] = useState<any>(null);
    const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
    const [answers, setAnswers] = useState<Record<number, number>>({});
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState<any>(null);

    useEffect(() => {
        fetchActiveTest();
    }, []);

    const fetchActiveTest = async () => {
        try {
            setStatus('LOADING');
            const res = await testService.getActiveTest('FRENCH');
            if (res.data) {
                setTest(res.data);
                setStatus('TEST');
            } else {
                setStatus('WAITING');
            }
        } catch (error) {
            console.error('Failed to fetch test:', error);
            setStatus('WAITING');
        }
    };

    const handleAnswerSelect = (optionIdx: number) => {
        const questionId = test.questions[currentQuestionIdx].id;
        setAnswers({ ...answers, [questionId]: optionIdx });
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
            setResult(res.data);
            await refreshUser();
            setStatus('RESULT');
        } catch (error) {
            console.error('Submission failed:', error);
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

    if (status === 'WAITING') {
        return (
            <div className="min-h-screen bg-riot-obsidian flex flex-col items-center justify-center p-6 text-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="max-w-md space-y-8"
                >
                    <div className="w-24 h-24 rounded-[2.5rem] bg-logo-yellow/10 flex items-center justify-center mx-auto mb-6">
                        <Clock className="w-12 h-12 text-logo-yellow" />
                    </div>
                    <div className="space-y-4">
                        <h1 className="text-4xl font-black text-white uppercase tracking-tighter">Test non disponible</h1>
                        <p className="text-slate-400 font-medium leading-relaxed">
                            L'administration n'a pas encore publié de test pour votre niveau.
                            Veuillez patienter, cette page s'ouvrira dès que le test sera activé.
                        </p>
                    </div>
                    <div className="p-6 rounded-3xl bg-white/5 border border-white/10 flex items-center gap-4 text-left">
                        <AlertCircle className="text-logo-blue flex-shrink-0" />
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">
                            Vous recevrez une notification dès que le test sera prêt.
                        </p>
                    </div>
                    <button
                        onClick={() => window.location.href = '/student-dashboard'}
                        className="text-logo-blue font-black uppercase text-sm hover:underline"
                    >
                        Retour au tableau de bord
                    </button>
                    <button
                        onClick={fetchActiveTest}
                        className="block mx-auto mt-4 text-slate-600 text-[10px] font-black uppercase tracking-[0.3em] hover:text-white transition-colors"
                    >
                        Rafraîchir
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
                                {test.language === 'FRENCH' ? 'FR' : 'EN'}
                            </div>
                            <div>
                                <h2 className="text-xl font-black text-white uppercase tracking-tighter">{test.title}</h2>
                                <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest leading-none">
                                    Question {currentQuestionIdx + 1} sur {test.questions.length}
                                </p>
                            </div>
                        </div>
                        <div className="w-48 h-2 bg-white/10 rounded-full overflow-hidden">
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
                            className="bg-white/[0.03] border border-white/10 rounded-[3rem] p-10 md:p-16 flex-1 flex flex-col justify-center"
                        >
                            <h3 className="text-3xl md:text-4xl font-black text-white mb-12 leading-tight">
                                {currentQuestion.questionText}
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {currentQuestion.options.map((option: string, idx: number) => (
                                    <button
                                        key={idx}
                                        onClick={() => handleAnswerSelect(idx)}
                                        className={`p-6 rounded-3xl border-2 text-left transition-all duration-300 group ${answers[currentQuestion.id] === idx
                                                ? 'bg-logo-blue/20 border-logo-blue text-white shadow-xl shadow-logo-blue/20'
                                                : 'bg-white/5 border-white/5 text-slate-400 hover:border-white/20 hover:text-white'
                                            }`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black transition-colors ${answers[currentQuestion.id] === idx ? 'bg-logo-blue text-white' : 'bg-white/5 text-slate-500 group-hover:bg-white/10'
                                                }`}>
                                                {String.fromCharCode(65 + idx)}
                                            </div>
                                            <span className="font-bold text-lg">{option}</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    <div className="flex justify-between items-center mt-12 mb-8">
                        <button
                            onClick={prevQuestion}
                            disabled={currentQuestionIdx === 0}
                            className="px-8 py-4 rounded-2xl bg-white/5 text-slate-400 font-black uppercase text-xs border border-white/5 hover:bg-white/10 hover:text-white transition-all disabled:opacity-0"
                        >
                            Précédent
                        </button>

                        <div className="flex gap-4">
                            {isLastQuestion ? (
                                <button
                                    onClick={handleSubmitTest}
                                    disabled={submitting || answers[currentQuestion.id] === undefined}
                                    className="px-12 py-4 rounded-2xl bg-emerald-500 text-white font-black uppercase text-xs shadow-xl shadow-emerald-500/20 hover:scale-105 transition-all flex items-center gap-2 disabled:opacity-50"
                                >
                                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Terminer le Test"}
                                </button>
                            ) : (
                                <button
                                    onClick={nextQuestion}
                                    disabled={answers[currentQuestion.id] === undefined}
                                    className="px-12 py-4 rounded-2xl bg-logo-blue text-white font-black uppercase text-xs shadow-xl shadow-logo-blue/30 hover:scale-105 transition-all flex items-center gap-2 disabled:opacity-50"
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
        return (
            <div className="min-h-screen bg-riot-obsidian flex flex-col items-center justify-center p-6 text-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="max-w-2xl w-full bg-white/[0.03] border border-white/10 rounded-[3rem] p-12 md:p-20 space-y-10 shadow-2xl backdrop-blur-md"
                >
                    <div className="w-32 h-32 rounded-full border-4 border-emerald-500/30 flex items-center justify-center mx-auto mb-6 p-2">
                        <div className="w-full h-full rounded-full bg-emerald-500 flex flex-col items-center justify-center shadow-2xl shadow-emerald-500/50">
                            <span className="text-[10px] uppercase font-black text-emerald-100">Score</span>
                            <span className="text-3xl font-black text-white mt-1">{result?.percentage}%</span>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h1 className="text-4xl font-black text-white uppercase tracking-tighter">Test Terminé !</h1>
                        <p className="text-slate-400 font-medium leading-relaxed italic font-serif">
                            Félicitations ! Votre niveau a été évalué avec succès.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-8 rounded-[2rem] bg-white/[0.03] border border-white/10 text-center">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Niveau Assigné</p>
                            <h4 className="text-4xl font-black text-logo-blue uppercase">{result?.assignedLevel}</h4>
                        </div>
                        <div className="p-8 rounded-[2rem] bg-white/[0.03] border border-white/10 text-center flex flex-col items-center justify-center">
                            <CheckCircle2 className="text-emerald-500 mb-2" size={32} />
                            <p className="text-xs text-white font-bold">Compte Vérifié</p>
                        </div>
                    </div>

                    <button
                        onClick={() => window.location.href = '/student-dashboard'}
                        className="w-full py-6 rounded-2xl bg-logo-blue text-white font-black text-xl shadow-xl shadow-logo-blue/30 flex items-center justify-center gap-3 group"
                    >
                        Accéder au Dashboard
                        <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                    </button>
                </motion.div>
            </div>
        );
    }

    return null;
};

export default LanguageTest;
