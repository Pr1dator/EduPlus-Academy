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

// Known category metadata — any new category created by admin gets a sensible fallback
const CAT_META: Record<string, { label: string; icon: any }> = {
    'PRIMARY':      { label: 'Primaire',    icon: BookOpen },
    'COLLÈGE':      { label: 'Collège',     icon: School },
    'SECOND':       { label: 'Secondaire',  icon: GraduationCap },
    'BAC_FRANÇAIS': { label: 'Bac Lettres', icon: GraduationCap },
    'Language':     { label: 'Langues',     icon: Languages },
};
const CAT_ORDER = ['PRIMARY', 'COLLÈGE', 'SECOND', 'BAC_FRANÇAIS', 'Language'];

const getCycleMeta = (cat: string) =>
    CAT_META[cat] ?? {
        label: cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase().replace(/_/g, ' '),
        icon: BookOpen
    };

const PacksPage = () => {
    const [selectedCycle, setSelectedCycle] = useState('');
    const [allPacks, setAllPacks] = useState<any[]>([]);
    const [cycles, setCycles] = useState<{ id: string; label: string; icon: any }[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

    useEffect(() => {
        const fetchPacks = async () => {
            setLoading(true);
            try {
                const response = await api.get('/packs');
                const fetched: any[] = response.data.data;
                setAllPacks(fetched);

                // Derive unique categories, known ones first in defined order
                const uniqueCats = Array.from(new Set(fetched.map((p: any) => p.category)));
                const ordered = [
                    ...CAT_ORDER.filter(c => uniqueCats.includes(c)),
                    ...uniqueCats.filter(c => !CAT_ORDER.includes(c))
                ];
                const builtCycles = ordered.map(cat => ({ id: cat, ...getCycleMeta(cat) }));
                setCycles(builtCycles);

                // Default to SECOND if present, else first available
                const defaultCat = ordered.includes('SECOND') ? 'SECOND' : ordered[0] ?? '';
                setSelectedCycle(defaultCat);
            } catch (error) {
                console.error("Failed to fetch packs", error);
            } finally {
                setLoading(false);
            }
        };
        fetchPacks();
    }, []);

    const packs = allPacks.filter(p => p.category === selectedCycle);

    return (
        <div className="min-h-screen bg-riot-obsidian text-heading">
            <Navbar onJoinPortal={() => setIsAuthModalOpen(true)} />

            {/* Hero Section */}
            <section className="relative pt-40 pb-20 px-6">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] bg-logo-blue/[0.05] blur-[120px] rounded-full pointer-events-none" />

                <div className="max-w-7xl mx-auto text-center relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-3 px-6 py-2 rounded-2xl bg-card border border-divider text-logo-blue text-[11px] font-black uppercase tracking-[0.5em] mb-8"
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
                        <span                        className="text-transparent bg-clip-text bg-gradient-to-r from-logo-blue via-logo-blue to-logo-yellow">Avenir Académique</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="max-w-2xl mx-auto text-body text-lg md:text-xl font-medium opacity-70"
                    >
                        Choisissez votre cycle d'études et découvrez des packs de soutien intensifs conçus par les meilleurs experts.
                    </motion.p>
                </div>
            </section>

            {/* Filter Section */}
            <section className="sticky top-28 z-40 px-6 mb-20">
                <div className="max-w-fit mx-auto bg-riot-obsidian/60 backdrop-blur-3xl border border-divider p-2 rounded-[2rem] shadow-2xl flex flex-wrap justify-center gap-2">
                    {cycles.map((cycle) => (
                        <button
                            key={cycle.id}
                            onClick={() => setSelectedCycle(cycle.id)}
                            className={`flex items-center gap-3 px-8 py-4 rounded-[1.5rem] text-sm font-black transition-all ${selectedCycle === cycle.id
                                ? 'bg-logo-blue text-heading shadow-xl shadow-logo-blue/20 scale-105'
                                : 'text-body hover:text-heading hover:bg-elevated'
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
                                className="w-12 h-12 border-4 border-logo-blue border-t-transparent rounded-full"
                            />
                            <p className="text-body font-black uppercase tracking-widest text-xs">Chargement des packs...</p>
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
                                            className="group relative rounded-[3rem] p-10 bg-card border border-divider hover:border-logo-blue/40 transition-all duration-500 overflow-hidden"
                                        >
                                            <div className="flex flex-col items-center text-center space-y-6 mb-10">
                                                <div className="w-24 h-24 rounded-[2.5rem] bg-logo-blue flex items-center justify-center text-heading shadow-2xl relative transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 shadow-logo-blue/20">
                                                    <IconComponent size={40} className="relative z-10" />
                                                    <div className="absolute inset-0 bg-white/20 blur-2xl rounded-full scale-110 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                </div>
                                                <div className="space-y-2">
                                                    <span className="text-[10px] font-black uppercase tracking-[0.6em] text-logo-blue/80 mb-2 block">Premium Track</span>
                                                    <h2 className="text-2xl font-black text-heading italic group-hover:text-logo-yellow transition-colors line-clamp-1">{pack.name}</h2>
                                                </div>
                                            </div>

                                            <div className="flex justify-center mb-8">
                                                <div className="bg-elevated text-body px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] border border-divider">
                                                    {pack.durationMonths} Mois d'apprentissage
                                                </div>
                                            </div>

                                            <p className="text-sm text-body font-medium text-center leading-relaxed mb-12 min-h-[48px] opacity-70 group-hover:opacity-90 transition-opacity">
                                                {pack.description}
                                            </p>

                                            <div className="flex items-center justify-between gap-6 pt-8 border-t border-divider">
                                                <div className="flex flex-col">
                                                    {pack.originalPrice && pack.originalPrice > pack.price && (
                                                        <span className="text-subtle line-through text-[10px] font-bold tracking-[0.2em] mb-0.5">{pack.originalPrice} DT</span>
                                                    )}
                                                    <div className="flex items-baseline gap-1">
                                                        <span className="text-4xl font-black text-heading">{pack.price}</span>
                                                        <span className="text-subtle font-bold text-[10px] uppercase">DT</span>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => window.location.href = '/signup'}
                                                    className="px-8 py-4 rounded-[1.2rem] bg-logo-blue text-heading font-black text-[11px] uppercase tracking-widest transition-all hover:bg-logo-blue/80 hover:scale-105 shadow-xl shadow-logo-blue/20 flex items-center gap-2 group/btn"
                                                >
                                                    Explorer
                                                    <ArrowRight size={14} className="transition-transform group-hover/btn:translate-x-1" />
                                                </button>
                                            </div>

                                            {/* Visual Polish */}
                                            <div className="absolute inset-0 bg-gradient-to-br from-logo-blue/[0.05] via-transparent to-logo-yellow/[0.02] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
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
