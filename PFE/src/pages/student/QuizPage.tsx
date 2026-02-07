import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Clock,
    HelpCircle,
    ChevronRight,
    CheckCircle2,
    ArrowRight,
    Target
} from 'lucide-react';

const QuizPage: React.FC = () => {
    const [step, setStep] = useState<'intro' | 'active' | 'results'>('intro');
    const [currentQuestion] = useState(0);

    const questions = [
        {
            q: "Quelle est la règle principale du contraste accessible (WCAG AAA) ?",
            options: ["4.5:1", "7:1", "3:1", "10:1"],
            ans: 1
        },
        {
            q: "Quel hook React est utilisé pour gérer les effets de bord ?",
            options: ["useState", "useMemo", "useEffect", "useCallback"],
            ans: 2
        }
    ];

    return (
        <div className="max-w-4xl mx-auto pb-20">
            <AnimatePresence mode="wait">
                {step === 'intro' && (
                    <motion.div
                        key="intro"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="p-12 rounded-[3rem] bg-white/[0.03] border border-white/10 text-center"
                    >
                        <div className="w-20 h-20 bg-logo-yellow/20 rounded-3xl flex items-center justify-center text-logo-yellow mx-auto mb-8">
                            <HelpCircle className="w-10 h-10" />
                        </div>
                        <h2 className="text-4xl font-black mb-4">Quiz: UX Design Fundamentals</h2>
                        <p className="text-slate-400 font-medium mb-12 max-w-sm mx-auto">
                            Ce quiz contient 10 questions. Vous devez obtenir plus de 80% pour valider ce module.
                        </p>

                        <div className="grid grid-cols-2 gap-6 mb-12 max-w-md mx-auto">
                            <div className="p-6 rounded-3xl bg-white/5 border border-white/5 flex flex-col items-center">
                                <Clock className="w-6 h-6 text-logo-blue mb-2" />
                                <span className="text-[10px] font-black uppercase text-slate-500 mb-1">Durée</span>
                                <span className="font-bold">15 Minutes</span>
                            </div>
                            <div className="p-6 rounded-3xl bg-white/5 border border-white/5 flex flex-col items-center">
                                <Target className="w-6 h-6 text-riot-teal mb-2" />
                                <span className="text-[10px] font-black uppercase text-slate-500 mb-1">Score Requis</span>
                                <span className="font-bold">8/10</span>
                            </div>
                        </div>

                        <button
                            onClick={() => setStep('active')}
                            className="px-12 py-5 bg-logo-yellow text-black rounded-2xl font-black text-xl hover:bg-white transition-all shadow-xl shadow-logo-yellow/20 flex items-center gap-4 mx-auto"
                        >
                            Démarrer le Quiz
                            <ArrowRight className="w-6 h-6" />
                        </button>
                    </motion.div>
                )}

                {step === 'active' && (
                    <motion.div
                        key="active"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-8"
                    >
                        {/* Quiz Header */}
                        <div className="flex items-center justify-between">
                            <div className="space-y-1">
                                <h3 className="text-xl font-black">Question {currentQuestion + 1} de {questions.length}</h3>
                                <div className="w-64 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                    <div className="h-full bg-logo-yellow w-1/2" />
                                </div>
                            </div>
                            <div className="flex items-center gap-3 px-6 py-3 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 font-black">
                                <Clock className="w-5 h-5" />
                                <span>14:35</span>
                            </div>
                        </div>

                        {/* Question Card */}
                        <div className="p-12 rounded-[3.5rem] bg-white/[0.03] border border-white/10 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-logo-yellow/5 blur-[80px] rounded-full -mr-32 -mt-32" />
                            <h2 className="text-3xl font-bold mb-12 relative z-10 leading-relaxed">
                                {questions[currentQuestion].q}
                            </h2>

                            <div className="space-y-4 relative z-10">
                                {questions[currentQuestion].options.map((opt) => (
                                    <button
                                        key={opt}
                                        className="w-full text-left p-6 rounded-3xl bg-white/5 border border-white/10 hover:border-logo-yellow/50 hover:bg-logo-yellow/5 transition-all flex items-center justify-between group"
                                    >
                                        <span className="font-bold text-slate-300 group-hover:text-white">{opt}</span>
                                        <div className="w-6 h-6 rounded-full border-2 border-slate-700 group-hover:border-logo-yellow" />
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Navigation */}
                        <div className="flex justify-between items-center px-4">
                            <button className="text-slate-500 font-bold hover:text-white transition-colors">Passer</button>
                            <button
                                onClick={() => setStep('results')}
                                className="px-10 py-4 bg-white text-riot-obsidian rounded-2xl font-black flex items-center gap-3 hover:scale-105 transition-transform"
                            >
                                Suivant
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    </motion.div>
                )}

                {step === 'results' && (
                    <motion.div
                        key="results"
                        initial={{ opacity: 0, scale: 1.1 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-16 rounded-[4rem] bg-riot-obsidian border border-white/10 relative overflow-hidden text-center"
                    >
                        <div className="absolute inset-0 bg-gradient-to-t from-riot-teal/20 to-transparent pointer-events-none" />

                        <div className="w-32 h-32 bg-riot-teal/20 rounded-full flex items-center justify-center text-riot-teal mx-auto mb-8 relative z-10">
                            <CheckCircle2 className="w-16 h-16 drop-shadow-[0_0_20px_rgba(0,186,170,0.5)]" />
                        </div>

                        <h2 className="text-5xl font-black mb-4 relative z-10">Félicitations !</h2>
                        <p className="text-slate-400 font-medium mb-12 relative z-10">Vous avez brillamment réussi cet examen.</p>

                        <div className="relative z-10 inline-block p-8 rounded-[2.5rem] bg-white/5 border border-white/5 mb-12">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Votre Score</p>
                            <h3 className="text-6xl font-black text-riot-teal">90%</h3>
                        </div>

                        <div className="flex items-center justify-center gap-6 relative z-10">
                            <button
                                onClick={() => setStep('intro')}
                                className="px-10 py-5 bg-white/5 border border-white/10 rounded-2xl font-bold hover:bg-white/10 transition-all"
                            >
                                Revoir les erreurs
                            </button>
                            <button className="px-10 py-5 bg-riot-teal text-white rounded-2xl font-black shadow-lg shadow-riot-teal/20 hover:scale-105 transition-transform">
                                Continuer le cours
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default QuizPage;
