import React, { useRef, useEffect, useMemo, useCallback } from 'react';
import { motion, useMotionValue, useAnimationFrame, animate } from 'framer-motion';
import {
    Sparkles,
    Rocket,
    Brain,
    Layers,
    Zap,
    MoveHorizontal,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import SubscriptionModal from '../dashboard/SubscriptionModal';

const categories = [
    {
        title: 'Scientifique',
        icon: Sparkles,
        color: '#4F46E5',
        accent: '#F59E0B',
        packs: [
            { id: 1, name: 'Mathématiques', hours: 40, description: 'Cours de soutien intensif en Mathématiques.', originalPrice: '200', currentPrice: '150' },
            { id: 2, name: 'Physique', hours: 40, description: 'Cours de soutien intensif en Physique.', originalPrice: '200', currentPrice: '150' },
            { id: 3, name: 'Sciences', hours: 40, description: 'Cours de soutien intensif en SVT.', originalPrice: '200', currentPrice: '150' },
            { id: 4, name: 'Technique', hours: 40, description: 'Cours de soutien intensif en Technique.', originalPrice: '200', currentPrice: '150' },
        ]
    },
    {
        title: 'Informatique',
        icon: Rocket,
        color: '#4338CA',
        accent: '#F59E0B',
        packs: [
            { id: 5, name: 'React.js', hours: 40, description: 'Maîtrisez le développement frontend avec React.', originalPrice: '250', currentPrice: '180' },
            { id: 6, name: 'Node.js', hours: 40, description: 'Apprenez le développement backend with Node.js.', originalPrice: '250', currentPrice: '180' },
            { id: 7, name: 'Java', hours: 40, description: 'Introduction à la programmation orientée objet avec Java.', originalPrice: '250', currentPrice: '180' },
            { id: 8, name: 'Python', hours: 40, description: 'Apprenez la data science et l\'IA avec Python.', originalPrice: '250', currentPrice: '180' },
        ]
    }
];

const PackCard = ({ pack, color, accent }: { pack: any, color: string, accent: string }) => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [isSubModalOpen, setIsSubModalOpen] = useState(false);

    const handleAction = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (user) {
            setIsSubModalOpen(true);
        } else {
            navigate('/signup');
        }
    };

    return (
        <>
            <div
                className="flex-none w-[300px] md:w-[380px] rounded-[3rem] p-8 md:p-10 relative overflow-hidden bg-white/[0.01] border border-white/5 backdrop-blur-xl group hover:border-indigo-500/20 select-none shadow-2xl transition-all duration-500"
            >
                <div className="flex flex-col items-center text-center space-y-6 mb-10">
                    <div
                        className="w-20 h-20 md:w-24 md:h-24 rounded-[2.2rem] flex items-center justify-center text-white mb-2 shadow-xl relative"
                        style={{ backgroundColor: color }}
                    >
                        <div className="absolute inset-0 bg-white/10 blur-xl rounded-full scale-125" />
                        {pack.name.includes('Math') ? <Brain className="w-10 h-10 relative z-10" /> :
                            pack.name.includes('Physique') ? <Zap className="w-10 h-10 relative z-10" /> :
                                <Rocket className="w-10 h-10 relative z-10" />}
                    </div>
                    <div className="space-y-2">
                        <span className="text-[9px] font-black uppercase tracking-[0.5em] text-indigo-400 mb-1 block">Elite Curriculum</span>
                        <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight group-hover:text-amber-400 transition-colors line-clamp-1 italic">{pack.name}</h2>
                    </div>
                </div>

                <div className="flex justify-center mb-8">
                    <div className="bg-indigo-500/10 text-indigo-200 px-6 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-white/5">
                        {pack.hours} Heures d'apprentissage
                    </div>
                </div>

                <p className="text-sm text-slate-400 font-medium text-center leading-relaxed mb-12 min-h-[60px] px-2 opacity-80">
                    {pack.description}
                </p>

                <div className="flex items-center justify-between gap-6 pt-8 border-t border-white/5">
                    <div className="flex flex-col">
                        <span className="text-slate-600 line-through text-[10px] font-bold tracking-[0.2em]">{pack.originalPrice} DT</span>
                        <div className="flex items-baseline gap-1">
                            <span className="text-4xl font-black text-white">{pack.currentPrice}</span>
                            <span className="text-slate-500 font-bold text-[11px] uppercase">DT</span>
                        </div>
                    </div>
                    <button
                        onClick={handleAction}
                        className="flex-grow max-w-[140px] py-4 rounded-2xl text-slate-900 font-black text-[11px] uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-xl shadow-amber-500/20"
                        style={{ backgroundColor: accent }}
                    >
                        S'inscrire
                    </button>
                </div>
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
            </div>

            <SubscriptionModal
                isOpen={isSubModalOpen}
                onClose={() => setIsSubModalOpen(false)}
                pack={pack}
                onSuccess={() => navigate('/student-dashboard')}
            />
        </>
    );
};

const InfiniteCarousel = ({ category }: { category: any }) => {
    const packsCount = category.packs.length;
    // Massive buffer for high-speed drag safety (11x)
    const items = useMemo(() => [
        ...category.packs, ...category.packs, ...category.packs, ...category.packs, ...category.packs,
        ...category.packs, // Set 5 (Index packsCount * 5) is our target center
        ...category.packs, ...category.packs, ...category.packs, ...category.packs, ...category.packs
    ], [category.packs]);

    const x = useMotionValue(0);
    const scrollRef = useRef<HTMLDivElement>(null);
    const isDragging = useRef(false);
    const dragStartX = useRef(0);
    const currentIndex = useRef(packsCount * 5); // Start in middle of 11 sets

    const getCardWidth = () => {
        if (typeof window === 'undefined') return 420;
        return (window.innerWidth < 768 ? 300 : 380) + 40; // card + gap
    };

    const cardWidth = getCardWidth();
    const cycleWidth = cardWidth * packsCount;
    const CONTAINER_PADDING = 128; // px-32

    const getBaseCenterX = useCallback(() => {
        return (window.innerWidth / 2) - (cardWidth / 2) - CONTAINER_PADDING;
    }, [cardWidth]);

    useEffect(() => {
        const initialX = getBaseCenterX() - (packsCount * 5 * cardWidth);
        x.set(initialX);
    }, [cycleWidth, x, cardWidth, packsCount, getBaseCenterX]);

    useAnimationFrame(() => {
        const latest = x.get();
        const centerX = getBaseCenterX() - (packsCount * 5 * cardWidth);

        // Wrap if we move more than 2 cycles away from center. 
        // We have 5 cycles on each side, so 2 cycles is ultra-safe.
        const threshold = cycleWidth * 2;

        if (latest <= centerX - threshold) {
            x.set(latest + cycleWidth);
            currentIndex.current -= packsCount;
        } else if (latest >= centerX + threshold) {
            x.set(latest - cycleWidth);
            currentIndex.current += packsCount;
        }
    });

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

    const handlePointerUp = (e: React.PointerEvent, index: number) => {
        const delta = Math.abs(e.clientX - dragStartX.current);
        if (delta < 5) {
            centerCard(index);
        }
    };

    const scrollNext = () => centerCard(currentIndex.current + 1);
    const scrollPrev = () => centerCard(currentIndex.current - 1);

    return (
        <div className="relative group/carousel">
            <button
                onClick={scrollPrev}
                className="absolute left-6 top-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white backdrop-blur-3xl z-40 transition-all hover:bg-indigo-600 hover:border-indigo-400 opacity-0 group-hover/carousel:opacity-100 -translate-x-4 group-hover/carousel:translate-x-0 active:scale-90"
            >
                <ChevronLeft className="w-8 h-8" />
            </button>
            <button
                onClick={scrollNext}
                className="absolute right-6 top-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white backdrop-blur-3xl z-40 transition-all hover:bg-indigo-600 hover:border-indigo-400 opacity-0 group-hover/carousel:opacity-100 translate-x-4 group-hover/carousel:translate-x-0 active:scale-90"
            >
                <ChevronRight className="w-8 h-8" />
            </button>

            <div
                ref={scrollRef}
                className="relative overflow-visible cursor-grab active:cursor-grabbing pb-16 px-32"
                style={{
                    maskImage: 'linear-gradient(to right, transparent, black 15%, black 85%, transparent)',
                    WebkitMaskImage: 'linear-gradient(to right, transparent, black 15%, black 85%, transparent)'
                }}
            >
                <motion.div
                    style={{ x, willChange: 'transform' }}
                    drag="x"
                    dragElastic={0.05}
                    // Large constraints to allow momentum without hitting "walls"
                    dragConstraints={{ left: -cycleWidth * 10, right: cycleWidth * 10 }}
                    onDragStart={() => { isDragging.current = true; }}
                    className="flex gap-10"
                >
                    {items.map((pack, idx) => (
                        <div
                            key={`${pack.id}-${idx}`}
                            className="shrink-0"
                            onPointerDown={handlePointerDown}
                            onPointerUp={(e) => handlePointerUp(e, idx)}
                        >
                            <PackCard pack={pack} color={category.color} accent={category.accent} />
                        </div>
                    ))}
                </motion.div>
            </div>
        </div>
    );
};

const PacksSection = () => {
    return (
        <section id="packs" className="py-32 md:py-48 bg-[#0B0B0B] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-600/[0.03] blur-[150px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-amber-500/[0.02] blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="text-center mb-32 relative">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center gap-3 px-8 py-3 rounded-full bg-white/5 border border-white/10 text-amber-500 text-[10px] md:text-[11px] font-black uppercase tracking-[0.5em] mb-12 shadow-2xl"
                    >
                        <Layers className="w-4 h-4" />
                        Packs Signature Edition
                    </motion.div>

                    <motion.h2
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-5xl md:text-9xl font-black text-white tracking-tighter mb-10 leading-[1] md:leading-[0.85]"
                    >
                        Le Savoir <span className="text-transparent bg-clip-text bg-gradient-to-br from-indigo-400 via-indigo-200 to-amber-200 italic">Illimité</span>
                    </motion.h2>

                    <div className="flex items-center justify-center gap-4 text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] mb-8">
                        <div className="w-12 h-px bg-white/10" />
                        <MoveHorizontal className="w-4 h-4" />
                        <span className="animate-pulse">Cliquez ou Naviguez</span>
                        <div className="w-12 h-px bg-white/10" />
                    </div>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-slate-400 text-lg md:text-2xl font-medium max-w-2xl mx-auto leading-relaxed opacity-80"
                    >
                        L'excellence académique à portée de clic. Centré sur votre réussite.
                    </motion.p>
                </div>

                <div className="space-y-40">
                    {categories.map((cat) => (
                        <div key={cat.title} className="space-y-16">
                            <div className="flex flex-col md:flex-row md:items-end justify-between px-16 gap-8">
                                <div className="space-y-6">
                                    <div className="flex items-center gap-6">
                                        <div className="w-16 h-16 rounded-[2rem] bg-indigo-600/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 shadow-2xl">
                                            <cat.icon className="w-8 h-8" />
                                        </div>
                                        <h3 className="text-4xl md:text-6xl font-black text-white tracking-tight uppercase italic">{cat.title}</h3>
                                    </div>
                                    <div className="h-1 w-48 bg-gradient-to-r from-indigo-500 via-indigo-300 to-transparent rounded-full shadow-[0_0_20px_rgba(79,70,229,0.3)]" />
                                </div>
                            </div>
                            <InfiniteCarousel category={cat} />
                        </div>
                    ))}
                </div>
            </div>

            <style>{`
                .no-scrollbar::-webkit-scrollbar { display: none; }
                .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
        </section>
    );
};

export default PacksSection;
