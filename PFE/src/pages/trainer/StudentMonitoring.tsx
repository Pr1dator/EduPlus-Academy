import React from 'react';
import { motion } from 'framer-motion';
import {
    Users,
    TrendingUp,
    Award,
    AlertCircle,
    ChevronRight,
    Search,
    Download
} from 'lucide-react';

const StudentMonitoring: React.FC = () => {
    const students = [
        { id: 1, name: 'Jean Dupont', progress: 85, avgScore: 92, lastActive: 'Il y a 2h', status: 'En avance' },
        { id: 2, name: 'Marie Curie', progress: 45, avgScore: 88, lastActive: 'Il y a 5h', status: 'Régulier' },
        { id: 3, name: 'Albert Einstein', progress: 10, avgScore: 100, lastActive: 'Il y a 1j', status: 'Début' },
        { id: 4, name: 'Isaac Newton', progress: 95, avgScore: 78, lastActive: 'En ligne', status: 'Presque fini' },
    ];

    return (
        <div className="space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black text-white">Suivi des Étudiants</h2>
                    <p className="text-slate-400 font-medium">Analysez les performances individuelles et collectives de vos classes.</p>
                </div>
                <button className="px-6 py-4 bg-white/5 border border-white/10 rounded-2xl font-bold flex items-center gap-3 hover:bg-white/10 transition-all text-slate-300">
                    <Download className="w-5 h-5" />
                    Exporter (CSV)
                </button>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-8 rounded-[2.5rem] bg-white/[0.03] border border-white/10 relative overflow-hidden group">
                    <div className="relative z-10">
                        <TrendingUp className="w-8 h-8 text-riot-teal mb-6 opacity-50 group-hover:opacity-100 transition-opacity" />
                        <h4 className="text-4xl font-black mb-1">82%</h4>
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Taux de Complétion Moyen</p>
                    </div>
                </div>
                <div className="p-8 rounded-[2.5rem] bg-white/[0.03] border border-white/10 relative overflow-hidden group">
                    <div className="relative z-10">
                        <Users className="w-8 h-8 text-logo-blue mb-6 opacity-50 group-hover:opacity-100 transition-opacity" />
                        <h4 className="text-4xl font-black mb-1">156</h4>
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Inscriptions ce mois</p>
                    </div>
                </div>
                <div className="p-8 rounded-[2.5rem] bg-white/[0.03] border border-white/10 relative overflow-hidden group border-riot-teal/20">
                    <div className="relative z-10">
                        <Award className="w-8 h-8 text-logo-yellow mb-6 opacity-50 group-hover:opacity-100 transition-opacity" />
                        <h4 className="text-4xl font-black mb-1">45</h4>
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Certificats Délivrés</p>
                    </div>
                </div>
            </div>

            {/* Student Table/List */}
            <div className="bg-white/[0.03] border border-white/10 rounded-[3rem] overflow-hidden">
                <div className="p-8 border-b border-white/5 flex items-center justify-between">
                    <h3 className="text-xl font-black">Liste des Étudiants</h3>
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input
                                type="text"
                                placeholder="Rechercher..."
                                className="bg-riot-obsidian border border-white/5 rounded-xl pl-12 pr-6 py-2 text-sm focus:outline-none focus:border-logo-blue transition-all"
                            />
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/5 bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                                <th className="px-8 py-5">Étudiant</th>
                                <th className="px-8 py-5">Progression</th>
                                <th className="px-8 py-5">Score Quiz</th>
                                <th className="px-8 py-5">Statut</th>
                                <th className="px-8 py-5 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {students.map((student) => (
                                <tr key={student.id} className="group hover:bg-white/5 transition-colors">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center font-bold text-xs">
                                                {student.name.split(' ').map(n => n[0]).join('')}
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm">{student.name}</p>
                                                <p className="text-[10px] text-slate-500 line-clamp-1">Dernière activité: {student.lastActive}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="flex-1 min-w-[100px] h-1.5 bg-white/10 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-logo-blue"
                                                    style={{ width: `${student.progress}%` }}
                                                />
                                            </div>
                                            <span className="text-xs font-bold">{student.progress}%</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-2 h-2 rounded-full ${student.avgScore >= 90 ? 'bg-riot-teal' : 'bg-logo-yellow'}`} />
                                            <span className="font-bold text-sm">{student.avgScore}%</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${student.status === 'En avance' ? 'bg-riot-teal/10 text-riot-teal' : 'bg-white/10 text-slate-500'
                                            }`}>
                                            {student.status}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <button className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors text-slate-400 hover:text-white">
                                            <ChevronRight className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Support Requests / Alerts */}
            <div className="p-10 rounded-[3rem] bg-white/[0.03] border border-white/10 relative overflow-hidden group border-logo-yellow/20">
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 rounded-[2rem] bg-logo-yellow/10 flex items-center justify-center text-logo-yellow">
                            <AlertCircle className="w-8 h-8" />
                        </div>
                        <div>
                            <h3 className="text-2xl font-black">Besoin d'attention</h3>
                            <p className="text-slate-400 font-medium">3 étudiants n'ont pas progressé depuis plus de 2 semaines.</p>
                        </div>
                    </div>
                    <button className="px-8 py-4 bg-logo-yellow text-black rounded-2xl font-black hover:scale-105 transition-transform">
                        Envoyer un rappel
                    </button>
                </div>
            </div>
        </div>
    );
};

export default StudentMonitoring;
