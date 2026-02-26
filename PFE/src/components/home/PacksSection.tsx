import React, { useRef, useCallback, memo, useState } from 'react';
import { motion } from 'framer-motion';
import {
    Sparkles,
    Rocket,
    Brain,
    Layers,
    Zap,
    ChevronLeft,
    ChevronRight,
    ArrowRight,
    Languages
} from 'lucide-react';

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
    },
    {
        title: 'Langues',
        icon: Languages,
        color: '#059669',
        accent: '#F59E0B',
        packs: [
            { id: 9, name: 'Anglais', hours: 40, description: 'Maîtrisez la langue de Shakespeare avec nos experts.', originalPrice: '180', currentPrice: '120' },
            { id: 10, name: 'Français', hours: 40, description: 'Perfectionnez votre français académique et professionnel.', originalPrice: '180', currentPrice: '120' },
            { id: 11, name: 'Italien', hours: 40, description: 'Immergez-vous dans la langue et la culture italienne.', originalPrice: '180', currentPrice: '120' },
            { id: 12, name: 'Espagnol', hours: 40, description: 'Apprenez l\'espagnol pour voyager ou travailler.', originalPrice: '180', currentPrice: '120' },
            { id: 13, name: 'Allemand', hours: 40, description: 'Maîtrisez l\'allemand pour vos études ou votre carrière.', originalPrice: '180', currentPrice: '120' },
        ]
    }
];

const PackCard = memo(({ pack, color, onClick }: { pack: any, color: string, onClick?: (e: React.MouseEvent) => void }) => {
    return (
        <motion.div
            layout
            onClick={onClick}
            whileHover={{ y: -5 }}
            className="flex-none w-[300px] md:w-[420px] snap-center rounded-[3rem] p-8 md:p-12 relative overflow-hidden bg-white/[0.03] border border-white/10 group hover:border-indigo-500/40 select-none shadow-2xl transition-all duration-500 cursor-pointer transform-gpu"
        >
            <div className="flex flex-col items-center text-center space-y-8 mb-12">
                <div
                    className="w-20 h-20 md:w-28 md:h-28 rounded-[2.5rem] flex items-center justify-center text-white mb-2 shadow-2xl relative transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3"
                    style={{ backgroundColor: color }}
                >
                    <div className="absolute inset-0 bg-white/20 blur-2xl rounded-full scale-110 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {pack.name.includes('Math') ? <Brain className="w-10 h-10 md:w-12 md:h-12 relative z-10" /> :
                        pack.name.includes('Physique') ? <Zap className="w-10 h-10 md:w-12 md:h-12 relative z-10" /> :
                            ['Anglais', 'Français', 'Italien', 'Espagnol', 'Allemand'].some(lang => pack.name.includes(lang)) ? <Languages className="w-10 h-10 md:w-12 md:h-12 relative z-10" /> :
                                <Rocket className="w-10 h-10 md:w-12 md:h-12 relative z-10" />}
                </div>
                <div className="space-y-3">
                    <span className="text-[10px] font-black uppercase tracking-[0.6em] text-indigo-400/80 mb-2 block">Premium Track</span>
                    <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight group-hover:text-amber-400 transition-colors line-clamp-1 italic">{pack.name}</h2>
                </div>
            </div>

            <div className="flex justify-center mb-10">
                <div className="bg-white/5 text-indigo-200 px-8 py-3 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] border border-white/10 backdrop-blur-md">
                    {pack.hours} Heures d'apprentissage
                </div>
            </div>

            <p className="text-sm md:text-base text-slate-400 font-medium text-center leading-relaxed mb-16 min-h-[60px] px-4 opacity-70 group-hover:opacity-90 transition-opacity">
                {pack.description}
            </p>

            <div className="flex items-center justify-between gap-8 pt-10 border-t border-white/10">
                <div className="flex flex-col">
                    <span className="text-slate-600 line-through text-[11px] font-bold tracking-[0.2em] mb-1">{pack.originalPrice} DT</span>
                    <div className="flex items-baseline gap-1">
                        <span className="text-5xl font-black text-white">{pack.currentPrice}</span>
                        <span className="text-slate-500 font-bold text-[12px] uppercase">DT</span>
                    </div>
                </div>
                <button
                    onClick={(e) => { e.stopPropagation(); window.location.href = '/signup'; }}
                    className="flex-grow max-w-[160px] py-5 rounded-[1.5rem] bg-indigo-600 text-white font-black text-[12px] uppercase tracking-widest transition-all hover:bg-indigo-500 hover:scale-105 active:scale-95 shadow-2xl shadow-indigo-500/20 flex items-center justify-center gap-2 group/btn"
                >
                    Explorer
                    <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                </button>
            </div>

            {/* Visual Polish */}
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.05] via-transparent to-amber-500/[0.02] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-indigo-500/5 blur-[80px] rounded-full group-hover:bg-indigo-500/10 transition-colors" />
        </motion.div>
    );
});

const ScrollCarousel = ({ category }: { category: any }) => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const [scrollLeft, setScrollLeft] = useState(0);
    const dragDistance = useRef(0);

    const handleMouseDown = (e: React.MouseEvent) => {
        if (!scrollRef.current) return;
        setIsDragging(true);
        dragDistance.current = 0;
        setStartX(e.pageX - scrollRef.current.offsetLeft);
        setScrollLeft(scrollRef.current.scrollLeft);
    };

    const handleMouseLeave = () => {
        setIsDragging(false);
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging || !scrollRef.current) return;
        e.preventDefault();
        const x = e.pageX - scrollRef.current.offsetLeft;
        const walk = (x - startX) * 2;
        dragDistance.current = Math.abs(x - startX);
        scrollRef.current.scrollLeft = scrollLeft - walk;
    };

    const scrollToElement = useCallback((idx: number) => {
        // Only trigger if it was a real click, not a drag finish
        if (dragDistance.current > 10) return;

        const container = scrollRef.current;
        if (!container) return;

        const children = container.children;
        const target = children[idx] as HTMLElement;
        if (!target) return;

        const containerWidth = container.offsetWidth;
        const targetOffset = target.offsetLeft;
        const targetWidth = target.offsetWidth;

        container.scrollTo({
            left: targetOffset - (containerWidth / 2) + (targetWidth / 2),
            behavior: 'smooth'
        });
    }, [isDragging]);

    const scrollNav = useCallback((direction: 'left' | 'right') => {
        if (!scrollRef.current) return;
        const container = scrollRef.current;
        const scrollAmount = window.innerWidth < 768 ? 340 : 460;
        container.scrollBy({
            left: direction === 'left' ? -scrollAmount : scrollAmount,
            behavior: 'smooth'
        });
    }, []);

    return (
        <div className="relative group/carousel">
            {/* Navigation Controls */}
            <div className="absolute -top-24 right-4 md:right-16 flex items-center gap-4 z-20">
                <motion.button
                    whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,255,255,0.1)' }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => scrollNav('left')}
                    className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center text-white backdrop-blur-xl transition-colors hover:border-indigo-500/50"
                >
                    <ChevronLeft className="w-6 h-6" />
                </motion.button>
                <motion.button
                    whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,255,255,0.1)' }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => scrollNav('right')}
                    className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center text-white backdrop-blur-xl transition-colors hover:border-indigo-500/50"
                >
                    <ChevronRight className="w-6 h-6" />
                </motion.button>
            </div>

            <div
                ref={scrollRef}
                onMouseDown={handleMouseDown}
                onMouseLeave={handleMouseLeave}
                onMouseUp={handleMouseUp}
                onMouseMove={handleMouseMove}
                className={`flex gap-8 md:gap-12 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-20 pt-10 px-[10%] md:px-[20%] scroll-smooth ${isDragging ? 'cursor-grabbing select-none scroll-auto' : 'cursor-grab scroll-smooth'}`}
                style={{
                    maskImage: 'linear-gradient(to right, transparent, black 15%, black 85%, transparent)',
                    WebkitMaskImage: 'linear-gradient(to right, transparent, black 15%, black 85%, transparent)'
                }}
            >
                {category.packs.map((pack: any, idx: number) => (
                    <PackCard
                        key={pack.id}
                        pack={pack}
                        color={category.color}
                        onClick={() => scrollToElement(idx)}
                    />
                ))}
            </div>
        </div>
    );
};

const PacksSection = () => {
    return (
        <section id="packs" className="py-40 md:py-64 bg-[#080808] relative overflow-hidden">
            {/* Background Atmosphere */}
            <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-indigo-600/[0.03] blur-[180px] rounded-full pointer-events-none animate-pulse" />
            <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-amber-500/[0.02] blur-[150px] rounded-full pointer-events-none animate-pulse" style={{ animationDelay: '2s' }} />

            <div className="max-w-screen-2xl mx-auto relative z-10">
                <div className="px-6 md:px-16 mb-40 text-left">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center gap-4 px-6 py-2.5 rounded-2xl bg-white/[0.03] border border-white/10 text-indigo-400 text-[11px] font-black uppercase tracking-[0.5em] mb-12 shadow-2xl backdrop-blur-md"
                    >
                        <Layers className="w-4 h-4" />
                        Signature Experience
                    </motion.div>

                    <div className="relative">
                        <motion.h2
                            initial={{ opacity: 0, y: 40 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="text-5xl md:text-8xl font-black text-white tracking-wide mb-12 leading-[1.2] md:leading-[0.9] pr-9"
                        >
                            Choisissez <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-br from-indigo-500 via-indigo-300 to-amber-200 italic">Votre Future  </span>
                        </motion.h2>

                        <div className="flex flex-col md:flex-row md:items-center gap-12 mt-16">
                            <motion.p
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                className="text-slate-400 text-xl md:text-3xl font-medium max-w-3xl leading-relaxed opacity-60"
                            >
                                Des parcours d'apprentissage conçus par des experts pour propulser votre carrière au niveau supérieur.
                            </motion.p>

                            <div className="hidden md:flex items-center gap-4 text-white/20">
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-56">
                    {categories.map((cat) => (
                        <div key={cat.title} className="space-y-24">
                            <div className="px-6 md:px-20">
                                <div className="flex items-center gap-8 mb-4">
                                    <div className="w-20 h-20 rounded-[2.5rem] bg-indigo-600/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 shadow-2xl backdrop-blur-xl">
                                        <cat.icon className="w-10 h-10" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-indigo-500 text-[10px] font-black uppercase tracking-[0.4em] mb-2">Catégorie</span>
                                        <h3 className="text-3xl md:text-6xl font-black text-white tracking-tight uppercase italic leading-none">{cat.title}</h3>
                                    </div>
                                </div>
                                <div className="h-1.5 w-64 bg-gradient-to-r from-indigo-500 via-indigo-300 to-transparent rounded-full shadow-[0_0_30px_rgba(79,70,229,0.4)]" />
                            </div>

                            <ScrollCarousel category={cat} />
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
