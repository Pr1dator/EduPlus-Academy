import React, { useState } from 'react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users,
    BookOpen,
    TrendingUp,
    Video,
    Plus,
    MoreVertical
} from 'lucide-react';
import CourseManagement from './CourseManagement';
import StudentMonitoring from './StudentMonitoring';
import MessagesPage from '../shared/MessagesPage';

const TrainerDashboard: React.FC = () => {
    const [activeItem, setActiveItem] = useState('overview');

    const renderContent = () => {
        switch (activeItem) {
            case 'overview':
                return (
                    <div className="space-y-8">
                        {/* Welcome Section */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="relative p-8 rounded-[2.5rem] bg-gradient-to-br from-logo-yellow/20 to-transparent border border-white/10 overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h2 className="text-4xl font-black mb-2 text-white">Espace Formateur 🎓</h2>
                                <p className="text-slate-400 font-medium">Gérez vos cours, suivez vos étudiants et analysez vos performances.</p>
                            </div>
                            {/* Ambient decoration */}
                            <div className="absolute top-0 right-0 w-64 h-64 bg-logo-yellow/10 blur-[60px] rounded-full -mr-20 -mt-20" />
                        </motion.div>

                        {/* Grid Stats / Highlights */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            {[
                                { label: 'Étudiants', value: '1,280', icon: Users, color: 'text-logo-blue' },
                                { label: 'Cours Actifs', value: '12', icon: BookOpen, color: 'text-logo-yellow' },
                                { label: 'Revenus', value: '4.5k€', icon: TrendingUp, color: 'text-riot-teal' },
                                { label: 'Directs', value: '3', icon: Video, color: 'text-red-400' },
                            ].map((stat, i) => (
                                <div key={i} className="p-6 rounded-3xl bg-white/5 border border-white/10">
                                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-4">{stat.label}</p>
                                    <div className="flex items-end justify-between">
                                        <h3 className="text-3xl font-black text-white">{stat.value}</h3>
                                        <stat.icon className={`w-8 h-8 opacity-20 ${stat.color}`} />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Management Section Placeholder */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2 space-y-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-2xl font-black">Cours Récents</h3>
                                    <button onClick={() => setActiveItem('manage_courses')} className="text-logo-yellow text-sm font-bold hover:underline">Voir tout</button>
                                </div>
                                <div className="space-y-4">
                                    {[1, 2, 3].map((i) => (
                                        <div key={i} className="group p-6 rounded-[2rem] bg-white/5 border border-white/10 hover:border-white/20 transition-all flex items-center justify-between">
                                            <div className="flex items-center gap-6">
                                                <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center font-bold text-logo-yellow">C{i}</div>
                                                <div>
                                                    <h4 className="font-bold text-lg group-hover:text-logo-yellow transition-colors">Mastering React Architecture {i}</h4>
                                                    <p className="text-slate-500 text-sm">450 Étudiants • Mis à jour il y a 2j</p>
                                                </div>
                                            </div>
                                            <button className="p-3 bg-white/5 rounded-xl hover:bg-white/10">
                                                <MoreVertical className="w-5 h-5 text-slate-500" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-6">
                                <h3 className="text-2xl font-black">Actions Rapides</h3>
                                <button onClick={() => setActiveItem('manage_courses')} className="w-full p-8 rounded-[2.5rem] bg-logo-yellow text-black flex flex-col items-center justify-center gap-4 hover:scale-[1.02] transition-transform shadow-xl shadow-logo-yellow/10">
                                    <div className="w-16 h-16 rounded-full bg-black/10 flex items-center justify-center">
                                        <Plus className="w-8 h-8" />
                                    </div>
                                    <span className="font-black text-xl uppercase tracking-tight">Nouveau Cours</span>
                                </button>
                                <button className="w-full p-8 rounded-[2.5rem] bg-white/5 border border-white/10 text-white flex flex-col items-center justify-center gap-4 hover:bg-white/10 transition-colors">
                                    <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center">
                                        <Video className="w-8 h-8 text-red-500" />
                                    </div>
                                    <span className="font-black text-xl uppercase tracking-tight">Lancer un Direct</span>
                                </button>
                            </div>
                        </div>
                    </div>
                );
            case 'manage_courses':
                return <CourseManagement />;
            case 'student_tracking':
                return <StudentMonitoring />;
            case 'messages':
                return <MessagesPage />;
            default:
                return (
                    <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500">
                        <span className="text-4xl mb-4">🚧</span>
                        <h3 className="text-xl font-bold italic uppercase tracking-widest">En cours de développement</h3>
                        <p className="text-sm">La section "{activeItem}" sera bientôt disponible.</p>
                    </div>
                );
        }
    };

    return (
        <DashboardLayout
            role="trainer"
            activeItem={activeItem}
            onItemClick={setActiveItem}
            onLogout={() => window.location.href = '/'}
        >
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeItem}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                >
                    {renderContent()}
                </motion.div>
            </AnimatePresence>
        </DashboardLayout>
    );
};

export default TrainerDashboard;
