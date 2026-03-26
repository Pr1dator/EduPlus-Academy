import {
    Users,
    GraduationCap,
    BookOpen,
    DollarSign,
    Trophy,
    Layers,
    ArrowUpRight,
    ArrowDownRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { adminService } from '../../../services/adminService';

const AdminOverview = () => {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await adminService.getStats();
                setStats(response.data);
            } catch (error) {
                console.error('Failed to fetch stats:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const kpiData = [
        { label: 'Étudiants Inscrits', count: stats?.students?.toLocaleString() || '0', icon: Users, color: 'text-blue-500', trend: stats?.trends?.students || '+0%', isUp: true },
        { label: 'Formateurs Actifs', count: stats?.trainers?.toLocaleString() || '0', icon: GraduationCap, color: 'text-riot-teal', trend: stats?.trends?.trainers || '+0%', isUp: true },
        { label: 'Cours Publiés', count: stats?.courses?.toLocaleString() || '0', icon: BookOpen, color: 'text-logo-yellow', trend: stats?.trends?.courses || '+0%', isUp: true },
        { label: 'Revenu Total', count: `${stats?.revenue?.toLocaleString() || '0'} DT`, icon: DollarSign, color: 'text-emerald-500', trend: stats?.trends?.revenue || '+0%', isUp: true },
        { label: 'Classes Actives', count: stats?.classes?.toLocaleString() || '0', icon: Layers, color: 'text-riot-blue', trend: '+1', isUp: true },
        { label: 'Taux de Succès', count: '94.2%', icon: Trophy, color: 'text-logo-yellow', trend: '+1.5%', isUp: true },
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="w-12 h-12 border-4 border-riot-teal border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-12">
            {/* Welcome Header */}
            <div>
                <h2 className="text-4xl font-black text-heading mb-2">Tableau de Bord 📊</h2>
                <p className="text-body font-medium text-lg">Bienvenue dans votre centre de décision <span className="text-riot-teal font-black">stratégique</span>.</p>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
                {kpiData.map((kpi, idx) => (
                    <motion.div
                        key={kpi.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="bg-card border border-divider rounded-[2rem] p-6 hover:bg-white/[0.08] transition-all duration-300 group"
                    >
                        <div className="flex flex-col h-full justify-between">
                            <div className="flex items-center justify-between mb-4">
                                <div className={`p-3 rounded-2xl bg-card ${kpi.color} group-hover:scale-110 transition-transform duration-500`}>
                                    <kpi.icon size={24} />
                                </div>
                                <div className={`flex items-center text-xs font-black px-2.5 py-1 rounded-full uppercase tracking-tighter ${kpi.isUp ? 'bg-emerald-500/10 text-emerald-500' : 'bg-riot-red/10 text-riot-red'}`}>
                                    {kpi.isUp ? <ArrowUpRight size={10} className="mr-0.5" /> : <ArrowDownRight size={10} className="mr-0.5" />}
                                    {kpi.trend}
                                </div>
                            </div>
                            <div>
                                <p className="text-3xl font-black text-heading mb-1 tracking-tighter">{kpi.count}</p>
                                <p className="text-xs text-heading/40 font-black uppercase tracking-widest leading-tight">{kpi.label}</p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Charts Section Placeholder */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-card border border-divider rounded-[2.5rem] p-8 min-h-[450px] flex flex-col">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-xl font-black text-heading tracking-tight">Revenus par Période</h3>
                            <p className="text-sm text-subtle font-bold uppercase tracking-widest mt-1">Analyse Financière</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-riot-teal animate-pulse" />
                            <span className="text-xs text-riot-teal font-black uppercase tracking-widest">Temps Réel</span>
                        </div>
                    </div>
                    <div className="flex-1 flex items-center justify-center border-2 border-dashed border-divider-soft rounded-[2rem] bg-white/[0.02] group hover:border-divider transition-colors cursor-help">
                        <div className="text-center group-hover:scale-105 transition-transform duration-700">
                            <div className="w-16 h-16 bg-card rounded-2xl flex items-center justify-center mx-auto mb-4 border border-divider-soft">
                                <DollarSign size={32} className="text-heading/20" />
                            </div>
                            <p className="text-heading/20 font-black uppercase tracking-[0.2em] text-sm">Visualisation BI en cours...</p>
                        </div>
                    </div>
                </div>

                <div className="bg-card border border-divider rounded-[2.5rem] p-8 min-h-[450px] flex flex-col">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-xl font-black text-heading tracking-tight">Cours les plus Consultés</h3>
                            <p className="text-sm text-subtle font-bold uppercase tracking-widest mt-1">Performance Académique</p>
                        </div>
                        <div className="flex items-center gap-2 text-glow-yellow">
                            <Trophy size={16} className="text-logo-yellow" />
                            <span className="text-xs text-logo-yellow font-black uppercase tracking-widest">TOP 10</span>
                        </div>
                    </div>
                    <div className="flex-1 flex items-center justify-center border-2 border-dashed border-divider-soft rounded-[2rem] bg-white/[0.02] group hover:border-divider transition-colors cursor-help">
                        <div className="text-center group-hover:scale-105 transition-transform duration-700">
                            <div className="w-16 h-16 bg-card rounded-2xl flex items-center justify-center mx-auto mb-4 border border-divider-soft">
                                <BookOpen size={32} className="text-heading/20" />
                            </div>
                            <p className="text-heading/20 font-black uppercase tracking-[0.2em] text-sm">Analyse de popularité en cours...</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminOverview;
