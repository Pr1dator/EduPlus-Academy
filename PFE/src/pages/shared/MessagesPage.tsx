import { Send, MessageSquare, Paperclip, Smile, ChevronLeft, MoreVertical, Search, Plus, X, Users as UsersIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import React, { useEffect, useState } from 'react';

interface Participant {
    id: number;
    fullName: string;
    role: string;
}

interface ConversationParticipant {
    user: Participant;
}

interface Message {
    id: number;
    content: string;
    createdAt: string;
    senderId: number;
    sender: Participant;
}

interface Conversation {
    id: number;
    name: string | null;
    type: 'DIRECT' | 'GROUP' | 'CLASS';
    participants: ConversationParticipant[];
    messages: Message[];
    updatedAt: string;
}

const MessagesPage: React.FC = () => {
    const { user } = useAuth();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedChat, setSelectedChat] = useState<number | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<Participant[]>([]);
    const [selectedParticipants, setSelectedParticipants] = useState<Participant[]>([]);
    const [isCreatingGroup, setIsCreatingGroup] = useState(false);
    const [groupName, setGroupName] = useState('');

    const fetchConversations = async () => {
        try {
            const response = await api.get('/chat/conversations');
            setConversations(response.data.data);
            if (response.data.data.length > 0 && !selectedChat) {
                // setSelectedChat(response.data.data[0].id);
            }
        } catch (error) {
            console.error("Failed to fetch conversations", error);
        }
    };

    const fetchMessages = async (id: number) => {
        try {
            const response = await api.get(`/chat/conversations/${id}/messages`);
            setMessages(response.data.data);
        } catch (error) {
            console.error("Failed to fetch messages", error);
        }
    };

    useEffect(() => {
        fetchConversations();
        const interval = setInterval(fetchConversations, 10000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (selectedChat) {
            fetchMessages(selectedChat);
            const interval = setInterval(() => fetchMessages(selectedChat), 3000);
            return () => clearInterval(interval);
        }
    }, [selectedChat]);

    useEffect(() => {
        const searchUsers = async () => {
            if (searchQuery.length < 2) {
                setSearchResults([]);
                return;
            }
            try {
                const response = await api.get(`/users/search?query=${searchQuery}`);
                setSearchResults(response.data.data.filter((u: Participant) => u.id !== user?.id));
            } catch (error) {
                console.error("Search failed", error);
            }
        };
        const timeout = setTimeout(searchUsers, 300);
        return () => clearTimeout(timeout);
    }, [searchQuery]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedChat) return;

        try {
            await api.post('/chat/messages', {
                content: newMessage,
                conversationId: selectedChat
            });
            setNewMessage('');
            fetchMessages(selectedChat);
        } catch (error) {
            console.error("Failed to send message", error);
        }
    };

    const startConversation = async (participant: Participant) => {
        try {
            const response = await api.post('/chat/conversations', {
                participantIds: [participant.id],
                type: 'DIRECT'
            });
            setSelectedChat(response.data.data.id);
            setIsSearching(false);
            setSearchQuery('');
            fetchConversations();
        } catch (error) {
            console.error("Failed to start conversation", error);
        }
    };

    const createGroup = async () => {
        if (selectedParticipants.length === 0) return;
        try {
            const response = await api.post('/chat/conversations', {
                participantIds: selectedParticipants.map(p => p.id),
                name: groupName || "Nouveau Groupe",
                type: 'GROUP'
            });
            setSelectedChat(response.data.data.id);
            setIsSearching(false);
            setSelectedParticipants([]);
            setGroupName('');
            fetchConversations();
        } catch (error) {
            console.error("Failed to create group", error);
        }
    };

    const toggleParticipant = (p: Participant) => {
        if (selectedParticipants.find(sp => sp.id === p.id)) {
            setSelectedParticipants(selectedParticipants.filter(sp => sp.id !== p.id));
        } else {
            setSelectedParticipants([...selectedParticipants, p]);
        }
    };

    const activeChat = conversations.find(c => c.id === selectedChat);
    const getChatName = (c: Conversation) => {
        if (c.type === 'CLASS') return c.name || "Classe";
        if (c.type === 'GROUP') return c.name || "Groupe";
        const other = c.participants.find(p => p.user.id !== user?.id);
        return other?.user.fullName || "Utilisateur";
    };

    return (
        <div className="h-[calc(100vh-180px)] lg:h-[calc(100vh-160px)] flex gap-6 relative overflow-hidden">
            {/* Sidebar */}
            <div className={`w-full lg:w-80 flex flex-col gap-4 ${selectedChat ? 'hidden lg:flex' : 'flex'}`}>
                <div className="flex items-center justify-between px-2">
                    <h2 className="text-2xl font-black">Messages</h2>
                    <button
                        onClick={() => setIsSearching(true)}
                        className="p-2 bg-logo-blue/10 text-logo-blue rounded-xl hover:bg-logo-blue/20 transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                    {conversations.map(conv => (
                        <div
                            key={conv.id}
                            onClick={() => setSelectedChat(conv.id)}
                            className={`p-4 rounded-[2rem] border transition-all cursor-pointer ${selectedChat === conv.id
                                ? 'bg-logo-blue/10 border-logo-blue/50'
                                : 'bg-white/5 border-white/10 hover:border-white/20'
                                }`}
                        >
                            <div className="flex gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center font-bold text-logo-blue border border-white/5">
                                    {conv.type === 'CLASS' ? <UsersIcon className="w-6 h-6" /> : getChatName(conv)[0]}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start">
                                        <h4 className="font-bold text-sm truncate">{getChatName(conv)}</h4>
                                    </div>
                                    <p className="text-xs text-slate-400 truncate font-medium">
                                        {conv.messages[0]?.content || 'Aucun message'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                    {conversations.length === 0 && (
                        <div className="text-center py-12 text-slate-500">
                            <p className="text-sm">Aucune conversation</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Chat Area */}
            <div className={`flex-1 flex flex-col bg-white/[0.03] border border-white/10 rounded-[2rem] lg:rounded-[3rem] overflow-hidden transition-all duration-300 ${!selectedChat ? 'hidden lg:flex' : 'flex'}`}>
                {selectedChat && activeChat ? (
                    <div className="flex-1 flex flex-col">
                        {/* Header */}
                        <div className="p-4 lg:p-6 border-b border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-3 lg:gap-4">
                                <button onClick={() => setSelectedChat(null)} className="lg:hidden p-2 text-slate-400">
                                    <ChevronLeft />
                                </button>
                                <div className="w-10 h-10 rounded-xl bg-logo-blue/20 flex items-center justify-center text-logo-blue font-bold">
                                    {getChatName(activeChat)[0]}
                                </div>
                                <div>
                                    <h3 className="font-bold">{getChatName(activeChat)}</h3>
                                    <span className="text-[10px] text-riot-teal font-black uppercase tracking-widest">En ligne</span>
                                </div>
                            </div>
                            <button className="p-2 text-slate-500"><MoreVertical /></button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 p-4 lg:p-8 overflow-y-auto space-y-4 custom-scrollbar">
                            {messages.map(msg => {
                                const fromMe = msg.senderId === user?.id;
                                return (
                                    <div key={msg.id} className={`flex ${fromMe ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`flex flex-col ${fromMe ? 'items-end' : 'items-start'} max-w-[85%] lg:max-w-[70%] space-y-1`}>
                                            {!fromMe && <span className="text-[10px] text-slate-500 font-bold ml-1">{msg.sender.fullName}</span>}
                                            <div className={`p-4 rounded-2xl lg:rounded-3xl ${fromMe ? 'bg-logo-blue text-white rounded-tr-none' : 'bg-white/5 border border-white/10 text-slate-300 rounded-tl-none'}`}>
                                                <p className="text-xs lg:text-sm font-medium">{msg.content}</p>
                                            </div>
                                            <p className="text-[9px] text-slate-500 font-bold uppercase">
                                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Input */}
                        <form onSubmit={handleSendMessage} className="p-4 lg:p-6 bg-white/5 border-t border-white/10">
                            <div className="bg-riot-obsidian border border-white/10 rounded-xl lg:rounded-2xl flex items-center gap-4 px-6 py-4">
                                <button type="button" className="text-slate-500"><Paperclip className="w-5 h-5" /></button>
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Écrivez votre message..."
                                    className="bg-transparent border-none focus:outline-none text-sm text-white flex-1"
                                />
                                <button type="submit" className="w-10 h-10 bg-logo-blue text-white rounded-xl flex items-center justify-center shadow-lg shadow-logo-blue/20">
                                    <Send className="w-5 h-5" />
                                </button>
                            </div>
                        </form>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-500 text-center">
                        <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                            <MessageSquare className="w-10 h-10 opacity-20" />
                        </div>
                        <h3 className="text-white font-bold mb-2">Vos messages</h3>
                        <p className="text-sm max-w-xs">Sélectionnez une conversation ou commencez-en une nouvelle.</p>
                    </div>
                )}
            </div>

            {/* Modal for New Conversation */}
            <AnimatePresence>
                {isSearching && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-riot-obsidian border border-white/10 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl"
                        >
                            <div className="p-6 border-b border-white/5 flex items-center justify-between">
                                <h3 className="text-xl font-bold">Nouveau Message</h3>
                                <button onClick={() => setIsSearching(false)}><X className="w-6 h-6 text-slate-400" /></button>
                            </div>

                            <div className="p-6 space-y-6">
                                <div className="relative">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Rechercher un étudiant ou formateur..."
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm focus:border-logo-blue/50 outline-none"
                                    />
                                </div>

                                {selectedParticipants.length > 0 && (
                                    <div className="space-y-4">
                                        <div className="flex flex-wrap gap-2">
                                            {selectedParticipants.map(p => (
                                                <div key={p.id} className="flex items-center gap-2 bg-logo-blue/20 text-logo-blue px-3 py-1.5 rounded-full text-xs font-bold border border-logo-blue/30">
                                                    {p.fullName}
                                                    <button onClick={() => toggleParticipant(p)}><X className="w-3 h-3" /></button>
                                                </div>
                                            ))}
                                        </div>
                                        <input
                                            type="text"
                                            value={groupName}
                                            onChange={(e) => setGroupName(e.target.value)}
                                            placeholder="Nom du groupe (optionnel)"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm outline-none"
                                        />
                                        <button
                                            onClick={createGroup}
                                            className="w-full bg-logo-blue text-white py-4 rounded-2xl font-bold hover:scale-[1.02] transition-transform"
                                        >
                                            Créer le groupe ({selectedParticipants.length})
                                        </button>
                                    </div>
                                )}

                                <div className="max-h-60 overflow-y-auto space-y-2 custom-scrollbar">
                                    {searchResults.map(res => (
                                        <div
                                            key={res.id}
                                            className="flex items-center justify-between p-3 rounded-2xl hover:bg-white/5 transition-colors group cursor-pointer"
                                            onClick={() => selectedParticipants.length > 0 ? toggleParticipant(res) : startConversation(res)}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center font-bold text-logo-blue border border-white/5">
                                                    {res.fullName[0]}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-sm">{res.fullName}</p>
                                                    <p className="text-[10px] text-slate-500 font-bold uppercase">{res.role}</p>
                                                </div>
                                            </div>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); toggleParticipant(res); }}
                                                className={`p-2 rounded-lg transition-colors ${selectedParticipants.find(sp => sp.id === res.id) ? 'bg-logo-blue text-white' : 'bg-white/5 text-slate-500 hover:text-white'}`}
                                            >
                                                <Plus className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                    {searchQuery.length >= 2 && searchResults.length === 0 && (
                                        <p className="text-center py-4 text-slate-500 text-sm">Aucun résultat trouvé</p>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default MessagesPage;
