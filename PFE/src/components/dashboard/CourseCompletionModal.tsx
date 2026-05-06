import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Sparkles, ArrowRight, Star, FileText } from 'lucide-react';
import type { Achievement } from '../../types/gamification';

interface CourseCompletionModalProps {
    isOpen: boolean;
    onClose: () => void;
    courseName: string;
    xpEarned: number;
    newAchievements: Achievement[];
    onTakeExam?: () => void;
}

const CONFETTI_COLORS = ['#0095ff', '#ffb700', '#34d399', '#a78bfa', '#f472b6', '#60a5fa', '#fbbf24', '#f87171'];

const ConfettiParticles: React.FC = () => {
    const particles = useMemo(() =>
        Array.from({ length: 70 }, (_, i) => ({
            id: i,
            x: (Math.random() - 0.5) * 800,
            y: Math.random() * 600 + 200,
            color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            width: Math.random() * 8 + 4,
            height: Math.random() * 12 + 4,
            rotation: Math.random() * 720 - 360,
            delay: Math.random() * 0.6,
            duration: Math.random() * 2.5 + 2,
        }))
    , []);

    return (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-[70]">
            {particles.map(p => (
                <motion.div
                    key={p.id}
                    initial={{ y: -20, x: 0, rotate: 0, opacity: 1, scale: 1 }}
                    animate={{
                        y: p.y,
                        x: p.x,
                        rotate: p.rotation,
                        opacity: [1, 1, 1, 0],
                        scale: [1, 1, 0.8, 0.5],
                    }}
                    transition={{
                        duration: p.duration,
                        delay: p.delay,
                        ease: [0.25, 0.46, 0.45, 0.94],
                    }}
                    className="absolute top-1/3 left-1/2 rounded-sm"
                    style={{
                        width: p.width,
                        height: p.height,
                        backgroundColor: p.color,
                    }}
                />
            ))}
        </div>
    );
};

const CourseCompletionModal: React.FC<CourseCompletionModalProps> = ({
    isOpen,
    onClose,
    courseName,
    xpEarned,
    newAchievements,
    onTakeExam,
}) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <ConfettiParticles />

                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-md z-[65]"
                        onClick={onClose}
                    />

                    {/* Modal */}
                    <div className="fixed inset-0 flex items-center justify-center z-[68] p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8, y: 40 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                            className="relative w-full max-w-lg bg-card border border-divider rounded-[3rem] overflow-hidden shadow-2xl"
                        >
                            {/* Glow effects */}
                            <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-40 bg-logo-blue/30 blur-[80px] rounded-full pointer-events-none" />
                            <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-60 h-40 bg-logo-yellow/20 blur-[80px] rounded-full pointer-events-none" />

                            <div className="relative p-10 md:p-14 text-center space-y-8">
                                {/* Trophy Animation */}
                                <div className="relative mx-auto w-32 h-32">
                                    <motion.div
                                        animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.6, 0.3] }}
                                        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                                        className="absolute inset-0 rounded-full bg-logo-yellow/20 blur-[30px]"
                                    />
                                    <motion.div
                                        initial={{ scale: 0, rotate: -30 }}
                                        animate={{ scale: 1, rotate: 0 }}
                                        transition={{ type: 'spring', damping: 12, stiffness: 200, delay: 0.3 }}
                                        className="relative w-32 h-32 rounded-[2.5rem] bg-gradient-to-br from-logo-yellow/20 to-logo-yellow/5 border border-logo-yellow/30 flex items-center justify-center shadow-2xl shadow-logo-yellow/20"
                                    >
                                        <Trophy className="w-16 h-16 text-logo-yellow drop-shadow-[0_0_15px_rgba(255,183,0,0.5)]" />
                                    </motion.div>

                                    {/* Orbiting stars */}
                                    {[0, 1, 2].map(i => (
                                        <motion.div
                                            key={i}
                                            initial={{ opacity: 0, scale: 0 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: 0.6 + i * 0.15 }}
                                            className="absolute"
                                            style={{
                                                top: ['-5%', '10%', '70%'][i],
                                                left: ['-10%', '90%', '-5%'][i],
                                            }}
                                        >
                                            <motion.div
                                                animate={{ rotate: 360, scale: [1, 1.3, 1] }}
                                                transition={{ duration: 4 + i, repeat: Infinity, ease: 'linear' }}
                                            >
                                                <Star className="w-5 h-5 text-logo-yellow fill-logo-yellow" />
                                            </motion.div>
                                        </motion.div>
                                    ))}
                                </div>

                                {/* Text */}
                                <div className="space-y-3">
                                    <motion.h2
                                        initial={{ opacity: 0, y: 15 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.4 }}
                                        className="text-4xl md:text-5xl font-black text-heading tracking-tight"
                                    >
                                        Félicitations ! 🎉
                                    </motion.h2>
                                    <motion.p
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.5 }}
                                        className="text-subtle font-medium text-lg"
                                    >
                                        Vous avez terminé le cours
                                    </motion.p>
                                    <motion.p
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.55 }}
                                        className="text-heading font-black text-xl"
                                    >
                                        « {courseName} »
                                    </motion.p>
                                </div>

                                {/* XP Badge */}
                                {xpEarned > 0 && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.5 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ type: 'spring', delay: 0.7 }}
                                        className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-logo-blue/10 to-logo-yellow/10 border border-divider"
                                    >
                                        <Sparkles className="w-6 h-6 text-logo-yellow" />
                                        <span className="text-2xl font-black text-heading">+{xpEarned} XP</span>
                                    </motion.div>
                                )}

                                {/* New Achievements */}
                                {newAchievements.length > 0 && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 15 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.9 }}
                                        className="space-y-3"
                                    >
                                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-subtle">
                                            Nouveaux badges débloqués
                                        </p>
                                        <div className="flex items-center justify-center gap-3 flex-wrap">
                                            {newAchievements.map((a, i) => (
                                                <motion.div
                                                    key={a.key}
                                                    initial={{ opacity: 0, scale: 0, rotate: -20 }}
                                                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                                    transition={{ type: 'spring', delay: 1 + i * 0.15 }}
                                                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-elevated border border-divider"
                                                >
                                                    <span className="text-2xl">{a.icon}</span>
                                                    <span className="text-xs font-bold text-heading">{a.title}</span>
                                                </motion.div>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}

                                {/* CTA Buttons */}
                                <div className="space-y-3 w-full">
                                    {onTakeExam && (
                                        <motion.button
                                            initial={{ opacity: 0, y: 15 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 1.1 }}
                                            onClick={() => { onClose(); onTakeExam(); }}
                                            className="group w-full py-5 rounded-2xl bg-gradient-to-r from-logo-blue to-logo-blue/80 text-white font-black text-lg hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-logo-blue/20 flex items-center justify-center gap-3"
                                        >
                                            <FileText className="w-5 h-5" />
                                            Passer l'Examen du Cours
                                            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors">
                                                <ArrowRight className="w-4 h-4" />
                                            </div>
                                        </motion.button>
                                    )}
                                    <motion.button
                                        initial={{ opacity: 0, y: 15 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: onTakeExam ? 1.25 : 1.1 }}
                                        onClick={onClose}
                                        className={`group w-full py-5 rounded-2xl font-black text-lg hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 ${onTakeExam ? 'bg-elevated text-heading border border-divider hover:bg-white/5' : 'bg-heading text-card shadow-xl shadow-black/5'}`}
                                    >
                                        Continuer l'apprentissage
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${onTakeExam ? 'bg-black/5 dark:bg-white/10 group-hover:bg-logo-blue group-hover:text-white' : 'bg-card/20 group-hover:bg-logo-blue group-hover:text-white'}`}>
                                            <ArrowRight className="w-4 h-4" />
                                        </div>
                                    </motion.button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
};

export default CourseCompletionModal;
