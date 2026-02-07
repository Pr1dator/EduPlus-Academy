import React, { useState } from 'react';
import { Send, MessageSquare, Paperclip, Smile } from 'lucide-react';

const MessagesPage: React.FC = () => {
    const [selectedChat, setSelectedChat] = useState<number | null>(1);

    const chats = [
        { id: 1, name: 'Sarah Connor', role: 'Formateur', lastMsg: 'Avez-vous vu les ressources du module 3 ?', time: '14:30', online: true },
        { id: 2, name: 'John Doe', role: 'Formateur', lastMsg: 'Votre quiz a été corrigé.', time: 'Hier', online: false },
        { id: 3, name: 'Mike Ross', role: 'Formateur', lastMsg: 'N\'hésitez pas si vous avez des questions.', time: 'Lun', online: true },
    ];

    const messages = [
        { id: 1, sender: 'Sarah Connor', content: 'Bonjour Jean ! Comment avance votre projet sur React ?', time: '10:00', fromMe: false },
        { id: 2, sender: 'Me', content: 'Bonjour Sarah ! Ça avance bien, j\'ai juste quelques doutes sur Framer Motion.', time: '10:05', fromMe: true },
        { id: 3, sender: 'Sarah Connor', content: 'C\'est normal, c\'est une bibliothèque puissante mais complexe au début. Avez-vous vu les ressources du module 3 ?', time: '10:10', fromMe: false },
    ];

    return (
        <div className="h-[calc(100vh-160px)] flex gap-6">
            {/* Sidebar Chats */}
            <div className="w-80 flex flex-col gap-4">
                <h2 className="text-2xl font-black px-2">Messages</h2>
                <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                    {chats.map((chat) => (
                        <div
                            key={chat.id}
                            onClick={() => setSelectedChat(chat.id)}
                            className={`p-4 rounded-[2rem] border transition-all cursor-pointer ${selectedChat === chat.id
                                ? 'bg-logo-blue/10 border-logo-blue/50'
                                : 'bg-white/5 border-white/10 hover:border-white/20'
                                }`}
                        >
                            <div className="flex gap-4">
                                <div className="relative shrink-0">
                                    <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center font-bold">
                                        {chat.name[0]}
                                    </div>
                                    {chat.online && (
                                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-riot-teal rounded-full border-2 border-riot-obsidian" />
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-1">
                                        <h4 className="font-bold text-sm truncate">{chat.name}</h4>
                                        <span className="text-[10px] text-slate-500 font-bold">{chat.time}</span>
                                    </div>
                                    <p className="text-xs text-slate-400 truncate">{chat.lastMsg}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col bg-white/[0.03] border border-white/10 rounded-[3rem] overflow-hidden">
                {selectedChat ? (
                    <>
                        {/* Chat Header */}
                        <div className="p-6 border-b border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-logo-blue/20 flex items-center justify-center text-logo-blue font-bold">
                                    S
                                </div>
                                <div>
                                    <h3 className="font-bold">Sarah Connor</h3>
                                    <span className="text-[10px] text-riot-teal font-black uppercase tracking-widest">En ligne</span>
                                </div>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 p-8 overflow-y-auto space-y-6 custom-scrollbar">
                            {messages.map((msg) => (
                                <div key={msg.id} className={`flex ${msg.fromMe ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[70%] space-y-2`}>
                                        <div className={`p-4 rounded-3xl ${msg.fromMe
                                            ? 'bg-logo-blue text-white rounded-tr-none shadow-lg shadow-logo-blue/10'
                                            : 'bg-white/5 border border-white/10 text-slate-300 rounded-tl-none'
                                            }`}>
                                            <p className="text-sm font-medium leading-relaxed">{msg.content}</p>
                                        </div>
                                        <p className={`text-[10px] text-slate-500 font-bold uppercase tracking-widest ${msg.fromMe ? 'text-right' : 'text-left'}`}>
                                            {msg.time}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Input Area */}
                        <div className="p-6 bg-white/5 border-t border-white/5">
                            <div className="bg-riot-obsidian border border-white/10 rounded-2xl flex items-center gap-4 px-6 py-4 group focus-within:border-logo-blue/50 transition-all">
                                <button className="text-slate-500 hover:text-white transition-colors">
                                    <Paperclip className="w-5 h-5" />
                                </button>
                                <input
                                    type="text"
                                    placeholder="Écrivez votre message..."
                                    className="bg-transparent border-none focus:outline-none text-sm text-white placeholder:text-slate-600 flex-1"
                                />
                                <button className="text-slate-500 hover:text-white transition-colors">
                                    <Smile className="w-5 h-5" />
                                </button>
                                <button className="w-10 h-10 bg-logo-blue text-white rounded-xl flex items-center justify-center hover:scale-105 transition-transform shadow-lg shadow-logo-blue/20">
                                    <Send className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
                        <MessageSquare className="w-16 h-16 mb-4 opacity-20" />
                        <p className="font-bold uppercase tracking-widest text-sm">Sélectionnez une conversation</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MessagesPage;
