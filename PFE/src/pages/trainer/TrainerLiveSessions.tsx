import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Video,
    VideoOff,
    Users,
    Plus,
    Loader2,
    Play,
    Square,
    Upload,
    Trash2,
    Clock,
    ChevronRight,
    Radio,
    Film,
    ArrowLeft,
    X,
    Download,
    Link2,
    CheckCircle2,
    Eye
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLiveSession } from '../../context/LiveSessionContext';
import api from '../../lib/api';
import { getImageUrl } from '../../lib/utils';

interface GroupData {
    id: number;
    name: string;
    level: { id: number; name: string; category: string };
    pack?: { id: number; name: string } | null;
    subject?: string;
    language?: string;
    _count?: { students: number };
}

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
        _count?: { students: number };
    };
    trainer: { id: number; fullName: string };
}

interface TrainerLiveSessionsProps {
    isRecording: boolean;
    recordingUrl: string | null;
    onStartRecording: () => Promise<void>;
    onStopRecording: () => void;
    onDownloadRecording: () => void;
}

const TrainerLiveSessions: React.FC<TrainerLiveSessionsProps> = ({
    isRecording,
    recordingUrl,
    onStartRecording,
    onStopRecording,
    onDownloadRecording
}) => {
    const { user } = useAuth();
    const { activeSession, joinSession, leaveSession, setMinimized, setIsLiveViewActive } = useLiveSession();
    const [groups, setGroups] = useState<GroupData[]>([]);
    const [sessions, setSessions] = useState<LiveSessionData[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    const [view, setView] = useState<'list' | 'live'>('list');

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
    const [startInstantly, setStartInstantly] = useState(true);
    const [scheduledAt, setScheduledAt] = useState('');

    // Recording modal state (for manual upload/link attachment to past sessions)
    const [uploadSessionId, setUploadSessionId] = useState<number | null>(null);
    const [uploadMode, setUploadMode] = useState<'link' | 'file'>('link');
    const [recordingLink, setRecordingLink] = useState('');
    const [uploadFile, setUploadFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);



    const fetchData = async () => {
        try {
            const [groupsRes, sessionsRes] = await Promise.all([
                api.get('/live/groups'),
                api.get('/live/sessions')
            ]);
            setGroups(groupsRes.data.data);
            setSessions(sessionsRes.data.data);
        } catch (error) {
            console.error('Failed to fetch live data', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();

        const handleRefresh = () => fetchData();
        window.addEventListener('eduplus:refresh-sessions', handleRefresh);
        return () => window.removeEventListener('eduplus:refresh-sessions', handleRefresh);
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

    const handleCreate = async () => {
        if (!selectedGroupId || !newTitle.trim()) return;
        if (!startInstantly && !scheduledAt) return;
        
        if (activeSession && startInstantly) {
            alert(`Vous avez déjà une session en direct en cours ("${activeSession.title}"). Terminez-la avant d'en lancer une nouvelle.`);
            return;
        }

        setActionLoading(true);
        try {
            const res = await api.post('/live/sessions', {
                groupId: selectedGroupId,
                title: newTitle.trim(),
                startInstantly,
                scheduledAt: startInstantly ? null : scheduledAt
            });
            const newSession = res.data.data;
            setSessions(prev => [newSession, ...prev]);
            setShowCreateModal(false);
            setNewTitle('');
            setSelectedGroupId(null);
            setStartInstantly(true);
            setScheduledAt('');
            
            if (startInstantly) {
                handleJoin(newSession);
            }
        } catch (error: any) {
            console.error('Failed to create session', error);
            const message = error.response?.data?.message || 'Échec de la création de la session';
            alert(message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleJoin = (session: LiveSessionData) => {
        joinSession(session);
        setView('live');
    };

    const handleStart = async (session: LiveSessionData) => {
        if (activeSession) {
            alert(`Vous avez déjà une session en direct en cours ("${activeSession.title}"). Terminez-la avant d'en lancer une nouvelle.`);
            return;
        }

        setActionLoading(true);
        try {
            const res = await api.patch(`/live/sessions/${session.id}/start`);
            const updated = res.data.data;
            setSessions(prev => prev.map(s => s.id === updated.id ? updated : s));
            handleJoin(updated);
        } catch (error: any) {
            console.error('Failed to start session', error);
            const message = error.response?.data?.message || 'Échec du démarrage';
            alert(message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleEnd = useCallback(async (sessionToClose?: LiveSessionData) => {
        const session = sessionToClose || activeSession;
        if (!session) return;
        
        setActionLoading(true);
        try {
            const res = await api.patch(`/live/sessions/${session.id}/end`);
            const updated = res.data.data;
            setSessions(prev => prev.map(s => s.id === updated.id ? updated : s));
            
            if (activeSession?.id === session.id) {
                leaveSession();
                setView('list');
            }
        } catch (error) {
            console.error('Failed to end session', error);
        } finally {
            setActionLoading(false);
        }
    }, [activeSession, leaveSession]);

    const handleDelete = async (id: number) => {
        if (!window.confirm('Supprimer cette session ?')) return;
        try {
            await api.delete(`/live/sessions/${id}`);
            setSessions(prev => prev.filter(s => s.id !== id));
        } catch (error) {
            console.error('Failed to delete session', error);
        }
    };

    const handleSaveRecording = async () => {
        const sessionId = uploadSessionId;
        if (!sessionId) return;
        if (uploadMode === 'link' && !recordingLink.trim()) return;
        if (uploadMode === 'file' && !uploadFile) return;
        
        setUploading(true);
        try {
            let fileUrl = '';

            if (uploadMode === 'link') {
                fileUrl = recordingLink.trim();
            } else {
                if (!uploadFile) return;
                const formData = new FormData();
                formData.append('file', uploadFile);
                const uploadRes = await api.post('/upload', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                fileUrl = uploadRes.data.data?.url || uploadRes.data.url || '';
            }

            if (!fileUrl) throw new Error('Failed to get file URL');

            await api.patch(`/live/sessions/${sessionId}/recording`, { recordingUrl: fileUrl });
            setSessions(prev => prev.map(s => s.id === sessionId ? { ...s, recordingUrl: fileUrl } : s));
            handleCloseRecordingModal();
        } catch (error) {
            console.error('Failed to save recording', error);
        } finally {
            setUploading(false);
        }
    };

    const handleCloseRecordingModal = () => {
        setUploadSessionId(null);
        setUploadMode('link');
        setRecordingLink('');
        setUploadFile(null);
    };
    

    const liveSessions = sessions.filter(s => s.status === 'LIVE');
    const scheduledSessions = sessions.filter(s => s.status === 'SCHEDULED');
    const endedSessions = sessions.filter(s => s.status === 'ENDED');

    if (loading) {
        return (
            <div className="flex items-center justify-center py-32">
                <Loader2 className="w-10 h-10 animate-spin text-logo-yellow" />
            </div>
        );
    }

    // Live view with Meet Hour
    if (view === 'live' && activeSession) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => {
                                if (isRecording && !window.confirm('L\'enregistrement en cours sera arrêté. Quitter ?')) return;
                                if (isRecording) onStopRecording();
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
                                {activeSession.group.level.name} · {activeSession.group.pack?.name || 'Général'} · {activeSession.group.name}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        {/* Recording Controls */}
                        {isRecording ? (
                            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20 animate-in fade-in zoom-in-95">
                                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                                <span className="text-red-500 text-[10px] font-black uppercase tracking-widest mr-2">REC</span>
                                <button
                                    onClick={onStopRecording}
                                    className="p-1.5 rounded-lg bg-red-500 text-heading hover:bg-red-600 transition-colors"
                                    title="Arrêter l'enregistrement"
                                >
                                    <Square className="w-3 h-3 fill-white" />
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                {recordingUrl && (
                                    <button
                                        onClick={onDownloadRecording}
                                        className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-500 text-heading font-black text-xs hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20"
                                    >
                                        <Download className="w-4 h-4" />
                                        Télécharger
                                    </button>
                                )}
                                <button
                                    onClick={onStartRecording}
                                    className="flex items-center gap-2 px-4 py-3 rounded-xl bg-card border border-divider text-heading font-black text-xs hover:bg-elevated transition-all"
                                >
                                    <Video className="w-4 h-4" />
                                    Enregistrer
                                </button>
                            </div>
                        )}

                        <div className="w-[1px] h-8 bg-elevated mx-2" />

                        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20">
                            <Radio className="w-4 h-4 text-red-400 animate-pulse" />
                            <span className="text-red-400 text-xs font-black uppercase tracking-widest">En Direct</span>
                        </div>
                        <button
                            onClick={() => handleEnd()}
                            disabled={actionLoading}
                            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-red-500 text-heading font-black text-sm hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20"
                        >
                            {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Square className="w-4 h-4" />}
                            Terminer
                        </button>
                    </div>
                </div>

                {/* Placeholder for Jitsi - The PersistentLiveRoom will overlay this when maximized */}
                <div className="w-full rounded-3xl bg-black/40 border border-divider-soft flex flex-col items-center justify-center gap-4 animate-pulse" style={{ height: '70vh' }}>
                     <div className="w-16 h-16 rounded-full bg-logo-yellow/10 flex items-center justify-center">
                        <Video className="w-8 h-8 text-logo-yellow" />
                     </div>
                     <p className="text-subtle font-black text-sm uppercase tracking-widest">Initialisation du direct...</p>
                </div>

            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h2 className="text-4xl font-black text-heading tracking-tight">Sessions en Direct 🎥</h2>
                    <p className="text-body font-medium mt-1">Lancez et gérez vos cours en direct avec vos groupes.</p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-logo-yellow text-black font-black text-sm hover:scale-[1.02] transition-all shadow-lg shadow-logo-yellow/20"
                >
                    <Plus className="w-5 h-5" />
                    Nouvelle Session
                </button>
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
                            className="p-6 rounded-2xl bg-red-500/5 border border-red-500/20 flex items-center justify-between"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
                                    <Video className="w-6 h-6 text-red-400" />
                                </div>
                                <div>
                                    <h4 className="text-lg font-bold text-heading">{session.title}</h4>
                                    <p className="text-sm text-subtle">
                                        {session.group.level.name} · {session.group.pack?.name} · {session.group.name}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => handleJoin(session)}
                                    className="px-5 py-2.5 rounded-xl bg-red-500 text-heading font-bold text-sm hover:bg-red-600 transition-colors flex items-center gap-2"
                                >
                                    <Video className="w-4 h-4" /> Rejoindre
                                </button>
                                <button
                                    onClick={() => handleEnd(session)}
                                    className="px-4 py-2.5 rounded-xl bg-card border border-divider text-body hover:text-heading font-bold text-sm transition-colors"
                                >
                                    <Square className="w-4 h-4" />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Scheduled Sessions */}
            {scheduledSessions.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-widest text-logo-yellow flex items-center gap-2">
                        <Clock className="w-3 h-3" /> Sessions Planifiées
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {scheduledSessions.map(session => (
                            <div key={session.id} className="p-6 rounded-2xl bg-white/[0.03] border border-divider flex flex-col gap-4">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h4 className="text-lg font-bold text-heading">{session.title}</h4>
                                        <p className="text-sm text-subtle mt-1">
                                            {session.group.level.name} · {session.group.pack?.name || 'Général'} · {session.group.name}
                                        </p>
                                        {session.group._count && (
                                            <span className="text-xs text-slate-600 font-medium">{session.group._count.students} étudiants</span>
                                        )}
                                    </div>
                                    <button
                                        onClick={() => handleDelete(session.id)}
                                        className="p-2 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-all"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                                <button
                                    onClick={() => handleStart(session)}
                                    disabled={actionLoading}
                                    className="w-full py-3 rounded-xl bg-logo-yellow/20 border border-logo-yellow/30 text-logo-yellow font-black text-sm hover:bg-logo-yellow/30 transition-colors flex items-center justify-center gap-2"
                                >
                                    {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                                    Démarrer le Direct
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Past Sessions / Recordings */}
            {endedSessions.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-widest text-subtle flex items-center gap-2">
                        <Film className="w-3 h-3" /> Sessions Terminées
                    </h3>
                    <div className="space-y-3">
                        {endedSessions.map(session => (
                            <div key={session.id} className="p-5 rounded-2xl bg-white/[0.02] border border-divider-soft flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-card flex items-center justify-center">
                                        <VideoOff className="w-5 h-5 text-slate-600" />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-heading">{session.title}</h4>
                                        <p className="text-xs text-slate-600">
                                            {session.group.level.name} · {session.group.pack?.name} · {session.group.name}
                                            {session.endedAt && ` · ${new Date(session.endedAt).toLocaleDateString()}`}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {session.recordingUrl ? (
                                        <div className="flex items-center gap-2">
                                            <span className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center gap-1.5">
                                                <CheckCircle2 className="w-3 h-3" /> Enregistrement ✓
                                            </span>
                                            <button
                                                onClick={() => window.open(getImageUrl(session.recordingUrl), '_blank')}
                                                className="p-2 rounded-lg bg-white/[0.03] border border-divider-soft text-emerald-400 hover:bg-emerald-500/10 transition-all flex items-center gap-1.5 text-xs font-bold"
                                                title="Voir l'enregistrement"
                                            >
                                                <Eye className="w-3.5 h-3.5" /> Voir
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => setUploadSessionId(session.id)}
                                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-logo-blue/10 border border-logo-blue/20 text-logo-blue text-xs font-bold hover:bg-logo-blue/20 transition-colors"
                                        >
                                            <Film className="w-3 h-3" /> Ajouter Enregistrement
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleDelete(session.id)}
                                        className="p-1.5 rounded-lg text-slate-700 hover:text-red-400 transition-colors"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Empty State */}
            {sessions.length === 0 && groups.length > 0 && (
                <div className="text-center py-20 rounded-3xl bg-white/[0.02] border border-dashed border-divider">
                    <Video className="w-14 h-14 text-slate-800 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-subtle mb-2">Aucune session en direct</h3>
                    <p className="text-slate-600 text-sm">Créez votre première session pour vos groupes.</p>
                </div>
            )}

            {groups.length === 0 && (
                <div className="text-center py-20 rounded-3xl bg-white/[0.02] border border-dashed border-divider">
                    <Users className="w-14 h-14 text-slate-800 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-subtle mb-2">Aucun groupe assigné</h3>
                    <p className="text-slate-600 text-sm">Contactez un administrateur pour être assigné à des groupes.</p>
                </div>
            )}

            {/* Create Session Modal */}
            <AnimatePresence>
                {showCreateModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowCreateModal(false)}
                            className="absolute inset-0 bg-overlay backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-lg bg-card border border-divider rounded-3xl p-8 shadow-2xl"
                        >
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-2xl font-black text-heading">Nouvelle Session</h3>
                                <button onClick={() => setShowCreateModal(false)} className="p-2 rounded-xl bg-elevated hover:bg-card-hover text-body">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-subtle">Titre de la session</label>
                                    <input
                                        type="text"
                                        value={newTitle}
                                        onChange={(e) => setNewTitle(e.target.value)}
                                        placeholder="ex: Cours de Mathématiques - Chapitre 5"
                                        className="w-full bg-elevated border border-divider rounded-xl py-3.5 px-4 text-sm text-heading placeholder:text-subtle focus:outline-none focus:border-logo-yellow/40 transition-all font-bold"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-subtle">Mode de démarrage</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            onClick={() => setStartInstantly(true)}
                                            className={`py-3 px-4 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-all ${startInstantly
                                                ? 'bg-logo-yellow/10 border-logo-yellow/30 text-heading'
                                                : 'bg-elevated border-divider-soft text-body hover:border-divider'
                                                }`}
                                        >
                                            <Play className="w-4 h-4" /> Maintenant
                                        </button>
                                        <button
                                            onClick={() => setStartInstantly(false)}
                                            className={`py-3 px-4 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-all ${!startInstantly
                                                ? 'bg-logo-yellow/10 border-logo-yellow/30 text-heading'
                                                : 'bg-elevated border-divider-soft text-body hover:border-divider'
                                                }`}
                                        >
                                            <Clock className="w-4 h-4" /> Programmer
                                        </button>
                                    </div>
                                </div>

                                {!startInstantly && (
                                    <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                                        <label className="text-xs font-black uppercase tracking-widest text-subtle">Date et Heure</label>
                                        <input
                                            type="datetime-local"
                                            value={scheduledAt}
                                            onChange={(e) => setScheduledAt(e.target.value)}
                                            className="w-full bg-elevated border border-divider rounded-xl py-3.5 px-4 text-sm text-heading focus:outline-none focus:border-logo-yellow/40 transition-all font-bold"
                                        />
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-subtle">Choisir un Groupe</label>
                                    <div className="grid grid-cols-1 gap-2 max-h-[250px] overflow-y-auto pr-1">
                                        {groups.map(group => (
                                            <button
                                                key={group.id}
                                                onClick={() => setSelectedGroupId(group.id)}
                                                className={`p-4 rounded-xl border text-left transition-all ${selectedGroupId === group.id
                                                    ? 'bg-logo-yellow/10 border-logo-yellow/30 text-heading'
                                                    : 'bg-elevated border-divider-soft text-body hover:border-divider'
                                                    }`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <span className="text-sm font-bold block">
                                                            {group.level.name} · {group.pack?.name || group.subject || group.language || 'Général'}
                                                        </span>
                                                        <span className="text-xs text-subtle">
                                                            {group.name} · {group._count?.students || 0} étudiants
                                                        </span>
                                                    </div>
                                                    {selectedGroupId === group.id && (
                                                        <ChevronRight className="w-4 h-4 text-logo-yellow" />
                                                    )}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <button
                                    onClick={handleCreate}
                                    disabled={!selectedGroupId || !newTitle.trim() || actionLoading}
                                    className="w-full py-4 rounded-xl bg-logo-yellow text-black font-black text-sm disabled:opacity-30 hover:bg-logo-yellow/90 transition-all flex items-center justify-center gap-2"
                                >
                                    {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                                    Créer la Session
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Recording Modal (Link or File Upload) */}
            <AnimatePresence>
                {uploadSessionId && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={handleCloseRecordingModal}
                            className="absolute inset-0 bg-overlay backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="relative w-full max-w-md bg-card border border-divider rounded-3xl p-8 shadow-2xl"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-black text-heading">Ajouter l'Enregistrement</h3>
                                <button onClick={handleCloseRecordingModal} className="p-2 rounded-xl bg-elevated hover:bg-card-hover text-body">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Mode Toggle */}
                            <div className="flex gap-2 p-1.5 bg-elevated rounded-xl mb-6">
                                <button
                                    onClick={() => setUploadMode('link')}
                                    className={`flex-1 py-2.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${uploadMode === 'link' ? 'bg-logo-blue text-heading shadow-lg' : 'text-subtle hover:text-heading'}`}
                                >
                                    <Link2 className="w-3.5 h-3.5" /> Coller le lien
                                </button>
                                <button
                                    onClick={() => setUploadMode('file')}
                                    className={`flex-1 py-2.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${uploadMode === 'file' ? 'bg-logo-blue text-heading shadow-lg' : 'text-subtle hover:text-heading'}`}
                                >
                                    <Upload className="w-3.5 h-3.5" /> Uploader
                                </button>
                            </div>

                            <div className="space-y-4">
                                {uploadMode === 'link' ? (
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-subtle">Lien de l'enregistrement (Google Drive, YouTube, etc.)</label>
                                        <input
                                            type="url"
                                            value={recordingLink}
                                            onChange={(e) => setRecordingLink(e.target.value)}
                                            placeholder="https://drive.google.com/..."
                                            className="w-full bg-elevated border border-divider rounded-xl py-3.5 px-4 text-sm text-heading placeholder:text-subtle focus:outline-none focus:border-logo-blue/40 transition-all font-bold"
                                        />
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-subtle">Fichier vidéo</label>
                                        <input
                                            type="file"
                                            accept="video/*"
                                            onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                                            className="w-full text-sm text-body file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-logo-blue/10 file:text-logo-blue hover:file:bg-logo-blue/20"
                                        />
                                    </div>
                                )}

                                <div className="flex gap-3 pt-2">
                                    <button
                                        onClick={handleCloseRecordingModal}
                                        className="flex-1 py-3.5 rounded-xl bg-elevated border border-divider text-body font-bold text-sm hover:bg-card-hover transition-colors"
                                    >
                                        Annuler
                                    </button>
                                    <button
                                        onClick={handleSaveRecording}
                                        disabled={uploading || (uploadMode === 'link' ? !recordingLink.trim() : !uploadFile)}
                                        className="flex-1 py-3.5 rounded-xl bg-logo-blue text-heading font-black text-sm disabled:opacity-30 flex items-center justify-center gap-2 hover:bg-logo-blue/90 transition-colors shadow-lg shadow-logo-blue/20"
                                    >
                                        {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                                        {uploading ? 'En cours...' : 'Sauvegarder'}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>


        </div>
    );
};

export default TrainerLiveSessions;
