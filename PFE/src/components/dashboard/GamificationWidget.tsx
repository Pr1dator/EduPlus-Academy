import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Trophy, BookOpen, ClipboardCheck, Sparkles, ChevronRight, Lock, Star } from 'lucide-react';
import api from '../../lib/api';

interface Achievement {
    id: number;
    key: string;
    title: string;
    description: string;
    icon: string;
    xpReward: number;
    category: string;
    isUnlocked: boolean;
    unlockedAt: string | null;
}

interface GamificationProfile {
    totalXp: number;
    level: { name: string; icon: string; minXp: number; maxXp: number };
    nextLevel: { name: string; icon: string; minXp: number } | null;
    progressPercent: number;
    currentStreak: number;
    longestStreak: number;
    lessonsCompleted: number;
    coursesCompleted: number;
    quizzesCompleted: number;
    achievements: Achievement[];
    recentAchievements: Achievement[];
}

const GamificationWidget: React.FC = () => {
    const [profile, setProfile] = useState<GamificationProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [showAllBadges, setShowAllBadges] = useState(false);

    const fetchProfile = useCallback(async () => {
        try {
            setLoading(true);
            const res = await api.get('/gamification/profile');
            if (res.data.status === 'success') {
                setProfile(res.data.data);
            }
        } catch (err) {
            console.error('Failed to fetch gamification profile:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    if (loading) {
        return (
            <div className="p-8 rounded-[2.5rem] bg-card border border-divider animate-pulse">
                <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-elevated" />
                    <div className="flex-1 space-y-2">
                        <div className="h-4 bg-elevated rounded w-1/3" />
                        <div className="h-3 bg-elevated rounded w-1/2" />
                    </div>
                </div>
                <div className="h-3 bg-elevated rounded-full w-full" />
            </div>
        );
    }

    if (!profile) return null;

    const unlockedBadges = profile.achievements.filter(a => a.isUnlocked);
    const lockedBadges = profile.achievements.filter(a => !a.isUnlocked);

    return (
        <div className="space-y-6">
            {/* Main XP / Level Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative p-6 rounded-[2rem] bg-gradient-to-br from-logo-blue/10 via-card to-logo-blue/5 border border-divider overflow-hidden group"
            >
                {/* Ambient glow */}
                <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-logo-blue/10 blur-[60px] rounded-full -mr-10 -mt-10 group-hover:bg-logo-blue/15 transition-all duration-700 pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-[150px] h-[150px] bg-logo-blue/10 blur-[50px] rounded-full -ml-8 -mb-8 pointer-events-none" />

                <div className="relative z-10">
                    {/* Header */}
                    <div className="flex flex-col gap-4 mb-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-logo-blue/20 to-riot-teal/20 border border-logo-blue/20 flex items-center justify-center text-2xl shadow-lg shadow-logo-blue/10">
                                {profile.level.icon}
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <h3 className="text-lg font-black text-heading">{profile.level.name}</h3>
                                    <span className="px-2 py-0.5 rounded-lg bg-logo-blue/15 text-logo-blue text-[9px] font-black uppercase tracking-widest border border-logo-blue/20">
                                        Niveau
                                    </span>
                                </div>
                                <p className="text-xs font-bold text-subtle">
                                    {profile.totalXp} XP total
                                </p>
                            </div>
                        </div>

                        {/* Streak Badge */}
                        <div className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border ${profile.currentStreak > 0
                            ? 'bg-orange-500/10 border-orange-500/20 text-orange-400'
                            : 'bg-white/[0.03] border-divider text-slate-600'
                        }`}>
                            <Flame className={`w-5 h-5 ${profile.currentStreak > 0 ? 'fill-orange-400' : ''}`} />
                            <div className="text-right">
                                <span className="text-lg font-black block leading-none">{profile.currentStreak}</span>
                                <span className="text-[9px] font-bold uppercase tracking-widest opacity-70">jours</span>
                            </div>
                        </div>
                    </div>

                    {/* XP Progress Bar */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
                            <span className="text-logo-blue">{profile.level.minXp} XP</span>
                            <span className="text-slate-600">
                                {profile.nextLevel ? `${profile.nextLevel.minXp} XP` : 'MAX'}
                            </span>
                        </div>
                        <div className="w-full h-3 bg-white/[0.05] rounded-full overflow-hidden border border-white/[0.05]">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${profile.progressPercent}%` }}
                                transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                                className="h-full rounded-full bg-gradient-to-r from-logo-blue to-riot-teal relative"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/20 rounded-full" />
                            </motion.div>
                        </div>
                        <p className="text-center text-slate-600 text-[10px] font-bold">
                            {profile.progressPercent}% vers {profile.nextLevel?.name || 'Niveau Max'}
                        </p>
                    </div>

                    {/* Stats Row */}
                    <div className="grid grid-cols-3 gap-3 mt-6">
                        {[
                            { label: 'Leçons', value: profile.lessonsCompleted, icon: BookOpen, color: 'text-logo-blue' },
                            { label: 'Cours', value: profile.coursesCompleted, icon: Trophy, color: 'text-logo-yellow' },
                            { label: 'Quiz', value: profile.quizzesCompleted, icon: ClipboardCheck, color: 'text-emerald-400' },
                        ].map((stat, i) => (
                            <motion.div
                                key={stat.label}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 + i * 0.1 }}
                                className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] text-center"
                            >
                                <stat.icon className={`w-5 h-5 mx-auto mb-2 ${stat.color} opacity-60`} />
                                <span className="text-xl font-black text-heading block">{stat.value}</span>
                                <span className="text-[9px] font-bold uppercase tracking-widest text-slate-600">{stat.label}</span>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </motion.div>

            {/* Achievements / Badges */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="p-6 rounded-[2rem] bg-card border border-divider"
            >
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-logo-yellow/10 flex items-center justify-center">
                            <Star className="w-5 h-5 text-logo-yellow" />
                        </div>
                        <div>
                            <h3 className="text-lg font-black text-heading">Badges</h3>
                            <p className="text-[10px] font-bold text-subtle uppercase tracking-widest">
                                {unlockedBadges.length}/{profile.achievements.length} débloqués
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => setShowAllBadges(!showAllBadges)}
                        className="flex items-center gap-1 text-xs font-bold text-logo-blue hover:text-logo-blue/80 transition-colors"
                    >
                        {showAllBadges ? 'Masquer' : 'Voir tout'}
                        <ChevronRight className={`w-4 h-4 transition-transform ${showAllBadges ? 'rotate-90' : ''}`} />
                    </button>
                </div>

                {/* Unlocked badges row */}
                <div className="flex flex-wrap gap-3">
                    {unlockedBadges.map((badge, i) => (
                        <motion.div
                            key={badge.key}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.3 + i * 0.05 }}
                            className="group relative flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-gradient-to-br from-white/[0.05] to-transparent border border-white/10 hover:border-white/20 transition-all cursor-default"
                            title={badge.description}
                        >
                            <span className="text-2xl">{badge.icon}</span>
                            <div>
                                <span className="text-xs font-bold text-heading block">{badge.title}</span>
                                {badge.xpReward > 0 && (
                                    <span className="text-[9px] font-bold text-logo-blue">+{badge.xpReward} XP</span>
                                )}
                            </div>
                        </motion.div>
                    ))}

                    {unlockedBadges.length === 0 && (
                        <div className="w-full text-center py-6">
                            <Sparkles className="w-8 h-8 text-slate-800 mx-auto mb-2" />
                            <p className="text-subtle text-sm font-bold">Complétez des leçons pour débloquer vos premiers badges !</p>
                        </div>
                    )}
                </div>

                {/* Locked badges (expandable) */}
                <AnimatePresence>
                    {showAllBadges && lockedBadges.length > 0 && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                        >
                            <div className="pt-4 mt-4 border-t border-divider-soft">
                                <p className="text-[9px] font-black uppercase tracking-widest text-slate-700 mb-3">À débloquer</p>
                                <div className="flex flex-wrap gap-2">
                                    {lockedBadges.map((badge) => (
                                        <div
                                            key={badge.key}
                                            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/[0.02] border border-dashed border-white/[0.06] opacity-50 cursor-default"
                                            title={badge.description}
                                        >
                                            <span className="text-lg grayscale">{badge.icon}</span>
                                            <span className="text-[11px] font-bold text-slate-600">{badge.title}</span>
                                            <Lock className="w-3 h-3 text-slate-700" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
};

export default GamificationWidget;
