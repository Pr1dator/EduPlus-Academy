import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown, Medal, TrendingUp, Flame, ChevronDown, ChevronUp, MoreHorizontal, Zap } from 'lucide-react';
import api from '../../lib/api';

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

const RANK_STYLES: Record<number, { bg: string; border: string; text: string; glow: string; badge: string }> = {
    1: {
        bg: 'bg-gradient-to-r from-amber-500/15 to-yellow-500/10',
        border: 'border-amber-500/30',
        text: 'text-amber-400',
        glow: 'shadow-amber-500/10',
        badge: 'bg-gradient-to-br from-amber-400 to-yellow-600',
    },
    2: {
        bg: 'bg-gradient-to-r from-slate-300/10 to-gray-400/5',
        border: 'border-slate-400/25',
        text: 'text-slate-300',
        glow: 'shadow-slate-400/10',
        badge: 'bg-gradient-to-br from-slate-300 to-gray-500',
    },
    3: {
        bg: 'bg-gradient-to-r from-orange-700/10 to-amber-800/5',
        border: 'border-orange-700/25',
        text: 'text-orange-400',
        glow: 'shadow-orange-700/10',
        badge: 'bg-gradient-to-br from-orange-500 to-amber-700',
    },
};

const RankBadge: React.FC<{ rank: number }> = ({ rank }) => {
    if (rank <= 3) {
        const style = RANK_STYLES[rank];
        return (
            <div className={`w-8 h-8 rounded-xl ${style.badge} flex items-center justify-center shadow-lg ${style.glow}`}>
                {rank === 1 ? (
                    <Crown className="w-4 h-4 text-white drop-shadow-sm" />
                ) : (
                    <span className="text-xs font-black text-white">{rank}</span>
                )}
            </div>
        );
    }
    return (
        <div className="w-8 h-8 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center">
            <span className="text-xs font-bold text-slate-500">{rank}</span>
        </div>
    );
};

const AvatarCircle: React.FC<{ name: string; avatar: string | null; isCurrentUser: boolean; rank: number }> = ({
    name,
    avatar,
    isCurrentUser,
    rank,
}) => {
    const initials = name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    const ringColor = isCurrentUser
        ? 'ring-2 ring-logo-blue ring-offset-1 ring-offset-[#0d1117]'
        : rank <= 3
            ? 'ring-1 ring-white/10'
            : '';

    return (
        <div className={`relative w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${ringColor}`}>
            {avatar ? (
                <img
                    src={avatar.startsWith('http') ? avatar : `http://localhost:5000${avatar}`}
                    alt={name}
                    className="w-full h-full object-cover rounded-full"
                />
            ) : (
                <div className={`w-full h-full rounded-full flex items-center justify-center text-[11px] font-black ${isCurrentUser
                        ? 'bg-logo-blue/20 text-logo-blue'
                        : rank === 1
                            ? 'bg-amber-500/20 text-amber-400'
                            : 'bg-white/[0.06] text-slate-400'
                    }`}>
                    {initials}
                </div>
            )}
            {isCurrentUser && (
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-logo-blue border-2 border-[#0d1117]" />
            )}
        </div>
    );
};

const LeaderboardRow: React.FC<{
    entry: LeaderboardEntry;
    index: number;
    animationDelay: number;
}> = ({ entry, animationDelay }) => {
    const rankStyle = RANK_STYLES[entry.rank];
    const isTopThree = entry.rank <= 3;

    return (
        <motion.div
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: animationDelay, duration: 0.3, ease: 'easeOut' }}
            className={`flex items-center gap-3 px-3.5 py-3 rounded-2xl transition-all duration-200 cursor-default group ${entry.isCurrentUser
                    ? 'bg-gradient-to-r from-logo-blue/10 to-transparent border border-logo-blue/30 shadow-lg shadow-logo-blue/5'
                    : isTopThree && rankStyle
                        ? `${rankStyle.bg} border ${rankStyle.border}`
                        : 'bg-white/[0.02] border border-transparent hover:border-white/[0.06] hover:bg-white/[0.04]'
                }`}
        >
            <RankBadge rank={entry.rank} />
            <AvatarCircle name={entry.fullName} avatar={entry.avatar} isCurrentUser={entry.isCurrentUser} rank={entry.rank} />

            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <span className={`text-sm font-bold truncate ${entry.isCurrentUser ? 'text-logo-blue' : 'text-heading'}`}>
                        {entry.fullName}
                        {entry.isCurrentUser && (
                            <span className="text-[9px] font-black uppercase tracking-widest text-logo-blue/60 ml-1.5">vous</span>
                        )}
                    </span>
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] font-medium text-slate-600">
                        {entry.level.icon} {entry.level.name}
                    </span>
                    {entry.currentStreak > 0 && (
                        <span className="flex items-center gap-0.5 text-[10px] text-orange-400/70">
                            <Flame className="w-2.5 h-2.5 fill-orange-400/70" />
                            {entry.currentStreak}
                        </span>
                    )}
                </div>
            </div>

            <div className="text-right flex-shrink-0">
                <div className="flex items-center gap-1 justify-end">
                    <Zap className={`w-3 h-3 ${entry.rank === 1 ? 'text-amber-400' : entry.isCurrentUser ? 'text-logo-blue' : 'text-slate-500'
                        }`} />
                    <span className={`text-sm font-black ${entry.rank === 1 ? 'text-amber-400' : entry.isCurrentUser ? 'text-logo-blue' : 'text-heading'
                        }`}>
                        {entry.totalXp.toLocaleString()}
                    </span>
                </div>
                <span className="text-[9px] font-bold text-slate-600 uppercase tracking-wider">XP</span>
            </div>
        </motion.div>
    );
};

const LeaderboardWidget: React.FC = () => {
    const [data, setData] = useState<LeaderboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState(false);
    const [activeGroupId, setActiveGroupId] = useState<number | null>(null);
    const [initialized, setInitialized] = useState(false);

    const fetchLeaderboard = useCallback(async (groupId: number | null) => {
        try {
            setLoading(true);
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
                    // Re-fetch with the first group
                    fetchLeaderboard(firstGroupId);
                    return;
                }
                setInitialized(true);
            }
        } catch (err) {
            console.error('Failed to fetch leaderboard:', err);
        } finally {
            setLoading(false);
        }
    }, [initialized]);

    useEffect(() => {
        fetchLeaderboard(activeGroupId);
    }, []);

    const handleGroupChange = (groupId: number | null) => {
        setActiveGroupId(groupId);
        setExpanded(false);
        fetchLeaderboard(groupId);
    };

    if (loading && !data) {
        return (
            <div className="p-6 rounded-[2rem] bg-card border border-divider animate-pulse space-y-4">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-elevated" />
                    <div className="space-y-2 flex-1">
                        <div className="h-4 bg-elevated rounded w-1/2" />
                        <div className="h-3 bg-elevated rounded w-1/3" />
                    </div>
                </div>
                {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="flex items-center gap-3 py-2">
                        <div className="w-8 h-8 rounded-xl bg-elevated" />
                        <div className="w-9 h-9 rounded-full bg-elevated" />
                        <div className="flex-1 space-y-1.5">
                            <div className="h-3 bg-elevated rounded w-2/3" />
                            <div className="h-2 bg-elevated rounded w-1/3" />
                        </div>
                        <div className="h-4 bg-elevated rounded w-12" />
                    </div>
                ))}
            </div>
        );
    }

    if (!data || data.topN.length === 0) {
        return (
            <div className="p-8 rounded-[2rem] bg-card border border-divider text-center">
                <Medal className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                <p className="text-subtle text-sm font-bold">Classement à venir</p>
                <p className="text-slate-600 text-xs mt-1">Commencez à gagner de l'XP pour apparaître au classement !</p>
            </div>
        );
    }

    const visibleEntries = expanded ? data.topN : data.topN.slice(0, 5);
    const hasMore = data.topN.length > 5;
    const groups = data.userGroups || [];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="relative p-6 rounded-[2rem] bg-card border border-divider overflow-hidden"
        >
            <div className="absolute top-0 right-0 w-[180px] h-[180px] bg-amber-500/5 blur-[60px] rounded-full -mr-10 -mt-10 pointer-events-none" />

            <div className="relative z-10">
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/15 to-yellow-500/10 border border-amber-500/20 flex items-center justify-center">
                            <Crown className="w-5 h-5 text-amber-400" />
                        </div>
                        <div>
                            <h3 className="text-lg font-black text-heading">Classement</h3>
                            <p className="text-[10px] font-bold text-subtle uppercase tracking-widest">
                                {data.totalParticipants} apprenant{data.totalParticipants !== 1 ? 's' : ''}
                            </p>
                        </div>
                    </div>
                    {data.userRank && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.5, type: 'spring' }}
                            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-logo-blue/10 border border-logo-blue/20"
                        >
                            <TrendingUp className="w-3.5 h-3.5 text-logo-blue" />
                            <div className="text-right">
                                <span className="text-sm font-black text-logo-blue block leading-none">#{data.userRank}</span>
                                {data.percentile > 0 && (
                                    <span className="text-[8px] font-bold text-logo-blue/60 uppercase tracking-widest">
                                        Top {100 - data.percentile}%
                                    </span>
                                )}
                            </div>
                        </motion.div>
                    )}
                </div>

                {/* Group filter pills */}
                {groups.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                        {groups.map(g => (
                            <button
                                key={g.id}
                                onClick={() => handleGroupChange(g.id === activeGroupId ? null : g.id)}
                                className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${activeGroupId === g.id
                                        ? 'bg-gradient-to-br from-logo-blue to-indigo-600 text-white border border-logo-blue/50 shadow-lg shadow-logo-blue/20'
                                        : 'bg-card text-subtle border border-divider hover:text-heading hover:bg-elevated'
                                    }`}
                            >
                                {g.packName || g.levelName} – {g.name}
                            </button>
                        ))}
                    </div>
                )}

                {/* Leaderboard rows */}
                <div className="space-y-1.5">
                    {visibleEntries.map((entry, i) => (
                        <LeaderboardRow key={entry.userId} entry={entry} index={i} animationDelay={0.15 + i * 0.05} />
                    ))}
                </div>

                {/* Show more / less */}
                {hasMore && (
                    <button
                        onClick={() => setExpanded(!expanded)}
                        className="w-full flex items-center justify-center gap-1.5 mt-3 py-2.5 rounded-xl text-xs font-bold text-subtle hover:text-heading hover:bg-white/[0.03] transition-all"
                    >
                        {expanded ? <><ChevronUp className="w-3.5 h-3.5" /> Voir moins</> : <><ChevronDown className="w-3.5 h-3.5" /> Voir le top {data.topN.length}</>}
                    </button>
                )}

                {/* User context */}
                <AnimatePresence>
                    {data.userContext && data.userContext.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="mt-4 pt-4 border-t border-dashed border-divider-soft">
                                <div className="flex items-center gap-2 mb-3">
                                    <MoreHorizontal className="w-4 h-4 text-slate-600" />
                                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-600">Votre position</span>
                                </div>
                                <div className="space-y-1.5">
                                    {data.userContext.map((entry, i) => (
                                        <LeaderboardRow key={entry.userId} entry={entry} index={i} animationDelay={0.6 + i * 0.1} />
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
};

export default LeaderboardWidget;
