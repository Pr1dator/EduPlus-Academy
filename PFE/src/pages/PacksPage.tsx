import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Layers,
    Brain,
    Zap,
    Languages,
    Rocket,
    BookOpen,
    Microscope,
    Moon,
    Cpu,
    Globe,
    Dna,
    Feather,
    ArrowRight,
    GraduationCap,
    School,
    Book
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import api from '../lib/api';
import AuthModal from '../components/auth/AuthModal';

const iconMap: Record<string, any> = {
    'brain': Brain,
    'bolt': Zap,
    'languages': Languages,
    'rocket': Rocket,
    'book-open': BookOpen,
    'microscope': Microscope,
    'moon': Moon,
    'cpu': Cpu,
    'globe': Globe,
    'dna': Dna,
    'feather': Feather,
    'book': Book
};

const cycles = [
    { id: 'PRIMARY', label: 'Primaire', icon: BookOpen },
    { id: 'COLLÈGE', label: 'Collège', icon: School },
    { id: 'SECOND', label: 'Secondaire', icon: GraduationCap },
    { id: 'Language', label: 'Langues', icon: Languages }
];

const PacksPage = () => {
    const [selectedCycle, setSelectedCycle] = useState('SECOND');
    const [packs, setPacks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

    useEffect(() => {
        const fetchPacks = async () => {
            setLoading(true);
            try {
                const response = await api.get(`/packs?category=${selectedCycle}`);
                setPacks(response.data.data);
            } catch (error) {
                console.error("Failed to fetch packs", error);
            } finally {
                setLoading(false);
            }
        };
        fetchPacks();
    }, [selectedCycle]);

    return (
        <div className="min-h-screen bg-[#080808] text-white">
            <Navbar onJoinPortal={() => setIsAuthModalOpen(true)} />

            {/* Hero Section */}
            <section className="relative pt-40 pb-20 px-6">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] bg-indigo-600/[0.05] blur-[120px] rounded-full pointer-events-none" />

                <div className="max-w-7xl mx-auto text-center relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-3 px-6 py-2 rounded-2xl bg-white/[0.03] border border-white/10 text-indigo-400 text-[11px] font-black uppercase tracking-[0.5em] mb-8"
                    >
                        <Layers className="w-4 h-4" />
                        Explorez nos Packs
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-5xl md:text-7xl font-black mb-8 leading-tight italic"
                    >
                        Propulsez votre <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-indigo-300 to-amber-200">Avenir Académique</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="max-w-2xl mx-auto text-slate-400 text-lg md:text-xl font-medium opacity-70"
                    >
                        Choisissez votre cycle d'études et découvrez des packs de soutien intensifs conçus par les meilleurs experts.
                    </motion.p>
                </div>
            </section>

            {/* Filter Section */}
            <section className="sticky top-28 z-40 px-6 mb-20">
                <div className="max-w-fit mx-auto bg-riot-obsidian/60 backdrop-blur-3xl border border-white/10 p-2 rounded-[2rem] shadow-2xl flex flex-wrap justify-center gap-2">
                    {cycles.map((cycle) => (
                        <button
                            key={cycle.id}
                            onClick={() => setSelectedCycle(cycle.id)}
                            className={`flex items-center gap-3 px-8 py-4 rounded-[1.5rem] text-sm font-black transition-all ${selectedCycle === cycle.id
                                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/20 scale-105'
                                : 'text-slate-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            <cycle.icon className="w-5 h-5" />
                            {cycle.label}
                        </button>
                    ))}
                </div>
            </section>

            {/* Packs Grid */}
            <section className="px-6 pb-40">
                <div className="max-w-7xl mx-auto">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-40 gap-4">
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full"
                            />
                            <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Chargement des packs...</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            <AnimatePresence mode="popLayout">
                                {packs.map((pack) => {
                                    const IconComponent = iconMap[pack.icon || 'book'];
                                    return (
                                        <motion.div
                                            key={pack.id}
                                            layout
                                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                                            whileHover={{ y: -8 }}
                                            className="group relative rounded-[3rem] p-10 bg-white/[0.03] border border-white/10 hover:border-indigo-500/40 transition-all duration-500 overflow-hidden"
                                        >
                                            <div className="flex flex-col items-center text-center space-y-6 mb-10">
                                                <div className="w-24 h-24 rounded-[2.5rem] bg-indigo-600 flex items-center justify-center text-white shadow-2xl relative transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 shadow-indigo-600/20">
                                                    <IconComponent size={40} className="relative z-10" />
                                                    <div className="absolute inset-0 bg-white/20 blur-2xl rounded-full scale-110 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                </div>
                                                <div className="space-y-2">
                                                    <span className="text-[10px] font-black uppercase tracking-[0.6em] text-indigo-400/80 mb-2 block">Premium Track</span>
                                                    <h2 className="text-2xl font-black text-white italic group-hover:text-amber-400 transition-colors line-clamp-1">{pack.name}</h2>
                                                </div>
                                            </div>

                                            <div className="flex justify-center mb-8">
                                                <div className="bg-white/5 text-indigo-200 px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] border border-white/10">
                                                    {pack.hours} Heures d'apprentissage
                                                </div>
                                            </div>

                                            <p className="text-sm text-slate-400 font-medium text-center leading-relaxed mb-12 min-h-[48px] opacity-70 group-hover:opacity-90 transition-opacity">
                                                {pack.description}
                                            </p>

                                            <div className="flex items-center justify-between gap-6 pt-8 border-t border-white/10">
                                                <div className="flex flex-col">
                                                    <span className="text-slate-600 line-through text-[10px] font-bold tracking-[0.2em] mb-0.5">{(pack.price * 1.33).toFixed(0)} DT</span>
                                                    <div className="flex items-baseline gap-1">
                                                        <span className="text-4xl font-black text-white">{pack.price}</span>
                                                        <span className="text-slate-500 font-bold text-[10px] uppercase">DT</span>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => window.location.href = '/signup'}
                                                    className="px-8 py-4 rounded-[1.2rem] bg-indigo-600 text-white font-black text-[11px] uppercase tracking-widest transition-all hover:bg-indigo-500 hover:scale-105 shadow-xl shadow-indigo-500/20 flex items-center gap-2 group/btn"
                                                >
                                                    Explorer
                                                    <ArrowRight size={14} className="transition-transform group-hover/btn:translate-x-1" />
                                                </button>
                                            </div>

                                            {/* Visual Polish */}
                                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.05] via-transparent to-amber-500/[0.02] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                                        </motion.div>
                                    );
                                })}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            </section>

            <Footer />

            <AuthModal
                isOpen={isAuthModalOpen}
                onClose={() => setIsAuthModalOpen(false)}
                onSuccess={() => window.location.href = '/student-dashboard'}
            />
        </div>
    );
};

export default PacksPage;
