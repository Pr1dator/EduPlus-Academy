import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    Users,
    ChevronRight,

    Loader2,
    X,
    GraduationCap,
    BookOpen
} from 'lucide-react';
import api from '../../lib/api';

const ClassManagement: React.FC = () => {
    const [classes, setClasses] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // New Class Form State
    const [name, setName] = useState('');
    const [level, setLevel] = useState('PREMIERE_ANNEE');
    const [specialty, setSpecialty] = useState('GENERAL');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchClasses = async () => {
        try {
            const response = await api.get('/classes');
            setClasses(response.data.data);
        } catch (error) {
            console.error("Failed to fetch classes", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchClasses();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post('/classes', { name, level, specialty });
            setName('');
            setIsModalOpen(false);
            fetchClasses();
        } catch (error) {
            console.error("Failed to create class", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black text-white">Gestion des Classes</h2>
                    <p className="text-slate-400 font-medium">Créez et organisez les groupes d'étudiants par niveau et spécialité.</p>
                </div>

                <button
                    onClick={() => setIsModalOpen(true)}
                    className="px-8 py-4 bg-logo-blue text-white rounded-2xl font-black flex items-center gap-3 hover:scale-105 transition-transform shadow-xl shadow-logo-blue/20"
                >
                    <Plus className="w-5 h-5" />
                    Nouvelle Classe
                </button>
            </div>

            {/* Class Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {isLoading ? (
                    <div className="col-span-full flex justify-center py-20">
                        <Loader2 className="w-10 h-10 animate-spin text-logo-blue" />
                    </div>
                ) : classes.length === 0 ? (
                    <div className="col-span-full text-center py-20 text-slate-500 bg-white/5 border border-white/10 rounded-[3rem]">
                        Aucune classe créée pour le moment.
                    </div>
                ) : classes.map((cls) => (
                    <motion.div
                        key={cls.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 hover:border-white/20 transition-all group relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-logo-blue/5 blur-[40px] rounded-full -mr-10 -mt-10" />

                        <div className="relative z-10 space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 bg-logo-blue/10 text-logo-blue rounded-full">
                                    {cls.level.replace('_', ' ')}
                                </span>
                                <GraduationCap className="w-5 h-5 text-slate-600" />
                            </div>

                            <h3 className="text-2xl font-black group-hover:text-logo-blue transition-colors">
                                {cls.name}
                            </h3>

                            <div className="flex items-center gap-6 text-sm font-medium text-slate-500">
                                <span className="flex items-center gap-2">
                                    <Users className="w-4 h-4" />
                                    {cls._count?.students || 0} Étudiants
                                </span>
                                <span className="flex items-center gap-2">
                                    <BookOpen className="w-4 h-4" />
                                    {cls._count?.courses || 0} Cours
                                </span>
                            </div>

                            <button className="w-full py-4 mt-4 rounded-2xl bg-white/5 border border-white/10 font-bold hover:bg-white/10 transition-all flex items-center justify-center gap-2 text-sm">
                                Gérer la classe <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Create Class Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsModalOpen(false)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative w-full max-w-lg bg-riot-obsidian border border-white/10 rounded-[3rem] p-10 overflow-hidden shadow-2xl"
                        >
                            <div className="absolute top-0 right-0 w-64 h-64 bg-logo-blue/10 blur-[60px] rounded-full -mr-32 -mt-32" />

                            <div className="relative z-10">
                                <div className="flex items-center justify-between mb-8">
                                    <h3 className="text-3xl font-black">Nouvelle Classe</h3>
                                    <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/5 rounded-xl transition-colors">
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div>
                                        <label className="block text-xs font-black uppercase tracking-widest text-slate-500 mb-3 ml-1">Nom de la classe</label>
                                        <input
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="ex: BAC Science 1"
                                            required
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-logo-blue/50 transition-all"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-black uppercase tracking-widest text-slate-500 mb-3 ml-1">Niveau</label>
                                            <select
                                                value={level}
                                                onChange={(e) => setLevel(e.target.value)}
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-logo-blue/50 transition-all appearance-none"
                                            >
                                                <option value="PREMIERE_ANNEE" className="text-black">1ère Année</option>
                                                <option value="DEUXIEME_ANNEE" className="text-black">2ème Année</option>
                                                <option value="TROISIEME_ANNEE" className="text-black">3ème Année</option>
                                                <option value="BAC" className="text-black">BAC</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-black uppercase tracking-widest text-slate-500 mb-3 ml-1">Spécialité</label>
                                            <select
                                                value={specialty}
                                                onChange={(e) => setSpecialty(e.target.value)}
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-logo-blue/50 transition-all appearance-none"
                                            >
                                                <option value="GENERAL" className="text-black">Général</option>
                                                <option value="MATH" className="text-black">Mathématiques</option>
                                                <option value="SCIENCE" className="text-black">Sciences</option>
                                                <option value="TECHNIQUE" className="text-black">Technique</option>
                                            </select>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full py-5 bg-logo-blue text-white rounded-2xl font-black uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-logo-blue/20 disabled:opacity-50 disabled:pointer-events-none mt-4"
                                    >
                                        {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : "Créer la classe"}
                                    </button>
                                </form>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ClassManagement;
