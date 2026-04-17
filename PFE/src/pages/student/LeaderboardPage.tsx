import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Crown,
    Medal,
    TrendingUp,
    Flame,
    Zap,
    MoreHorizontal,
    Loader2,
    AlertCircle,
    BookOpen,
    Trophy,
    Target,
    Users,
} from 'lucide-react';
import api from '../../lib/api';

/* ═══════════════════════════════════════════════
   TYPES
   ═══════════════════════════════════════════════ */

interface LeaderboardEntry {
    rank: number;
    userId: number;
    fullName: string;
    avatar: string | null;
    totalXp: number;
    currentStreak: number;
    lessonsCompleted: number;
    level: { name: string; icon: string };
    isCurrentUser: boolean;
}

interface UserGroup {
    id: number;
    name: string;
    levelName: string;
    packName: string;
    packCategory: string;
    studentCount: number;
    label: string;
}

interface LeaderboardData {
    topN: LeaderboardEntry[];
    userRank: number | null;
    totalParticipants: number;
    percentile: number;
    userContext: LeaderboardEntry[] | null;
    userGroups: UserGroup[];
    activeGroupId: number | null;
}

/* ═══════════════════════════════════════════════
   RANK STYLES
   ═══════════════════════════════════════════════ */

const RANK_CONFIG: Record<number, { gradient: string; border: string; badgeBg: string; textColor: string; shadow: string }> = {
    1: {
        gradient: 'from-amber-500/15 via-yellow-500/10 to-amber-500/5',
        border: 'border-amber-500/30',
        badgeBg: 'bg-gradient-to-br from-amber-400 to-yellow-600',
        textColor: 'text-amber-400',
        shadow: 'shadow-lg shadow-amber-500/10',
    },
    2: {
        gradient: 'from-slate-300/10 via-gray-400/5 to-slate-300/5',
        border: 'border-slate-400/25',
        badgeBg: 'bg-gradient-to-br from-slate-300 to-gray-500',
        textColor: 'text-slate-300',
        shadow: 'shadow-lg shadow-slate-400/10',
    },
    3: {
        gradient: 'from-orange-700/10 via-amber-800/5 to-orange-700/5',
        border: 'border-orange-700/25',
        badgeBg: 'bg-gradient-to-br from-orange-500 to-amber-700',
        textColor: 'text-orange-400',
        shadow: 'shadow-lg shadow-orange-700/10',
    },
};

/* ═══════════════════════════════════════════════
   SUB-COMPONENTS
   ═══════════════════════════════════════════════ */

const RankBadge: React.FC<{ rank: number; large?: boolean }> = ({ rank, large }) => {
    const size = large ? 'w-12 h-12 rounded-2xl' : 'w-9 h-9 rounded-xl';
    const iconSize = large ? 'w-6 h-6' : 'w-4 h-4';
    const textSize = large ? 'text-base' : 'text-xs';

    if (rank <= 3) {
        const cfg = RANK_CONFIG[rank];
        return (
            <div className={`${size} ${cfg.badgeBg} flex items-center justify-center ${cfg.shadow}`}>
                {rank === 1 ? (
                    <Crown className={`${iconSize} text-white drop-shadow-sm`} />
                ) : (
                    <span className={`${textSize} font-black text-white`}>{rank}</span>
                )}
            </div>
        );
    }
    return (
        <div className={`${size} bg-white/[0.04] border border-white/[0.08] flex items-center justify-center`}>
            <span className={`${textSize} font-bold text-slate-500`}>{rank}</span>
        </div>
    );
};

const Avatar: React.FC<{ name: string; avatar: string | null; isCurrentUser: boolean; rank: number; large?: boolean }> = ({
    name, avatar, isCurrentUser, rank, large,
}) => {
    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    const size = large ? 'w-14 h-14' : 'w-10 h-10';
    const ring = isCurrentUser
        ? 'ring-2 ring-logo-blue ring-offset-2 ring-offset-[#0d1117]'
        : rank <= 3 ? 'ring-1 ring-white/10' : '';

    return (
        <div className={`relative ${size} rounded-full flex-shrink-0 ${ring}`}>
            {avatar ? (
                <img
                    src={avatar.startsWith('http') ? avatar : `http://localhost:5000${avatar}`}
                    alt={name}
                    className="w-full h-full object-cover rounded-full"
                />
            ) : (
                <div className={`w-full h-full rounded-full flex items-center justify-center font-black ${
                    isCurrentUser ? 'bg-logo-blue/20 text-logo-blue'
                    : rank === 1 ? 'bg-amber-500/20 text-amber-400'
                    : rank === 2 ? 'bg-slate-400/15 text-slate-300'
                    : rank === 3 ? 'bg-orange-500/15 text-orange-400'
                    : 'bg-white/[0.06] text-slate-400'
                }`} style={{ fontSize: large ? 16 : 12 }}>
                    {initials}
                </div>
            )}
            {isCurrentUser && (
                <div className={`absolute -bottom-0.5 -right-0.5 ${large ? 'w-4 h-4' : 'w-3 h-3'} rounded-full bg-logo-blue border-2 border-[#0d1117]`} />
            )}
        </div>
    );
};

/* ═══════════════════════════════════════════════
   PODIUM
   ═══════════════════════════════════════════════ */

const Podium: React.FC<{ entries: LeaderboardEntry[] }> = ({ entries }) => {
    const podiumOrder = [entries[1], entries[0], entries[2]].filter(Boolean);
    const heights = ['h-28', 'h-36', 'h-24'];
    const delays = [0.3, 0.1, 0.5];

    return (
        <div className="flex items-end justify-center gap-3 md:gap-6 pt-8 pb-4">
            {podiumOrder.map((entry, i) => {
                if (!entry) return null;
                const cfg = RANK_CONFIG[entry.rank];
                return (
                    <motion.div
                        key={entry.userId}
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: delays[i], type: 'spring', damping: 15 }}
                        className="flex flex-col items-center"
                    >
                        <div className="relative mb-3">
                            {entry.rank === 1 && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10, rotate: -15 }}
                                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                                    transition={{ delay: 0.6, type: 'spring' }}
                                    className="absolute -top-5 left-1/2 -translate-x-1/2"
                                >
                                    <Crown className="w-6 h-6 text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
                                </motion.div>
                            )}
                            <Avatar name={entry.fullName} avatar={entry.avatar} isCurrentUser={entry.isCurrentUser} rank={entry.rank} large />
                        </div>
                        <span className={`text-sm font-black mb-1 text-center max-w-[100px] truncate ${entry.isCurrentUser ? 'text-logo-blue' : 'text-heading'}`}>
                            {entry.fullName.split(' ')[0]}
                        </span>
                        <div className="flex items-center gap-1 mb-3">
                            <Zap className={`w-3 h-3 ${cfg?.textColor || 'text-slate-400'}`} />
                            <span className={`text-xs font-black ${cfg?.textColor || 'text-slate-400'}`}>
                                {entry.totalXp.toLocaleString()}
                            </span>
                        </div>
                        <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: 'auto' }}
                            transition={{ delay: delays[i] + 0.2, duration: 0.5, ease: 'easeOut' }}
                            className={`w-20 md:w-24 ${heights[i]} rounded-t-2xl bg-gradient-to-t ${cfg?.gradient || 'from-white/5 to-transparent'} border ${cfg?.border || 'border-white/10'} border-b-0 flex items-center justify-center relative overflow-hidden`}
                        >
                            <span className={`text-2xl font-black ${cfg?.textColor || 'text-slate-500'} opacity-20`}>{entry.rank}</span>
                            <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/[0.03] to-transparent" />
                        </motion.div>
                    </motion.div>
                );
            })}
        </div>
    );
};

/* ═══════════════════════════════════════════════
   TABLE ROW
   ═══════════════════════════════════════════════ */

const LeaderboardTableRow: React.FC<{ entry: LeaderboardEntry; delay: number }> = ({ entry, delay }) => {
    const isTopThree = entry.rank <= 3;
    const cfg = isTopThree ? RANK_CONFIG[entry.rank] : null;

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay, duration: 0.25 }}
            className={`flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-200 cursor-default group ${
                entry.isCurrentUser ? 'bg-logo-blue/10 border border-logo-blue/20'
                : cfg ? `bg-gradient-to-r ${cfg.gradient} border ${cfg.border}`
                : 'bg-white/[0.02] border border-transparent hover:border-white/[0.06] hover:bg-white/[0.04]'
            }`}
        >
            <RankBadge rank={entry.rank} />
            <Avatar name={entry.fullName} avatar={entry.avatar} isCurrentUser={entry.isCurrentUser} rank={entry.rank} />

            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <span className={`font-bold truncate ${entry.isCurrentUser ? 'text-logo-blue' : 'text-heading'}`}>
                        {entry.fullName}
                    </span>
                    {entry.isCurrentUser && (
                        <span className="px-2 py-0.5 rounded-lg bg-logo-blue/15 text-logo-blue text-[9px] font-black uppercase tracking-widest border border-logo-blue/20 flex-shrink-0">
                            Vous
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-xs font-medium text-slate-500">{entry.level.icon} {entry.level.name}</span>
                </div>
            </div>

            <div className="hidden md:flex items-center gap-1.5 flex-shrink-0">
                <Flame className={`w-4 h-4 ${entry.currentStreak > 0 ? 'text-orange-400 fill-orange-400' : 'text-slate-700'}`} />
                <span className={`text-sm font-bold ${entry.currentStreak > 0 ? 'text-orange-400' : 'text-slate-700'}`}>{entry.currentStreak}</span>
            </div>

            <div className="hidden lg:flex items-center gap-1.5 flex-shrink-0">
                <BookOpen className="w-4 h-4 text-slate-600" />
                <span className="text-sm font-bold text-slate-500">{entry.lessonsCompleted}</span>
            </div>

            <div className="text-right flex-shrink-0 min-w-[80px]">
                <div className="flex items-center gap-1 justify-end">
                    <Zap className={`w-3.5 h-3.5 ${entry.rank === 1 ? 'text-amber-400' : entry.isCurrentUser ? 'text-logo-blue' : 'text-slate-500'}`} />
                    <span className={`text-base font-black ${entry.rank === 1 ? 'text-amber-400' : entry.isCurrentUser ? 'text-logo-blue' : 'text-heading'}`}>
                        {entry.totalXp.toLocaleString()}
                    </span>
                </div>
                <span className="text-[9px] font-bold text-slate-600 uppercase tracking-wider">XP</span>
            </div>
        </motion.div>
    );
};

/* ═══════════════════════════════════════════════
   GROUP FILTER TABS
   ═══════════════════════════════════════════════ */

const GroupFilterTabs: React.FC<{
    groups: UserGroup[];
    activeGroupId: number | null;
    onChange: (id: number | null) => void;
    loading: boolean;
}> = ({ groups, activeGroupId, onChange, loading }) => {
    if (groups.length === 0) return null;

    return (
        <div className="relative p-2 rounded-[2rem] bg-white/[0.02] border border-divider">
            <div className="flex items-center gap-2 px-3 mb-2">
                <Users className="w-3.5 h-3.5 text-slate-600" />
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-600">Filtrer par groupe</span>
            </div>
            <div className="flex flex-wrap gap-2 px-2 pb-1">
                {groups.map(g => (
                    <button
                        key={g.id}
                        onClick={() => onChange(g.id === activeGroupId ? null : g.id)}
                        disabled={loading}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-2 ${
                            activeGroupId === g.id
                                ? 'bg-logo-blue/15 text-logo-blue border border-logo-blue/25 shadow-lg shadow-logo-blue/5'
                                : 'bg-white/[0.04] text-slate-500 border border-white/[0.06] hover:bg-white/[0.08] hover:text-slate-300'
                        } ${loading ? 'opacity-50 cursor-wait' : ''}`}
                    >
                        <span>{g.packName || g.levelName}</span>
                        <span className="text-[9px] opacity-60">({g.name})</span>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-md ${
                            activeGroupId === g.id ? 'bg-logo-blue/20 text-logo-blue' : 'bg-white/[0.06] text-slate-600'
                        }`}>
                            {g.studentCount}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
};

/* ═══════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════ */

const LeaderboardPage: React.FC = () => {
    const [data, setData] = useState<LeaderboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeGroupId, setActiveGroupId] = useState<number | null>(null);
    const [initialized, setInitialized] = useState(false);

    const fetchLeaderboard = useCallback(async (groupId: number | null) => {
        try {
            setLoading(true);
            setError(null);
            const params = new URLSearchParams({ limit: '10' });
            if (groupId) params.set('groupId', groupId.toString());
            const res = await api.get(`/gamification/leaderboard?${params}`);
            if (res.data.status === 'success') {
                setData(res.data.data);
                // Auto-select first group on first load
                if (!initialized && res.data.data.userGroups?.length > 0 && !groupId) {
                    const firstGroupId = res.data.data.userGroups[0].id;
                    setActiveGroupId(firstGroupId);
                    setInitialized(true);
                    fetchLeaderboard(firstGroupId);
                    return;
                }
                setInitialized(true);
            }
        } catch (err) {
            console.error('Failed to fetch leaderboard:', err);
            setError('Impossible de charger le classement.');
        } finally {
            setLoading(false);
        }
    }, [initialized]);

    useEffect(() => {
        fetchLeaderboard(activeGroupId);
    }, []);

    const handleGroupChange = (groupId: number | null) => {
        setActiveGroupId(groupId);
        fetchLeaderboard(groupId);
    };

    /* Loading */
    if (loading && !data) {
        return (
            <div className="flex items-center justify-center py-32">
                <Loader2 className="w-10 h-10 animate-spin text-logo-blue" />
            </div>
        );
    }

    /* Error */
    if (error && !data) {
        return (
            <div className="text-center py-20 rounded-3xl bg-white/[0.02] border border-dashed border-divider">
                <AlertCircle className="w-14 h-14 text-red-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-subtle mb-2">Erreur</h3>
                <p className="text-slate-600 text-sm">{error}</p>
            </div>
        );
    }

    if (!data) return null;

    const groups = data.userGroups || [];
    const activeGroup = groups.find(g => g.id === activeGroupId);
    const topThree = data.topN.slice(0, 3);

    return (
        <div className="space-y-8 pb-20">
            {/* Page Header */}
            <div className="relative p-8 md:p-12 rounded-[3rem] bg-white/[0.03] border border-divider overflow-hidden group">
                <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-amber-500/8 blur-[100px] rounded-full -mr-32 -mt-32 group-hover:bg-amber-500/12 transition-all duration-700 pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-logo-blue/8 blur-[80px] rounded-full -ml-20 -mb-20 pointer-events-none" />

                <div className="relative z-10">
                    <div className="flex items-center gap-3 text-amber-400 mb-4">
                        <Crown size={21} className="drop-shadow-[0_0_6px_rgba(245,158,11,0.4)]" />
                        <span className="text-xs font-black uppercase tracking-[0.4em]">
                            {activeGroup ? `${activeGroup.packName || activeGroup.levelName} – ${activeGroup.name}` : 'Classement Global'}
                        </span>
                    </div>
                    <h2 className="text-4xl md:text-5xl font-black text-heading tracking-tight">
                        Leader<span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-logo-yellow italic">board</span>
                    </h2>
                    <p className="text-body font-medium mt-2 max-w-2xl">
                        {activeGroup
                            ? `Classement de votre groupe ${activeGroup.packName || activeGroup.levelName}. Comparez-vous avec vos camarades !`
                            : 'Comparez votre progression avec les autres apprenants. Gagnez de le XP pour grimper au classement !'}
                    </p>

                    {data.userRank && (
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 }}
                            className="inline-flex items-center gap-3 mt-6 px-5 py-3 rounded-2xl bg-logo-blue/10 border border-logo-blue/20"
                        >
                            <TrendingUp className="w-5 h-5 text-logo-blue" />
                            <div>
                                <span className="text-lg font-black text-logo-blue block leading-none">#{data.userRank}</span>
                                <span className="text-[9px] font-bold text-logo-blue/60 uppercase tracking-widest">
                                    sur {data.totalParticipants} · Top {data.percentile > 0 ? `${100 - data.percentile}%` : '—'}
                                </span>
                            </div>
                        </motion.div>
                    )}
                </div>
            </div>

            {/* Group filter tabs */}
            <GroupFilterTabs
                groups={groups}
                activeGroupId={activeGroupId}
                onChange={handleGroupChange}
                loading={loading}
            />

            {/* Stats strip */}
            {data.userRank && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Votre Classement', value: `#${data.userRank}`, icon: Target, color: 'text-logo-blue' },
                        { label: 'Percentile', value: data.percentile > 0 ? `Top ${100 - data.percentile}%` : '—', icon: TrendingUp, color: 'text-emerald-400' },
                        { label: 'Participants', value: data.totalParticipants, icon: Medal, color: 'text-logo-yellow' },
                        { label: 'Leader XP', value: data.topN[0]?.totalXp.toLocaleString() || '0', icon: Crown, color: 'text-amber-400' },
                    ].map((stat, i) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.08 }}
                            className="p-5 rounded-[2rem] bg-card border border-divider relative overflow-hidden group"
                        >
                            <p className="text-[10px] font-black uppercase tracking-widest text-subtle mb-2">{stat.label}</p>
                            <div className="flex items-end justify-between">
                                <h3 className="text-2xl font-black text-heading">{stat.value}</h3>
                                <stat.icon className={`w-6 h-6 opacity-20 ${stat.color} group-hover:opacity-100 transition-opacity`} />
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Empty state for specific group */}
            {data.topN.length === 0 && (
                <div className="text-center py-20 rounded-3xl bg-white/[0.02] border border-dashed border-divider">
                    <Medal className="w-14 h-14 text-slate-700 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-subtle mb-2">Classement vide</h3>
                    <p className="text-slate-600 text-sm">Aucun étudiant de ce groupe n'a encore gagné d'XP.</p>
                </div>
            )}

            {/* Podium */}
            {topThree.length >= 3 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="relative p-6 md:p-10 rounded-[3rem] bg-gradient-to-b from-white/[0.03] to-transparent border border-divider overflow-hidden"
                >
                    <div className="absolute top-0 left-1/4 w-[300px] h-[200px] bg-amber-500/5 blur-[80px] rounded-full pointer-events-none" />
                    <div className="absolute bottom-0 right-1/4 w-[200px] h-[150px] bg-logo-blue/5 blur-[60px] rounded-full pointer-events-none" />

                    <div className="hidden md:flex items-center justify-center gap-24 mb-2">
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-700">2ème</span>
                        <span className="text-[9px] font-black uppercase tracking-widest text-amber-500/60">1er</span>
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-700">3ème</span>
                    </div>
                    <Podium entries={topThree} />
                </motion.div>
            )}

            {/* Full Ranking Table */}
            {data.topN.length > 0 && (
                <div className="space-y-4">
                    <div className="flex items-center justify-between px-2">
                        <h3 className="text-xs font-black uppercase tracking-widest text-subtle flex items-center gap-2">
                            <Trophy className="w-4 h-4 text-logo-yellow" />
                            {activeGroup ? `Classement ${activeGroup.packName || activeGroup.levelName}` : 'Classement Complet'}
                        </h3>
                        <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                            {data.topN.length} affiché{data.topN.length !== 1 ? 's' : ''} / {data.totalParticipants} total
                        </span>
                    </div>

                    <div className="rounded-[2.5rem] bg-white/[0.02] border border-divider overflow-hidden">
                        <div className="hidden md:flex items-center gap-4 px-5 py-3 border-b border-divider-soft text-[9px] font-black uppercase tracking-widest text-slate-700">
                            <span className="w-9">Rang</span>
                            <span className="w-10" />
                            <span className="flex-1">Apprenant</span>
                            <span className="hidden md:block w-12 text-center">Série</span>
                            <span className="hidden lg:block w-12 text-center">Leçons</span>
                            <span className="min-w-[80px] text-right">XP</span>
                        </div>
                        <div className="p-3 space-y-1.5">
                            {data.topN.map((entry, i) => (
                                <LeaderboardTableRow key={entry.userId} entry={entry} delay={0.4 + i * 0.04} />
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* User context */}
            <AnimatePresence>
                {data.userContext && data.userContext.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8 }}
                        className="space-y-4"
                    >
                        <div className="flex items-center gap-2 px-2">
                            <MoreHorizontal className="w-4 h-4 text-slate-600" />
                            <h3 className="text-xs font-black uppercase tracking-widest text-subtle">Votre Position</h3>
                        </div>
                        <div className="rounded-[2.5rem] bg-logo-blue/5 border border-logo-blue/15 overflow-hidden">
                            <div className="p-3 space-y-1.5">
                                {data.userContext.map((entry, i) => (
                                    <LeaderboardTableRow key={entry.userId} entry={entry} delay={0.9 + i * 0.1} />
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default LeaderboardPage;
