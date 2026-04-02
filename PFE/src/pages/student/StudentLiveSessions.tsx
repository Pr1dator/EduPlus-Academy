import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Video,
    VideoOff,
    Loader2,
    Radio,
    Clock,
    Film,
    Play,
    ArrowLeft,
    Calendar
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import JitsiRoom from '../../components/live/JitsiRoom';
import { getImageUrl, formatSessionDate } from '../../lib/utils';

interface LiveSessionData {
    id: number;
    title: string;
    roomName: string;
    status: string;
    groupId: number;
    trainerId: number;
    scheduledAt: string | null;
    startedAt: string | null;
    endedAt: string | null;
    recordingUrl: string | null;
    createdAt: string;
    group: {
        id: number;
        name: string;
        level: { name: string };
        pack?: { name: string } | null;
    };
    trainer: { id: number; fullName: string };
}

const StudentLiveSessions: React.FC = () => {
    const { user } = useAuth();
    const [sessions, setSessions] = useState<LiveSessionData[]>([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState<'list' | 'live' | 'recording'>('list');
    const [activeSession, setActiveSession] = useState<LiveSessionData | null>(null);

    useEffect(() => {
        const fetchSessions = async () => {
            try {
                const res = await api.get('/live/sessions');
                setSessions(res.data.data);
            } catch (error) {
                console.error('Failed to fetch sessions', error);
            } finally {
                setLoading(false);
            }
        };
        fetchSessions();

        // Poll for live sessions every 15s
        const interval = setInterval(fetchSessions, 15000);
        return () => clearInterval(interval);
    }, []);

    const liveSessions = sessions.filter(s => s.status === 'LIVE');
    const scheduledSessions = sessions.filter(s => s.status === 'SCHEDULED');
    const recordings = sessions.filter(s => s.status === 'ENDED' && s.recordingUrl);

    if (loading) {
        return (
            <div className="flex items-center justify-center py-32">
                <Loader2 className="w-10 h-10 animate-spin text-logo-blue" />
            </div>
        );
    }

    // Watching live
    if (view === 'live' && activeSession) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => { setView('list'); setActiveSession(null); }}
                            className="p-2.5 rounded-xl bg-card border border-divider text-body hover:text-heading transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4" />
                        </button>
                        <div>
                            <h2 className="text-2xl font-black text-heading">{activeSession.title}</h2>
                            <p className="text-subtle text-sm font-medium">
                                Par {activeSession.trainer.fullName} · {activeSession.group.level.name} · {activeSession.group.pack?.name || 'Général'}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20">
                        <Radio className="w-4 h-4 text-red-400 animate-pulse" />
                        <span className="text-red-400 text-xs font-black uppercase tracking-widest">En Direct</span>
                    </div>
                </div>

                <JitsiRoom
                    roomName={activeSession.roomName}
                    userName={user?.fullName || 'Étudiant'}
                    isTrainer={false}
                    onLeave={() => { setView('list'); setActiveSession(null); }}
                />
            </div>
        );
    }

    // Watching recording
    if (view === 'recording' && activeSession?.recordingUrl) {
        const isExternalLink = activeSession.recordingUrl.startsWith('http');
        const isVideoFile = /\.(mp4|webm|ogg|mov)$/i.test(activeSession.recordingUrl) || !isExternalLink;

        return (
            <div className="space-y-6">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => { setView('list'); setActiveSession(null); }}
                        className="p-2.5 rounded-xl bg-card border border-divider text-body hover:text-heading transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div>
                        <h2 className="text-2xl font-black text-heading">{activeSession.title}</h2>
                        <p className="text-subtle text-sm font-medium">
                            Par {activeSession.trainer.fullName} · {activeSession.group.level.name} · {activeSession.group.pack?.name}
                            {activeSession.endedAt && ` · ${new Date(activeSession.endedAt).toLocaleDateString()}`}
                        </p>
                    </div>
                </div>

                {isVideoFile ? (
                    <div className="rounded-2xl border border-divider overflow-hidden bg-black">
                        <video
                            src={isExternalLink ? activeSession.recordingUrl : getImageUrl(activeSession.recordingUrl)}
                            controls
                            className="w-full"
                            style={{ maxHeight: '70vh' }}
                        />
                    </div>
                ) : (
                    <div className="rounded-2xl border border-divider bg-white/[0.03] p-12 flex flex-col items-center justify-center gap-6 text-center" style={{ minHeight: '40vh' }}>
                        <div className="w-20 h-20 rounded-2xl bg-logo-blue/10 flex items-center justify-center">
                            <Film className="w-10 h-10 text-logo-blue" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-xl font-black text-heading">Enregistrement Disponible</h3>
                            <p className="text-subtle text-sm font-medium max-w-md">
                                L'enregistrement de cette session est hébergé sur une plateforme externe.
                            </p>
                        </div>
                        <a
                            href={activeSession.recordingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-8 py-4 rounded-2xl bg-logo-blue text-heading font-black text-sm hover:scale-[1.02] transition-all shadow-lg shadow-logo-blue/20 flex items-center gap-2"
                        >
                            <Play className="w-5 h-5" /> Voir l'Enregistrement
                        </a>
                    </div>
                )}
            </div>
        );
    }

    // List view
    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h2 className="text-4xl font-black text-heading tracking-tight">Mes Directs 🎥</h2>
                <p className="text-body font-medium mt-1">Rejoignez les cours en direct et accédez aux enregistrements de vos groupes.</p>
            </div>

            {/* Active Live Sessions */}
            {liveSessions.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-widest text-red-400 flex items-center gap-2">
                        <Radio className="w-3 h-3 animate-pulse" /> En Direct Maintenant
                    </h3>
                    {liveSessions.map(session => (
                        <motion.div
                            key={session.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-6 rounded-2xl bg-red-500/5 border border-red-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-2xl bg-red-500/20 flex items-center justify-center">
                                    <Video className="w-7 h-7 text-red-400" />
                                </div>
                                <div>
                                    <h4 className="text-xl font-black text-heading">{session.title}</h4>
                                    <p className="text-sm text-subtle">
                                        Par <span className="text-heading font-bold">{session.trainer.fullName}</span>
                                        {' · '}{session.group.level.name} · {session.group.pack?.name || 'Général'} · {session.group.name}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => { setActiveSession(session); setView('live'); }}
                                className="px-8 py-3.5 rounded-2xl bg-red-500 text-heading font-black text-sm hover:bg-red-600 transition-colors flex items-center gap-2 shadow-xl shadow-red-500/20 hover:scale-105 active:scale-95"
                            >
                                <Play className="w-5 h-5" /> Rejoindre le Direct
                            </button>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Scheduled Sessions */}
            {scheduledSessions.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-widest text-logo-yellow flex items-center gap-2">
                        <Clock className="w-3 h-3" /> Sessions Prévues
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {scheduledSessions.map(session => (
                            <div key={session.id} className="p-5 rounded-2xl bg-white/[0.03] border border-divider flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-logo-yellow/10 flex items-center justify-center">
                                    <Calendar className="w-5 h-5 text-logo-yellow" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-sm font-bold text-heading truncate">{session.title}</h4>
                                    <p className="text-xs text-slate-600">
                                        {session.trainer.fullName} · {session.group.level.name} · {session.group.pack?.name}
                                    </p>
                                </div>
                                <span className="px-3 py-1.5 rounded-lg bg-logo-yellow/10 border border-logo-yellow/20 text-logo-yellow text-[10px] font-black uppercase tracking-widest shrink-0">
                                    {formatSessionDate(session.scheduledAt)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Recordings */}
            {recordings.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-widest text-logo-blue flex items-center gap-2">
                        <Film className="w-3 h-3" /> Enregistrements
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {recordings.map(session => (
                            <motion.div
                                key={session.id}
                                whileHover={{ scale: 1.01 }}
                                onClick={() => { setActiveSession(session); setView('recording'); }}
                                className="rounded-2xl bg-white/[0.03] border border-divider overflow-hidden cursor-pointer hover:border-logo-blue/30 transition-all group"
                            >
                                <div className="relative h-36 bg-gradient-to-br from-logo-blue/10 to-transparent flex items-center justify-center">
                                    <div className="w-14 h-14 rounded-2xl bg-elevated flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <Play className="w-7 h-7 text-heading" />
                                    </div>
                                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/50 text-heading text-[10px] font-bold backdrop-blur-sm">
                                        <Film className="w-3 h-3 inline mr-1" />REC
                                    </div>
                                </div>
                                <div className="p-4 space-y-2">
                                    <h4 className="text-sm font-bold text-heading group-hover:text-logo-blue transition-colors line-clamp-1">{session.title}</h4>
                                    <p className="text-xs text-slate-600">
                                        {session.trainer.fullName}
                                    </p>
                                    <div className="flex items-center justify-between pt-2 border-t border-divider-soft">
                                        <span className="text-[10px] text-slate-600 font-medium">
                                            {session.group.level.name} · {session.group.pack?.name}
                                        </span>
                                        <span className="text-[10px] text-slate-700 font-medium">
                                            {session.endedAt && new Date(session.endedAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}

            {/* Empty State */}
            {sessions.length === 0 && (
                <div className="text-center py-20 rounded-3xl bg-white/[0.02] border border-dashed border-divider">
                    <Video className="w-14 h-14 text-slate-800 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-subtle mb-2">Aucune session disponible</h3>
                    <p className="text-slate-600 text-sm">Vos formateurs n'ont pas encore planifié de sessions en direct pour vos groupes.</p>
                </div>
            )}

            {/* No live but sessions exist */}
            {liveSessions.length === 0 && scheduledSessions.length === 0 && recordings.length === 0 && sessions.length > 0 && (
                <div className="text-center py-12 rounded-3xl bg-white/[0.02] border border-divider-soft">
                    <VideoOff className="w-10 h-10 text-slate-800 mx-auto mb-3" />
                    <p className="text-slate-600 text-sm font-medium">Aucune session active ou enregistrement disponible pour le moment.</p>
                </div>
            )}
        </div>
    );
};

export default StudentLiveSessions;
