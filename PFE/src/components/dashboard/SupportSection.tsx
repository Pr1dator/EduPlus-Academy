import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { HelpCircle, ChevronDown, User, Layers, BookOpen, ShieldAlert, Mail, MessageCircle, Phone, ExternalLink } from 'lucide-react';

const FAQ_ITEMS = [
    {
        q: "Comment accéder à mes cours ?",
        a: "Tous vos cours sont disponibles dans la section 'Mes Cours' de votre barre latérale. Ils sont organisés par pack et par module.",
        icon: BookOpen,
        color: "text-logo-blue"
    },
    {
        q: "Problème d'accès à un pack ?",
        a: "Si vous avez payé mais que le pack n'est pas encore actif, notre équipe de validation traite votre demande sous 12 à 24h. Vérifiez l'état dans 'Mes Abonnements'.",
        icon: ShieldAlert,
        color: "text-red-400"
    },
    {
        q: "Comment fonctionnent les points XP ?",
        a: "Vous gagnez des points en terminant des leçons et des quiz. Ces points déterminent votre place dans le classement et débloquent des badges !",
        icon: User,
        color: "text-logo-yellow"
    },
    {
        q: "L'Assistant IA est-il gratuit ?",
        a: "Oui ! Tous les étudiants inscrits bénéficient d'un accès illimité à l'assistant IA pour poser des questions sur leurs cours 24h/24.",
        icon: HelpCircle,
        color: "text-riot-teal"
    }
];

const SupportSection: React.FC = () => {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    return (
        <div className="space-y-8 pb-12">
            <div>
                <h2 className="text-3xl font-black text-heading uppercase tracking-tight">Aide & FAQ</h2>
                <p className="text-subtle mt-2">Trouvez des réponses rapides ou contactez notre équipe de support.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* FAQ Column */}
                <div className="lg:col-span-2 space-y-4">
                    <h3 className="text-sm font-black text-subtle uppercase tracking-widest mb-6 px-1">Questions Fréquentes</h3>
                    {FAQ_ITEMS.map((item, i) => (
                        <div key={i} className="bg-elevated/30 border border-divider rounded-3xl overflow-hidden shadow-sm">
                            <button
                                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                                className="w-full flex items-center justify-between p-6 text-left hover:bg-elevated transition-colors group"
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-2xl bg-white/[0.03] flex items-center justify-center ${item.color}`}>
                                        <item.icon size={20} />
                                    </div>
                                    <span className="font-bold text-heading group-hover:text-logo-blue transition-colors">{item.q}</span>
                                </div>
                                <ChevronDown size={18} className={`text-subtle transition-transform duration-300 ${openIndex === i ? 'rotate-180' : ''}`} />
                            </button>
                            {openIndex === i && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    className="px-6 pb-6 pt-0"
                                >
                                    <div className="h-px bg-divider w-full mb-6" />
                                    <p className="text-body text-[15px] leading-relaxed pl-14">
                                        {item.a}
                                    </p>
                                </motion.div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Contact Column */}
                <div className="space-y-6">
                    <h3 className="text-sm font-black text-subtle uppercase tracking-widest mb-6 px-1">Nous Contacter</h3>
                    
                    <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-[2.5rem] p-8 text-white shadow-xl shadow-indigo-600/20 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-[40px] rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-700" />
                        
                        <h4 className="text-xl font-black uppercase tracking-tight relative z-10">Administration</h4>
                        <p className="text-white/70 text-sm mt-1 relative z-10 mb-8">Nous traitons vos demandes en priorité.</p>
                        
                        <div className="space-y-4 relative z-10">
                            <a href="mailto:support@eduplus.ma" className="flex items-center gap-4 p-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/5 backdrop-blur-md transition-all group/link">
                                <Mail size={20} className="text-white" />
                                <div className="flex-1">
                                    <p className="text-[10px] font-black uppercase opacity-60">Email</p>
                                    <p className="text-sm font-bold">support@eduplus.ma</p>
                                </div>
                                <ExternalLink size={14} className="opacity-0 group-hover/link:opacity-40 transition-opacity" />
                            </a>

                            <a href="https://wa.me/212600000000" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 rounded-2xl bg-green-500/20 hover:bg-green-500/30 border border-green-500/20 backdrop-blur-md transition-all group/link">
                                <MessageCircle size={20} className="text-green-400" />
                                <div className="flex-1">
                                    <p className="text-[10px] font-black uppercase opacity-60 text-green-400">WhatsApp</p>
                                    <p className="text-sm font-bold text-green-50">Lancer une discussion</p>
                                </div>
                                <ExternalLink size={14} className="opacity-0 group-hover/link:opacity-40 transition-opacity text-green-400" />
                            </a>

                            <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5">
                                <Phone size={20} className="text-white/60" />
                                <div>
                                    <p className="text-[10px] font-black uppercase opacity-40">Téléphone</p>
                                    <p className="text-sm font-bold text-white/80">+212 5 22 00 00 00</p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-white/10 relative z-10">
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                                <span className="text-[10px] font-black uppercase tracking-widest opacity-80">Support Disponible</span>
                            </div>
                            <p className="text-[11px] opacity-60 mt-1">Lundi - Samedi : 09h - 18h</p>
                        </div>
                    </div>

                    <div className="bg-card border border-divider rounded-[2rem] p-8">
                        <h4 className="text-sm font-black text-heading uppercase tracking-widest mb-4">Guides Vidéo</h4>
                        <div className="space-y-4">
                            {[
                                "Démarrer sur EduPlus",
                                "Utiliser l'Assistant IA",
                                "Passer les tests de niveau"
                            ].map((guide, i) => (
                                <button key={i} className="w-full flex items-center gap-3 text-left group">
                                    <div className="w-8 h-8 rounded-lg bg-elevated flex items-center justify-center text-subtle group-hover:text-logo-blue transition-colors">
                                        <Layers size={14} />
                                    </div>
                                    <span className="text-sm font-bold text-body group-hover:text-heading transition-colors">{guide}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SupportSection;
