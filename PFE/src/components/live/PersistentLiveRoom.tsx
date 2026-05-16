import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, X, Minimize2, Monitor, Square, Video, Download, Film } from 'lucide-react';
import { useLiveSession } from '../../context/LiveSessionContext';
import { useAuth } from '../../context/AuthContext';
import JitsiRoom from './JitsiRoom';

const PersistentLiveRoom: React.FC = () => {
    const { activeSession, isMinimized, isLiveViewActive, setMinimized, leaveSession, endSession, setJitsiApi, executeCommand, setIsLiveViewActive } = useLiveSession();
    const { user } = useAuth();
    const isTrainer = user?.role === 'TRAINER';
    const location = useLocation();
    const navigate = useNavigate();

    // Self-contained recording state (trainer only)
    const [isRecording, setIsRecording] = useState(false);
    const [recordingUrl, setRecordingUrl] = useState<string | null>(null);
    const [showSaveModal, setShowSaveModal] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: { displaySurface: 'browser' },
                audio: { echoCancellation: true, noiseSuppression: true } as any
            });
            const mediaRecorder = new MediaRecorder(stream, {
                mimeType: 'video/webm;codecs=vp9,opus'
            });
            mediaRecorderRef.current = mediaRecorder;
            const chunks: Blob[] = [];
            mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
            mediaRecorder.onstop = () => {
                const blob = new Blob(chunks, { type: 'video/webm' });
                const url = URL.createObjectURL(blob);
                setRecordingUrl(url);
                setShowSaveModal(true);
                stream.getTracks().forEach(t => t.stop());
            };
            // If the user stops screen share via browser UI, handle it
            stream.getVideoTracks()[0].onended = () => {
                if (mediaRecorderRef.current?.state === 'recording') {
                    mediaRecorderRef.current.stop();
                    setIsRecording(false);
                }
            };
            mediaRecorder.start();
            setIsRecording(true);
            setRecordingUrl(null);
            setShowSaveModal(false);
        } catch (err) {
            console.error('Error starting recording:', err);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    const downloadRecording = () => {
        if (recordingUrl) {
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = recordingUrl;
            a.download = `EduPlus-Session-${new Date().toISOString().slice(0, 10)}.webm`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }
    };

    // Auto-minimize if we navigate away from a live view
    useEffect(() => {
        if (activeSession && !isLiveViewActive && !isMinimized) {
            setMinimized(true);
        }
    }, [location.pathname, activeSession, isLiveViewActive, isMinimized, setMinimized]);

    if (!activeSession) return null;

    const handleMaximize = () => {
        setMinimized(false);
        setIsLiveViewActive(true);
        if (user?.role === 'STUDENT') {
            navigate('/student-dashboard');
        } else if (user?.role === 'TRAINER') {
            navigate('/trainer-dashboard');
        }
    };

    const floatingMode = isMinimized || !isLiveViewActive;

    return (
        <>
            <AnimatePresence>
                {activeSession && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{
                            opacity: 1,
                            scale: 1,
                            ...(floatingMode ? {
                                width: 320,
                                height: 200,
                                position: 'fixed',
                                bottom: 24,
                                right: 24,
                                zIndex: 9999,
                                borderRadius: '1.5rem',
                            } : {
                                width: '100vw',
                                height: '100vh',
                                position: 'fixed',
                                top: 0,
                                left: 0,
                                zIndex: 100,
                                borderRadius: '0rem',
                            })
                        }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className={`bg-black overflow-hidden shadow-2xl transition-all duration-500 ease-in-out ${floatingMode ? 'border border-divider hover:scale-[1.02] cursor-pointer' : ''}`}
                        style={!floatingMode ? { width: '100vw', height: '100vh' } : undefined}
                    >
                        {/* ═══ FLOATING HEADER ═══ */}
                        {floatingMode && (
                            <div className="absolute top-0 left-0 right-0 p-3 bg-gradient-to-b from-black/80 to-transparent z-10 flex items-center justify-between group">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                                    <span className="text-[10px] font-black text-heading uppercase tracking-tighter truncate max-w-[150px]">
                                        {activeSession.title}
                                    </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    {isMinimized && (
                                        <>
                                            <button
                                                onClick={() => executeCommand('toggleShareScreen')}
                                                className="p-1.5 rounded-lg bg-logo-blue/10 text-logo-blue hover:bg-logo-blue/20 transition-colors"
                                                title="Partager l'écran"
                                            >
                                                <Monitor className="w-3.5 h-3.5" />
                                            </button>
                                            {isTrainer && (
                                                <button
                                                    onClick={() => {
                                                        if (window.confirm('Voulez-vous vraiment terminer cette session pour tout le monde ?')) {
                                                            endSession();
                                                        }
                                                    }}
                                                    className="p-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors"
                                                    title="Terminer la session"
                                                >
                                                    <Square className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                        </>
                                    )}
                                    <button
                                        onClick={() => setMinimized(!isMinimized)}
                                        className="p-1.5 rounded-lg bg-white/5 text-subtle hover:text-heading hover:bg-white/10 transition-colors"
                                    >
                                        {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
                                    </button>
                                    <button
                                        onClick={() => {
                                            if (isTrainer) {
                                                if (window.confirm('OK = Terminer pour tous\nAnnuler = Juste quitter la fenêtre')) {
                                                    endSession();
                                                } else {
                                                    leaveSession();
                                                }
                                            } else {
                                                leaveSession();
                                            }
                                        }}
                                        className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* ═══ FULLSCREEN TOP BAR ═══ */}
                        {!floatingMode && (
                            <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-6 py-4 bg-gradient-to-b from-black/90 via-black/60 to-transparent">
                                {/* Left: Minimize */}
                                <button
                                    onClick={() => setMinimized(true)}
                                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 text-heading hover:bg-white/20 transition-all"
                                >
                                    <Minimize2 className="w-4 h-4" />
                                    <span className="text-sm font-black">Réduire</span>
                                </button>

                                {/* Center: Session info */}
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20">
                                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                                        <span className="text-red-400 text-xs font-black uppercase tracking-widest">En Direct</span>
                                    </div>
                                    <span className="text-heading text-sm font-bold truncate max-w-[300px]">{activeSession.title}</span>
                                </div>

                                {/* Right: Controls */}
                                <div className="flex items-center gap-2">
                                    {/* Recording controls (trainer only) */}
                                    {isTrainer && (
                                        <>
                                            {isRecording ? (
                                                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20">
                                                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                                                    <span className="text-red-500 text-[10px] font-black uppercase tracking-widest mr-1">REC</span>
                                                    <button
                                                        onClick={stopRecording}
                                                        className="p-1.5 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors"
                                                        title="Arrêter l'enregistrement"
                                                    >
                                                        <Square className="w-3 h-3 fill-white" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    {recordingUrl && (
                                                        <button
                                                            onClick={downloadRecording}
                                                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 text-white font-black text-xs hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20"
                                                        >
                                                            <Download className="w-3.5 h-3.5" />
                                                            Télécharger
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={startRecording}
                                                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 text-heading font-black text-xs hover:bg-white/20 transition-all"
                                                    >
                                                        <Video className="w-3.5 h-3.5" />
                                                        Enregistrer
                                                    </button>
                                                </div>
                                            )}

                                            <div className="w-[1px] h-6 bg-white/10 mx-1" />

                                            <button
                                                onClick={() => {
                                                    if (window.confirm('Voulez-vous vraiment terminer cette session ?')) {
                                                        if (isRecording) stopRecording();
                                                        endSession();
                                                    }
                                                }}
                                                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-500 text-white font-black text-xs hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20"
                                            >
                                                <Square className="w-3.5 h-3.5" />
                                                Terminer
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* ═══ JITSI IFRAME ═══ */}
                        <div style={{ width: '100%', height: '100%' }}>
                            <JitsiRoom
                                roomName={activeSession.roomName}
                                userName={user?.fullName || 'Utilisateur'}
                                isTrainer={isTrainer}
                                onLeave={() => leaveSession()}
                                height="100%"
                                onApiReady={(api) => setJitsiApi(api)}
                            />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ═══ RECORDING SAVE MODAL ═══ */}
            <AnimatePresence>
                {showSaveModal && recordingUrl && (
                    <div className="fixed inset-0 z-[10005] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/60 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative w-full max-w-md bg-card border border-divider rounded-[2rem] p-8 shadow-2xl overflow-hidden"
                        >
                            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-500 to-teal-500" />
                            <div className="flex flex-col items-center text-center gap-6">
                                <div className="w-20 h-20 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                    <Film size={40} />
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-2xl font-black text-heading">Enregistrement Prêt !</h3>
                                    <p className="text-subtle text-sm font-medium leading-relaxed">
                                        Votre session a été enregistrée avec succès. Téléchargez-la maintenant.
                                    </p>
                                </div>
                                <div className="w-full space-y-3">
                                    <button
                                        onClick={downloadRecording}
                                        className="w-full py-4 rounded-2xl bg-emerald-500 text-heading font-black text-sm hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2"
                                    >
                                        <Download className="w-5 h-5" /> Télécharger maintenant
                                    </button>
                                    <button
                                        onClick={() => {
                                            if (window.confirm("Voulez-vous vraiment fermer ? L'enregistrement sera perdu.")) {
                                                setShowSaveModal(false);
                                                setRecordingUrl(null);
                                            }
                                        }}
                                        className="w-full py-4 rounded-2xl bg-elevated border border-divider text-subtle font-bold text-sm hover:text-heading transition-all"
                                    >
                                        Fermer & Ignorer
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ═══ FLOATING REC INDICATOR ═══ */}
            <AnimatePresence>
                {isRecording && floatingMode && (
                    <motion.div
                        initial={{ x: 100, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: 100, opacity: 0 }}
                        className="fixed bottom-60 right-8 z-[10010] flex items-center gap-3 px-5 py-3 rounded-2xl bg-red-500 text-white font-black shadow-2xl shadow-red-500/30"
                    >
                        <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                        <span className="text-xs tracking-tight">REC</span>
                        <button onClick={stopRecording} className="p-1.5 rounded-xl bg-white/20 hover:bg-white/30 transition-colors">
                            <Square className="w-3.5 h-3.5 fill-current" />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default PersistentLiveRoom;
