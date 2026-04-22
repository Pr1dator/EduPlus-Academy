import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
    Send, MessageSquare, Paperclip, ChevronLeft, Search, Plus, X,
    Users as UsersIcon, Mic, Play, Pause, FileText, Image,
    Film, Volume2, Clock, Hash, Loader2, Trash
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import api from '../../lib/api';
import { timeAgoShort } from '../../lib/utils';
import { toast } from 'react-hot-toast';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// ─── Types ───

interface Participant {
    id: number;
    fullName: string;
    role: string;
}

interface ConversationParticipant {
    user: Participant;
}

interface MessageData {
    id: number;
    content: string;
    type: string; // TEXT, VOICE, FILE
    fileUrl: string | null;
    createdAt: string;
    senderId: number;
    sender: Participant;
}

interface GroupInfo {
    id: number;
    name: string;
    level: { name: string } | null;
    pack: { name: string } | null;
    _count?: { students: number };
}

interface Conversation {
    id: number;
    name: string | null;
    type: 'DIRECT' | 'GROUP' | 'CLASS';
    participants: ConversationParticipant[];
    messages: MessageData[];
    group: GroupInfo | null;
    updatedAt: string;
    unreadCount?: number;
}

// ─── Audio Player Component ───

const AudioPlayer: React.FC<{ src: string; compact?: boolean; inverted?: boolean }> = ({ src, compact, inverted }) => {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);

    const togglePlay = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    const handleTimeUpdate = () => {
        if (!audioRef.current) return;
        const pct = (audioRef.current.currentTime / audioRef.current.duration) * 100;
        setProgress(isNaN(pct) ? 0 : pct);
    };

    const handleLoadedMetadata = () => {
        if (audioRef.current) setDuration(audioRef.current.duration);
    };

    const handleEnded = () => {
        setIsPlaying(false);
        setProgress(0);
    };

    const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!audioRef.current) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const pct = (e.clientX - rect.left) / rect.width;
        audioRef.current.currentTime = pct * audioRef.current.duration;
    };

    const formatTime = (s: number) => {
        if (isNaN(s) || !isFinite(s)) return '0:00';
        const m = Math.floor(s / 60);
        const sec = Math.floor(s % 60);
        return `${m}:${sec.toString().padStart(2, '0')}`;
    };

    const fullSrc = src.startsWith('http') ? src : `${API_BASE}${src}`;

    return (
        <div className={`flex items-center gap-3 ${compact ? 'min-w-[180px]' : 'min-w-[220px]'}`}>
            <audio
                ref={audioRef}
                src={fullSrc}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={handleEnded}
                preload="metadata"
            />
            <button
                onClick={togglePlay}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors flex-shrink-0 ${
                    inverted ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-elevated hover:bg-card-hover'
                }`}
            >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <div className="flex-1 space-y-1">
                <div
                    className={`h-1.5 rounded-full cursor-pointer overflow-hidden ${
                        inverted ? 'bg-white/20' : 'bg-elevated'
                    }`}
                    onClick={handleSeek}
                >
                    <div
                        className={`h-full rounded-full transition-all duration-100 ${
                            inverted ? 'bg-white' : 'bg-logo-blue'
                        }`}
                        style={{ width: `${progress}%` }}
                    />
                </div>
                <span className={`text-[10px] font-mono ${inverted ? 'text-white/70' : 'opacity-60'}`}>
                    {formatTime(audioRef.current?.currentTime || 0)} / {formatTime(duration)}
                </span>
            </div>
        </div>
    );
};

// ─── Voice Recorder Hook ───

const useVoiceRecorder = () => {
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const startRecording = useCallback(async (): Promise<boolean> => {
        try {
            // Request audio with better constraints for quality
            const stream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true,
                    sampleRate: 44100
                } 
            });
            
            // Try different MIME types for better compatibility
            let mimeType = 'audio/webm;codecs=opus';
            if (!MediaRecorder.isTypeSupported(mimeType)) {
                mimeType = 'audio/webm';
            }
            if (!MediaRecorder.isTypeSupported(mimeType)) {
                mimeType = 'audio/ogg;codecs=opus';
            }
            if (!MediaRecorder.isTypeSupported(mimeType)) {
                mimeType = 'audio/mp4';
            }
            
            const mediaRecorder = new MediaRecorder(stream, { mimeType });
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunksRef.current.push(e.data);
                }
            };

            // Start recording with smaller time slices for better quality
            mediaRecorder.start(100);
            setIsRecording(true);
            setRecordingTime(0);
            timerRef.current = setInterval(() => setRecordingTime((t) => t + 1), 1000);
            return true;
        } catch (error) {
            console.error('Microphone access denied or error:', error);
            return false;
        }
    }, []);

    const stopRecording = useCallback((): Promise<Blob | null> => {
        return new Promise((resolve) => {
            if (!mediaRecorderRef.current || mediaRecorderRef.current.state === 'inactive') {
                resolve(null);
                return;
            }

            mediaRecorderRef.current.onstop = () => {
                try {
                    // Create blob with the recorded chunks
                    const mimeType = mediaRecorderRef.current?.mimeType || 'audio/webm';
                    const blob = new Blob(chunksRef.current, { type: mimeType });
                    
                    // Stop all tracks to release the microphone
                    if (mediaRecorderRef.current?.stream) {
                        mediaRecorderRef.current.stream.getTracks().forEach((track) => {
                            track.stop();
                        });
                    }
                    
                    console.log('Voice recording completed:', {
                        size: blob.size,
                        type: blob.type,
                        chunks: chunksRef.current.length
                    });
                    
                    resolve(blob);
                } catch (error) {
                    console.error('Error creating voice blob:', error);
                    resolve(null);
                }
            };

            // Request the final data chunk
            mediaRecorderRef.current.requestData();
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            if (timerRef.current) clearInterval(timerRef.current);
            setRecordingTime(0);
        });
    }, []);

    const cancelRecording = useCallback(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.onstop = null;
            mediaRecorderRef.current.stop();
            mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
        }
        chunksRef.current = [];
        setIsRecording(false);
        if (timerRef.current) clearInterval(timerRef.current);
        setRecordingTime(0);
    }, []);

    return { isRecording, recordingTime, startRecording, stopRecording, cancelRecording };
};

// ─── File Icon Helper ───

const getFileIcon = (url: string) => {
    const ext = url.split('.').pop()?.toLowerCase() || '';
    if (['jpg', 'jpeg', 'png', 'webp'].includes(ext)) return Image;
    if (['mp4', 'webm', 'ogg'].includes(ext)) return Film;
    if (['mp3', 'wav', 'mpeg'].includes(ext)) return Volume2;
    return FileText;
};

const getFileName = (url: string) => {
    const parts = url.split('/');
    const name = parts[parts.length - 1];
    // Remove the unique suffix (file-timestamp-random.ext)
    const match = name.match(/file-\d+-\d+\.(.+)/);
    if (match) return `fichier.${match[1]}`;
    return name;
};

// ─── Main Component ───

const MessagesPage: React.FC = () => {
    const { user } = useAuth();
    const { socket } = useSocket();
    const role = user?.role;
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedChat, setSelectedChat] = useState<number | null>(null);
    const [messages, setMessages] = useState<MessageData[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [isNewChatOpen, setIsNewChatOpen] = useState(false);
    const [colleagues, setColleagues] = useState<Participant[]>([]);
    const [colleagueSearch, setColleagueSearch] = useState('');
    const [selectedParticipants, setSelectedParticipants] = useState<Participant[]>([]);
    const [groupName, setGroupName] = useState('');
    const [isGroupMode, setIsGroupMode] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [loadingConvos, setLoadingConvos] = useState(true);
    const [convSearch, setConvSearch] = useState('');
    const [showStudentsModal, setShowStudentsModal] = useState(false);
    const [deletingMessageId, setDeletingMessageId] = useState<number | null>(null);
    const [typingUsers, setTypingUsers] = useState<Record<number, string[]>>({});

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { isRecording, recordingTime, startRecording, stopRecording, cancelRecording } = useVoiceRecorder();

    // ─── Data Fetching ───

    const fetchConversations = useCallback(async () => {
        try {
            const res = await api.get('/chat/conversations');
            setConversations(res.data.data);
        } catch {
            console.error('Failed to fetch conversations');
        } finally {
            setLoadingConvos(false);
        }
    }, []);

    const fetchMessages = useCallback(async (id: number) => {
        try {
            const res = await api.get(`/chat/conversations/${id}/messages`);
            setMessages(res.data.data);
        } catch {
            console.error('Failed to fetch messages');
        }
    }, []);

    const fetchColleagues = useCallback(async () => {
        try {
            const res = await api.get('/chat/colleagues');
            setColleagues(res.data.data);
        } catch {
            console.error('Failed to fetch colleagues');
        }
    }, []);

    useEffect(() => {
        fetchConversations();
    }, [fetchConversations]);

    useEffect(() => {
        if (selectedChat) {
            fetchMessages(selectedChat);
        }
    }, [selectedChat, fetchMessages]);

    useEffect(() => {
        if (!socket) return;

        const handleNewMessage = (message: MessageData & { conversationId: number }) => {
            if (selectedChat && message.conversationId === selectedChat) {
                setMessages((prev) => {
                    if (prev.find((m) => m.id === message.id)) return prev;
                    return [...prev, message];
                });

                // Mark as read immediately if we are already in this chat
                api.get(`/chat/conversations/${selectedChat}/messages`).catch(() => {});
            }
            fetchConversations();
        };

        const handleMessageDeleted = (data: { messageId: number; conversationId: number }) => {
            if (selectedChat && data.conversationId === selectedChat) {
                setMessages(prev => prev.filter(msg => msg.id !== data.messageId));
            }
            fetchConversations();
        };

        const handleTypingStart = (data: { conversationId: number; senderName: string }) => {
            setTypingUsers(prev => {
                const current = prev[data.conversationId] || [];
                if (!current.includes(data.senderName)) {
                    return { ...prev, [data.conversationId]: [...current, data.senderName] };
                }
                return prev;
            });
        };

        const handleTypingEnd = (data: { conversationId: number; senderName: string }) => {
            setTypingUsers(prev => {
                const current = prev[data.conversationId] || [];
                return { ...prev, [data.conversationId]: current.filter(name => name !== data.senderName) };
            });
        };

        socket.on('new_message', handleNewMessage);
        socket.on('message_deleted', handleMessageDeleted);
        socket.on('typing_start', handleTypingStart);
        socket.on('typing_end', handleTypingEnd);

        return () => {
            socket.off('new_message', handleNewMessage);
            socket.off('message_deleted', handleMessageDeleted);
            socket.off('typing_start', handleTypingStart);
            socket.off('typing_end', handleTypingEnd);
        };
    }, [socket, selectedChat, fetchConversations]);

    useEffect(() => {
        if (isNewChatOpen) fetchColleagues();
    }, [isNewChatOpen, fetchColleagues]);

    // Auto-scroll on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // ─── Helpers ───

    const getChatName = (c: Conversation) => {
        if (c.type === 'CLASS') {
            const trainer = c.participants.find(p => p.user.role === 'TRAINER');
            const trainerName = trainer ? ` · ${trainer.user.fullName}` : '';
            return (c.name || 'Classe') + trainerName;
        }
        if (c.type === 'GROUP') return c.name || 'Groupe';
        const other = c.participants.find((p) => p.user.id !== user?.id);
        return other?.user.fullName || 'Utilisateur';
    };

    const getChatSubtitle = (c: Conversation) => {
        if (c.type === 'CLASS' && c.group) {
            const count = c.participants.length;
            const participantText = count === 1 ? 'participant' : 'participants';
            return `${count} ${participantText} · Classe`;
        }
        if (c.type === 'GROUP') {
            const count = c.participants.length;
            const participantText = count === 1 ? 'participant' : 'participants';
            return `${count} ${participantText} · Groupe`;
        }
        const other = c.participants.find((p) => p.user.id !== user?.id);
        return other?.user.role === 'TRAINER' ? 'Formateur' : 'Étudiant';
    };

    const getChatIcon = (c: Conversation) => {
        if (c.type === 'CLASS') return <UsersIcon className="w-5 h-5" />;
        if (c.type === 'GROUP') return <Hash className="w-5 h-5" />;
        return <span className="text-base font-black">{getChatName(c)[0]}</span>;
    };

    const getLastMessagePreview = (c: Conversation) => {
        const last = c.messages[0];
        if (!last) return 'Aucun message';
        if (last.type === 'VOICE') return '🎤 Message vocal';
        if (last.type === 'FILE') return '📎 Fichier';
        return last.content;
    };

    const filteredConvos = conversations.filter((c) => {
        if (!convSearch.trim()) return true;
        return getChatName(c).toLowerCase().includes(convSearch.toLowerCase());
    });

    const filteredColleagues = colleagues.filter((c) => {
        if (!colleagueSearch.trim()) return true;
        return c.fullName.toLowerCase().includes(colleagueSearch.toLowerCase());
    });

    const activeChat = conversations.find((c) => c.id === selectedChat);

    // ─── Actions ───

    const handleSendText = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedChat || isSending) return;
        setIsSending(true);
        
        // Clear typing indicator
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = null;
        }
        socket?.emit('typing_end', {
            conversationId: selectedChat,
            participantIds: activeChat?.participants.map(p => p.user.id),
            senderName: user?.fullName
        });

        try {
            await api.post('/chat/messages', {
                content: newMessage,
                conversationId: selectedChat,
                type: 'TEXT'
            });
            setNewMessage('');
            fetchMessages(selectedChat);
        } catch {
            console.error('Send failed');
        }
        setIsSending(false);
    };

    const handleMessageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setNewMessage(e.target.value);
        if (!selectedChat || !activeChat || !user) return;
        
        if (e.target.value.trim().length > 0) {
            if (!typingTimeoutRef.current) {
                // Not typed recently, emit start
                socket?.emit('typing_start', {
                    conversationId: selectedChat,
                    participantIds: activeChat.participants.map(p => p.user.id),
                    senderName: user.fullName
                });
            } else {
                clearTimeout(typingTimeoutRef.current);
            }
            
            typingTimeoutRef.current = setTimeout(() => {
                socket?.emit('typing_end', {
                    conversationId: selectedChat,
                    participantIds: activeChat.participants.map(p => p.user.id),
                    senderName: user.fullName
                });
                typingTimeoutRef.current = null;
            }, 2000);
        } else {
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
                typingTimeoutRef.current = null;
                socket?.emit('typing_end', {
                    conversationId: selectedChat,
                    participantIds: activeChat.participants.map(p => p.user.id),
                    senderName: user.fullName
                });
            }
        }
    };

    const handleSendVoice = async () => {
        if (!selectedChat) return;
        const blob = await stopRecording();
        if (!blob) {
            console.error('No voice blob created');
            toast.error('Erreur lors de la création de l’enregistrement');
            return;
        }

        console.log('Sending voice message:', {
            size: blob.size,
            type: blob.type
        });

        setIsUploading(true);
        try {
            const ext = blob.type.includes('webm') ? 'webm' : 
                       blob.type.includes('ogg') ? 'ogg' : 
                       blob.type.includes('mp4') || blob.type.includes('m4a') ? 'm4a' : 
                       blob.type.includes('aac') ? 'aac' : 'webm';
            
            const file = new File([blob], `voice-${Date.now()}.${ext}`, { type: blob.type });
            const formData = new FormData();
            formData.append('file', file);

            console.log('Uploading voice file:', file.name, file.size, file.type);

            const uploadRes = await api.post('/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            console.log('Upload response:', uploadRes.data);

            await api.post('/chat/messages', {
                content: '',
                conversationId: selectedChat,
                type: 'VOICE',
                fileUrl: uploadRes.data.data.url
            });
            
            console.log('Voice message sent successfully');
            fetchMessages(selectedChat);
        } catch (error) {
            console.error('Voice upload failed:', error);
            toast.error('Erreur lors de l’envoi du message vocal');
        }
        setIsUploading(false);
    };

    const handleDeleteMessage = async (messageId: number) => {
        setDeletingMessageId(messageId);
        try {
            await api.delete(`/chat/messages/${messageId}`);
            // Remove message from local state immediately for better UX
            setMessages(prev => prev.filter(msg => msg.id !== messageId));
            fetchConversations(); // Refresh conversation list
        } catch (error) {
            console.error('Delete message failed:', error);
            // Refresh messages to show current state
            if (selectedChat) {
                fetchMessages(selectedChat);
            }
        }
        setDeletingMessageId(null);
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !selectedChat) return;
        e.target.value = '';

        setIsUploading(true);
        try {
            const formData = new FormData();
            formData.append('file', file);

            const uploadRes = await api.post('/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            await api.post('/chat/messages', {
                content: file.name,
                conversationId: selectedChat,
                type: 'FILE',
                fileUrl: uploadRes.data.data.url
            });
            fetchMessages(selectedChat);
        } catch (error) {
            console.error('File upload failed:', error);
            toast.error('Erreur lors de l’envoi du fichier');
        }
        setIsUploading(false);
    };

    const startConversation = async (participant: Participant) => {
        try {
            const res = await api.post('/chat/conversations', {
                participantIds: [participant.id],
                type: 'DIRECT'
            });
            setSelectedChat(res.data.data.id);
            setIsNewChatOpen(false);
            setColleagueSearch('');
            fetchConversations();
        } catch {
            console.error('Start conversation failed');
        }
    };

    const createGroup = async () => {
        if (selectedParticipants.length === 0) return;
        try {
            const res = await api.post('/chat/conversations', {
                participantIds: selectedParticipants.map((p) => p.id),
                name: groupName || 'Nouveau Groupe',
                type: 'GROUP'
            });
            setSelectedChat(res.data.data.id);
            setIsNewChatOpen(false);
            setSelectedParticipants([]);
            setGroupName('');
            setIsGroupMode(false);
            fetchConversations();
        } catch {
            console.error('Create group failed');
        }
    };

    const toggleParticipant = (p: Participant) => {
        if (selectedParticipants.find((sp) => sp.id === p.id)) {
            setSelectedParticipants(selectedParticipants.filter((sp) => sp.id !== p.id));
        } else {
            setSelectedParticipants([...selectedParticipants, p]);
        }
    };

    const formatRecordingTime = (s: number) => {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m}:${sec.toString().padStart(2, '0')}`;
    };

    // ─── Render ───

    return (
        <div className="h-[calc(100vh-180px)] lg:h-[calc(100vh-160px)] flex gap-4 relative overflow-hidden">
            {/* ── Sidebar ── */}
            <div className={`w-full lg:w-[340px] flex flex-col ${selectedChat ? 'hidden lg:flex' : 'flex'}`}>
                {/* Header */}
                <div className="flex items-center justify-between px-2 mb-4">
                    <h2 className="text-2xl font-black tracking-tight">Messages</h2>
                    <button
                        onClick={() => setIsNewChatOpen(true)}
                        className="p-2.5 bg-logo-blue/10 text-logo-blue rounded-xl hover:bg-logo-blue/20 transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                    </button>
                </div>

                {/* Search */}
                <div className="relative mb-4 px-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-subtle" />
                    <input
                        type="text"
                        value={convSearch}
                        onChange={(e) => setConvSearch(e.target.value)}
                        placeholder="Rechercher une conversation..."
                        className="w-full bg-elevated border border-divider rounded-xl py-3 pl-10 pr-4 text-xs font-medium focus:border-logo-blue/40 focus:outline-none transition-colors"
                    />
                </div>

                {/* Conversation List */}
                <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
                    {loadingConvos ? (
                        <div className="flex items-center justify-center py-16">
                            <Loader2 className="w-6 h-6 text-subtle animate-spin" />
                        </div>
                    ) : filteredConvos.length === 0 ? (
                        <div className="text-center py-16 text-subtle">
                            <MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-20" />
                            <p className="text-sm font-medium">Aucune conversation</p>
                            <p className="text-xs mt-1 opacity-60">Cliquez sur + pour commencer</p>
                        </div>
                    ) : (
                        filteredConvos.map((conv) => (
                            <div
                                key={conv.id}
                                onClick={() => {
                                    setSelectedChat(conv.id);
                                    // Clear unread count locally for instant feedback
                                    setConversations(prev => prev.map(c => 
                                        c.id === conv.id ? { ...c, unreadCount: 0 } : c
                                    ));
                                }}
                                className={`p-3.5 rounded-2xl border transition-all cursor-pointer group ${
                                    selectedChat === conv.id
                                        ? 'bg-logo-blue/10 border-logo-blue/30 shadow-sm'
                                        : 'bg-card border-transparent hover:bg-card-hover hover:border-divider'
                                }`}
                            >
                                <div className="flex gap-3 items-center">
                                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold flex-shrink-0 ${
                                        conv.type === 'CLASS'
                                            ? 'bg-logo-yellow/10 text-logo-yellow'
                                            : conv.type === 'GROUP'
                                                ? 'bg-riot-teal/10 text-riot-teal'
                                                : 'bg-logo-blue/10 text-logo-blue'
                                    }`}>
                                        {getChatIcon(conv)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-baseline gap-2">
                                            <div className="flex items-center gap-2 truncate">
                                                <h4 className={`text-sm truncate ${
                                                    conv.unreadCount && conv.unreadCount > 0
                                                        ? 'font-black text-heading'
                                                        : 'font-bold text-heading'
                                                }`}>
                                                    {getChatName(conv)}
                                                </h4>
                                                {conv.unreadCount && conv.unreadCount > 0 && (
                                                    <div className="w-2.5 h-2.5 rounded-full bg-logo-blue flex-shrink-0 animate-pulse shadow-sm shadow-logo-blue/50" />
                                                )}
                                            </div>
                                            <span className={`text-[10px] font-medium flex-shrink-0 ${
                                                conv.unreadCount && conv.unreadCount > 0 ? 'text-logo-blue font-bold' : 'text-subtle'
                                            }`}>
                                                {timeAgoShort(conv.updatedAt)}
                                            </span>
                                        </div>
                                        <p className="text-[10px] text-subtle font-bold uppercase tracking-wide mb-0.5">
                                            {getChatSubtitle(conv)}
                                        </p>
                                        <p className={`text-xs truncate ${
                                            conv.unreadCount && conv.unreadCount > 0 
                                                ? 'text-heading font-extrabold' 
                                                : 'text-body'
                                        }`}>
                                            {conv.messages[0] && (
                                                <span className={`${conv.unreadCount && conv.unreadCount > 0 ? 'font-black' : 'font-semibold'}`}>
                                                    {conv.messages[0].senderId === user?.id ? 'Vous: ' : ''}
                                                </span>
                                            )}
                                            {getLastMessagePreview(conv)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* ── Chat Area ── */}
            <div className={`flex-1 flex flex-col bg-card border border-divider rounded-[2rem] overflow-hidden transition-all duration-300 ${!selectedChat ? 'hidden lg:flex' : 'flex'}`}>
                {selectedChat && activeChat ? (
                    <>
                        {/* Chat Header */}
                        <div className="p-4 lg:p-5 border-b border-divider flex items-center justify-between bg-elevated">
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setSelectedChat(null)}
                                    className="lg:hidden p-2 rounded-xl hover:bg-card-hover transition-colors text-body"
                                >
                                    <ChevronLeft className="w-5 h-5" />
                                </button>
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                                    activeChat.type === 'CLASS'
                                        ? 'bg-logo-yellow/10 text-logo-yellow'
                                        : activeChat.type === 'GROUP'
                                            ? 'bg-riot-teal/10 text-riot-teal'
                                            : 'bg-logo-blue/10 text-logo-blue'
                                }`}>
                                    {getChatIcon(activeChat)}
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm text-heading">{getChatName(activeChat)}</h3>
                                    <p className="text-[10px] text-subtle font-bold uppercase tracking-widest">
                                        {getChatSubtitle(activeChat)}
                                    </p>
                                </div>
                            </div>
                            {activeChat.type === 'CLASS' && activeChat.group && (
                                <button
                                    onClick={() => {
                                        if (selectedChat) {
                                            setShowStudentsModal(true);
                                        }
                                    }}
                                    className="hidden md:flex items-center gap-2 text-[10px] text-subtle font-bold uppercase tracking-wider hover:text-logo-blue hover:bg-logo-blue/10 px-2 py-1 rounded-lg transition-colors cursor-pointer"
                                >
                                    <UsersIcon className="w-3.5 h-3.5" />
                                    {(() => {
                                        const count = activeChat.participants.length;
                                        return `${count} ${count === 1 ? 'participant' : 'participants'}`;
                                    })()}
                                </button>
                            )}
                        </div>

                        {/* Messages */}
                        <div className="flex-1 p-4 lg:p-6 overflow-y-auto space-y-3 custom-scrollbar">
                            {messages.length === 0 && (
                                <div className="flex flex-col items-center justify-center h-full text-subtle gap-3">
                                    <MessageSquare className="w-12 h-12 opacity-10" />
                                    <p className="text-sm font-medium">Aucun message pour le moment</p>
                                    <p className="text-xs opacity-60">Envoyez le premier message !</p>
                                </div>
                            )}

                            {messages.map((msg, idx) => {
                                const fromMe = msg.senderId === user?.id;
                                const showAvatar = idx === 0 || messages[idx - 1].senderId !== msg.senderId;
                                const isLast = idx === messages.length - 1 || messages[idx + 1].senderId !== msg.senderId;

                                return (
                                    <div key={msg.id} className={`flex ${fromMe ? 'justify-end' : 'justify-start'} ${showAvatar ? 'mt-4' : 'mt-0.5'}`}>
                                        <div className={`flex gap-2 max-w-[85%] lg:max-w-[65%] ${fromMe ? 'flex-row-reverse' : ''}`}>
                                            {/* Avatar */}
                                            <div className="flex-shrink-0 w-7">
                                                {showAvatar && (
                                                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-black ${
                                                        fromMe ? 'bg-logo-blue text-white' : 'bg-elevated text-body border border-divider-soft'
                                                    }`}>
                                                        {msg.sender.fullName[0]}
                                                    </div>
                                                )}
                                            </div>

                                            <div className={`flex flex-col ${fromMe ? 'items-end' : 'items-start'}`}>
                                                {showAvatar && (
                                                    <span className={`text-[10px] font-bold mb-1 px-1 ${
                                                        fromMe ? 'text-logo-blue' : 'text-subtle'
                                                    }`}>
                                                        {fromMe ? 'Vous' : msg.sender.fullName}
                                                        {msg.sender.role === 'TRAINER' && !fromMe && (
                                                            <span className="ml-1.5 text-logo-yellow">· Formateur</span>
                                                        )}
                                                    </span>
                                                )}

                                                {/* Message Bubble */}
                                                <div className={`group relative px-4 py-3 ${
                                                    fromMe
                                                        ? `bg-logo-blue text-white ${showAvatar ? 'rounded-2xl rounded-tr-md' : isLast ? 'rounded-2xl rounded-tr-md' : 'rounded-2xl rounded-r-md'}`
                                                        : `bg-elevated border border-divider-soft text-heading ${showAvatar ? 'rounded-2xl rounded-tl-md' : isLast ? 'rounded-2xl rounded-tl-md' : 'rounded-2xl rounded-l-md'}`
                                                }`}>
                                                    {msg.type === 'VOICE' && msg.fileUrl ? (
                                                        <div className="flex items-center gap-2">
                                                            <Mic className="w-4 h-4 flex-shrink-0 opacity-60" />
                                                            <AudioPlayer src={msg.fileUrl} compact inverted={fromMe} />
                                                        </div>
                                                    ) : msg.type === 'FILE' && msg.fileUrl ? (
                                                        <div>
                                                            {msg.fileUrl.match(/\.(jpg|jpeg|png|webp)$/i) ? (
                                                                <a href={`${API_BASE}${msg.fileUrl}`} target="_blank" rel="noopener noreferrer">
                                                                    <img
                                                                        src={`${API_BASE}${msg.fileUrl}`}
                                                                        alt="Image"
                                                                        className="max-w-[280px] rounded-xl object-cover"
                                                                    />
                                                                </a>
                                                            ) : (
                                                                <a
                                                                    href={`${API_BASE}${msg.fileUrl}`}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-colors ${
                                                                        fromMe ? 'bg-black/10 hover:bg-black/20' : 'bg-elevated hover:bg-card-hover'
                                                                    }`}
                                                                >
                                                                    {React.createElement(getFileIcon(msg.fileUrl), { className: 'w-5 h-5 flex-shrink-0' })}
                                                                    <div className="min-w-0">
                                                                        <p className="text-xs font-bold truncate">{msg.content || getFileName(msg.fileUrl)}</p>
                                                                        <p className="text-[10px] opacity-60">Cliquer pour ouvrir</p>
                                                                    </div>
                                                                </a>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                                                    )}
                                                    
                                                    {/* Delete button for own messages */}
                                                    {fromMe && (
                                                        <button
                                                            onClick={() => handleDeleteMessage(msg.id)}
                                                            disabled={deletingMessageId === msg.id}
                                                            className={`absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 ${
                                                                fromMe 
                                                                    ? 'bg-red-500 hover:bg-red-600 text-white' 
                                                                    : 'bg-red-500 hover:bg-red-600 text-white'
                                                            } ${deletingMessageId === msg.id ? 'animate-pulse' : ''}`}
                                                            title="Supprimer le message"
                                                        >
                                                            {deletingMessageId === msg.id ? (
                                                                <Loader2 className="w-3 h-3 animate-spin" />
                                                            ) : (
                                                                <Trash className="w-3 h-3" />
                                                            )}
                                                        </button>
                                                    )}
                                                </div>

                                                {isLast && (
                                                    <span className={`text-[9px] mt-1 px-1 flex items-center gap-1 ${
                                                        fromMe ? 'text-subtle' : 'text-subtle'
                                                    }`}>
                                                        <Clock className="w-2.5 h-2.5" />
                                                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            
                            {/* Typing Indicator */}
                            {selectedChat && typingUsers[selectedChat] && typingUsers[selectedChat].length > 0 && (
                                <div className="flex justify-start mt-4">
                                    <div className="flex gap-2 max-w-[85%] lg:max-w-[65%]">
                                        <div className="flex-shrink-0 w-7"></div>
                                        <div className="flex flex-col items-start space-y-1">
                                            <span className="text-[10px] font-bold px-1 text-subtle">
                                                {typingUsers[selectedChat].join(', ')} {typingUsers[selectedChat].length > 1 ? 'écrivent...' : 'écrit...'}
                                            </span>
                                            <div className="bg-elevated border border-divider-soft text-heading rounded-2xl rounded-tl-md px-4 py-3.5 flex gap-1.5 items-center">
                                                <div className="w-1.5 h-1.5 bg-subtle/60 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                                <div className="w-1.5 h-1.5 bg-subtle/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                                <div className="w-1.5 h-1.5 bg-subtle/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-3 lg:p-4 border-t border-divider bg-elevated">
                            {isRecording ? (
                                <div className="flex items-center gap-4 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-2xl">
                                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                                    <span className="text-sm font-bold text-red-400 font-mono">
                                        {formatRecordingTime(recordingTime)}
                                    </span>
                                    <span className="text-xs text-red-400/60 font-medium">Enregistrement en cours...</span>
                                    <div className="flex-1" />
                                    <button
                                        onClick={cancelRecording}
                                        className="p-2 rounded-xl hover:bg-red-500/10 text-red-400 transition-colors"
                                        title="Annuler"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={handleSendVoice}
                                        className="p-2.5 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20"
                                        title="Envoyer"
                                    >
                                        <Send className="w-5 h-5" />
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleSendText} className="flex items-center gap-2">
                                    <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={isUploading}
                                        className="p-2.5 rounded-xl text-subtle hover:text-heading hover:bg-card-hover transition-colors flex-shrink-0"
                                        title="Joindre un fichier"
                                    >
                                        {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Paperclip className="w-5 h-5" />}
                                    </button>
                                    <div className="flex-1 relative">
                                        <input
                                            type="text"
                                            value={newMessage}
                                            onChange={handleMessageChange}
                                            placeholder="Écrivez un message..."
                                            disabled={isUploading}
                                            className="w-full bg-card border border-divider rounded-xl py-3 px-4 text-sm font-medium focus:border-logo-blue/40 focus:outline-none transition-colors text-heading placeholder:text-subtle"
                                        />
                                    </div>
                                    {newMessage.trim() ? (
                                        <button
                                            type="submit"
                                            disabled={isSending}
                                            className="p-2.5 bg-logo-blue text-white rounded-xl hover:bg-logo-blue/90 transition-colors shadow-lg shadow-logo-blue/20 flex-shrink-0"
                                        >
                                            {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                                        </button>
                                    ) : (
                                         <button
                                            type="button"
                                            onClick={async () => {
                                                const success = await startRecording();
                                                if (!success) {
                                                    toast.error('Accès au microphone refusé ou erreur');
                                                }
                                            }}
                                            disabled={isUploading}
                                            className="p-2.5 rounded-xl text-subtle hover:text-red-400 hover:bg-red-500/10 transition-colors flex-shrink-0"
                                            title="Message vocal"
                                        >
                                            <Mic className="w-5 h-5" />
                                        </button>
                                    )}
                                </form>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-subtle text-center p-8">
                        <div className="w-24 h-24 rounded-3xl bg-elevated flex items-center justify-center mb-6 border border-divider">
                            <MessageSquare className="w-12 h-12 opacity-15" />
                        </div>
                        <h3 className="text-heading font-black text-xl mb-2">Vos messages</h3>
                        <p className="text-sm max-w-xs font-medium">Sélectionnez une conversation ou commencez-en une nouvelle.</p>
                    </div>
                )}
            </div>

            {/* ── New Chat Modal ── */}
            <AnimatePresence>
                {isNewChatOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-overlay backdrop-blur-sm flex items-center justify-center p-4"
                        onClick={() => {
                            setIsNewChatOpen(false);
                            setIsGroupMode(false);
                            setSelectedParticipants([]);
                            setGroupName('');
                            setColleagueSearch('');
                        }}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-card border border-divider w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl"
                        >
                            {/* Modal Header */}
                            <div className="p-5 border-b border-divider flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-black text-heading">
                                        {isGroupMode ? 'Créer un groupe' : 'Nouveau message'}
                                    </h3>
                                    <p className="text-xs text-subtle mt-0.5">
                                        {isGroupMode ? 'Sélectionnez les membres du groupe' : 'Envoyez un message à un collègue'}
                                    </p>
                                </div>
                                <button
                                    onClick={() => {
                                        setIsNewChatOpen(false);
                                        setIsGroupMode(false);
                                        setSelectedParticipants([]);
                                        setGroupName('');
                                    }}
                                    className="p-2 rounded-xl hover:bg-elevated transition-colors"
                                >
                                    <X className="w-5 h-5 text-body" />
                                </button>
                            </div>

                            <div className="p-5 space-y-4">
                                {/* Trainer can toggle group mode */}
                                {role === 'TRAINER' && !isGroupMode && (
                                    <button
                                        onClick={() => setIsGroupMode(true)}
                                        className="w-full flex items-center gap-3 p-3.5 rounded-2xl bg-elevated border border-divider hover:border-logo-blue/30 transition-colors text-left group"
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-riot-teal/10 flex items-center justify-center text-riot-teal group-hover:scale-105 transition-transform">
                                            <UsersIcon className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-sm text-heading">Créer un groupe de discussion</p>
                                            <p className="text-[10px] text-subtle font-medium">Réservé aux formateurs</p>
                                        </div>
                                    </button>
                                )}

                                {/* Search colleagues */}
                                <div className="relative">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-subtle w-4 h-4" />
                                    <input
                                        type="text"
                                        value={colleagueSearch}
                                        onChange={(e) => setColleagueSearch(e.target.value)}
                                        placeholder="Rechercher un collègue..."
                                        className="w-full bg-elevated border border-divider rounded-xl py-3.5 pl-11 pr-4 text-sm focus:border-logo-blue/40 outline-none transition-colors"
                                    />
                                </div>

                                {/* Selected participants for group */}
                                {isGroupMode && selectedParticipants.length > 0 && (
                                    <div className="space-y-3">
                                        <div className="flex flex-wrap gap-2">
                                            {selectedParticipants.map((p) => (
                                                <div
                                                    key={p.id}
                                                    className="flex items-center gap-2 bg-logo-blue/10 text-logo-blue px-3 py-1.5 rounded-full text-xs font-bold border border-logo-blue/20"
                                                >
                                                    {p.fullName}
                                                    <button onClick={() => toggleParticipant(p)}>
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                        <input
                                            type="text"
                                            value={groupName}
                                            onChange={(e) => setGroupName(e.target.value)}
                                            placeholder="Nom du groupe (optionnel)"
                                            className="w-full bg-elevated border border-divider rounded-xl py-3 px-4 text-sm outline-none focus:border-logo-blue/40 transition-colors"
                                        />
                                        <button
                                            onClick={createGroup}
                                            className="w-full bg-logo-blue text-white py-3.5 rounded-xl font-bold text-sm hover:bg-logo-blue/90 transition-colors shadow-lg shadow-logo-blue/20"
                                        >
                                            Créer le groupe ({selectedParticipants.length} membres)
                                        </button>
                                    </div>
                                )}

                                {/* Colleagues List */}
                                <div className="max-h-64 overflow-y-auto space-y-1 custom-scrollbar">
                                    {filteredColleagues.length === 0 ? (
                                        <div className="text-center py-8 text-subtle">
                                            <UsersIcon className="w-8 h-8 mx-auto mb-2 opacity-20" />
                                            <p className="text-xs font-medium">
                                                {colleagues.length === 0
                                                    ? 'Aucun collègue trouvé'
                                                    : 'Aucun résultat pour cette recherche'}
                                            </p>
                                        </div>
                                    ) : (
                                        filteredColleagues.map((c) => {
                                            const isSelected = selectedParticipants.find((sp) => sp.id === c.id);
                                            return (
                                                <div
                                                    key={c.id}
                                                    onClick={() => isGroupMode ? toggleParticipant(c) : startConversation(c)}
                                                    className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-colors ${
                                                        isSelected ? 'bg-logo-blue/10 border border-logo-blue/20' : 'hover:bg-elevated border border-transparent'
                                                    }`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs ${
                                                            c.role === 'TRAINER'
                                                                ? 'bg-logo-yellow/10 text-logo-yellow'
                                                                : 'bg-logo-blue/10 text-logo-blue'
                                                        }`}>
                                                            {c.fullName[0]}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-sm text-heading">{c.fullName}</p>
                                                            <p className="text-[10px] text-subtle font-bold uppercase tracking-wide">
                                                                {c.role === 'TRAINER' ? 'Formateur' : 'Étudiant'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    {isGroupMode && (
                                                        <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${
                                                            isSelected
                                                                ? 'bg-logo-blue border-logo-blue text-white'
                                                                : 'border-divider'
                                                        }`}>
                                                            {isSelected && (
                                                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                                </svg>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── Students List Modal ── */}
            <AnimatePresence>
                {showStudentsModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-overlay backdrop-blur-sm flex items-center justify-center p-4"
                        onClick={() => setShowStudentsModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-card border border-divider w-full max-w-md rounded-3xl overflow-hidden shadow-2xl"
                        >
                            {/* Modal Header */}
                            <div className="p-5 border-b border-divider flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-black text-heading">
                                        Participants de conversation
                                    </h3>
                                    <p className="text-xs text-subtle mt-0.5">
                                        {activeChat?.name || getChatName(activeChat!)} · {activeChat?.participants.length || 0} membres
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowStudentsModal(false)}
                                    className="p-2 rounded-xl hover:bg-elevated transition-colors"
                                >
                                    <X className="w-5 h-5 text-body" />
                                </button>
                            </div>

                            {/* Students List */}
                            <div className="p-5 max-h-96 overflow-y-auto custom-scrollbar">
                                {!activeChat?.participants || activeChat.participants.length === 0 ? (
                                    <div className="text-center py-8 text-subtle">
                                        <UsersIcon className="w-8 h-8 mx-auto mb-2 opacity-20" />
                                        <p className="text-sm font-medium">Aucun participant trouvé</p>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        {activeChat.participants
                                            .sort((a, b) => {
                                                // Trainer first, then others
                                                if (a.user.role === 'TRAINER' && b.user.role !== 'TRAINER') return -1;
                                                if (a.user.role !== 'TRAINER' && b.user.role === 'TRAINER') return 1;
                                                return 0;
                                            })
                                            .map((participant) => {
                                                const isMe = participant.user.id === user?.id;
                                                return (
                                                    <div
                                                        key={participant.user.id}
                                                        className="flex items-center gap-3 p-3 rounded-xl bg-elevated border border-divider hover:border-logo-blue/20 transition-colors"
                                                    >
                                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                                                            participant.user.role === 'TRAINER'
                                                                ? 'bg-logo-yellow/10 text-logo-yellow'
                                                                : 'bg-logo-blue/10 text-logo-blue'
                                                        }`}>
                                                            {participant.user.fullName[0]}
                                                        </div>
                                                        <div className="flex-1">
                                                            <p className="font-bold text-sm text-heading">
                                                                {isMe ? 'Moi' : participant.user.fullName}
                                                            </p>
                                                            <p className="text-[10px] text-subtle font-bold uppercase tracking-wide">
                                                                {isMe 
                                                                    ? user?.role === 'TRAINER' ? 'Formateur' : 'Étudiant'
                                                                    : participant.user.role === 'TRAINER' ? 'Formateur' : 'Étudiant'
                                                                }
                                                            </p>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default MessagesPage;
