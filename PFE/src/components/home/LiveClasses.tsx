import { motion } from 'framer-motion';
import { MessagesSquare, FileOutput, Globe, Zap } from 'lucide-react';

const features = [
    { title: 'INTÉGRATION JITSI', icon: <Globe className="w-5 h-5 text-logo-blue" /> },
    { title: 'CHAT EN TEMPS RÉEL', icon: <MessagesSquare className="w-5 h-5 text-logo-yellow" /> },
    { title: 'ENREGISTREMENT AUTO', icon: <Zap className="w-5 h-5 text-white" /> },
    { title: 'PARTAGE DE FICHIERS', icon: <FileOutput className="w-5 h-5 text-logo-blue" /> }
];

const LiveClasses = () => {
    return (
        <section id="live" className="py-32 bg-riot-obsidian relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="flex flex-col lg:flex-row gap-20 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                        viewport={{ once: true }}
                        className="flex-1"
                    >
                        <h2 className="text-sm font-black tracking-[0.3em] uppercase text-logo-yellow mb-6">Éducation Évolutive</h2>
                        <h3 className="text-5xl md:text-7xl font-black mb-8 leading-[1.1] text-white tracking-tight">Sessions <span className="text-logo-blue italic">Interactives en Direct</span></h3>
                        <p className="text-slate-400 text-xl font-medium leading-relaxed mb-12 max-w-xl">
                            Intégrez parfaitement les sessions en direct dans votre programme.
                            Notre plateforme prend en charge l'hébergement vidéo haute vitesse, l'interaction des participants en temps réel et l'enregistrement automatique des sessions.
                        </p>

                        <div className="grid grid-cols-2 gap-4">
                            {features.map((f, i) => (
                                <div key={i} className="flex items-center gap-4 p-6 bg-white/[0.03] border border-white/10 rounded-2xl transition-all hover:bg-white/[0.06] group cursor-default">
                                    <div className="transform group-hover:scale-125 transition-transform duration-300">{f.icon}</div>
                                    <span className="text-[11px] font-black tracking-widest uppercase text-white/70">{f.title}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        viewport={{ once: true }}
                        className="flex-1 relative"
                    >
                        <div className="relative aspect-video rounded-[3rem] overflow-hidden border border-white/10 bg-white/[0.02] shadow-2xl group">
                            <img
                                src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1200"
                                alt="Live Session"
                                className="w-full h-full object-cover opacity-60 transition-all duration-700 hover:scale-105"
                            />

                            {/* Overlay UI elements */}
                            <div className="absolute inset-x-0 bottom-0 p-10 bg-gradient-to-t from-black via-black/80 to-transparent">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-5">
                                        <div className="w-12 h-12 rounded-full border-2 border-white/20 overflow-hidden shadow-xl">
                                            <img src="https://i.pravatar.cc/150?u=arena" alt="Instructor" />
                                        </div>
                                        <div>
                                            <div className="text-[13px] font-black tracking-widest text-white uppercase mb-1">Session En Direct : Analyse Stratégique</div>
                                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">128 Participants en Ligne</div>
                                        </div>
                                    </div>
                                    <div className="px-4 py-1.5 bg-logo-yellow/20 border border-logo-yellow/40 text-logo-yellow text-[10px] font-black tracking-[0.2em] uppercase rounded-lg shadow-2xl animate-pulse">
                                        EN DIRECT
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/* Ambient glow behind the card */}
                        <div className="absolute -inset-20 bg-logo-blue/10 blur-[100px] rounded-full -z-10 pointer-events-none" />
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default LiveClasses;
