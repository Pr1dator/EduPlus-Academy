import { useState } from 'react';
import {
    Bell,
    Send,
    Users,
    GraduationCap,
    Clock,
    History,
    CheckCircle2
} from 'lucide-react';
import { motion } from 'framer-motion';

const AdminNotifications = () => {
    const [target, setTarget] = useState('Tous');

    return (
        <div className="space-y-8 pb-12">
            {/* Header */}
            <div>
                <h2 className="text-4xl font-black text-white mb-2">Notifications & Communication 📢</h2>
                <p className="text-slate-400 font-medium">Diffusez des informations stratégiques à l'ensemble de votre académie.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Send Notification Form */}
                <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 flex flex-col">
                    <h3 className="text-xl font-black text-white mb-8 flex items-center tracking-tight">
                        <Send size={24} className="mr-4 text-riot-teal" />
                        Envoyer une notification
                    </h3>

                    <div className="space-y-8 flex-1">
                        <div>
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Cible de diffusion</label>
                            <div className="flex gap-3">
                                {[
                                    { id: 'Tous', icon: Bell, label: 'Tous' },
                                    { id: 'Étudiants', icon: Users, label: 'Étudiants' },
                                    { id: 'Formateurs', icon: GraduationCap, label: 'Formateurs' },
                                ].map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => setTarget(item.id)}
                                        className={`flex-1 py-4 rounded-2xl flex items-center justify-center gap-3 transition-all duration-300 border font-black uppercase tracking-widest text-[10px] ${target === item.id
                                            ? 'bg-riot-teal/10 border-riot-teal text-riot-teal'
                                            : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:border-white/10'
                                            }`}
                                    >
                                        <item.icon size={16} />
                                        <span>{item.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Message important</label>
                            <textarea
                                rows={5}
                                placeholder="Entrez votre message stratégique ici..."
                                className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 text-white text-sm focus:outline-none focus:border-riot-teal/40 transition-all resize-none placeholder:text-white/10"
                            />
                        </div>

                        <motion.button
                            whileHover={{
                                boxShadow: "0 0 20px rgba(20, 184, 166, 0.2)"
                            }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full bg-riot-teal text-riot-obsidian font-black py-5 rounded-2xl transition-all relative overflow-hidden flex items-center justify-center gap-3 shadow-lg shadow-black/20"
                        >
                            {/* Professional Shimmer */}
                            <div className="absolute inset-0 translate-x-[-100%] hover:translate-x-[100%] transition-transform duration-[1500ms] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg] pointer-events-none" />

                            <Send size={18} className="relative z-10" />
                            <span className="uppercase tracking-[0.2em] text-xs font-black relative z-10">Diffuser le message</span>
                        </motion.button>
                    </div>
                </div>

                {/* History */}
                <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8">
                    <h3 className="text-xl font-black text-white mb-8 flex items-center tracking-tight">
                        <History size={24} className="mr-4 text-riot-gold" />
                        Historique des transmissions
                    </h3>

                    <div className="space-y-4">
                        {[
                            { title: 'Nouvel abonnement disponible', target: 'Étudiants', time: 'Il y a 2 heures' },
                            { title: 'Maintenance prévue à 02:00', target: 'Tous', time: 'Il y a 1 jour' },
                            { title: 'Nouveaux outils pour formateurs', target: 'Formateurs', time: 'Il y a 3 jours' },
                            { title: 'Félicitations aux diplômés !', target: 'Étudiants', time: 'Il y a 1 semaine' },
                        ].map((nx, i) => (
                            <div key={i} className="group flex items-center justify-between p-5 bg-white/[0.03] rounded-2xl border border-white/5 hover:bg-white/[0.05] hover:border-white/10 transition-all">
                                <div>
                                    <p className="text-sm font-bold text-white group-hover:text-riot-gold transition-colors">{nx.title}</p>
                                    <div className="flex items-center gap-4 mt-2">
                                        <span className="text-[9px] text-riot-teal font-black uppercase tracking-widest bg-riot-teal/10 px-2 py-0.5 rounded-md border border-riot-teal/20">{nx.target}</span>
                                        <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest flex items-center">
                                            <Clock size={10} className="mr-1" />
                                            {nx.time}
                                        </span>
                                    </div>
                                </div>
                                <div className="text-emerald-500/40 group-hover:text-emerald-500 transition-colors">
                                    <CheckCircle2 size={20} />
                                </div>
                            </div>
                        ))}
                    </div>

                    <button className="w-full mt-8 py-4 text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 hover:text-white transition-colors border-t border-white/5">
                        Voir tout l'historique
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdminNotifications;
