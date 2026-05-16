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
import { useLiveSession } from '../../context/LiveSessionContext';
import api from '../../lib/api';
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
    const { activeSession, joinSession, setMinimized, setIsLiveViewActive } = useLiveSession();
    const [sessions, setSessions] = useState<LiveSessionData[]>([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState<'list' | 'live' | 'recording'>('list');
    const [recordingSession, setRecordingSession] = useState<LiveSessionData | null>(null);
    const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');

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

        const handleRefresh = () => fetchSessions();
        window.addEventListener('eduplus:refresh-sessions', handleRefresh);

        // Poll for live sessions every 15s
        const interval = setInterval(fetchSessions, 15000);
        return () => {
            clearInterval(interval);
            window.removeEventListener('eduplus:refresh-sessions', handleRefresh);
        };
    }, []);

    // Sync context with view state
    useEffect(() => {
        if (view === 'live') {
            setIsLiveViewActive(true);
            setMinimized(false);
        } else {
            setIsLiveViewActive(false);
        }
    }, [view, setIsLiveViewActive, setMinimized]);

    // Auto-return to list when session ends
    useEffect(() => {
        if (!activeSession && view === 'live') {
            setView('list');
        }
    }, [activeSession, view]);

    const liveSessions = sessions.filter(s => s.status === 'LIVE');
    const scheduledSessions = sessions.filter(s => s.status === 'SCHEDULED');
    // History includes ALL ended sessions (with or without recording)
    const historySessions = sessions.filter(s => s.status === 'ENDED');
    const recordingsCount = historySessions.filter(s => s.recordingUrl).length;

    if (loading) {
        return (
            <div className="flex items-center justify-center py-32">
                <Loader2 className="w-10 h-10 animate-spin text-logo-blue" />
            </div>
        );
    }

    // Watching live (The actual room is rendered in App.tsx via PersistentLiveRoom)
    if (view === 'live' && activeSession) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => { 
                                setView('list'); 
                                setMinimized(true); 
                                setIsLiveViewActive(false);
                            }}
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

                {/* Placeholder for Jitsi - The PersistentLiveRoom will overlay this when maximized */}
                <div className="w-full rounded-3xl bg-black/40 border border-divider-soft flex flex-col items-center justify-center gap-4 animate-pulse" style={{ height: '70vh' }}>
                     <div className="w-16 h-16 rounded-full bg-logo-blue/10 flex items-center justify-center">
                        <Video className="w-8 h-8 text-logo-blue" />
                     </div>
                     <p className="text-subtle font-black text-sm uppercase tracking-widest">Connexion au direct...</p>
                </div>
            </div>
        );
    }

    // Watching recording
    if (view === 'recording' && recordingSession?.recordingUrl) {
        const isExternalLink = recordingSession.recordingUrl.startsWith('http');
        const isVideoFile = /\.(mp4|webm|ogg|mov)$/i.test(recordingSession.recordingUrl) || !isExternalLink;

        return (
            <div className="space-y-6">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => { setView('list'); setRecordingSession(null); }}
                        className="p-2.5 rounded-xl bg-card border border-divider text-body hover:text-heading transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div>
                        <h2 className="text-2xl font-black text-heading">{recordingSession.title}</h2>
                        <p className="text-subtle text-sm font-medium">
                            Par {recordingSession.trainer.fullName} · {recordingSession.group.level.name} · {recordingSession.group.pack?.name}
                            {recordingSession.endedAt && ` · ${new Date(recordingSession.endedAt).toLocaleDateString()}`}
                        </p>
                    </div>
                </div>

                {isVideoFile ? (
                    <div className="rounded-2xl border border-divider overflow-hidden bg-black">
                        <video
                            src={isExternalLink ? recordingSession.recordingUrl : getImageUrl(recordingSession.recordingUrl)}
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
                            href={recordingSession.recordingUrl}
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
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h2 className="text-4xl font-black text-heading tracking-tight">Mes Directs 🎥</h2>
                    <p className="text-body font-medium mt-1">Rejoignez les cours en direct et accédez aux enregistrements de vos groupes.</p>
                </div>

                {/* Tab Switcher */}
                <div className="flex p-1 bg-white/[0.03] border border-divider rounded-2xl w-fit">
                    <button
                        onClick={() => setActiveTab('active')}
                        className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all flex items-center gap-2 ${activeTab === 'active'
                            ? 'bg-logo-blue text-heading shadow-lg shadow-logo-blue/20'
                            : 'text-subtle hover:text-heading hover:bg-white/5'
                            }`}
                    >
                        <Radio className={`w-4 h-4 ${activeTab === 'active' ? 'animate-pulse' : ''}`} />
                        Directs & Prévus
                        {(liveSessions.length > 0 || scheduledSessions.length > 0) && (
                            <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${activeTab === 'active' ? 'bg-black/20 text-heading' : 'bg-divider text-subtle'}`}>
                                {liveSessions.length + scheduledSessions.length}
                            </span>
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all flex items-center gap-2 ${activeTab === 'history'
                            ? 'bg-logo-blue text-heading shadow-lg shadow-logo-blue/20'
                            : 'text-subtle hover:text-heading hover:bg-white/5'
                            }`}
                    >
                        <Clock className="w-4 h-4" />
                        Historique
                        {historySessions.length > 0 && (
                            <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${activeTab === 'history' ? 'bg-black/20 text-heading' : 'bg-divider text-subtle'}`}>
                                {historySessions.length}
                            </span>
                        )}
                    </button>
                </div>
            </div>

            {activeTab === 'active' ? (
                <div className="space-y-8">
                    {/* Active Live Sessions */}
                    {liveSessions.length > 0 ? (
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
                                        onClick={() => { 
                                            joinSession(session); 
                                            setView('live'); 
                                        }}
                                        className="px-8 py-3.5 rounded-2xl bg-red-500 text-heading font-black text-sm hover:bg-red-600 transition-colors flex items-center gap-2 shadow-xl shadow-red-500/20 hover:scale-105 active:scale-95"
                                    >
                                        <Play className="w-5 h-5" /> Rejoindre le Direct
                                    </button>
                                </motion.div>
                            ))}
                        </div>
                    ) : null}

                    {/* Scheduled Sessions */}
                    {scheduledSessions.length > 0 ? (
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
                    ) : null}

                    {/* Empty State Active */}
                    {liveSessions.length === 0 && scheduledSessions.length === 0 && (
                        <div className="text-center py-20 rounded-3xl bg-white/[0.02] border border-dashed border-divider">
                            <Video className="w-14 h-14 text-slate-800 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-subtle mb-2">Aucune session active</h3>
                            <p className="text-slate-600 text-sm">Il n'y a pas de direct en cours ou de session programmée pour le moment.</p>
                        </div>
                    )}
                </div>
            ) : (
                <div className="space-y-6">
                    {/* History Tab */}
                    {historySessions.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {historySessions.map(session => (
                                <motion.div
                                    key={session.id}
                                    whileHover={{ scale: 1.01 }}
                                    onClick={() => {
                                        if (session.recordingUrl) {
                                            setRecordingSession(session);
                                            setView('recording');
                                        }
                                    }}
                                    className={`rounded-2xl border transition-all group ${session.recordingUrl
                                        ? 'bg-white/[0.03] border-divider cursor-pointer hover:border-logo-blue/30'
                                        : 'bg-white/[0.01] border-divider/50 cursor-default grayscale-[0.5]'
                                        }`}
                                >
                                    <div className={`relative h-36 flex items-center justify-center ${session.recordingUrl
                                        ? 'bg-gradient-to-br from-logo-blue/10 to-transparent'
                                        : 'bg-white/[0.02]'
                                        }`}>
                                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform ${session.recordingUrl
                                            ? 'bg-elevated group-hover:scale-110'
                                            : 'bg-divider/50'
                                            }`}>
                                            {session.recordingUrl ? (
                                                <Play className="w-7 h-7 text-heading" />
                                            ) : (
                                                <VideoOff className="w-7 h-7 text-slate-700" />
                                            )}
                                        </div>

                                        {session.recordingUrl && (
                                            <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/50 text-heading text-[10px] font-bold backdrop-blur-sm flex items-center gap-1">
                                                <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                                                REC
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-4 space-y-2">
                                        <div className="flex items-start justify-between gap-2">
                                            <h4 className={`text-sm font-bold line-clamp-1 transition-colors ${session.recordingUrl ? 'text-heading group-hover:text-logo-blue' : 'text-slate-500'}`}>
                                                {session.title}
                                            </h4>
                                            {!session.recordingUrl && (
                                                <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[8px] font-black uppercase text-slate-600 shrink-0">
                                                    Terminé
                                                </span>
                                            )}
                                        </div>

                                        <p className="text-xs text-slate-600">
                                            {session.trainer.fullName}
                                        </p>

                                        <div className="flex items-center justify-between pt-2 border-t border-divider-soft">
                                            <span className="text-[10px] text-slate-600 font-medium truncate max-w-[120px]">
                                                {session.group.level.name} · {session.group.pack?.name || 'Général'}
                                            </span>
                                            <div className="flex items-center gap-1.5 text-slate-700">
                                                <Calendar className="w-2.5 h-2.5" />
                                                <span className="text-[10px] font-medium">
                                                    {session.endedAt && new Date(session.endedAt).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20 rounded-3xl bg-white/[0.02] border border-dashed border-divider">
                            <Clock className="w-14 h-14 text-slate-800 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-subtle mb-2">Historique vide</h3>
                            <p className="text-slate-600 text-sm">Vous n'avez pas encore de sessions terminées.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default StudentLiveSessions;
