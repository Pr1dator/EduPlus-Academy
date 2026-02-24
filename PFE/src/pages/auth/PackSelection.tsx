import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, useAnimationFrame, animate } from 'framer-motion';
import {
    Zap,
    Users,
    User,
    ChevronRight,
    ChevronLeft,
    Sparkles,
    BookOpen,
    Rocket,
    Brain,
    ShieldCheck,
    Check,
    ArrowRight,
    MoveHorizontal
} from 'lucide-react';
import api from '../../lib/api';

interface Subject {
    id: number;
    name: string;
}

interface Pack {
    id: number;
    name: string;
    description: string;
    category: string;
    hours: number;
    subjects: Subject[];
}

interface PackSelectionProps {
    onComplete: (data: {
        academicLevel: string;
        customClassName?: string;
        selectedPacks: { packId: number, type: 'INDIVIDUAL' | 'GROUP' }[];
    }) => void;
    onBack: () => void;
}

const PackSelection: React.FC<PackSelectionProps> = ({ onComplete, onBack }) => {
    // No longer using internal navigate to /signup, using onBack prop instead
    const [packs, setPacks] = useState<Pack[]>([]);
    const [availableClasses, setAvailableClasses] = useState<{ id: number, name: string }[]>([]);
    const [loading, setLoading] = useState(true);
    const [step, setStep] = useState<'LEVEL' | 'PACK' | 'CONFIG'>('LEVEL');

    const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
    const [customClassName, setCustomClassName] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const filteredClasses = useMemo(() => {
        if (!customClassName.trim()) return availableClasses;
        return availableClasses.filter(c =>
            c.name.toLowerCase().includes(customClassName.toLowerCase())
        );
    }, [availableClasses, customClassName]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const [selectedPackIds, setSelectedPackIds] = useState<number[]>([]);
    const [packConfigs, setPackConfigs] = useState<Record<number, 'INDIVIDUAL' | 'GROUP'>>({});

    const scrollRef = useRef<HTMLDivElement>(null);
    const x = useMotionValue(0);
    const isDragging = useRef(false);
    const dragStartX = useRef(0);
    const currentIndex = useRef(0);

    const cardWidth = 440;
    const packsCount = packs.length;
    const cycleWidth = packsCount * cardWidth;
    const CONTAINER_PADDING = 128; // px-32

    // Massive buffer for high-speed drag safety (11x)
    const loopedPacks = useMemo(() => {
        if (packs.length === 0) return [];
        return [
            ...packs, ...packs, ...packs, ...packs, ...packs,
            ...packs, // Set 5 (Target center)
            ...packs, ...packs, ...packs, ...packs, ...packs
        ];
    }, [packs]);

    const getBaseCenterX = useCallback(() => {
        return (window.innerWidth / 2) - (cardWidth / 2) - CONTAINER_PADDING;
    }, [cardWidth]);

    useEffect(() => {
        if (packsCount > 0) {
            const initialX = getBaseCenterX() - (packsCount * 5 * cardWidth);
            x.set(initialX);
            currentIndex.current = packsCount * 5;
        }
    }, [packsCount, cardWidth, getBaseCenterX, x]);

    useAnimationFrame(() => {
        if (step !== 'PACK' || packsCount === 0) return;
        const latest = x.get();
        const centerX = getBaseCenterX() - (packsCount * 5 * cardWidth);
        const threshold = cycleWidth * 2;

        if (latest <= centerX - threshold) {
            x.set(latest + cycleWidth);
            currentIndex.current -= packsCount;
        } else if (latest >= centerX + threshold) {
            x.set(latest - cycleWidth);
            currentIndex.current += packsCount;
        }
    });

    const togglePack = (packId: number) => {
        setSelectedPackIds(prev =>
            prev.includes(packId)
                ? prev.filter(id => id !== packId)
                : [...prev, packId]
        );
        if (!packConfigs[packId]) {
            setPackConfigs(prev => ({ ...prev, [packId]: 'GROUP' }));
        }
    };

    const centerCard = useCallback((index: number) => {
        if (!scrollRef.current) return;
        const rect = scrollRef.current.getBoundingClientRect();
        const viewportCenter = rect.width / 2;
        const targetX = viewportCenter - (cardWidth / 2) - CONTAINER_PADDING - (index * cardWidth);

        animate(x, targetX, {
            type: "spring", stiffness: 100, damping: 20, mass: 1
        });
        currentIndex.current = index;
    }, [cardWidth, x]);

    const handlePointerDown = (e: React.PointerEvent) => {
        isDragging.current = false;
        dragStartX.current = e.clientX;
    };

    const handlePointerUp = (e: React.PointerEvent, index: number, packId: number) => {
        const delta = Math.abs(e.clientX - dragStartX.current);
        if (delta < 5) {
            centerCard(index);
            togglePack(packId);
        }
    };

    const scrollNext = () => centerCard(currentIndex.current + 1);
    const scrollPrev = () => centerCard(currentIndex.current - 1);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [packsRes, classesRes] = await Promise.all([
                    api.get('/packs'),
                    api.get('/classes')
                ]);
                setPacks(packsRes.data.data);
                setAvailableClasses(classesRes.data.data);
            } catch (error) {
                console.error('Failed to fetch packs', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const levels = [
        { id: 'PREMIERE_ANNEE', label: '1ère Année Secondaire', color: '#4F46E5' },
        { id: 'DEUXIEME_ANNEE', label: '2ème Année Secondaire', color: '#4338CA' },
        { id: 'TROISIEME_ANNEE', label: '3ème Année Secondaire', color: '#3730A3' },
        { id: 'BAC', label: 'Baccalauréat', color: '#F59E0B' },
        { id: 'AUTRE', label: 'Autre (Primaire, Collège...)', color: '#6366F1' },
    ];

    const modes = [
        { id: 'GROUP', label: 'Mode Groupe', icon: Users, desc: 'Interagissez avec 4 à 10 étudiants.', price: '150 DT' },
        { id: 'INDIVIDUAL', label: 'Mode Individuel', icon: User, desc: 'Session exclusive 1-à-1 with mentor.', price: '600 DT' }
    ];

    const handleBack = () => {
        if (step === 'PACK') setStep('LEVEL');
        if (step === 'CONFIG') setStep('PACK');
    };

    const handleFinish = () => {
        if (selectedLevel && selectedPackIds.length > 0) {
            const selectedPacks = selectedPackIds.map(id => ({
                packId: id,
                type: packConfigs[id] || 'GROUP'
            }));
            onComplete({
                academicLevel: selectedLevel,
                customClassName: selectedLevel === 'AUTRE' ? customClassName : undefined,
                selectedPacks
            });
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center p-20 space-y-4">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-400 font-black uppercase text-[10px] tracking-widest">Initialisation du Portal...</p>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto py-10 px-6 font-outfit relative">
            <div className="absolute top-0 -left-64 w-[600px] h-[600px] bg-indigo-600/[0.03] blur-[120px] rounded-full pointer-events-none" />

            <div className="flex items-center justify-between mb-20 relative z-10">
                <div className="flex gap-4">
                    {['LEVEL', 'PACK', 'CONFIG'].map((s, idx) => (
                        <div
                            key={s}
                            className={`h-1.5 rounded-full transition-all duration-700 ${(step === s) ? 'w-24 bg-indigo-500 shadow-indigo-500/50 shadow-lg' :
                                idx < (step === 'PACK' ? 1 : step === 'CONFIG' ? 2 : 0) ? 'w-12 bg-indigo-500/40' : 'w-12 bg-white/5'
                                }`}
                        />
                    ))}
                </div>
                <div className="text-[10px] font-black uppercase text-indigo-400 tracking-[0.4em]">
                    Elite Admission <span className="text-slate-600 mx-2">/</span> Phase {step === 'LEVEL' ? '01' : step === 'PACK' ? '02' : '03'}
                </div>
            </div>

            <AnimatePresence mode="wait">
                {step === 'LEVEL' && (
                    <motion.div key="level" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }} className="space-y-16">
                        <div className="text-center space-y-6">
                            <span className="text-amber-500 font-black text-[11px] uppercase tracking-[0.4em]">Academy Enrollment</span>
                            <h2 className="text-5xl md:text-7xl font-black text-white tracking-tight">Définissez votre <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-white italic">Niveau</span></h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {levels.map((lvl) => (
                                <button
                                    key={lvl.id}
                                    onClick={() => setSelectedLevel(lvl.id)}
                                    className={`p-10 rounded-[3.5rem] border transition-all duration-700 group text-left relative overflow-hidden flex flex-col justify-between min-h-[260px] ${selectedLevel === lvl.id ? 'bg-indigo-600/20 border-indigo-500 shadow-indigo-500/20 shadow-2xl scale-105' : 'bg-white/[0.02] border-white/5 hover:border-white/20'}`}
                                >
                                    <div className="relative z-10 space-y-8">
                                        <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white relative shadow-2xl" style={{ backgroundColor: lvl.color }}>
                                            <div className="absolute inset-0 bg-white/10 blur-xl rounded-full scale-125" />
                                            {selectedLevel === lvl.id ? <Check className="w-6 h-6 relative z-10 stroke-[3]" /> : <BookOpen className="w-6 h-6 relative z-10" />}
                                        </div>
                                        <h3 className="text-3xl font-black text-white leading-tight tracking-tight">{lvl.label}</h3>
                                    </div>
                                    <Sparkles className="absolute -bottom-10 -right-10 w-48 h-48 opacity-[0.03] group-hover:opacity-[0.1] transition-all duration-1000 group-hover:scale-125" />
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-col items-center space-y-12 pb-10">
                            <AnimatePresence mode="wait">
                                {selectedLevel === 'AUTRE' && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="w-full max-w-xl overflow-visible"
                                    >
                                        <div className="relative w-full" ref={dropdownRef}>
                                            <input
                                                type="text"
                                                placeholder="Entrez votre classe (ex: 1ère Année Prépa...)"
                                                value={customClassName}
                                                onChange={(e) => {
                                                    setCustomClassName(e.target.value);
                                                    setShowSuggestions(true);
                                                }}
                                                onFocus={() => setShowSuggestions(true)}
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
                                            />

                                            <AnimatePresence>
                                                {showSuggestions && filteredClasses.length > 0 && (
                                                    <motion.div
                                                        initial={{ opacity: 0, scale: 0.95 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        exit={{ opacity: 0, scale: 0.95 }}
                                                        className="absolute z-[60] w-full bottom-full mb-4 bg-riot-obsidian/95 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-xl shadow-2xl max-h-48 overflow-y-auto custom-scrollbar"
                                                    >
                                                        {filteredClasses.map((c) => (
                                                            <button
                                                                key={c.id}
                                                                onClick={() => {
                                                                    setCustomClassName(c.name);
                                                                    setShowSuggestions(false);
                                                                }}
                                                                className="w-full px-6 py-4 text-left text-slate-300 hover:bg-white/10 hover:text-white transition-colors flex items-center justify-between group"
                                                            >
                                                                <span className="font-medium">{c.name}</span>
                                                                <ArrowRight className="w-4 h-4 text-indigo-500 opacity-0 group-hover:opacity-100 transition-all" />
                                                            </button>
                                                        ))}
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <AnimatePresence>
                                {selectedLevel && (
                                    <motion.button
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        onClick={() => {
                                            if (selectedLevel !== 'AUTRE' || customClassName.trim()) {
                                                setStep('PACK');
                                            }
                                        }}
                                        disabled={selectedLevel === 'AUTRE' && !customClassName.trim()}
                                        className="px-16 py-6 bg-indigo-600 text-white rounded-[2rem] font-black text-xl disabled:opacity-30 disabled:cursor-not-allowed hover:bg-indigo-500 transition-all flex items-center gap-4 shadow-2xl shadow-indigo-500/40 relative group overflow-hidden"
                                    >
                                        <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                                        <span className="relative z-10">Continuer l'Inscription</span>
                                        <ArrowRight className="w-6 h-6 relative z-10 group-hover:translate-x-2 transition-transform" />
                                    </motion.button>
                                )}
                            </AnimatePresence>

                            <div className="flex flex-col items-center gap-6">
                                <button
                                    onClick={onBack}
                                    className="text-slate-600 font-black text-[15px] uppercase tracking-[0.2em] hover:text-white transition-all flex items-center gap-4"
                                >
                                    <ChevronLeft className="w-4 h-4" /> Retour
                                </button>

                                <div className="pt-8 border-t border-white/5 w-full max-w-xs text-center">
                                    <p className="text-[13px] text-slate-500 font-black uppercase tracking-[0.2em]">
                                        DÉJÀ UN COMPTE ?
                                        <button
                                            onClick={() => window.location.href = '/?login=true'}
                                            className="text-indigo-400 ml-2 hover:text-indigo-300 transition-colors"
                                        >
                                            SE CONNECTER
                                        </button>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {step === 'PACK' && (
                    <motion.div key="pack" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="space-y-16">
                        <div className="text-center space-y-6">
                            <span className="text-amber-500 font-black text-[11px] uppercase tracking-[0.4em]">Elite Curriculum</span>
                            <h2 className="text-5xl md:text-7xl font-black text-white tracking-tight">Nos <span className="text-indigo-400">Modules Premium</span></h2>
                            <div className="flex items-center justify-center gap-4 text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] mt-4">
                                <MoveHorizontal className="w-4 h-4 animate-pulse text-indigo-500" /> Touchez pour Centrer et Sélectionner
                            </div>
                        </div>

                        <div className="relative group/carousel px-10">
                            <button
                                onClick={scrollPrev}
                                className="absolute left-0 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white backdrop-blur-xl z-40 transition-all hover:bg-indigo-600 hover:border-indigo-400 opacity-0 group-hover/carousel:opacity-100 -translate-x-4 group-hover/carousel:translate-x-0 active:scale-95"
                            >
                                <ChevronLeft className="w-6 h-6" />
                            </button>
                            <button
                                onClick={scrollNext}
                                className="absolute right-0 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white backdrop-blur-xl z-40 transition-all hover:bg-indigo-600 hover:border-indigo-400 opacity-0 group-hover/carousel:opacity-100 translate-x-4 group-hover/carousel:translate-x-0 active:scale-95"
                            >
                                <ChevronRight className="w-6 h-6" />
                            </button>

                            <div
                                ref={scrollRef}
                                className="relative overflow-visible cursor-grab active:cursor-grabbing pb-20 px-32"
                                style={{
                                    maskImage: 'linear-gradient(to right, transparent, black 15%, black 85%, transparent)',
                                    WebkitMaskImage: 'linear-gradient(to right, transparent, black 15%, black 85%, transparent)'
                                }}
                            >
                                <motion.div
                                    style={{ x, willChange: 'transform' }}
                                    drag="x"
                                    dragElastic={0.05}
                                    dragConstraints={{ left: -cycleWidth * 10, right: cycleWidth * 10 }}
                                    onDragStart={() => { isDragging.current = true; }}
                                    className="flex gap-10"
                                >
                                    {loopedPacks.map((pack, idx) => (
                                        <motion.div
                                            key={`${pack.id}-${idx}`}
                                            whileHover={{ y: -8 }}
                                            onPointerDown={handlePointerDown}
                                            onPointerUp={(e) => handlePointerUp(e, idx, pack.id)}
                                            className={`flex-none w-[360px] md:w-[400px] rounded-[4rem] p-12 transition-all duration-500 border-2 cursor-pointer select-none relative overflow-hidden ${selectedPackIds.includes(pack.id) ? 'bg-indigo-600 border-indigo-400 shadow-[0_40px_80px_-20px_rgba(79,70,229,0.4)]' : 'bg-white/[0.02] border-white/5 hover:bg-white/[0.04] hover:border-white/10'}`}
                                        >
                                            <div className="h-full flex flex-col justify-between min-h-[360px] relative z-10">
                                                <div className="space-y-10">
                                                    <div className="w-20 h-20 rounded-[2rem] bg-indigo-500/10 text-indigo-400 flex items-center justify-center shadow-inner relative">
                                                        <div className="absolute inset-0 bg-indigo-500/5 blur-2xl rounded-full" />
                                                        {pack.name.includes('Math') ? <Brain className="w-10 h-10 relative z-10" /> : pack.name.includes('Physique') ? <Zap className="w-10 h-10 relative z-10" /> : <Rocket className="w-10 h-10 relative z-10" />}
                                                    </div>
                                                    <div className="space-y-4">
                                                        <div className="flex justify-between items-start">
                                                            <h3 className="text-3xl font-black text-white leading-[0.9] italic translate-y-2">{pack.name}</h3>
                                                            <span className="bg-white/5 text-indigo-300 px-3 py-1.5 rounded-2xl text-[9px] font-black uppercase border border-white/5">{pack.hours}H</span>
                                                        </div>
                                                        <p className="text-lg font-medium text-slate-400 leading-relaxed opacity-80">{pack.description}</p>
                                                    </div>
                                                </div>
                                                <div className={`flex items-center justify-between pt-10 border-t ${selectedPackIds.includes(pack.id) ? 'border-white/20' : 'border-white/5'}`}>
                                                    <div className="flex flex-col">
                                                        <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Investissement</span>
                                                        <span className="text-4xl font-black text-white">150 <span className="text-sm opacity-50">DT</span></span>
                                                    </div>
                                                    <div className={`w-14 h-14 rounded-[1.8rem] flex items-center justify-center transition-all duration-500 ${selectedPackIds.includes(pack.id) ? 'bg-white text-indigo-600 scale-110 shadow-2xl' : 'bg-white/5 text-white/30'}`}>
                                                        {selectedPackIds.includes(pack.id) ? <Check className="w-8 h-8 stroke-[4]" /> : <ArrowRight className="w-8 h-8" />}
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </motion.div>
                            </div>
                        </div>

                        {selectedPackIds.length > 0 && (
                            <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }} className="fixed bottom-12 left-1/2 -translate-x-1/2 w-full max-w-xl px-6 z-50">
                                <button onClick={() => setStep('CONFIG')} className="w-full bg-white text-slate-900 py-7 rounded-[3rem] font-black text-xl shadow-[0_40px_100px_-20px_rgba(0,0,0,0.6)] hover:scale-105 transition-all flex items-center justify-center gap-4 relative overflow-hidden group">
                                    <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                    Continuer l'Admission ({selectedPackIds.length}) <ChevronRight className="w-6 h-6" />
                                </button>
                            </motion.div>
                        )}

                        <div className="flex justify-center pt-10">
                            <button onClick={handleBack} className="text-slate-600 font-black text-[11px] uppercase tracking-[0.4em] hover:text-white transition-all flex items-center gap-4"><ChevronLeft className="w-4 h-4" /> Retour au Niveau</button>
                        </div>
                    </motion.div>
                )}

                {step === 'CONFIG' && (
                    <motion.div key="config" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }} className="space-y-16 pb-20">
                        <div className="text-center space-y-6">
                            <span className="text-amber-500 font-black text-[11px] uppercase tracking-[0.4em]">Personalized Learning</span>
                            <h2 className="text-5xl md:text-7xl font-black text-white tracking-tight">Format <span className="text-indigo-400 italic">d'Étude</span></h2>
                        </div>
                        <div className="space-y-12">
                            {selectedPackIds.map(id => {
                                const pack = packs.find(p => p.id === id);
                                if (!pack) return null;
                                const currentMode = packConfigs[id] || 'GROUP';
                                return (
                                    <div key={id} className="p-12 rounded-[4rem] bg-white/[0.02] border border-white/5 space-y-10 backdrop-blur-3xl shadow-2xl relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/[0.05] rounded-full blur-[100px] pointer-events-none" />
                                        <div className="flex items-center gap-8 border-b border-white/5 pb-10">
                                            <div className="w-20 h-20 rounded-[2rem] bg-indigo-600 text-white flex items-center justify-center font-black text-4xl shadow-2xl">
                                                {pack.name.charAt(0)}
                                            </div>
                                            <div>
                                                <h3 className="text-4xl font-black text-white tracking-tighter">Pack {pack.name}</h3>
                                                <span className="text-amber-500 font-black text-[10px] uppercase tracking-[0.3em]">{pack.category}</span>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            {modes.map(mode => (
                                                <button
                                                    key={mode.id}
                                                    onClick={() => setPackConfigs(prev => ({ ...prev, [id]: mode.id as any }))}
                                                    className={`p-10 rounded-[3rem] border-2 transition-all duration-700 text-left relative flex flex-col justify-between min-h-[220px] ${currentMode === mode.id ? 'bg-white text-slate-900 border-white shadow-2xl scale-[1.02]' : 'bg-white/5 border-white/5 hover:border-white/10'}`}
                                                >
                                                    <div className="flex justify-between items-start">
                                                        <mode.icon className={`w-10 h-10 ${currentMode === mode.id ? 'text-indigo-600' : 'text-slate-500'}`} />
                                                        {currentMode === mode.id && <Check className="w-6 h-6 text-indigo-600 stroke-[4]" />}
                                                    </div>
                                                    <div>
                                                        <span className="text-2xl font-black block mb-2">{mode.label}</span>
                                                        <p className={`text-sm font-medium ${currentMode === mode.id ? 'text-slate-600' : 'text-slate-400 opacity-60'}`}>{mode.desc}</p>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleFinish} className="w-full py-8 rounded-[3.5rem] bg-indigo-600 text-white font-black text-2xl shadow-[0_40px_100px_-20px_rgba(79,70,229,0.5)] hover:bg-indigo-500 transition-all flex items-center justify-center gap-6 group">
                            Finaliser mon Admission Elite <ShieldCheck className="w-8 h-8 group-hover:rotate-12 transition-transform" />
                        </motion.button>
                        <button onClick={handleBack} className="w-full text-slate-600 font-black text-[11px] uppercase tracking-[0.4em] hover:text-white transition-all text-center">Modifier la Sélection</button>
                    </motion.div>
                )}
            </AnimatePresence>
            <style>{`.no-scrollbar::-webkit-scrollbar { display: none; } .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }`}</style>
        </div>
    );
};

export default PackSelection;
