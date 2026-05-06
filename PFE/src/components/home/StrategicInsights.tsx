import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Users, Target, GraduationCap } from 'lucide-react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

import StatCounter from '../shared/StatCounter';

const StrategicInsights = () => {
    const [statsData, setStatsData] = useState({
        students: 500,
        trainers: 25,
        courses: 50
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await axios.get(`${API_URL}/users/public-stats`);
                if (response.data.status === 'success') {
                    setStatsData(response.data.data);
                }
            } catch (error) {
                console.error("Failed to fetch public stats:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const stats = [
        { label: 'ÉTUDIANTS', value: statsData.students > 10 ? statsData.students : 500, suffix: '+', icon: <Users className="w-6 h-6" /> },
        { label: 'FORMATEURS', value: statsData.trainers > 2 ? statsData.trainers : 25, suffix: '+', icon: <Target className="w-6 h-6" /> },
        { label: 'COURS ACTIFS', value: statsData.courses > 5 ? statsData.courses : 50, suffix: '+', icon: <GraduationCap className="w-6 h-6" /> },
        { label: 'PÉDAGOGIE', value: 98, suffix: '%', icon: <TrendingUp className="w-6 h-6" /> }
    ];

    return (
        <section className="py-32 bg-surface relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                        viewport={{ once: true }}
                        className="relative"
                    >
                        <div className="relative p-12 md:p-16 rounded-[4rem] bg-card border border-divider backdrop-blur-3xl shadow-2xl overflow-hidden group">
                            <div className="absolute -top-20 -right-20 w-64 h-64 bg-logo-yellow/10 blur-[80px] rounded-full pointer-events-none group-hover:bg-logo-yellow/20 transition-all duration-700" />

                            <h2 className="text-sm font-black tracking-[0.3em] uppercase text-logo-blue mb-8">Aide à la Décision</h2>
                            <h3 className="text-5xl md:text-6xl font-black mb-8 text-heading tracking-tight leading-tight">Perspectives <span className="text-logo-yellow">Stratégiques</span></h3>
                            <p className="text-body text-xl font-medium leading-relaxed mb-12">
                                Tirez parti de données de haute précision pour évaluer la performance pédagogique et la santé financière.
                                Notre plateforme intègre les statistiques en temps réel pour garantir l'excellence de notre académie.
                            </p>

                            <div className="space-y-8">
                                <div className="p-6 bg-elevated border border-divider rounded-2xl flex items-center justify-between group-hover:border-logo-blue/30 transition-all">
                                    <span className="font-black text-[11px] tracking-[0.2em] text-subtle uppercase">État du Moteur</span>
                                    <span className="flex items-center gap-3 text-heading text-[11px] font-black uppercase tracking-widest">
                                        <span className="w-2.5 h-2.5 rounded-full bg-logo-yellow animate-pulse shadow-[0_0_10px_rgba(255,180,0,1)]" /> En Temps Réel
                                    </span>
                                </div>
                                <button
                                    onClick={() => window.location.href = '/packs'}
                                    className="w-full md:w-auto px-10 py-5 bg-elevated border border-divider text-heading font-black rounded-2xl hover:bg-logo-yellow hover:text-black transition-all duration-300 shadow-xl active:scale-95"
                                >
                                    Découvrir Nos Packs
                                </button>
                            </div>
                        </div>
                    </motion.div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        {stats.map((stat, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                viewport={{ once: true }}
                                className="relative p-12 rounded-[3rem] bg-card border border-divider backdrop-blur-xl hover:bg-card-hover transition-all duration-500 group overflow-hidden shadow-2xl cursor-default"
                            >
                                <div className="text-logo-blue mb-8 group-hover:scale-125 group-hover:-rotate-6 transition-transform duration-500">
                                    {stat.icon}
                                </div>
                                <div className="text-6xl font-black mb-4 tracking-tighter text-heading drop-shadow-2xl">
                                    {loading ? '...' : (
                                        <StatCounter value={stat.value as number} suffix={stat.suffix} />
                                    )}
                                </div>
                                <div className="text-[11px] font-black tracking-[0.3em] text-subtle uppercase group-hover:text-logo-yellow transition-colors">
                                    {stat.label}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>


        </section>
    );
};

export default StrategicInsights;
