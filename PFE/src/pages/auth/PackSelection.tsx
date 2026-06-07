import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
    Languages,
    GraduationCap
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
    durationMonths: number;
    subjects: Subject[];
}

interface PackSelectionProps {
    onComplete: (data: {
        levelId: number | null;
        selectedPacks: { packId: number, type: 'INDIVIDUAL' | 'GROUP' }[];
        selectedLanguages: ('FRENCH' | 'ENGLISH' | 'ITALIAN' | 'SPANISH' | 'GERMAN')[];
        studentGoal: 'ACADEMIC' | 'LANGUAGES';

    }) => void;
    onBack: () => void;
}

const PackSelection: React.FC<PackSelectionProps> = ({ onComplete, onBack }) => {
    const [packs, setPacks] = useState<Pack[]>([]);
    const [availableLevels, setAvailableLevels] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [step, setStep] = useState<'GOAL' | 'LEVEL' | 'PACK' | 'CONFIG'>('GOAL');

    const [studentGoal, setStudentGoal] = useState<'ACADEMIC' | 'LANGUAGES' | null>(null);

    const [selectedLevelId, setSelectedLevelId] = useState<number | null>(null);
    const [selectedPackIds, setSelectedPackIds] = useState<number[]>([]);
    const [packConfigs, setPackConfigs] = useState<Record<number, 'INDIVIDUAL' | 'GROUP'>>({});

    const [activeCategory, setActiveCategory] = useState<string>('');
    const [activeLevelCategory, setActiveLevelCategory] = useState<string>('');
    const scrollRef = useRef<HTMLDivElement>(null);
    const [dragStartX, setDragStartX] = useState(0);
    const [scrollLeft, setScrollLeft] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const dragDistance = useRef(0);

    const levelCategories = useMemo(() => {
        const uniqueCats = Array.from(new Set(availableLevels.map(lvl => lvl.category).filter(c => c !== 'Language')));
        const icons: Record<string, any> = {
            'PRIMARY': BookOpen,
            'COLLÈGE': Brain,
            'SECOND': Rocket,
            'BAC_FRANÇAIS': GraduationCap,
            'BACCALAURÉAT': GraduationCap,
            'UNIVERSITÉ': GraduationCap
        };
        const labels: Record<string, string> = {
            'PRIMARY': 'Primaire',
            'COLLÈGE': 'Collège',
            'SECOND': 'Secondaire',
            'BAC_FRANÇAIS': 'Bac Français',
            'BACCALAURÉAT': 'Bac',
            'UNIVERSITÉ': 'Université'
        };
        const catOrder = ['PRIMARY', 'COLLÈGE', 'SECOND', 'BAC_FRANÇAIS', 'BACCALAURÉAT', 'UNIVERSITÉ'];
        const ordered = [
            ...catOrder.filter(c => uniqueCats.includes(c)),
            ...uniqueCats.filter(c => !catOrder.includes(c))
        ];

        return ordered.map(cat => ({
            id: cat,
            label: labels[cat] || cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase().replace(/_/g, ' '),
            icon: icons[cat] || BookOpen
        }));
    }, [availableLevels]);

    const categories = useMemo(() => {
        const level = availableLevels.find(l => l.id === selectedLevelId);
        const labels: Record<string, string> = {
            'PRIMARY': 'Primaire',
            'COLLÈGE': 'Collège',
            'SECOND': 'Secondaire',
            'BAC_FRANÇAIS': 'Bac Français',
            'BACCALAURÉAT': 'Bac',
            'UNIVERSITÉ': 'Université'
        };
        const catLabel = level
            ? (labels[level.category] || level.category.charAt(0).toUpperCase() + level.category.slice(1).toLowerCase().replace(/_/g, ' '))
            : 'Matières';

        return [
            { id: 'ACADEMIC', label: catLabel, icon: Brain, color: '#4F46E5' },
            { id: 'Language', label: 'Langues', icon: Languages, color: '#059669' },
        ];
    }, [availableLevels, selectedLevelId]);

    useEffect(() => {
        if (!activeCategory && categories.length > 0) {
            setActiveCategory('ACADEMIC');
        }
    }, [categories]);

    const filteredPacks = useMemo(() => {
        return packs.filter(p => {
            if (activeCategory === 'Language') return p.category === 'Language';
            return p.category !== 'Language';
        });
    }, [packs, activeCategory]);

    const handleMouseDown = (e: React.MouseEvent) => {
        if (!scrollRef.current) return;
        setIsDragging(true);
        dragDistance.current = 0;
        setDragStartX(e.pageX - scrollRef.current.offsetLeft);
        setScrollLeft(scrollRef.current.scrollLeft);
    };

    const handleMouseLeave = () => setIsDragging(false);
    const handleMouseUp = () => setIsDragging(false);

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging || !scrollRef.current) return;
        e.preventDefault();
        const xPos = e.pageX - scrollRef.current.offsetLeft;
        const walk = (xPos - dragStartX) * 2;
        dragDistance.current = Math.abs(xPos - dragStartX);
        scrollRef.current.scrollLeft = scrollLeft - walk;
    };

    const scrollNav = useCallback((direction: 'left' | 'right') => {
        if (!scrollRef.current) return;
        const container = scrollRef.current;
        const scrollAmount = window.innerWidth < 768 ? 350 : 480;
        container.scrollBy({
            left: direction === 'left' ? -scrollAmount : scrollAmount,
            behavior: 'smooth'
        });
    }, []);

    const togglePack = (packId: number, element?: HTMLElement) => {
        if (dragDistance.current > 10) return; // Prevent selection during drag

        const isSelecting = !selectedPackIds.includes(packId);

        setSelectedPackIds(prev =>
            prev.includes(packId)
                ? prev.filter(id => id !== packId)
                : [...prev, packId]
        );

        if (isSelecting) {
            if (!packConfigs[packId]) {
                setPackConfigs(prev => ({ ...prev, [packId]: 'GROUP' }));
            }
            // Auto-center the selected pack
            if (element) {
                element.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            }
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const levelsRes = await api.get('/classes'); // Returns levels with groups
                const fetchedLevels = levelsRes.data.data.sort((a: any, b: any) => a.order - b.order);
                setAvailableLevels(fetchedLevels);
                
                if (fetchedLevels.length > 0) {
                    const firstCat = fetchedLevels.find((l: any) => l.category !== 'Language')?.category;
                    if (firstCat) setActiveLevelCategory(firstCat);
                }
            } catch (error) {
                console.error('Failed to fetch data', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const fetchPacks = async (levelId: number) => {
        setLoading(true);
        try {
            const res = await api.get(`/packs?levelId=${levelId}`);
            setPacks(res.data.data);
        } catch (error) {
            console.error('Failed to fetch packs', error);
        } finally {
            setLoading(false);
        }
    };

    const displayLevels = availableLevels
        .filter(lvl => lvl.category === activeLevelCategory)
        .map(lvl => ({
            id: lvl.id,
            name: lvl.name,
            category: lvl.category,
            color: lvl.order >= 12 ? '#F59E0B' :
                lvl.order >= 7 ? '#4F46E5' :
                    '#6366F1'
        }));

    // Derived dynamic categories from levelCategories

    const modes = [
        { id: 'GROUP', label: 'Mode Groupe', icon: Users, desc: 'Interagissez avec 4 à 10 étudiants.', price: '150 DT' },
        { id: 'INDIVIDUAL', label: 'Mode Individuel', icon: User, desc: 'Session exclusive 1-à-1 with mentor.', price: '600 DT' }
    ];

    const handleBack = () => {
        if (step === 'LEVEL') setStep('GOAL');
        if (step === 'PACK') {
            if (studentGoal === 'LANGUAGES') setStep('GOAL');
            else setStep('LEVEL');
        }
        if (step === 'CONFIG') setStep('PACK');
    };

    const handleFinish = () => {
        if (selectedPackIds.length > 0 && studentGoal) {
            const selectedPacks = selectedPackIds.map(id => ({
                packId: id,
                type: packConfigs[id] || 'GROUP'
            }));

            // Detect selected languages
            const languageCodes: ('FRENCH' | 'ENGLISH' | 'ITALIAN' | 'SPANISH' | 'GERMAN')[] = [];
            selectedPackIds.forEach(id => {
                const pack = packs.find(p => p.id === id);
                if (pack) {
                    if (pack.name.includes('Anglais') || pack.name.includes('English')) languageCodes.push('ENGLISH');
                    if (pack.name.includes('Français') || pack.name.includes('French')) languageCodes.push('FRENCH');
                    if (pack.name.includes('Italien') || pack.name.includes('Italian')) languageCodes.push('ITALIAN');
                    if (pack.name.includes('Espagnol') || pack.name.includes('Spanish')) languageCodes.push('SPANISH');
                    if (pack.name.includes('Allemand') || pack.name.includes('German')) languageCodes.push('GERMAN');
                }
            });

            onComplete({
                levelId: selectedLevelId,
                selectedPacks,
                selectedLanguages: Array.from(new Set(languageCodes)),
                studentGoal
            });
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center p-20 space-y-4">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-body font-black uppercase text-[10px] tracking-widest">Initialisation du Portal...</p>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto py-10 px-6 font-outfit relative">
            <div className="absolute top-0 -left-64 w-[600px] h-[600px] bg-indigo-600/[0.03] blur-[120px] rounded-full pointer-events-none" />

            <div className="flex items-center justify-between mb-20 relative z-10">
                <div className="flex gap-4">
                    {(studentGoal === 'LANGUAGES' ? ['GOAL', 'PACK', 'CONFIG'] : ['GOAL', 'LEVEL', 'PACK', 'CONFIG']).map((s, idx, arr) => (
                        <div
                            key={s}
                            className={`h-1.5 rounded-full transition-all duration-700 ${(step === s) ? 'w-24 bg-indigo-500 shadow-indigo-500/50 shadow-lg' :
                                idx < arr.indexOf(step) ? 'w-12 bg-indigo-500/40' : 'w-12 bg-card'
                                }`}
                        />
                    ))}
                </div>
                <div className="text-[10px] font-black uppercase text-subtle tracking-[0.4em]">
                    Elite Admission <span className="text-divider mx-2">/</span> Phase {step === 'GOAL' ? '01' : step === 'LEVEL' ? '02' : step === 'PACK' ? (studentGoal === 'LANGUAGES' ? '02' : '03') : (studentGoal === 'LANGUAGES' ? '03' : '04')}
                </div>
            </div>

            <AnimatePresence mode="wait">
                {step === 'GOAL' && (
                    <motion.div key="goal" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }} className="space-y-16">
                        <div className="text-center space-y-6">
                            <span className="text-amber-500 font-black text-[11px] uppercase tracking-[0.4em]">Bienvenue</span>
                            <h2 className="text-5xl md:text-7xl font-black text-heading tracking-tight">Quel est votre <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-logo-blue italic">Objectif</span> ?</h2>
                            <p className="text-subtle font-medium text-lg max-w-2xl mx-auto">Choisissez votre parcours pour personnaliser votre expérience d'apprentissage.</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                            {[
                                { id: 'ACADEMIC' as const, icon: '🎓', title: 'Étudiant Scolaire', desc: 'Je suis inscrit dans un établissement et je souhaite des cours de soutien académique.', selectedClass: 'bg-indigo-600/20 border-indigo-500 shadow-indigo-500/20 shadow-2xl scale-105' },
                                { id: 'LANGUAGES' as const, icon: '🌍', title: 'Formation Langues', desc: 'Je veux apprendre ou améliorer mon niveau dans une ou plusieurs langues étrangères.', selectedClass: 'bg-amber-600/20 border-amber-500 shadow-amber-500/20 shadow-2xl scale-105' },
                            ].map((goal) => (
                                <button
                                    key={goal.id}
                                    onClick={() => setStudentGoal(goal.id)}
                                    className={`p-10 rounded-[3.5rem] border-2 transition-all duration-700 group text-left relative overflow-hidden flex flex-col justify-between min-h-[300px] ${studentGoal === goal.id
                                        ? goal.selectedClass
                                        : 'bg-white/[0.02] border-divider-soft hover:border-divider'
                                        }`}
                                >
                                    <div className="relative z-10 space-y-8">
                                        <div className="text-6xl">{goal.icon}</div>
                                        <div className="space-y-3">
                                            <h3 className="text-3xl font-black text-heading leading-tight tracking-tight">{goal.title}</h3>
                                            <p className={`text-sm font-medium ${studentGoal === goal.id ? 'text-heading/80' : 'text-subtle'}`}>{goal.desc}</p>
                                        </div>
                                    </div>
                                    {studentGoal === goal.id && (
                                        <div className="absolute top-6 right-6">
                                            <Check className="w-8 h-8 text-heading stroke-[3]" />
                                        </div>
                                    )}
                                    <Sparkles className="absolute -bottom-10 -right-10 w-48 h-48 opacity-[0.03] group-hover:opacity-[0.1] transition-all duration-1000 group-hover:scale-125" />
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-col items-center space-y-12 pb-10">
                            <AnimatePresence>
                                {studentGoal && (
                                    <motion.button
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        onClick={() => {
                                            // Reset all previous selections when (re-)choosing a goal
                                            setSelectedPackIds([]);
                                            setPackConfigs({});
                                            setSelectedLevelId(null);
                                            setPacks([]);

                                            if (studentGoal === 'LANGUAGES') {
                                                // Skip level, fetch all language packs
                                                setActiveCategory('Language');
                                                const fetchAllPacks = async () => {
                                                    setLoading(true);
                                                    try {
                                                        const res = await api.get('/packs');
                                                        setPacks(res.data.data);
                                                    } catch (e) { console.error(e); }
                                                    finally { setLoading(false); }
                                                };
                                                fetchAllPacks();
                                                setStep('PACK');
                                            } else {
                                                setStep('LEVEL');
                                            }
                                        }}
                                        className="px-16 py-6 bg-indigo-600 text-heading rounded-[2rem] font-black text-xl hover:bg-indigo-500 transition-all flex items-center gap-4 shadow-2xl shadow-indigo-500/40 relative group overflow-hidden"
                                    >
                                        <div className="absolute inset-0 bg-elevated translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                                        <span className="relative z-10">Continuer</span>
                                        <ArrowRight className="w-6 h-6 relative z-10 group-hover:translate-x-2 transition-transform" />
                                    </motion.button>
                                )}
                            </AnimatePresence>

                            <button
                                onClick={onBack}
                                className="text-slate-600 font-black text-[15px] uppercase tracking-[0.2em] hover:text-heading transition-all flex items-center gap-4"
                            >
                                <ChevronLeft className="w-4 h-4" /> Retour
                            </button>
                        </div>
                    </motion.div>
                )}

                {step === 'LEVEL' && (
                    <motion.div key="level" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }} className="space-y-16">
                        <div className="text-center space-y-6">
                            <span className="text-amber-500 font-black text-[11px] uppercase tracking-[0.4em]">Academy Enrollment</span>
                            <h2 className="text-5xl md:text-7xl font-black text-heading tracking-tight">Définissez votre <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-logo-blue italic">Niveau</span></h2>

                            {/* Level Category Filter */}
                            <div className="flex flex-wrap justify-center gap-4 mt-12 bg-white/[0.03] p-3 rounded-[2.5rem] border border-divider-soft max-w-fit mx-auto backdrop-blur-xl">
                                {levelCategories.map((cat) => (
                                    <button
                                        key={cat.id}
                                        onClick={() => setActiveLevelCategory(cat.id as any)}
                                        className={`flex items-center gap-3 px-8 py-4 rounded-[2rem] transition-all duration-500 font-black text-[11px] uppercase tracking-widest ${activeLevelCategory === cat.id ? 'bg-indigo-600 text-heading shadow-2xl shadow-indigo-600/30 ring-2 ring-indigo-400/20' : 'text-subtle hover:text-heading hover:bg-card'}`}
                                    >
                                        <cat.icon className={`w-4 h-4 ${activeLevelCategory === cat.id ? 'text-heading' : 'text-indigo-400/60'}`} />
                                        {cat.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {displayLevels.map((lvl) => (
                                <button
                                    key={lvl.name}
                                    onClick={() => {
                                        setSelectedLevelId(lvl.id);
                                    }}
                                    className={`p-10 rounded-[3.5rem] border transition-all duration-700 group text-left relative overflow-hidden flex flex-col justify-between min-h-[260px] ${selectedLevelId === lvl.id ? 'bg-indigo-600/20 border-indigo-500 shadow-indigo-500/20 shadow-2xl scale-105' : 'bg-white/[0.02] border-divider-soft hover:border-divider'}`}
                                >
                                    <div className="relative z-10 space-y-8">
                                        <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-heading relative shadow-2xl" style={{ backgroundColor: lvl.color }}>
                                            <div className="absolute inset-0 bg-elevated blur-xl rounded-full scale-125" />
                                            {selectedLevelId === lvl.id ? <Check className="w-6 h-6 relative z-10 stroke-[3]" /> : <BookOpen className="w-6 h-6 relative z-10" />}
                                        </div>
                                        <h3 className="text-3xl font-black text-heading leading-tight tracking-tight">{lvl.name}</h3>
                                    </div>
                                    <Sparkles className="absolute -bottom-10 -right-10 w-48 h-48 opacity-[0.03] group-hover:opacity-[0.1] transition-all duration-1000 group-hover:scale-125" />
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-col items-center space-y-12 pb-10">
                            <AnimatePresence>
                                {selectedLevelId && (
                                    <motion.button
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        onClick={() => {
                                            if (selectedLevelId) {
                                                fetchPacks(selectedLevelId);
                                                setStep('PACK');
                                            }
                                        }}
                                        disabled={!selectedLevelId}
                                        className="px-16 py-6 bg-indigo-600 text-heading rounded-[2rem] font-black text-xl disabled:opacity-30 disabled:cursor-not-allowed hover:bg-indigo-500 transition-all flex items-center gap-4 shadow-2xl shadow-indigo-500/40 relative group overflow-hidden"
                                    >
                                        <div className="absolute inset-0 bg-elevated translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                                        <span className="relative z-10">Continuer l'Inscription</span>
                                        <ArrowRight className="w-6 h-6 relative z-10 group-hover:translate-x-2 transition-transform" />
                                    </motion.button>
                                )}
                            </AnimatePresence>

                            <div className="flex flex-col items-center gap-6">
                                <button
                                    onClick={() => setStep('GOAL')}
                                    className="text-slate-600 font-black text-[15px] uppercase tracking-[0.2em] hover:text-heading transition-all flex items-center gap-4"
                                >
                                    <ChevronLeft className="w-4 h-4" /> Retour
                                </button>

                                <div className="pt-8 border-t border-divider-soft w-full max-w-xs text-center">
                                    <p className="text-[13px] text-subtle font-black uppercase tracking-[0.2em]">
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
                    <motion.div key="pack" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="space-y-12">
                        <div className="text-center space-y-6 mb-12">
                            <span className="text-amber-500 font-black text-[11px] uppercase tracking-[0.4em]">Elite Curriculum</span>
                            <h2 className="text-5xl md:text-7xl font-black text-heading tracking-tight">Nos <span className="text-indigo-400">{studentGoal === 'LANGUAGES' ? 'Formations Langues' : 'Modules Premium'}</span></h2>

                            {/* Category Filter - only show for Academic students */}
                            {studentGoal !== 'LANGUAGES' && (
                                <div className="flex flex-wrap justify-center gap-4 mt-12 bg-white/[0.03] p-3 rounded-[2.5rem] border border-divider-soft max-w-fit mx-auto backdrop-blur-xl">
                                    {categories.map((cat) => (
                                        <button
                                            key={cat.id}
                                            onClick={() => setActiveCategory(cat.id as any)}
                                            className={`flex items-center gap-3 px-8 py-4 rounded-[2rem] transition-all duration-500 font-black text-[11px] uppercase tracking-widest ${activeCategory === cat.id ? 'bg-indigo-600 text-heading shadow-2xl shadow-indigo-600/30 ring-2 ring-indigo-400/20' : 'text-subtle hover:text-heading hover:bg-card'}`}
                                        >
                                            <cat.icon className={`w-4 h-4 ${activeCategory === cat.id ? 'text-heading' : 'text-indigo-400/60'}`} />
                                            {cat.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="relative group/carousel px-4 md:px-10">
                            {/* Navigation Buttons */}
                            <button
                                onClick={() => scrollNav('left')}
                                className="absolute left-0 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-card border border-divider flex items-center justify-center text-heading backdrop-blur-xl z-40 transition-all hover:bg-indigo-600 hover:border-indigo-400 opacity-0 group-hover/carousel:opacity-100 -translate-x-4 group-hover/carousel:translate-x-0 active:scale-95 shadow-2xl"
                            >
                                <ChevronLeft className="w-6 h-6" />
                            </button>
                            <button
                                onClick={() => scrollNav('right')}
                                className="absolute right-0 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-card border border-divider flex items-center justify-center text-heading backdrop-blur-xl z-40 transition-all hover:bg-indigo-600 hover:border-indigo-400 opacity-0 group-hover/carousel:opacity-100 translate-x-4 group-hover/carousel:translate-x-0 active:scale-95 shadow-2xl"
                            >
                                <ChevronRight className="w-6 h-6" />
                            </button>

                            <div
                                ref={scrollRef}
                                onMouseDown={handleMouseDown}
                                onMouseLeave={handleMouseLeave}
                                onMouseUp={handleMouseUp}
                                onMouseMove={handleMouseMove}
                                className={`flex gap-10 md:gap-14 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-24 pt-4 px-[5%] md:px-[8%] scroll-smooth cursor-grab active:cursor-grabbing`}
                                style={{
                                    maskImage: 'linear-gradient(to right, transparent, black 15%, black 85%, transparent)',
                                    WebkitMaskImage: 'linear-gradient(to right, transparent, black 15%, black 85%, transparent)'
                                }}
                            >
                                {filteredPacks.map((pack) => {
                                    const isSelected = selectedPackIds.includes(pack.id);
                                    const cardColor = pack.category === 'Language' ? '#059669' :
                                        pack.category === 'COLLÈGE' ? '#4F46E5' :
                                            pack.category === 'PRIMARY' ? '#6366F1' : '#4338CA';

                                    const getIcon = () => {
                                        const name = pack.name.toLowerCase();
                                        if (name.includes('math')) return Brain;
                                        if (name.includes('physique')) return Zap;
                                        if (name.includes('scien')) return Sparkles;
                                        if (name.includes('arabe')) return BookOpen;
                                        if (pack.category === 'Language') return Languages;
                                        return Rocket;
                                    };
                                    const PackIcon = getIcon();

                                    return (
                                        <motion.div
                                            key={pack.id}
                                            onClick={(e) => togglePack(pack.id, e.currentTarget)}
                                            className={`flex-none w-[340px] md:w-[460px] snap-center rounded-[3.5rem] p-8 md:p-14 transition-all duration-500 border relative overflow-hidden group select-none cursor-pointer ${isSelected
                                                ? 'bg-indigo-600/20 border-indigo-500 shadow-[0_0_60px_rgba(79,70,229,0.3)]'
                                                : 'bg-white/[0.03] border-divider hover:border-indigo-500/40 hover:bg-white/[0.05]'
                                                }`}
                                        >
                                            <div className="flex flex-col items-center text-center space-y-8 mb-12 relative z-10">
                                                <div
                                                    className={`w-20 h-20 md:w-28 md:h-28 rounded-[2.5rem] flex items-center justify-center text-heading mb-2 shadow-2xl relative transition-transform duration-500 group-hover:scale-110 ${isSelected ? 'scale-110' : ''}`}
                                                    style={{ backgroundColor: isSelected ? '#4F46E5' : cardColor }}
                                                >
                                                    <div className="absolute inset-0 bg-white/20 blur-2xl rounded-full scale-110 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                    <PackIcon className="w-10 h-10 md:w-12 md:h-12 relative z-10" />
                                                </div>
                                                <div className="space-y-3">
                                                    <span className="text-[10px] font-black uppercase tracking-[0.6em] text-subtle mb-2 block">
                                                        {isSelected ? 'Sélectionné' : 'Premium Track'}
                                                    </span>
                                                    <h2 className="text-3xl md:text-4xl font-black text-heading tracking-tight group-hover:text-amber-400 transition-colors line-clamp-1 italic">{pack.name}</h2>
                                                </div>
                                            </div>

                                            <div className="flex justify-center mb-10 relative z-10">
                                                <div className="bg-card text-subtle px-8 py-3 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] border border-divider backdrop-blur-md">
                                                    {pack.durationMonths} Mois d'apprentissage
                                                </div>
                                            </div>

                                            <p className="text-sm md:text-base text-body font-medium text-center leading-relaxed mb-16 min-h-[60px] px-4 opacity-70 group-hover:opacity-90 transition-opacity relative z-10">
                                                {pack.description}
                                            </p>

                                            <div className={`flex items-center justify-between gap-8 pt-10 border-t relative z-10 ${isSelected ? 'border-indigo-500/50' : 'border-divider'}`}>
                                                <div className="flex flex-col">
                                                    <span className="text-slate-600 line-through text-[11px] font-bold tracking-[0.2em] mb-1">200 DT</span>
                                                    <div className="flex items-baseline gap-1">
                                                        <span className="text-5xl font-black text-heading">150</span>
                                                        <span className="text-subtle font-bold text-[12px] uppercase">DT</span>
                                                    </div>
                                                </div>
                                                <div
                                                    className={`w-14 h-14 md:w-16 md:h-16 rounded-[1.5rem] flex items-center justify-center transition-all duration-500 ${isSelected
                                                        ? 'bg-white text-indigo-600 scale-110 shadow-2xl shadow-white/20'
                                                        : 'bg-indigo-600 text-heading group-hover:bg-indigo-500'
                                                        }`}
                                                >
                                                    {isSelected ? <Check className="w-8 h-8 stroke-[4]" /> : <ArrowRight className="w-8 h-8" />}
                                                </div>
                                            </div>

                                            {/* Visual Polish */}
                                            <div className={`absolute inset-0 bg-gradient-to-br from-indigo-500/[0.05] via-transparent to-amber-500/[0.02] transition-opacity duration-700 pointer-events-none ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`} />
                                            {isSelected && (
                                                <div className="absolute top-4 right-4 text-indigo-400 animate-pulse">
                                                    <Sparkles className="w-6 h-6" />
                                                </div>
                                            )}
                                            <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-indigo-500/5 blur-[80px] rounded-full group-hover:bg-indigo-500/10 transition-colors" />
                                        </motion.div>
                                    );
                                })}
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
                            <button onClick={handleBack} className="text-slate-600 font-black text-[11px] uppercase tracking-[0.4em] hover:text-heading transition-all flex items-center gap-4"><ChevronLeft className="w-4 h-4" /> {studentGoal === 'LANGUAGES' ? 'Retour' : 'Retour au Niveau'}</button>
                        </div>
                    </motion.div>
                )}

                {step === 'CONFIG' && (
                    <motion.div key="config" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }} className="space-y-16 pb-20">
                        <div className="text-center space-y-6">
                            <span className="text-amber-500 font-black text-[11px] uppercase tracking-[0.4em]">Personalized Learning</span>
                            <h2 className="text-5xl md:text-7xl font-black text-heading tracking-tight">Format <span className="text-indigo-400 italic">d'Étude</span></h2>
                        </div>
                        <div className="space-y-12">
                            {selectedPackIds.map(id => {
                                const pack = packs.find(p => p.id === id);
                                if (!pack) return null;
                                const currentMode = packConfigs[id] || 'GROUP';
                                return (
                                    <div key={id} className="p-12 rounded-[4rem] bg-white/[0.02] border border-divider-soft space-y-10 backdrop-blur-3xl shadow-2xl relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/[0.05] rounded-full blur-[100px] pointer-events-none" />
                                        <div className="flex items-center gap-8 border-b border-divider-soft pb-10">
                                            <div className="w-20 h-20 rounded-[2rem] bg-indigo-600 text-heading flex items-center justify-center font-black text-4xl shadow-2xl">
                                                {pack.name.charAt(0)}
                                            </div>
                                            <div>
                                                <h3 className="text-4xl font-black text-heading tracking-tighter">{pack.name.startsWith('Pack') ? pack.name : `Pack ${pack.name}`}</h3>
                                                <span className="text-amber-500 font-black text-[10px] uppercase tracking-[0.3em]">{pack.category}</span>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            {modes.map(mode => (
                                                <button
                                                    key={mode.id}
                                                    onClick={() => setPackConfigs(prev => ({ ...prev, [id]: mode.id as any }))}
                                                    className={`p-10 rounded-[3rem] border-2 transition-all duration-700 text-left relative flex flex-col justify-between min-h-[220px] ${currentMode === mode.id ? 'bg-white text-slate-900 border-white shadow-2xl scale-[1.02]' : 'bg-card border-divider-soft hover:border-divider'}`}
                                                >
                                                    <div className="flex justify-between items-start">
                                                        <mode.icon className={`w-10 h-10 ${currentMode === mode.id ? 'text-indigo-600' : 'text-subtle'}`} />
                                                        {currentMode === mode.id && <Check className="w-6 h-6 text-indigo-600 stroke-[4]" />}
                                                    </div>
                                                    <div>
                                                        <span className="text-2xl font-black block mb-2">{mode.label}</span>
                                                        <p className={`text-sm font-medium ${currentMode === mode.id ? 'text-heading/70' : 'text-body opacity-60'}`}>{mode.desc}</p>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleFinish} className="w-full py-8 rounded-[3.5rem] bg-indigo-600 text-heading font-black text-2xl shadow-[0_40px_100px_-20px_rgba(79,70,229,0.5)] hover:bg-indigo-500 transition-all flex items-center justify-center gap-6 group">
                            Finaliser mon Admission Elite <ShieldCheck className="w-8 h-8 group-hover:rotate-12 transition-transform" />
                        </motion.button>
                        <button onClick={handleBack} className="w-full text-slate-600 font-black text-[11px] uppercase tracking-[0.4em] hover:text-heading transition-all text-center">Modifier la Sélection</button>
                    </motion.div>
                )}
            </AnimatePresence>
            <style>{`.no-scrollbar::-webkit-scrollbar { display: none; } .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }`}</style>
        </div >
    );
};

export default PackSelection;
