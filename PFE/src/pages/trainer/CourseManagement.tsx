import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    Search,
    Filter,
    MoreVertical,
    Video,
    FileText,
    Users,
    ChevronRight,
    Edit3,
    Trash2,
    Eye
} from 'lucide-react';

const CourseManagement: React.FC = () => {
    const [courses] = useState([
        { id: 1, title: 'Mastering React Architecture', students: 450, status: 'Publié', level: 'Avancé', type: 'video', date: '12 Oct, 2023' },
        { id: 2, title: 'UI Fundamentals with Figma', students: 820, status: 'Publié', level: 'Débutant', type: 'video', date: '05 Nov, 2023' },
        { id: 3, title: 'Node.js Backend Deep Dive', students: 120, status: 'Brouillon', level: 'Intermédiaire', type: 'video', date: '20 Jan, 2024' },
    ]);

    return (
        <div className="space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black text-white">Gestion des Cours</h2>
                    <p className="text-slate-400 font-medium">Créez, éditez et organisez votre contenu pédagogique.</p>
                </div>

                <button className="px-8 py-4 bg-logo-yellow text-black rounded-2xl font-black flex items-center gap-3 hover:scale-105 transition-transform shadow-xl shadow-logo-yellow/20">
                    <Plus className="w-5 h-5" />
                    Nouveau Cours
                </button>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-4 bg-white/5 p-2 rounded-[2rem] border border-white/10">
                <div className="flex-1 relative">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                        type="text"
                        placeholder="Rechercher par titre..."
                        className="w-full bg-transparent border-none pl-14 pr-6 py-4 text-sm text-white focus:outline-none"
                    />
                </div>
                <div className="h-8 w-px bg-white/10" />
                <button className="px-6 py-4 text-sm font-bold text-slate-400 hover:text-white transition-colors flex items-center gap-2">
                    <Filter className="w-4 h-4" />
                    Filtres
                </button>
            </div>

            {/* Course List */}
            <div className="grid grid-cols-1 gap-4">
                {courses.map((course) => (
                    <motion.div
                        key={course.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-6 rounded-[2.5rem] bg-white/[0.03] border border-white/10 hover:border-white/20 transition-all group"
                    >
                        <div className="flex flex-col lg:flex-row lg:items-center gap-8">
                            {/* Thumbnail Mock */}
                            <div className="w-full lg:w-48 h-32 rounded-3xl bg-riot-obsidian flex items-center justify-center relative overflow-hidden shrink-0">
                                <div className="absolute inset-0 bg-gradient-to-br from-logo-yellow/20 to-transparent" />
                                {course.type === 'video' ? <Video className="w-10 h-10 text-logo-yellow opacity-50" /> : <FileText className="w-10 h-10 text-logo-yellow opacity-50" />}
                            </div>

                            {/* Info */}
                            <div className="flex-1 space-y-2">
                                <div className="flex items-center gap-3">
                                    <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${course.status === 'Publié' ? 'bg-riot-teal/10 text-riot-teal' : 'bg-white/10 text-slate-500'
                                        }`}>
                                        {course.status}
                                    </span>
                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{course.level}</span>
                                </div>
                                <h3 className="text-2xl font-black group-hover:text-logo-yellow transition-colors">{course.title}</h3>
                                <div className="flex items-center gap-6 text-sm font-medium text-slate-500">
                                    <span className="flex items-center gap-2">
                                        <Users className="w-4 h-4" />
                                        {course.students} Étudiants
                                    </span>
                                    <span>Mis le {course.date}</span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-3 lg:border-l lg:border-white/5 lg:pl-8">
                                <button className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors text-slate-400 hover:text-white" title="Voir">
                                    <Eye className="w-5 h-5" />
                                </button>
                                <button className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors text-slate-400 hover:text-white" title="Editer">
                                    <Edit3 className="w-5 h-5" />
                                </button>
                                <button className="p-4 rounded-2xl bg-white/5 hover:bg-red-500/10 transition-colors text-slate-400 hover:text-red-500" title="Supprimer">
                                    <Trash2 className="w-5 h-5" />
                                </button>
                                <div className="h-8 w-px bg-white/5 mx-2 hidden lg:block" />
                                <button className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors text-slate-400 hover:text-white lg:hidden">
                                    <MoreVertical className="w-5 h-5" />
                                </button>
                                <button className="hidden lg:flex items-center gap-2 px-6 py-4 rounded-2xl bg-logo-yellow/10 text-logo-yellow font-black text-xs uppercase tracking-widest hover:bg-logo-yellow/20 transition-colors">
                                    Stats <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Direct Launch Banner */}
            <div className="p-10 rounded-[3rem] bg-gradient-to-r from-red-600/20 to-transparent border border-red-500/20 relative overflow-hidden mt-12 group">
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="space-y-2 text-center md:text-left">
                        <div className="flex items-center gap-3 justify-center md:justify-start text-red-500">
                            <Video className="w-6 h-6 animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] underline">Prêt pour le Direct ?</span>
                        </div>
                        <h3 className="text-3xl font-black">Lancer une session en direct</h3>
                        <p className="text-slate-400 font-medium">Interagissez avec vos étudiants en temps réel et répondez à leurs questions.</p>
                    </div>
                    <button className="px-10 py-5 bg-red-600 text-white rounded-[2rem] font-black hover:bg-red-500 hover:scale-105 transition-all shadow-xl shadow-red-600/20">
                        Démarrer Maintenant
                    </button>
                </div>
                <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/10 blur-[60px] rounded-full -mr-32 -mt-32" />
            </div>
        </div>
    );
};

export default CourseManagement;
