import { Send, MessageSquare, Paperclip, Smile, ChevronLeft, MoreVertical } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import React, { useEffect, useState } from 'react';


const MessagesPage: React.FC = () => {
    const { user } = useAuth();
    const [selectedChat, setSelectedChat] = useState<number | null>(user?.classId || null);
    const [messages, setMessages] = useState<any[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [className, setClassName] = useState('Ma Classe');

    const fetchMessages = async () => {
        if (user?.classId) {
            try {
                const response = await api.get(`/chat/${user.classId}`);
                setMessages(response.data.data);
            } catch (error) {
                console.error("Failed to fetch messages", error);
            }
        }
    };

    useEffect(() => {
        if (user?.classId) {
            fetchMessages();
            // Optional: Set up polling
            const interval = setInterval(fetchMessages, 5000);
            return () => clearInterval(interval);
        }
    }, [user]);

    useEffect(() => {
        const fetchClassName = async () => {
            if (user?.classId) {
                try {
                    const response = await api.get(`/classes/${user.classId}`);
                    setClassName(response.data.data.name);
                } catch (error) {
                    console.error("Failed to fetch class name", error);
                }
            }
        };
        fetchClassName();
    }, [user]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !user?.classId) return;

        try {
            await api.post('/chat', {
                content: newMessage,
                classId: user.classId,
                senderId: user.id
            });
            setNewMessage('');
            fetchMessages();
        } catch (error) {
            console.error("Failed to send message", error);
        }
    };


    const SidebarContent = () => (
        <div className="flex flex-col h-full gap-4">
            <h2 className="text-2xl font-black px-2 mb-2">Messages</h2>
            <div className="flex-1 overflow-y-auto space-y-1 lg:space-y-2 pr-2 custom-scrollbar">
                {user?.classId && (
                    <div
                        onClick={() => setSelectedChat(user.classId!)}
                        className={`p-4 rounded-[2rem] border transition-all cursor-pointer ${selectedChat === user.classId
                            ? 'bg-logo-blue/10 border-logo-blue/50'
                            : 'bg-white/5 border-white/10 hover:border-white/20'
                            }`}
                    >
                        <div className="flex gap-4">
                            <div className="relative shrink-0">
                                <div className="w-12 h-12 rounded-2xl bg-logo-blue/20 flex items-center justify-center font-bold text-logo-blue">
                                    <MessageSquare />
                                </div>
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start mb-1">
                                    <h4 className="font-bold text-sm truncate">{className}</h4>
                                </div>
                                <p className="text-xs text-slate-400 truncate font-medium">Chat de groupe</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );

    const activeChatData = user?.classId === selectedChat ? { name: className, online: true } : null;


    return (
        <div className="h-[calc(100vh-180px)] lg:h-[calc(100vh-160px)] flex gap-6 relative overflow-hidden">
            {/* Left Side: Conversation List (Visible on Desktop OR when no chat selected on Mobile) */}
            <div className={`w-full lg:w-80 flex-col ${selectedChat ? 'hidden lg:flex' : 'flex'}`}>
                <SidebarContent />
            </div>

            {/* Right Side: Chat Window (Visible on Desktop OR when chat selected on Mobile) */}
            <div className={`flex-1 flex flex-col bg-white/[0.03] border border-white/10 rounded-[2rem] lg:rounded-[3rem] overflow-hidden transition-all duration-300 ${!selectedChat ? 'hidden lg:flex' : 'flex'}`}>
                {selectedChat && activeChatData ? (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex-1 flex flex-col"
                    >
                        {/* Chat Header */}
                        <div className="p-4 lg:p-6 border-b border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-3 lg:gap-4">
                                <button
                                    onClick={() => setSelectedChat(null)}
                                    className="lg:hidden p-2 -ml-2 text-slate-400 hover:text-white transition-colors"
                                >
                                    <ChevronLeft className="w-6 h-6" />
                                </button>
                                <div className="w-8 h-8 lg:w-10 h-10 rounded-lg lg:rounded-xl bg-logo-blue/20 flex items-center justify-center text-logo-blue font-bold text-sm lg:text-base">
                                    {activeChatData.name[0]}
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm lg:text-base">{activeChatData.name}</h3>
                                    <span className="text-[9px] lg:text-[10px] text-riot-teal font-black uppercase tracking-widest">
                                        {activeChatData.online ? 'En ligne' : 'Hors ligne'}
                                    </span>
                                </div>
                            </div>
                            <button className="p-2 text-slate-500 hover:text-white">
                                <MoreVertical className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 p-4 lg:p-8 overflow-y-auto space-y-4 lg:space-y-6 custom-scrollbar">
                            {messages.map((msg) => {
                                const fromMe = msg.senderId === user?.id;
                                return (
                                    <div key={msg.id} className={`flex ${fromMe ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`flex flex-col ${fromMe ? 'items-end' : 'items-start'} max-w-[85%] lg:max-w-[70%] space-y-1`}>
                                            {!fromMe && <span className="text-[10px] text-slate-500 font-bold ml-1">{msg.sender?.fullName}</span>}
                                            <div className={`p-4 rounded-2xl lg:rounded-3xl shadow-sm ${fromMe
                                                ? 'bg-logo-blue text-white rounded-tr-none'
                                                : 'bg-white/5 border border-white/10 text-slate-300 rounded-tl-none'
                                                }`}>
                                                <p className="text-xs lg:text-sm font-medium leading-relaxed">{msg.content}</p>
                                            </div>
                                            <p className="text-[9px] lg:text-[10px] text-slate-500 font-bold uppercase tracking-widest px-1">
                                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>


                        {/* Input Area */}
                        <form onSubmit={handleSendMessage} className="p-4 lg:p-6 bg-white/5 border-t border-white/10">
                            <div className="bg-riot-obsidian border border-white/10 rounded-xl lg:rounded-2xl flex items-center gap-2 lg:gap-4 px-4 lg:px-6 py-3 lg:py-4 focus-within:border-logo-blue/50 transition-all">
                                <button type="button" className="text-slate-500 hover:text-white transition-colors shrink-0">
                                    <Paperclip className="w-5 h-5" />
                                </button>
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Écrivez votre message..."
                                    className="bg-transparent border-none focus:outline-none text-xs lg:text-sm text-white placeholder:text-slate-600 flex-1 min-w-0"
                                />
                                <button type="button" className="hidden sm:block text-slate-500 hover:text-white transition-colors shrink-0">
                                    <Smile className="w-5 h-5" />
                                </button>
                                <button type="submit" className="w-8 h-8 lg:w-10 lg:h-10 bg-logo-blue text-white rounded-lg lg:rounded-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-lg shadow-logo-blue/20 shrink-0">
                                    <Send className="w-4 h-4 lg:w-5 h-5" />
                                </button>
                            </div>
                        </form>

                    </motion.div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-500 p-8 text-center bg-white/[0.01]">
                        <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                            <MessageSquare className="w-10 h-10 opacity-20" />
                        </div>
                        <h3 className="text-white font-bold mb-2">Vos messages</h3>
                        <p className="text-xs lg:text-sm max-w-xs text-slate-500">
                            Sélectionnez une conversation dans la liste pour commencer à échanger avec vos formateurs ou collègues.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MessagesPage;
