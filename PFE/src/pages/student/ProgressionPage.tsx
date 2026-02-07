import React from 'react';
import { motion } from 'framer-motion';
import {
    TrendingUp,
    Award,
    Target,
    Zap,
    Calendar,
    ChevronUp
} from 'lucide-react';

const ProgressionPage: React.FC = () => {
    return (
        <div className="space-y-8 pb-20">
            {/* Header */}
            <div>
                <h2 className="text-3xl font-black text-white">Votre Progression</h2>
                <p className="text-slate-400 font-medium">Analysez vos performances et restez motové.</p>
            </div>

            {/* Top Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Heures Apprises', value: '42h', delta: '+12%', icon: TrendingUp, color: 'text-logo-blue' },
                    { label: 'Cours Terminés', value: '12', delta: '+2', icon: Award, color: 'text-logo-yellow' },
                    { label: 'Moyenne Quiz', value: '88%', delta: '+5%', icon: Target, color: 'text-riot-teal' },
                    { label: 'Série (Jours)', value: '7', delta: 'Nouveau record', icon: Zap, color: 'text-red-400' },
                ].map((stat, i) => (
                    <div key={i} className="p-6 rounded-[2rem] bg-white/5 border border-white/10 relative overflow-hidden group">
                        <div className="relative z-10">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4">{stat.label}</p>
                            <div className="flex items-end justify-between">
                                <h3 className="text-3xl font-black text-white">{stat.value}</h3>
                                <stat.icon className={`w-8 h-8 opacity-20 ${stat.color} group-hover:opacity-100 transition-opacity`} />
                            </div>
                            <div className="mt-4 flex items-center gap-1 text-[10px] font-bold text-riot-teal">
                                <ChevronUp className="w-3 h-3" /> {stat.delta}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Weekly Activity Chart (Mock) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="p-10 rounded-[3rem] bg-white/[0.03] border border-white/10 group">
                    <div className="flex items-center justify-between mb-10">
                        <h3 className="text-xl font-black">Activité Hebdomadaire</h3>
                        <div className="flex gap-2">
                            <span className="w-3 h-3 rounded-full bg-logo-blue" />
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Heures d'étude</span>
                        </div>
                    </div>

                    <div className="h-48 flex items-end justify-between gap-4">
                        {[40, 70, 45, 90, 65, 30, 80].map((h, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center gap-4 group/bar">
                                <div className="w-full relative">
                                    <motion.div
                                        initial={{ height: 0 }}
                                        animate={{ height: `${h}%` }}
                                        className="w-full bg-gradient-to-t from-logo-blue to-logo-blue/50 rounded-xl relative group-hover/bar:brightness-125 transition-all"
                                    >
                                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-riot-obsidian text-[10px] font-black px-2 py-1 rounded opacity-0 group-hover/bar:opacity-100 transition-opacity">
                                            {Math.round(h / 10)}h
                                        </div>
                                    </motion.div>
                                </div>
                                <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest group-hover/bar:text-white">
                                    {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'][i]}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Achievments List */}
                <div className="p-10 rounded-[3rem] bg-white/[0.03] border border-white/10">
                    <h3 className="text-xl font-black mb-8">Badges de Succès</h3>
                    <div className="grid grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div key={i} className={`aspect-square rounded-3xl flex flex-col items-center justify-center p-4 text-center group transition-all ${i <= 3 ? 'bg-logo-yellow/10 border border-logo-yellow/30' : 'bg-white/5 border border-white/5 opacity-40'
                                }`}>
                                <div className={`w-12 h-12 rounded-full mb-3 flex items-center justify-center text-xl ${i <= 3 ? 'bg-logo-yellow/20 text-logo-yellow' : 'bg-white/10 text-slate-500'
                                    } group-hover:scale-110 transition-transform`}>
                                    {i === 1 ? '🔥' : i === 2 ? '🎓' : i === 3 ? '🚀' : '🔒'}
                                </div>
                                <p className="text-[10px] font-black uppercase tracking-widest leading-tight">
                                    {i === 1 ? 'Série 7 Jours' : i === 2 ? 'Premier Cours' : i === 3 ? 'Génie du Quiz' : 'Verrouillé'}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Certification / Next Goals */}
            <div className="p-10 rounded-[3rem] bg-logo-blue text-white flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden shadow-2xl shadow-logo-blue/20">
                <div className="relative z-10 flex-1">
                    <div className="flex items-center gap-3 mb-4">
                        <Award className="w-8 h-8" />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80 underline">Certification en vue</span>
                    </div>
                    <h3 className="text-4xl font-black mb-4">Mastering Modern UI/UX</h3>
                    <p className="text-white/80 font-medium mb-6 max-w-lg">
                        Vous êtes à <span className="font-black text-white">85%</span> de l'obtention de votre certificat professionnel. Complétez les 2 derniers quiz pour le débloquer !
                    </p>
                    <div className="flex items-center gap-4">
                        <div className="flex-1 max-w-xs h-3 bg-white/20 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: '85%' }}
                                className="h-full bg-white shadow-[0_0_20px_rgba(255,255,255,0.5)]"
                            />
                        </div>
                        <span className="font-black text-xl">85%</span>
                    </div>
                </div>
                <button className="relative z-10 px-10 py-6 bg-riot-obsidian text-white rounded-[2rem] font-black text-lg hover:bg-white hover:text-riot-obsidian transition-all shadow-xl group">
                    Continuer
                </button>
                {/* Decoration */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white opacity-5 rounded-full translate-x-1/2 -translate-y-1/2" />
            </div>
        </div>
    );
};

export default ProgressionPage;
