import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
    Lightbulb
} from 'lucide-react';
import { aiChatService, type AiCourse } from '../../services/aiChatService';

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
                    <pre key={`code-${i}`} className="bg-black/30 rounded-xl p-3 my-2 overflow-x-auto text-[13px] font-mono text-emerald-300 border border-white/5">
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
            <pre key="code-end" className="bg-black/30 rounded-xl p-3 my-2 overflow-x-auto text-[13px] font-mono text-emerald-300 border border-white/5">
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
        .replace(/`(.*?)`/g, '<code class="bg-white/10 px-1.5 py-0.5 rounded text-[12px] font-mono text-logo-yellow">$1</code>');
};

// ─── Suggestion Chips ───
const SUGGESTIONS = [
    { icon: HelpCircle, text: 'Explique-moi le dernier cours', color: 'text-logo-blue' },
    { icon: GraduationCap, text: 'Comment préparer mon examen ?', color: 'text-logo-yellow' },
    { icon: Lightbulb, text: 'Donne-moi des exercices pratiques', color: 'text-emerald-400' },
    { icon: Zap, text: 'Résume les points clés du chapitre', color: 'text-purple-400' },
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
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-1 ${
                isUser
                    ? 'bg-logo-blue/20 text-logo-blue'
                    : 'bg-gradient-to-br from-purple-500/20 to-logo-blue/20 text-purple-400'
            }`}>
                {isUser ? <User size={14} /> : <Sparkles size={14} />}
            </div>

            {/* Bubble */}
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed ${
                isUser
                    ? 'bg-logo-blue text-white rounded-tr-md'
                    : 'bg-white/[0.05] border border-white/[0.08] text-body rounded-tl-md'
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
                    <div className={`flex items-center gap-1.5 mt-2 pt-2 border-t ${
                        isUser ? 'border-white/20 text-white/70' : 'border-white/5 text-subtle'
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
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Array<{ id: number; role: string; content: string; course?: { title: string } | null }>>([]);
    const [input, setInput] = useState('');
    const [isStreaming, setIsStreaming] = useState(false);
    const [courses, setCourses] = useState<AiCourse[]>([]);
    const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
    const [showCourseSelector, setShowCourseSelector] = useState(false);
    const [isLoadingHistory, setIsLoadingHistory] = useState(false);
    const [hasLoaded, setHasLoaded] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const abortRef = useRef<AbortController | null>(null);
    const streamIdRef = useRef(0);

    // Auto-scroll to bottom
    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, []);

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
        <>
            {/* ═══ Floating Button ═══ */}
            <AnimatePresence>
                {!isOpen && (
                    <motion.button
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setIsOpen(true)}
                        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl bg-gradient-to-br from-logo-blue to-purple-600 text-white shadow-2xl shadow-logo-blue/30 flex items-center justify-center group"
                    >
                        {/* Glow ring */}
                        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-logo-blue to-purple-600 opacity-40 blur-lg group-hover:opacity-60 transition-opacity" />
                        <div className="absolute inset-0 rounded-2xl border border-white/20" />

                        <Sparkles size={22} className="relative z-10" />

                        {/* Pulse indicator */}
                        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-logo-yellow rounded-full border-2 border-[#050505] shadow-lg shadow-logo-yellow/40">
                            <span className="absolute inset-0 rounded-full bg-logo-yellow animate-ping opacity-40" />
                        </span>
                    </motion.button>
                )}
            </AnimatePresence>

            {/* ═══ Chat Panel ═══ */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="fixed bottom-6 right-6 z-50 w-[400px] h-[580px] max-h-[85vh] flex flex-col rounded-[1.75rem] overflow-hidden border border-white/10 shadow-2xl shadow-black/40"
                        style={{ background: 'linear-gradient(165deg, #0f1218 0%, #080a0f 100%)' }}
                    >
                        {/* ─── Header ─── */}
                        <div className="relative px-5 pt-5 pb-4 border-b border-white/[0.06] shrink-0">
                            {/* Ambient glow */}
                            <div className="absolute top-0 left-0 w-32 h-32 bg-logo-blue/10 blur-[40px] rounded-full -ml-10 -mt-10 pointer-events-none" />
                            <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/10 blur-[30px] rounded-full -mr-5 -mt-5 pointer-events-none" />

                            <div className="relative flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    {/* Bot Avatar */}
                                    <div className="relative">
                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-logo-blue/20 to-purple-500/20 border border-white/10 flex items-center justify-center">
                                            <Bot size={20} className="text-logo-blue" />
                                        </div>
                                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#0f1218]" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-black text-heading flex items-center gap-2">
                                            EduBot
                                            <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-logo-blue/10 text-logo-blue border border-logo-blue/20">IA</span>
                                        </h3>
                                        <p className="text-[10px] text-subtle font-medium">Assistant pédagogique intelligent</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-1.5">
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
                                        className="w-8 h-8 rounded-lg flex items-center justify-center text-subtle hover:text-heading hover:bg-white/5 transition-all"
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
                                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[11px] font-bold border transition-all ${
                                            selectedCourseId
                                                ? 'bg-logo-blue/10 border-logo-blue/20 text-logo-blue'
                                                : 'bg-white/[0.03] border-white/[0.06] text-subtle hover:border-white/10'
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
                                                className="absolute top-full left-0 right-0 mt-1 bg-[#12151c] border border-white/10 rounded-xl shadow-2xl z-10 max-h-40 overflow-y-auto"
                                                style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.1) transparent' }}
                                            >
                                                <button
                                                    onClick={() => { setSelectedCourseId(null); setShowCourseSelector(false); }}
                                                    className={`w-full text-left px-3 py-2.5 text-[11px] font-medium transition-colors ${
                                                        !selectedCourseId ? 'text-logo-blue bg-logo-blue/5' : 'text-body hover:bg-white/5'
                                                    }`}
                                                >
                                                    Aucun cours (discussion générale)
                                                </button>
                                                {courses.map(c => (
                                                    <button
                                                        key={c.id}
                                                        onClick={() => { setSelectedCourseId(c.id); setShowCourseSelector(false); }}
                                                        className={`w-full text-left px-3 py-2.5 text-[11px] font-medium transition-colors border-t border-white/[0.03] ${
                                                            selectedCourseId === c.id ? 'text-logo-blue bg-logo-blue/5' : 'text-body hover:bg-white/5'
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
                            style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.08) transparent' }}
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
                                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-logo-blue/10 to-purple-500/10 border border-white/[0.06] flex items-center justify-center mx-auto">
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
                                                    className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-left hover:bg-white/[0.06] hover:border-white/10 transition-all group"
                                                >
                                                    <s.icon size={14} className={`${s.color} shrink-0 group-hover:scale-110 transition-transform`} />
                                                    <span className="text-[12px] text-body font-medium group-hover:text-heading transition-colors">{s.text}</span>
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
                                            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500/20 to-logo-blue/20 flex items-center justify-center shrink-0 mt-1">
                                                <Sparkles size={14} className="text-purple-400 animate-pulse" />
                                            </div>
                                            <div className="bg-white/[0.05] border border-white/[0.08] rounded-2xl rounded-tl-md px-4 py-3">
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
                        <div className="shrink-0 px-4 pb-4 pt-2 border-t border-white/[0.06]">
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
                                        className="w-full bg-white/[0.05] border border-white/[0.08] rounded-xl pl-4 pr-4 py-3 text-[13px] text-heading placeholder:text-slate-600 focus:outline-none focus:border-logo-blue/30 focus:bg-white/[0.07] transition-all disabled:opacity-50"
                                    />
                                </div>
                                <button
                                    onClick={handleSend}
                                    disabled={!input.trim() || isStreaming}
                                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                                        input.trim() && !isStreaming
                                            ? 'bg-logo-blue text-white shadow-lg shadow-logo-blue/20 hover:bg-logo-blue/90 active:scale-95'
                                            : 'bg-white/[0.05] text-slate-600 cursor-not-allowed'
                                    }`}
                                >
                                    {isStreaming ? (
                                        <Loader2 size={16} className="animate-spin" />
                                    ) : (
                                        <Send size={16} />
                                    )}
                                </button>
                            </div>
                            <p className="text-[9px] text-slate-700 text-center mt-2 font-medium">
                                Propulsé par IA · Les réponses peuvent contenir des erreurs
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default FloatingChatbot;
