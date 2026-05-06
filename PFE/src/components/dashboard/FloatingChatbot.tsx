import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import { motion, AnimatePresence, useDragControls, useAnimation } from 'framer-motion';
import {
    X,
    Send,
    Trash2,
    Sparkles,
    Bot,
    User,
    BookOpen,
    ChevronDown,
    Loader2,
    Zap,
    GraduationCap,
    HelpCircle,
    Lightbulb,
    Pin,
} from 'lucide-react';
import { aiChatService, type AiCourse } from '../../services/aiChatService';
import { useTheme } from '../../context/ThemeContext';

// ─── Simple Markdown Renderer ───
const renderMarkdown = (text: string) => {
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];
    let inCodeBlock = false;
    let codeBuffer: string[] = [];

    lines.forEach((line, i) => {
        // Code block toggle
        if (line.trim().startsWith('```')) {
            if (inCodeBlock) {
                elements.push(
                    <pre key={`code-${i}`} className="bg-slate-100 dark:bg-black/30 rounded-xl p-3 my-2 overflow-x-auto text-[13px] font-mono text-blue-700 dark:text-emerald-300 border border-divider">
                        <code>{codeBuffer.join('\n')}</code>
                    </pre>
                );
                codeBuffer = [];
                inCodeBlock = false;
            } else {
                inCodeBlock = true;
            }
            return;
        }

        if (inCodeBlock) {
            codeBuffer.push(line);
            return;
        }

        // Empty line
        if (!line.trim()) {
            elements.push(<div key={i} className="h-2" />);
            return;
        }

        // List items
        if (line.trim().startsWith('- ') || line.trim().startsWith('• ')) {
            const content = line.trim().substring(2);
            elements.push(
                <div key={i} className="flex gap-2 ml-1 my-0.5">
                    <span className="text-logo-blue mt-0.5 shrink-0">•</span>
                    <span dangerouslySetInnerHTML={{ __html: inlineFormat(content) }} />
                </div>
            );
            return;
        }

        // Numbered list
        const numMatch = line.trim().match(/^(\d+)\.\s(.+)/);
        if (numMatch) {
            elements.push(
                <div key={i} className="flex gap-2 ml-1 my-0.5">
                    <span className="text-logo-yellow font-bold shrink-0">{numMatch[1]}.</span>
                    <span dangerouslySetInnerHTML={{ __html: inlineFormat(numMatch[2]) }} />
                </div>
            );
            return;
        }

        // Regular line
        elements.push(
            <div key={i} dangerouslySetInnerHTML={{ __html: inlineFormat(line) }} />
        );
    });

    // Close unclosed code block
    if (inCodeBlock && codeBuffer.length > 0) {
        elements.push(
            <pre key="code-end" className="bg-slate-100 dark:bg-black/30 rounded-xl p-3 my-2 overflow-x-auto text-[13px] font-mono text-blue-700 dark:text-emerald-300 border border-divider">
                <code>{codeBuffer.join('\n')}</code>
            </pre>
        );
    }

    return elements;
};

const inlineFormat = (text: string): string => {
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong class="text-heading font-bold">$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`(.*?)`/g, '<code class="bg-slate-100 dark:bg-elevated px-1.5 py-0.5 rounded text-[12px] font-mono text-logo-blue dark:text-logo-yellow">$1</code>');
};

// ─── Suggestion Chips ───
const SUGGESTIONS = [
    { icon: HelpCircle, text: 'Explique-moi le dernier cours', color: 'text-logo-blue' },
    { icon: GraduationCap, text: 'Comment préparer mon examen ?', color: 'text-logo-yellow' },
    { icon: Lightbulb, text: 'Donne-moi des exercices pratiques', color: 'text-emerald-400' },
    { icon: Zap, text: 'Résume les points clés du chapitre', color: 'text-logo-blue' },
];

// ─── Typing Cursor ───
const TypingCursor = memo(() => (
    <span className="inline-block w-2 h-4 bg-logo-blue rounded-sm ml-0.5 animate-pulse" />
));

// ─── Chat Message Bubble ───
const ChatBubble = memo(({ msg, isStreaming }: { msg: { role: string; content: string; course?: { title: string } | null }; isStreaming?: boolean }) => {
    const isUser = msg.role === 'user';

    return (
        <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.2 }}
            className={`flex gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
        >
            {/* Avatar */}
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-1 ${isUser
                    ? 'bg-logo-blue/20 text-logo-blue'
                    : 'bg-gradient-to-br from-logo-blue/20 to-riot-teal/20 text-logo-blue'
                }`}>
                {isUser ? <User size={14} /> : <Sparkles size={14} />}
            </div>

            {/* Bubble */}
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed relative ${isUser
                    ? 'bg-gradient-to-br from-logo-blue to-indigo-600 text-white rounded-tr-md shadow-lg shadow-logo-blue/10'
                    : 'bg-elevated/70 backdrop-blur-md border border-divider text-body rounded-tl-md shadow-sm'
                }`}>
                {isUser ? (
                    <span>{msg.content}</span>
                ) : (
                    <div className="space-y-0.5">
                        {renderMarkdown(msg.content)}
                        {isStreaming && <TypingCursor />}
                    </div>
                )}
                {msg.course && (
                    <div className={`flex items-center gap-1.5 mt-2 pt-2 border-t ${isUser ? 'border-white/20 text-white/70' : 'border-divider-soft text-subtle'
                        } text-[10px]`}>
                        <BookOpen size={10} />
                        {msg.course.title}
                    </div>
                )}
            </div>
        </motion.div>
    );
});

// ─── Main Component ───
const FloatingChatbot: React.FC = () => {
    const { isDark } = useTheme();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Array<{ id: number; role: string; content: string; course?: { title: string } | null }>>([]);
    const [input, setInput] = useState('');
    const [isStreaming, setIsStreaming] = useState(false);
    const [courses, setCourses] = useState<AiCourse[]>([]);
    const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
    const [showCourseSelector, setShowCourseSelector] = useState(false);
    const [isLoadingHistory, setIsLoadingHistory] = useState(false);
    const [hasLoaded, setHasLoaded] = useState(false);
    const [currentCorner, setCurrentCorner] = useState<'br' | 'bl' | 'tr' | 'tl'>('br');
    const [isPinned, setIsPinned] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const abortRef = useRef<AbortController | null>(null);
    const streamIdRef = useRef(0);
    const dragControls = useDragControls();
    const controls = useAnimation();
    const isDragging = useRef(false);

    // Click outside to close
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (isOpen && !isPinned && containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen, isPinned]);

    // Auto-scroll to bottom
    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, []);

    const handleDragStart = () => {
        isDragging.current = true;
    };

    const handleDragEnd = (_event: any, info: any) => {
        const margin = 24;
        const width = window.innerWidth;
        const height = window.innerHeight;
        const buttonSize = 56;

        // info.point is absolute viewport coordinates
        const { x, y } = info.point;

        // Target corners (absolute)
        const corners = [
            { id: 'tl', x: margin + buttonSize / 2, y: margin + buttonSize / 2 },
            { id: 'tr', x: width - margin - buttonSize / 2, y: margin + buttonSize / 2 },
            { id: 'bl', x: margin + buttonSize / 2, y: height - margin - buttonSize / 2 },
            { id: 'br', x: width - margin - buttonSize / 2, y: height - margin - buttonSize / 2 }
        ];

        // Find nearest corner
        const nearest = corners.reduce((prev, curr) => {
            const prevDist = Math.hypot(x - prev.x, y - prev.y);
            const currDist = Math.hypot(x - curr.x, y - curr.y);
            return currDist < prevDist ? curr : prev;
        });

        setCurrentCorner(nearest.id as any);

        // Calculate offset from the original "bottom-6 right-6" center
        // Original center: x = width - 24 - 28, y = height - 24 - 28
        const originX = width - margin - buttonSize / 2;
        const originY = height - margin - buttonSize / 2;

        const targetX = nearest.x - originX;
        const targetY = nearest.y - originY;

        controls.start({
            x: targetX,
            y: targetY,
            transition: { type: 'spring', damping: 20, stiffness: 200 }
        });

        // Small delay to prevent clearing dragging status before onClick fires
        setTimeout(() => {
            isDragging.current = false;
        }, 100);
    };

    const toggleOpen = () => {
        if (!isDragging.current) {
            setIsOpen(!isOpen);
        }
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, scrollToBottom]);

    // Load history + courses on first open
    useEffect(() => {
        if (isOpen && !hasLoaded) {
            setHasLoaded(true);
            setIsLoadingHistory(true);

            Promise.all([
                aiChatService.getHistory(),
                aiChatService.getMyCourses()
            ])
                .then(([history, myCourses]) => {
                    setMessages(history.map(m => ({
                        id: m.id,
                        role: m.role,
                        content: m.content,
                        course: m.course
                    })));
                    setCourses(myCourses);
                })
                .catch(console.error)
                .finally(() => setIsLoadingHistory(false));
        }
    }, [isOpen, hasLoaded]);

    // Focus input when opened
    useEffect(() => {
        if (isOpen && !isLoadingHistory) {
            setTimeout(() => inputRef.current?.focus(), 300);
        }
    }, [isOpen, isLoadingHistory]);

    const handleSend = () => {
        const trimmed = input.trim();
        if (!trimmed || isStreaming) return;

        const userMsg = {
            id: Date.now(),
            role: 'user' as const,
            content: trimmed,
            course: selectedCourse ? { title: selectedCourse.title } : null
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsStreaming(true);

        const streamId = ++streamIdRef.current;

        // Add placeholder assistant message
        const assistantMsg = { id: Date.now() + 1, role: 'assistant' as const, content: '', course: userMsg.course };
        setMessages(prev => [...prev, assistantMsg]);

        abortRef.current = aiChatService.streamMessage(
            trimmed,
            selectedCourseId,
            (content) => {
                if (streamIdRef.current !== streamId) return;
                setMessages(prev => {
                    const updated = [...prev];
                    const last = updated[updated.length - 1];
                    if (last.role === 'assistant') {
                        updated[updated.length - 1] = { ...last, content: last.content + content };
                    }
                    return updated;
                });
            },
            () => {
                if (streamIdRef.current !== streamId) return;
                setIsStreaming(false);
            },
            (error) => {
                if (streamIdRef.current !== streamId) return;
                setMessages(prev => {
                    const updated = [...prev];
                    const last = updated[updated.length - 1];
                    if (last.role === 'assistant' && !last.content) {
                        updated[updated.length - 1] = { ...last, content: `❌ ${error}` };
                    }
                    return updated;
                });
                setIsStreaming(false);
            },
            // onReplace — sécurité : remplacement complet si fuite détectée
            (safeContent) => {
                if (streamIdRef.current !== streamId) return;
                setMessages(prev => {
                    const updated = [...prev];
                    const last = updated[updated.length - 1];
                    if (last.role === 'assistant') {
                        updated[updated.length - 1] = { ...last, content: safeContent };
                    }
                    return updated;
                });
            }
        );
    };

    const handleClear = async () => {
        if (isStreaming) {
            abortRef.current?.abort();
            setIsStreaming(false);
        }
        try {
            await aiChatService.clearHistory();
            setMessages([]);
        } catch { /* silent */ }
    };

    const handleSuggestionClick = (text: string) => {
        setInput(text);
        setTimeout(() => inputRef.current?.focus(), 50);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const selectedCourse = courses.find(c => c.id === selectedCourseId);

    return (
        <motion.div
            ref={containerRef}
            drag={!isPinned}
            dragControls={dragControls}
            dragListener={false}
            dragMomentum={true}
            dragElastic={0.5}
            animate={controls}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            dragConstraints={{
                left: -window.innerWidth + 100,
                right: 50,
                top: -window.innerHeight + 100,
                bottom: 50
            }}
            className="fixed bottom-6 right-6 z-[100] touch-none"
        >
            {/* ═══ Floating Button ═══ */}
            <AnimatePresence>
                {!isOpen && (
                    <motion.button
                        onPointerDown={(e) => !isPinned && dragControls.start(e)}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={toggleOpen}
                        className={`w-14 h-14 rounded-2xl shadow-2xl flex items-center justify-center group cursor-grab active:cursor-grabbing relative transition-colors touch-none ${isDark
                                ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white'
                                : 'bg-gradient-to-br from-logo-blue to-riot-teal text-white'
                            }`}
                    >
                        {/* Glow ring */}
                        <div className={`absolute inset-0 rounded-2xl opacity-40 blur-lg group-hover:opacity-60 transition-opacity ${isDark ? 'bg-blue-500' : 'bg-gradient-to-br from-logo-blue to-riot-teal'
                            }`} />
                        <div className="absolute inset-0 rounded-2xl border border-white/20" />

                        <Sparkles size={22} className="relative z-10" />

                        {/* Pulse indicator */}
                        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-logo-yellow rounded-full border-2 border-surface shadow-lg shadow-logo-yellow/40">
                            <span className="absolute inset-0 rounded-full bg-logo-yellow animate-ping opacity-40" />
                        </span>
                    </motion.button>
                )}
            </AnimatePresence>

            {/* ═══ Chat Panel ═══ */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{
                            opacity: 0,
                            y: currentCorner.startsWith('t') ? -20 : 20,
                            scale: 0.95
                        }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{
                            opacity: 0,
                            y: currentCorner.startsWith('t') ? -20 : 20,
                            scale: 0.95
                        }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className={`absolute w-[calc(100vw-2rem)] sm:w-[400px] h-[580px] max-h-[85vh] flex flex-col rounded-[1.75rem] overflow-hidden border border-divider shadow-2xl shadow-black/40 ${currentCorner === 'br' ? 'bottom-0 right-0' :
                                currentCorner === 'bl' ? 'bottom-0 left-0' :
                                    currentCorner === 'tr' ? 'top-0 right-0' :
                                        'top-0 left-0'
                            }`}
                        style={{
                            background: isDark
                                ? 'linear-gradient(165deg, #0f1218 0%, #080a0f 100%)'
                                : 'var(--t-card)'
                        }}
                    >
                        {/* ─── Header / Drag Handle ─── */}
                        <div
                            onPointerDown={(e) => !isPinned && dragControls.start(e)}
                            className={`relative px-5 pt-5 pb-4 border-b border-divider shrink-0 select-none touch-none ${!isPinned ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'}`}
                        >
                            {/* Ambient glow */}
                            <div className="absolute top-0 left-0 w-32 h-32 bg-logo-blue/10 blur-[40px] rounded-full -ml-10 -mt-10 pointer-events-none" />
                            <div className="absolute top-0 right-0 w-20 h-20 bg-riot-teal/10 blur-[30px] rounded-full -mr-5 -mt-5 pointer-events-none" />

                            <div className="relative flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    {/* Bot Avatar */}
                                    <div className="relative">
                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-logo-blue/20 to-riot-teal/20 border border-divider flex items-center justify-center">
                                            <Bot size={20} className="text-logo-blue" />
                                        </div>
                                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-surface" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-black text-heading flex items-center gap-2">
                                            EduBot
                                            <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-logo-blue/10 text-logo-blue border border-logo-blue/20">IA</span>
                                        </h3>
                                        <p className="text-[10px] text-subtle font-medium">Assistant pédagogique intelligent</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={() => setIsPinned(!isPinned)}
                                        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${isPinned
                                                ? 'bg-logo-yellow/20 text-logo-yellow shadow-lg shadow-logo-yellow/10 border border-logo-yellow/30'
                                                : 'text-subtle hover:text-heading hover:bg-elevated'
                                            }`}
                                        title={isPinned ? "Déépingler" : "Épingler le chat (ne ferme pas auto)"}
                                    >
                                        {isPinned ? <Pin size={14} className="fill-current" /> : <Pin size={14} />}
                                    </button>
                                    {messages.length > 0 && (
                                        <button
                                            onClick={handleClear}
                                            className="w-8 h-8 rounded-lg flex items-center justify-center text-subtle hover:text-red-400 hover:bg-red-500/10 transition-all"
                                            title="Effacer l'historique"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => setIsOpen(false)}
                                        className="w-8 h-8 rounded-lg flex items-center justify-center text-subtle hover:text-heading hover:bg-elevated transition-colors"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            </div>

                            {/* Course Context Selector */}
                            {courses.length > 0 && (
                                <div className="relative mt-3">
                                    <button
                                        onClick={() => setShowCourseSelector(!showCourseSelector)}
                                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest border transition-all ${selectedCourseId
                                                ? 'bg-logo-blue/15 border-logo-blue/30 text-logo-blue'
                                                : 'bg-elevated/50 border-divider text-subtle hover:bg-elevated hover:text-heading'
                                            }`}
                                    >
                                        <div className="flex items-center gap-2 min-w-0">
                                            <BookOpen size={12} className="shrink-0" />
                                            <span className="truncate">
                                                {selectedCourse ? selectedCourse.title : 'Sélectionner un cours pour le contexte'}
                                            </span>
                                        </div>
                                        <ChevronDown size={12} className={`shrink-0 transition-transform ${showCourseSelector ? 'rotate-180' : ''}`} />
                                    </button>

                                    <AnimatePresence>
                                        {showCourseSelector && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -5 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -5 }}
                                                className="absolute top-full left-0 right-0 mt-1 bg-card border border-divider rounded-xl shadow-2xl z-10 max-h-40 overflow-y-auto"
                                                style={{ scrollbarWidth: 'thin' }}
                                            >
                                                <button
                                                    onClick={() => { setSelectedCourseId(null); setShowCourseSelector(false); }}
                                                    className={`w-full text-left px-3 py-2.5 text-[11px] font-medium transition-colors ${!selectedCourseId ? 'text-logo-blue bg-logo-blue/5' : 'text-body hover:bg-elevated'
                                                        }`}
                                                >
                                                    Aucun cours (discussion générale)
                                                </button>
                                                {courses.map(c => (
                                                    <button
                                                        key={c.id}
                                                        onClick={() => { setSelectedCourseId(c.id); setShowCourseSelector(false); }}
                                                        className={`w-full text-left px-3 py-2.5 text-[11px] font-medium transition-colors border-t border-divider-soft ${selectedCourseId === c.id ? 'text-logo-blue bg-logo-blue/5' : 'text-body hover:bg-elevated'
                                                            }`}
                                                    >
                                                        <span className="block truncate">{c.title}</span>
                                                        <span className="text-[9px] text-subtle">
                                                            {c.subject || c.language || ''} {c.level?.name ? `· ${c.level.name}` : ''}
                                                        </span>
                                                    </button>
                                                ))}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            )}
                        </div>

                        {/* ─── Messages Area ─── */}
                        <div
                            className="flex-1 overflow-y-auto px-4 py-4 space-y-4"
                            style={{ scrollbarWidth: 'thin' }}
                            onClick={() => setShowCourseSelector(false)}
                        >
                            {isLoadingHistory ? (
                                <div className="flex flex-col items-center justify-center h-full gap-3 text-subtle">
                                    <Loader2 size={24} className="animate-spin opacity-40" />
                                    <span className="text-xs font-medium">Chargement...</span>
                                </div>
                            ) : messages.length === 0 ? (
                                /* ─── Welcome / Suggestions ─── */
                                <div className="flex flex-col items-center justify-center h-full gap-6 px-2">
                                    {/* Welcome */}
                                    <div className="text-center space-y-3">
                                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-logo-blue/10 to-riot-teal/10 border border-divider flex items-center justify-center mx-auto">
                                            <Sparkles size={28} className="text-logo-blue" />
                                        </div>
                                        <div>
                                            <h4 className="text-lg font-black text-heading">Salut ! Je suis EduBot 👋</h4>
                                            <p className="text-xs text-subtle mt-1 leading-relaxed max-w-[260px] mx-auto">
                                                Ton assistant IA personnel. Pose-moi des questions sur tes cours, demande des explications ou des exercices !
                                            </p>
                                        </div>
                                    </div>

                                    {/* Suggestion chips */}
                                    <div className="w-full space-y-2">
                                        <p className="text-[9px] font-bold uppercase tracking-widest text-subtle text-center">Suggestions</p>
                                        <div className="grid grid-cols-1 gap-2">
                                            {SUGGESTIONS.map((s, i) => (
                                                <button
                                                    key={i}
                                                    onClick={() => handleSuggestionClick(s.text)}
                                                    className="flex items-center gap-3 px-4 py-3 rounded-xl bg-card border border-divider text-left hover:bg-divider-soft hover:border-divider hover:scale-[1.01] transition-all group shadow-sm"
                                                >
                                                    <div className={`p-2 rounded-lg bg-card border border-divider shadow-inner group-hover:bg-elevated transition-colors`}>
                                                        <s.icon size={14} className={`${s.color} shrink-0 group-hover:scale-110 transition-transform`} />
                                                    </div>
                                                    <span className="text-[12px] text-body font-black uppercase tracking-tight group-hover:text-heading transition-colors">{s.text}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                /* ─── Message List ─── */
                                <>
                                    {messages.map((msg, i) => (
                                        <ChatBubble
                                            key={msg.id}
                                            msg={msg}
                                            isStreaming={isStreaming && i === messages.length - 1 && msg.role === 'assistant'}
                                        />
                                    ))}

                                    {/* Streaming loader when assistant message is empty */}
                                    {isStreaming && messages.length > 0 && messages[messages.length - 1].role === 'assistant' && messages[messages.length - 1].content === '' && (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="flex gap-2.5"
                                        >
                                            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-riot-teal/20 to-logo-blue/20 flex items-center justify-center shrink-0 mt-1">
                                                <Sparkles size={14} className="text-logo-blue animate-pulse" />
                                            </div>
                                            <div className="bg-elevated border border-divider rounded-2xl rounded-tl-md px-4 py-3 shadow-sm">
                                                <div className="flex items-center gap-1.5">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-logo-blue animate-bounce" style={{ animationDelay: '0ms' }} />
                                                    <div className="w-1.5 h-1.5 rounded-full bg-logo-blue animate-bounce" style={{ animationDelay: '150ms' }} />
                                                    <div className="w-1.5 h-1.5 rounded-full bg-logo-blue animate-bounce" style={{ animationDelay: '300ms' }} />
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* ─── Input Area ─── */}
                        <div className="shrink-0 px-4 pb-4 pt-2 border-t border-divider">
                            {selectedCourse && (
                                <div className="flex items-center gap-1.5 mb-2 px-1">
                                    <BookOpen size={10} className="text-logo-blue" />
                                    <span className="text-[10px] text-logo-blue font-medium truncate">Contexte: {selectedCourse.title}</span>
                                    <button
                                        onClick={() => setSelectedCourseId(null)}
                                        className="text-subtle hover:text-heading ml-auto"
                                    >
                                        <X size={10} />
                                    </button>
                                </div>
                            )}
                            <div className="flex items-center gap-2">
                                <div className="flex-1 relative">
                                    <input
                                        ref={inputRef}
                                        type="text"
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        placeholder={isStreaming ? 'EduBot réfléchit...' : 'Pose ta question...'}
                                        disabled={isStreaming}
                                        className="w-full bg-elevated border border-divider rounded-xl pl-4 pr-4 py-3 text-[13px] text-heading placeholder:text-subtle focus:outline-none focus:border-logo-blue/30 transition-all disabled:opacity-50 shadow-inner"
                                    />
                                </div>
                                <button
                                    onClick={handleSend}
                                    disabled={!input.trim() || isStreaming}
                                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-all ${input.trim() && !isStreaming
                                            ? 'bg-logo-blue text-white shadow-lg shadow-logo-blue/20 hover:bg-logo-blue/90 active:scale-95'
                                            : 'bg-elevated text-subtle opacity-50 cursor-not-allowed'
                                        }`}
                                >
                                    {isStreaming ? (
                                        <Loader2 size={16} className="animate-spin" />
                                    ) : (
                                        <Send size={16} />
                                    )}
                                </button>
                            </div>
                            <p className="text-[9px] text-subtle text-center mt-2 font-medium">
                                Propulsé par IA · Les réponses peuvent contenir des erreurs
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default FloatingChatbot;
