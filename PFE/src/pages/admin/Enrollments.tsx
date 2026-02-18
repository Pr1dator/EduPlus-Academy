import { useState } from 'react';
import {
    Search,
    Filter,
    CheckCircle2,
    XCircle,
    Mail,
    User,
    Clock,
    BookOpen,
    ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const initialEnrollments = [
    { id: 1, name: 'Sami Ben Ali', email: 'sami.ali@gmail.com', course: 'Bac Math - Physique', date: '2026-02-18', status: 'En attente' },
    { id: 2, name: 'Lina Mansour', email: 'lina.m@outlook.com', course: 'Bac Science - SVT', date: '2026-02-17', status: 'En attente' },
    { id: 3, name: 'Yassine Dridi', email: 'yassine.dridi@gmail.com', course: '3ème Info - Java', date: '2026-02-16', status: 'Approuvé' },
    { id: 4, name: 'Emna Gharbi', email: 'emna.gharbi@yahoo.fr', course: 'Bac Technique - Élec', date: '2026-02-15', status: 'Rejeté' },
];

const EnrollmentManagement = () => {
    const [enrollments, setEnrollments] = useState(initialEnrollments);
    const [searchQuery, setSearchQuery] = useState("");

    const filteredEnrollments = enrollments.filter(req =>
        req.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        req.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        req.course.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleAction = (id: number, newStatus: string) => {
        setEnrollments(enrollments.map(req =>
            req.id === id ? { ...req, status: newStatus } : req
        ));
    };

    return (
        <div className="space-y-8 pb-12">
            {/* Header */}
            <div>
                <h2 className="text-4xl font-black text-white mb-2 tracking-tighter">Demandes d'Inscription 📝</h2>
                <p className="text-slate-400 font-medium text-lg">Gérez les demandes d'inscription en ligne et validez les nouveaux étudiants.</p>
            </div>

            {/* Filters */}
            <div className="bg-white/5 border border-white/10 rounded-[2rem] p-6">
                <div className="relative group max-w-xl">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-logo-yellow transition-colors" size={18} />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Rechercher par nom, email ou cours..."
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-white/30 transition-all placeholder:text-white/20"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white/5 border border-white/10 rounded-[2.5rem] overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/5 bg-white/[0.02]">
                                <th className="py-6 px-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Étudiant</th>
                                <th className="py-6 px-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Formation Demandée</th>
                                <th className="py-6 px-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Date & Statut</th>
                                <th className="py-6 px-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Décision</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredEnrollments.map((req, i) => (
                                <motion.tr
                                    key={req.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="group hover:bg-white/[0.02] transition-colors"
                                >
                                    <td className="py-6 px-8">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-logo-yellow/20 to-logo-yellow/5 flex items-center justify-center border border-white/5 shadow-lg group-hover:scale-110 transition-transform">
                                                <User size={20} className="text-logo-yellow" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-white text-lg tracking-tight group-hover:text-logo-yellow transition-colors">{req.name}</p>
                                                <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">
                                                    <Mail size={12} />
                                                    {req.email}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-6 px-8 text-slate-300">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-white/5">
                                                <BookOpen size={16} className="text-riot-teal" />
                                            </div>
                                            <span className="font-medium">{req.course}</span>
                                        </div>
                                    </td>
                                    <td className="py-6 px-8">
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2 text-[11px] font-black text-slate-500 uppercase tracking-widest">
                                                <Clock size={14} />
                                                {req.date}
                                            </div>
                                            <span className={`inline-flex px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-[0.15em] border ${req.status === 'Approuvé' ? 'border-emerald-500/20 text-emerald-500 bg-emerald-500/5 shadow-[0_0_15px_rgba(16,185,129,0.1)]' :
                                                    req.status === 'Rejeté' ? 'border-riot-red/20 text-riot-red bg-riot-red/5' :
                                                        'border-logo-yellow/20 text-logo-yellow bg-logo-yellow/5'
                                                }`}>
                                                {req.status}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="py-6 px-8 text-right">
                                        {req.status === 'En attente' ? (
                                            <div className="flex items-center justify-end gap-3">
                                                <button
                                                    onClick={() => handleAction(req.id, 'Rejeté')}
                                                    className="p-3 rounded-xl bg-white/5 text-slate-500 hover:text-riot-red hover:bg-riot-red/10 transition-all border border-transparent hover:border-riot-red/20"
                                                    title="Rejeter la demande"
                                                >
                                                    <XCircle size={20} />
                                                </button>
                                                <button
                                                    onClick={() => handleAction(req.id, 'Approuvé')}
                                                    className="px-6 py-3 rounded-xl bg-logo-yellow text-black font-black uppercase tracking-widest text-[10px] hover:scale-105 transition-all shadow-lg shadow-logo-yellow/10 flex items-center gap-2 group/btn"
                                                >
                                                    Approuver
                                                    <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex items-center justify-end text-slate-600 gap-2 italic text-sm">
                                                Décision finale prise
                                                {req.status === 'Approuvé' ? <CheckCircle2 size={16} className="text-emerald-500" /> : <XCircle size={16} className="text-riot-red" />}
                                            </div>
                                        )}
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default EnrollmentManagement;
