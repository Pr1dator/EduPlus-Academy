import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MessageSquare, HelpCircle, ChevronDown, BookOpen, Layers, User, ShieldAlert, Phone, Mail, MessageCircle } from 'lucide-react';

interface SupportModalProps {
    isOpen: boolean;
    onClose: () => void;
    user?: any;
}

const FAQ_VISITOR = [
    {
        q: "Comment s'inscrire sur EduPlus ?",
        a: "Il suffit de cliquer sur le bouton 'S'inscrire'  sur la page d'accueil. Remplissez le formulaire avec votre nom, email et choisissez un mot de passe sécurisé. Vous recevrez ensuite un email de confirmation.",
        icon: User,
        color: "text-logo-blue"
    },
    {
        q: "Quels sont les types d'abonnements disponibles ?",
        a: "EduPlus propose des packs bien déterminées par l'administration, vous pouvez les consulter dans la page des packs.",
        icon: Layers,
        color: "text-logo-yellow"
    },
    {
        q: "Qu'est-ce que EduPlus Academy ?",
        a: "EduPlus est une plateforme d'enseignement qui combine des cours interactifs, des séances de live avec des professeurs qualifiés et un style d'apprentissage moderne et unique.",
        icon: BookOpen,
        color: "text-riot-teal"
    }
];

const FAQ_STUDENT = [
    {
        q: "Comment accéder à mes cours ?",
        a: "Une fois connecté, cliquez sur 'Mes cours' dans votre barre latérale. Vous y trouverez tous les packs auxquels vous êtes abonné, organisés par modules et leçons.",
        icon: BookOpen,
        color: "text-logo-blue"
    },
    {
        q: "Besoin d'aide pour un exercice ?",
        a: "Utilisez notre Assistant IA disponible en bas à droite de votre écran. Il connaît vos cours et peut vous expliquer les concepts difficiles à tout moment.",
        icon: MessageSquare,
        color: "text-riot-teal"
    },
    {
        q: "Comment voir mon progrès ?",
        a: "Votre tableau de bord affiche vos badges, vos points XP et votre progression globale. Vous pouvez aussi consulter 'classement' dans votre barre latérale pour vous motiver et suivre votre progression !",
        icon: ShieldAlert,
        color: "text-logo-yellow"
    },
    {
        q: "Comment voir des autres packs ?",
        a: "Vous pouvez voir les autres packs en cliquant sur 'abonnements' en haut à droite, et cliquer sur 's'abonner à d'autres packs'. Vous y trouverez tous les packs disponibles.",
        icon: MessageCircle,
        color: "text-logo-yellow"
    }
];

const SupportModal: React.FC<SupportModalProps> = ({ isOpen, onClose, user }) => {
    const [openFaq, setOpenFaq] = useState<number | null>(null);
    const [activeTab, setActiveTab] = useState<'faq' | 'contact'>('faq');

    const faqs = user ? FAQ_STUDENT : FAQ_VISITOR;

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />
                    
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-xl bg-card border border-divider rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 text-white relative">
                            <button 
                                onClick={onClose}
                                className="absolute top-6 right-6 p-2 hover:bg-white/10 rounded-full transition-colors"
                            >
                                <X size={20} />
                            </button>
                            <div className="flex items-center gap-5">
                                <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-md">
                                    <HelpCircle size={28} className="text-white" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black uppercase tracking-tight">Centre d'Aide</h2>
                                    <p className="text-white/70 text-sm font-medium">Tout ce qu'il faut savoir sur EduPlus</p>
                                </div>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="flex border-b border-divider bg-elevated/30">
                            <button
                                onClick={() => setActiveTab('faq')}
                                className={`flex-1 py-4 text-xs font-black uppercase tracking-widest transition-all relative ${activeTab === 'faq' ? 'text-logo-blue' : 'text-subtle hover:text-body'}`}
                            >
                                Foire Aux Questions
                                {activeTab === 'faq' && <motion.div layoutId="support-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-logo-blue" />}
                            </button>
                            <button
                                onClick={() => setActiveTab('contact')}
                                className={`flex-1 py-4 text-xs font-black uppercase tracking-widest transition-all relative ${activeTab === 'contact' ? 'text-logo-blue' : 'text-subtle hover:text-body'}`}
                            >
                                Contacter l'Admin
                                {activeTab === 'contact' && <motion.div layoutId="support-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-logo-blue" />}
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-6 bg-card custom-scrollbar">
                            {activeTab === 'faq' ? (
                                <div className="space-y-4">
                                    <h3 className="text-xs font-black text-subtle uppercase tracking-widest mb-4">Réponses à vos questions</h3>
                                    {faqs.map((faq, i) => (
                                        <div key={i} className="border border-divider rounded-2xl overflow-hidden bg-elevated/30">
                                            <button
                                                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                                                className="w-full flex items-center justify-between p-5 text-left hover:bg-elevated transition-colors"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <faq.icon size={20} className={faq.color} />
                                                    <span className="text-[14px] font-bold text-heading">{faq.q}</span>
                                                </div>
                                                <ChevronDown size={18} className={`text-subtle transition-transform duration-300 ${openFaq === i ? 'rotate-180' : ''}`} />
                                            </button>
                                            <AnimatePresence>
                                                {openFaq === i && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: 'auto', opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        className="overflow-hidden border-t border-divider-soft"
                                                    >
                                                        <div className="p-5 text-[13px] text-body leading-relaxed bg-card/50">
                                                            {faq.a}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    ))}
                                    
                                    <div className="mt-8 p-6 rounded-3xl bg-gradient-to-br from-logo-blue/5 to-indigo-500/5 border border-logo-blue/10 text-center">
                                        <p className="text-sm text-heading font-bold mb-2">Vous ne trouvez pas votre réponse ?</p>
                                        <p className="text-xs text-subtle mb-4">Notre équipe est disponible pour vous aider personnellement.</p>
                                        <button 
                                            onClick={() => setActiveTab('contact')}
                                            className="px-6 py-2.5 rounded-xl bg-logo-blue text-white text-xs font-black uppercase tracking-widest hover:bg-logo-blue/90 shadow-lg shadow-logo-blue/20 transition-all"
                                        >
                                            Contact direct
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-8 py-4 px-2">
                                    <div className="text-center">
                                        <h3 className="text-lg font-black text-heading uppercase tracking-tight">Besoin d'une assistance directe ?</h3>
                                        <p className="text-sm text-subtle mt-2">Choisissez votre canal de communication préféré pour contacter l'administration EduPlus.</p>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4">
                                        <a href="mailto:support@eduplus.com" className="flex items-center justify-between p-5 rounded-2xl bg-elevated/30 border border-divider hover:border-logo-blue hover:bg-logo-blue/5 transition-all group">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-logo-blue/10 flex items-center justify-center text-logo-blue">
                                                    <Mail size={20} />
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-subtle mb-0.5">Email Officiel</p>
                                                    <p className="text-sm font-bold text-heading">smart.tech.mahdia@gmail.com</p>
                                                </div>
                                            </div>
                                            <ChevronDown size={14} className="text-subtle -rotate-90" />
                                        </a>

                                        <a href="https://wa.me/+21699620004" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-5 rounded-2xl bg-elevated/30 border border-divider hover:border-green-500 hover:bg-green-500/5 transition-all group">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center text-green-500">
                                                    <MessageCircle size={20} />
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-subtle mb-0.5">WhatsApp Support</p>
                                                    <p className="text-sm font-bold text-heading">+216 99 620 004</p>
                                                </div>
                                            </div>
                                            <ChevronDown size={14} className="text-subtle -rotate-90" />
                                        </a>

                                        <div className="flex items-center justify-between p-5 rounded-2xl bg-elevated/30 border border-divider hover:border-violet-500 hover:bg-violet-500/5 transition-all group">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-500">
                                                    <Phone size={20} />
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-subtle mb-0.5">Appel Direct</p>
                                                    <p className="text-sm font-bold text-heading">+216 99 620 004</p>
                                                </div>
                                            </div>
                                            <ChevronDown size={14} className="text-subtle -rotate-90" />
                                        </div>
                                    </div>

                                    <div className="p-6 rounded-3xl bg-elevated/50 border border-divider-soft flex items-start gap-4">
                                        <div className="p-2 rounded-lg bg-logo-yellow/10 text-logo-yellow mt-1">
                                            <BookOpen size={16} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-black uppercase tracking-widest text-heading mb-1">Horaires de Support</p>
                                            <p className="text-[12px] text-subtle leading-relaxed">
                                                L'administration est disponible Tous les jours, de 09h00 à 20h00. Les demandes reçues le weekend seront traitées dès le lundi matin.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default SupportModal;
