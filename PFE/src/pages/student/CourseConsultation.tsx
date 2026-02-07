import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Play,
    FileText,
    Headphones,
    CheckCircle,
    Clock,
    BarChart,
    ChevronRight,
    Search,
    Filter
} from 'lucide-react';

const CourseConsultation: React.FC = () => {
    const [view, setView] = useState<'grid' | 'details'>('grid');

    const courses = [
        { id: 1, title: 'UI/UX Design Masterclass', trainer: 'Sarah Connor', progress: 75, type: 'video', duration: '12h 30m', modules: 12 },
        { id: 2, title: 'React Performance Optimization', trainer: 'John Doe', progress: 40, type: 'video', duration: '8h 15m', modules: 8 },
        { id: 3, title: 'Advanced CSS Grid & Flexbox', trainer: 'Jane Smith', progress: 100, type: 'pdf', duration: '45 pages', modules: 1 },
        { id: 4, title: 'Modern JavaScript Patterns', trainer: 'Mike Ross', progress: 10, type: 'audio', duration: '5h 20m', modules: 6 },
    ];

    return (
        <div className="space-y-8 pb-20">
            {/* Header / Filter Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black text-white">Mes Cours</h2>
                    <p className="text-slate-400 font-medium">Continuez votre apprentissage là où vous vous êtes arrêté.</p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-logo-blue transition-colors" />
                        <input
                            type="text"
                            placeholder="Rechercher un cours..."
                            className="bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-3 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-logo-blue/50 transition-all w-64"
                        />
                    </div>
                    <button className="p-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-colors">
                        <Filter className="w-5 h-5 text-slate-400" />
                    </button>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {view === 'grid' ? (
                    <motion.div
                        key="grid"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8"
                    >
                        {courses.map((course) => (
                            <motion.div
                                key={course.id}
                                whileHover={{ scale: 1.02 }}
                                onClick={() => setView('details')}
                                className="group relative bg-white/5 border border-white/10 rounded-[2.5rem] p-6 cursor-pointer hover:border-white/20 transition-all overflow-hidden"
                            >
                                {/* Background Ambient */}
                                <div className="absolute top-0 right-0 w-32 h-32 bg-logo-blue/5 blur-[50px] rounded-full -mr-10 -mt-10" />

                                <div className="relative z-10 flex gap-6">
                                    <div className="w-48 h-32 rounded-3xl bg-riot-obsidian border border-white/5 flex items-center justify-center overflow-hidden shrink-0">
                                        {course.type === 'video' && <Play className="w-10 h-10 text-logo-blue opacity-50" />}
                                        {course.type === 'pdf' && <FileText className="w-10 h-10 text-logo-yellow opacity-50" />}
                                        {course.type === 'audio' && <Headphones className="w-10 h-10 text-riot-teal opacity-50" />}
                                        <div className="absolute inset-0 bg-gradient-to-br from-logo-blue/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>

                                    <div className="flex-1 flex flex-col pt-2">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className={`text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full ${course.type === 'video' ? 'bg-logo-blue/10 text-logo-blue' :
                                                course.type === 'pdf' ? 'bg-logo-yellow/10 text-logo-yellow' :
                                                    'bg-riot-teal/10 text-riot-teal'
                                                }`}>
                                                {course.type}
                                            </span>
                                            <span className="text-slate-500 text-xs font-bold flex items-center gap-1">
                                                <Clock className="w-3 h-3" /> {course.duration}
                                            </span>
                                        </div>

                                        <h3 className="text-xl font-bold text-white mb-1 group-hover:text-logo-blue transition-colors line-clamp-1">{course.title}</h3>
                                        <p className="text-slate-500 text-sm font-medium mb-4">Par {course.trainer}</p>

                                        <div className="mt-auto space-y-2">
                                            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
                                                <span>Progression</span>
                                                <span className="text-white">{course.progress}%</span>
                                            </div>
                                            <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${course.progress}%` }}
                                                    className={`h-full ${course.progress === 100 ? 'bg-riot-teal' : 'bg-logo-blue'}`}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                ) : (
                    <motion.div
                        key="details"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
                    >
                        {/* Player Area */}
                        <div className="lg:col-span-2 space-y-6">
                            <button
                                onClick={() => setView('grid')}
                                className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors group mb-2"
                            >
                                <ChevronRight className="w-4 h-4 rotate-180" />
                                <span className="text-sm font-bold">Retour aux cours</span>
                            </button>

                            <div className="aspect-video bg-riot-obsidian border border-white/10 rounded-[3rem] overflow-hidden relative shadow-2xl group/player">
                                {/* Mock Video Player */}
                                <div className="absolute inset-0 bg-gradient-to-br from-logo-blue/30 to-riot-obsidian flex items-center justify-center">
                                    <Play className="w-20 h-20 text-white drop-shadow-2xl group-hover/player:scale-110 transition-transform duration-500" />
                                </div>

                                {/* Controls Overlay */}
                                <div className="absolute bottom-10 left-10 right-10 flex items-center gap-6 opacity-0 group-hover/player:opacity-100 transition-opacity">
                                    <div className="flex-1 h-2 bg-white/20 rounded-full overflow-hidden">
                                        <div className="w-1/3 h-full bg-logo-blue shadow-[0_0_15px_rgba(0,174,239,0.5)]" />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="w-8 h-8 rounded-lg bg-white/10" />
                                        <div className="w-8 h-8 rounded-lg bg-white/10" />
                                    </div>
                                </div>
                            </div>

                            <div className="p-10 rounded-[3rem] bg-white/[0.03] border border-white/10">
                                <div className="flex items-center justify-between mb-8">
                                    <h2 className="text-3xl font-black">UI/UX Design Masterclass</h2>
                                    <div className="flex gap-2">
                                        <button className="px-6 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-white/10">Notes</button>
                                        <button className="px-6 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-white/10">Ressources</button>
                                    </div>
                                </div>
                                <p className="text-slate-400 leading-relaxed font-medium">
                                    Dans ce module, nous explorerons les fondamentaux de la hiérarchie visuelle et comment utiliser la loi de Fitts pour optimiser vos interfaces. Nous verrons également des cas d'études réels.
                                </p>
                            </div>
                        </div>

                        {/* Curriculum Sidebar */}
                        <div className="space-y-6">
                            <h3 className="text-xl font-black px-2">Programme du cours</h3>
                            <div className="space-y-3">
                                {[
                                    { title: 'Introduction au Design System', duration: '15:20', completed: true },
                                    { title: 'Théorie des Couleurs & Accessibilité', duration: '28:45', completed: true },
                                    { title: 'Typographie Avancée', duration: '42:10', active: true },
                                    { title: 'Grilles & Layouts Mobiles', duration: '35:15' },
                                    { title: 'Prototypage dans Figma', duration: '55:00' },
                                ].map((step, i) => (
                                    <div
                                        key={i}
                                        className={`p-5 rounded-3xl border transition-all cursor-pointer ${step.active
                                            ? 'bg-logo-blue/10 border-logo-blue/50'
                                            : 'bg-white/5 border-white/10 hover:border-white/20'
                                            }`}
                                    >
                                        <div className="flex items-center gap-4">
                                            {step.completed ? (
                                                <CheckCircle className="w-5 h-5 text-riot-teal" />
                                            ) : (
                                                <div className={`w-5 h-5 rounded-full border-2 ${step.active ? 'border-logo-blue' : 'border-slate-700'}`} />
                                            )}
                                            <div className="flex-1">
                                                <h4 className={`text-sm font-bold ${step.active ? 'text-white' : 'text-slate-400'}`}>{step.title}</h4>
                                                <span className="text-[10px] text-slate-500 font-bold">{step.duration}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CourseConsultation;
