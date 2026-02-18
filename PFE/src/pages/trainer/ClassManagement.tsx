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
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div>
                    <h2 className="text-4xl font-black text-white mb-2">Gestion des Classes 🏛️</h2>
                    <p className="text-slate-400 font-medium">Structurez et organisez vos cohortes d'étudiants par niveau stratégique.</p>
                </div>

                <motion.button
                    whileHover={{
                        backgroundColor: "#ffb700", // logo-yellow
                        boxShadow: "0 0 40px rgba(255, 183, 0, 0.4)",
                    }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setIsModalOpen(true)}
                    className="group relative px-10 py-5 bg-logo-yellow text-black rounded-2xl font-black flex items-center justify-center gap-4 transition-all overflow-hidden shadow-lg shadow-black/20 border border-white/10"
                >
                    {/* Subtle Internal Glow */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

                    {/* Sophisticated Shimmer */}
                    <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-[1500ms] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg] pointer-events-none" />

                    <Plus size={20} className="relative z-10 text-black group-hover:scale-110 transition-transform duration-500" />
                    <span className="relative z-10 uppercase tracking-[0.2em] text-xs font-black text-black">Nouvelle Classe</span>
                </motion.button>
            </div>

            {/* Class Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {isLoading ? (
                    <div className="col-span-full flex justify-center py-32">
                        <Loader2 className="w-12 h-12 animate-spin text-riot-teal" />
                    </div>
                ) : classes.length === 0 ? (
                    <div className="col-span-full text-center py-32 text-slate-500 bg-white/5 border border-white/10 rounded-[3rem] font-black uppercase tracking-widest text-xs">
                        Aucune infrastructure académique détectée.
                    </div>
                ) : classes.map((cls, idx) => (
                    <motion.div
                        key={cls.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="p-10 rounded-[2.5rem] bg-white/5 border border-white/10 hover:bg-white/[0.08] hover:border-white/20 transition-all group relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 w-40 h-40 bg-riot-teal/5 blur-[50px] rounded-full -mr-16 -mt-16 group-hover:bg-riot-teal/10 transition-colors" />

                        <div className="relative z-10 space-y-6">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] px-4 py-1.5 bg-riot-teal/10 text-riot-teal rounded-full border border-riot-teal/20">
                                    {cls.level.replace('_', ' ')}
                                </span>
                                <GraduationCap size={20} className="text-slate-600 transition-colors group-hover:text-riot-gold" />
                            </div>

                            <h3 className="text-3xl font-black text-white group-hover:text-riot-teal transition-colors tracking-tighter">
                                {cls.name}
                            </h3>

                            <div className="flex items-center gap-8 text-[11px] font-black text-slate-500 uppercase tracking-widest">
                                <span className="flex items-center gap-2 group-hover:text-white transition-colors">
                                    <Users size={16} className="text-riot-teal" />
                                    {cls._count?.students || 0} Élèves
                                </span>
                                <span className="flex items-center gap-2 group-hover:text-white transition-colors">
                                    <BookOpen size={16} className="text-purple-500" />
                                    {cls._count?.courses || 0} Cours
                                </span>
                            </div>

                            <button className="w-full py-5 mt-6 rounded-2xl bg-white/5 border border-white/10 font-black uppercase tracking-[0.2em] text-[10px] hover:bg-white/10 transition-all flex items-center justify-center gap-3 group-hover:border-white/30 text-slate-400 hover:text-white">
                                Gérer <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Create Class Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsModalOpen(false)}
                            className="absolute inset-0 bg-black/90 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 30 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 30 }}
                            transition={{ type: "spring", duration: 0.6 }}
                            className="relative w-full max-w-xl bg-riot-obsidian border border-white/10 rounded-[3rem] p-12 overflow-hidden shadow-2xl"
                        >
                            <div className="absolute top-0 right-0 w-80 h-80 bg-logo-yellow/10 blur-[80px] rounded-full -mr-40 -mt-40" />

                            <div className="relative z-10">
                                <div className="flex items-center justify-between mb-10">
                                    <h3 className="text-4xl font-black text-white tracking-tighter">Nouvelle Classe</h3>
                                    <button onClick={() => setIsModalOpen(false)} className="p-3 hover:bg-white/5 rounded-2xl transition-colors text-slate-500 hover:text-white">
                                        <X size={28} />
                                    </button>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-8">
                                    <div className="space-y-3">
                                        <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-2">Nomination de la cohorte</label>
                                        <input
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="ex: BAC Science Expert 1"
                                            required
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl px-8 py-5 text-white focus:outline-none focus:border-riot-teal/40 transition-all placeholder:text-white/10 text-lg font-bold"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-3">
                                            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-2">Niveau Académique</label>
                                            <div className="relative">
                                                <select
                                                    value={level}
                                                    onChange={(e) => setLevel(e.target.value)}
                                                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-8 py-5 text-white focus:outline-none focus:border-riot-teal/40 transition-all appearance-none font-bold"
                                                >
                                                    <option value="PREMIERE_ANNEE" className="bg-riot-obsidian text-white">1ère Année</option>
                                                    <option value="DEUXIEME_ANNEE" className="bg-riot-obsidian text-white">2ème Année</option>
                                                    <option value="TROISIEME_ANNEE" className="bg-riot-obsidian text-white">3ème Année</option>
                                                    <option value="BAC" className="bg-riot-obsidian text-white">BAC</option>
                                                </select>
                                                <ChevronRight size={18} className="absolute right-6 top-1/2 -translate-y-1/2 rotate-90 text-slate-600 pointer-events-none" />
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-2">Spécialité</label>
                                            <div className="relative">
                                                <select
                                                    value={specialty}
                                                    onChange={(e) => setSpecialty(e.target.value)}
                                                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-8 py-5 text-white focus:outline-none focus:border-riot-teal/40 transition-all appearance-none font-bold"
                                                >
                                                    <option value="GENERAL" className="bg-riot-obsidian text-white">Général</option>
                                                    <option value="MATH" className="bg-riot-obsidian text-white">Mathématiques</option>
                                                    <option value="SCIENCE" className="bg-riot-obsidian text-white">Sciences</option>
                                                    <option value="TECHNIQUE" className="bg-riot-obsidian text-white">Technique</option>
                                                </select>
                                                <ChevronRight size={18} className="absolute right-6 top-1/2 -translate-y-1/2 rotate-90 text-slate-600 pointer-events-none" />
                                            </div>
                                        </div>
                                    </div>

                                    <motion.button
                                        type="submit"
                                        disabled={isSubmitting}
                                        whileHover={{ backgroundColor: "#ffb700" }}
                                        whileTap={{ scale: 0.98 }}
                                        className="w-full py-6 bg-logo-yellow text-black rounded-2xl font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-logo-yellow/10 disabled:opacity-50 disabled:pointer-events-none mt-6 text-sm flex items-center justify-center gap-3 relative overflow-hidden"
                                    >
                                        <div className="absolute inset-0 translate-x-[-100%] hover:translate-x-[100%] transition-transform duration-[1500ms] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg] pointer-events-none" />
                                        {isSubmitting ? <Loader2 size={24} className="animate-spin" /> : (
                                            <>
                                                <Plus size={20} />
                                                <span>Finaliser la création</span>
                                            </>
                                        )}
                                    </motion.button>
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
