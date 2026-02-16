import {
    TrendingUp,
    Target,
    Activity,
    Download,
    Zap,
    BarChart3
} from 'lucide-react';
import { motion } from 'framer-motion';

const AdminBI = () => {
    return (
        <div className="space-y-8 pb-12">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h2 className="text-4xl font-black text-white mb-2 text-glow-yellow">Business Intelligence 📊</h2>
                    <p className="text-slate-400 font-medium text-lg">Analyses stratégiques et monitoring de la performance pédagogique.</p>
                </div>

                <motion.button
                    whileHover={{
                        boxShadow: "0 0 20px rgba(20, 184, 166, 0.2)"
                    }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center space-x-3 bg-riot-teal text-riot-obsidian font-black py-4 px-8 rounded-2xl transition-all relative overflow-hidden shadow-lg shadow-black/20"
                >
                    <div className="absolute inset-0 translate-x-[-100%] hover:translate-x-[100%] transition-transform duration-[1500ms] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg] pointer-events-none" />
                    <Download size={20} className="relative z-10" />
                    <span className="uppercase tracking-[0.2em] text-[10px] font-black relative z-10">Exporter Excel</span>
                </motion.button>
            </div>

            {/* Strategic KPIs */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 group hover:bg-white/[0.08] transition-all relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-riot-teal/5 to-transparent opacity-50" />
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-8">
                            <div className="p-4 rounded-2xl bg-white/5 text-riot-teal group-hover:scale-110 transition-transform">
                                <Zap size={28} />
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-riot-teal bg-riot-teal/10 px-3 py-1 rounded-full">Operational</span>
                        </div>
                        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Rentabilité Globale</h3>
                        <p className="text-5xl font-black text-white tracking-tighter mb-6">78.4%</p>
                        <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden border border-white/5">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: '78.4%' }}
                                transition={{ duration: 1, ease: "easeOut" }}
                                className="h-full bg-gradient-to-r from-riot-teal/60 to-riot-teal shadow-[0_0_15px_rgba(20,184,166,0.4)]"
                            />
                        </div>
                        <p className="text-[9px] text-white/20 mt-4 uppercase tracking-[0.3em] font-black">Objectif stratégique: 85%</p>
                    </div>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 group hover:bg-white/[0.08] transition-all relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-50" />
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-8">
                            <div className="p-4 rounded-2xl bg-white/5 text-purple-500 group-hover:scale-110 transition-transform">
                                <Activity size={28} />
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-purple-500 bg-purple-500/10 px-3 py-1 rounded-full">Pédagogie</span>
                        </div>
                        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Performance Académique</h3>
                        <p className="text-5xl font-black text-white tracking-tighter mb-4">92.1</p>
                        <div className="flex items-center gap-2 text-[10px] text-emerald-500 font-extrabold uppercase tracking-widest">
                            <TrendingUp size={14} className="animate-bounce" />
                            <span>Score augmenté de 4.2pts</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 group hover:bg-white/[0.08] transition-all relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-riot-gold/5 to-transparent opacity-50" />
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-8">
                            <div className="p-4 rounded-2xl bg-white/5 text-riot-gold group-hover:scale-110 transition-transform">
                                <Target size={28} />
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-riot-gold bg-riot-gold/10 px-3 py-1 rounded-full">Croissance</span>
                        </div>
                        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Inscriptions Actives</h3>
                        <p className="text-5xl font-black text-white tracking-tighter mb-4">2,482</p>
                        <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest">+12% vs mois dernier</p>
                    </div>
                </div>
            </div>

            {/* Visual Analytics Placeholder */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-10 min-h-[400px] flex flex-col">
                    <div className="flex items-center justify-between mb-10">
                        <h3 className="text-xl font-black text-white tracking-tight uppercase tracking-[0.1em]">Évolution des Inscriptions</h3>
                        <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                            <BarChart3 size={20} className="text-riot-teal" />
                        </div>
                    </div>
                    <div className="flex-1 border-b border-l border-white/5 relative flex items-end px-6 gap-6 bg-white/[0.01] rounded-bl-xl">
                        {[40, 65, 45, 85, 55, 95, 75, 80].map((h, i) => (
                            <motion.div
                                key={i}
                                initial={{ height: 0 }}
                                animate={{ height: `${h}%` }}
                                transition={{ delay: i * 0.1, duration: 1.5, ease: "circOut" }}
                                className="flex-1 bg-gradient-to-t from-riot-teal/10 via-riot-teal/40 to-riot-teal rounded-t-xl relative group"
                            >
                                <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-riot-obsidian border border-white/10 px-2 py-1 rounded text-[10px] font-black text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                    {h}%
                                </div>
                            </motion.div>
                        ))}
                    </div>
                    <div className="flex justify-between mt-6 px-4">
                        {['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG'].map(m => (
                            <span key={m} className="text-[10px] font-black text-slate-600 tracking-widest">{m}</span>
                        ))}
                    </div>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-10 min-h-[400px] flex flex-col">
                    <h3 className="text-xl font-black text-white tracking-tight uppercase tracking-[0.1em] mb-10">Analyse Comportementaliste</h3>
                    <div className="flex flex-col flex-1 justify-center space-y-8">
                        {[
                            { label: 'Temps moyen par session', value: '42.5 min', progress: 75, color: 'riot-teal' },
                            { label: 'Taux de complétion moyen', value: '68.2%', progress: 68, color: 'purple-500' },
                            { label: 'Indice de satisfaction (NPS)', value: 'High (8.4)', progress: 84, color: 'riot-gold' },
                        ].map((item, i) => (
                            <div key={i}>
                                <div className="flex justify-between items-end mb-3">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{item.label}</span>
                                    <span className="text-lg font-black text-white tracking-tighter">{item.value}</span>
                                </div>
                                <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden border border-white/5">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${item.progress}%` }}
                                        transition={{ delay: 0.5 + i * 0.2, duration: 1.2 }}
                                        className={`h-full bg-${item.color}`}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminBI;
