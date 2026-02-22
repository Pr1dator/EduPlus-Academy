import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ChevronLeft,
    ChevronRight,
    Check,
    Zap,
    Sparkles,
    Trophy,
    ShieldCheck,
    Coins
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

interface OfferCardProps {
    id: string;
    title: string;
    subtitle: string;
    levelBadge: string;
    originalPrice: string;
    currentPrice: string;
    period: string;
    features: string[];
    color: string;
    icon: React.ReactNode;
    isFeatured?: boolean;
}

const OfferCard: React.FC<OfferCardProps> = ({
    title, subtitle, levelBadge, originalPrice, currentPrice, period, features, color, icon, isFeatured
}) => {
    return (
        <motion.div
            whileHover={{ y: -10 }}
            className={`flex-none w-[320px] md:w-[380px] rounded-[2.5rem] p-8 relative overflow-hidden transition-all duration-500 bg-white shadow-2xl ${isFeatured ? 'ring-4 ring-logo-blue/20' : ''}`}
        >
            {/* Header Area */}
            <div className="flex flex-col items-center text-center space-y-4 mb-8">
                <div className="w-24 h-24 rounded-full flex items-center justify-center text-white mb-2 shadow-inner p-4" style={{ backgroundColor: color }}>
                    {icon}
                </div>
                <div className="space-y-1">
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Offre</h3>
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight">{title}</h2>
                    <p className="text-slate-500 font-medium text-sm">{subtitle}</p>
                </div>
            </div>

            {/* Level Badge */}
            <div className="flex justify-center mb-8">
                <span className="bg-slate-100 text-slate-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-slate-200">
                    {levelBadge}
                </span>
            </div>

            {/* Feature List */}
            <div className="space-y-4 mb-10 min-h-[140px]">
                {features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                        <div className="mt-1 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-white" style={{ backgroundColor: color }}>
                            <Check className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-sm font-medium text-slate-600 leading-tight">{feature}</span>
                    </div>
                ))}
            </div>

            {/* Pricing Section */}
            <div className="flex items-center justify-between gap-4 pt-6 border-t border-slate-100">
                <div className="flex flex-col">
                    <span className="text-slate-400 line-through text-xs font-bold">{originalPrice} DT</span>
                    <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-black text-slate-800">{currentPrice}</span>
                        <span className="text-slate-400 font-bold text-[10px]">DT / {period}</span>
                    </div>
                </div>
                <button
                    className="px-6 py-4 rounded-2xl text-white font-black text-sm transition-all hover:scale-105 active:scale-95 shadow-lg shadow-opacity-30"
                    style={{ backgroundColor: color }}
                >
                    S'inscrire
                </button>
            </div>

            {/* Bottom Info */}
            <div className="mt-8 flex flex-col items-center text-slate-300">
                <motion.div animate={{ y: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
                    <ChevronRight className="w-5 h-5 rotate-90" />
                </motion.div>
                <div className="text-[10px] font-black uppercase mt-1 tracking-widest">
                    Plus d'infos
                </div>
            </div>
        </motion.div>
    );
};

const OffersPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'PRIMARY' | 'MIDDLE' | 'SECONDARY' | 'BAC'>('PRIMARY');
    const scrollRef = useRef<HTMLDivElement>(null);

    const tabs = [
        { id: 'PRIMARY', label: 'Primaire' },
        { id: 'MIDDLE', label: 'Collège' },
        { id: 'SECONDARY', label: 'Secondaire' },
        { id: 'BAC', label: 'Baccalauréat' },
    ] as const;

    const scroll = (direction: 'left' | 'right') => {
        if (scrollRef.current) {
            const { scrollLeft, clientWidth } = scrollRef.current;
            const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
            scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
        }
    };

    const offersData = {
        PRIMARY: [
            {
                id: 'pb-v2',
                title: 'On Bakry V2',
                subtitle: 'Offre Annuelle',
                levelBadge: 'Lés élèves de la 5ème Primaire',
                originalPrice: '799',
                currentPrice: '549',
                period: 'Année',
                features: ['Prix spécial paiement comptant', 'Accès illimité aux packs', 'Accompagnement continu'],
                color: '#4FB9E8',
                icon: <Zap className="w-10 h-10" />
            },
            {
                id: 'silver',
                title: 'Silver',
                subtitle: 'Offre Mensuelle',
                levelBadge: 'Tous les niveaux primaires',
                originalPrice: '30',
                currentPrice: '20',
                period: 'Mois',
                features: ['Réduction de 25% sur l\'année', 'Accès aux sessions live', 'Ressources éducatives'],
                color: '#63B3ED',
                icon: <Sparkles className="w-10 h-10" />
            },
            {
                id: 'optimum',
                title: 'Optimum',
                subtitle: 'Offre Premium Mensuelle',
                levelBadge: 'Cours de soutien intensifs',
                originalPrice: '150',
                currentPrice: '119',
                period: 'Mois',
                features: ['Mentorat personnalisé', 'Suivi hebdomadaire', 'Accès total aux archives'],
                color: '#2C5282',
                icon: <Trophy className="w-10 h-10" />
            },
            {
                id: 'lite',
                title: 'Lite',
                subtitle: 'Offre Light Annuelle',
                levelBadge: 'Toute l\'année scolaire',
                originalPrice: '1299',
                currentPrice: '749',
                period: 'Année',
                features: ['Contenu essentiel', 'Prix réduit paiement comptant', 'Accès plateforme 24/7'],
                color: '#E53E3E',
                icon: <ShieldCheck className="w-10 h-10" />
            }
        ],
        MIDDLE: [],
        SECONDARY: [],
        BAC: []
    };

    return (
        <div className="min-h-screen bg-slate-50 font-outfit">
            <Navbar onJoinPortal={() => window.location.href = '/'} />

            <main className="pt-32 pb-20 px-6 max-w-[1440px] mx-auto overflow-hidden">
                <div className="text-center space-y-6 mb-16 relative">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-logo-blue/5 blur-[100px] rounded-full -z-10" />
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-4xl md:text-6xl font-black text-slate-800 leading-tight"
                    >
                        Toutes les Offres <span className="text-logo-blue">EduPlus Academy</span>
                    </motion.h1>
                    <p className="text-slate-500 text-lg md:text-xl max-w-2xl mx-auto font-medium">
                        Choisissez le pack qui correspond à vos objectifs académiques. Un accompagnement premium pour une réussite garantie.
                    </p>
                </div>

                {/* Tab Navigation */}
                <div className="flex justify-center mb-16">
                    <div className="bg-white p-2 rounded-[2rem] flex gap-2 shadow-xl shadow-slate-200/50 border border-slate-100">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-8 py-3 rounded-2xl text-sm font-black transition-all ${activeTab === tab.id ? 'bg-logo-blue text-white shadow-lg shadow-logo-blue/20' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Carousel Area */}
                <div className="relative group max-w-7xl mx-auto">
                    <button
                        onClick={() => scroll('left')}
                        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-6 z-20 w-12 h-12 rounded-full bg-white shadow-2xl flex items-center justify-center text-slate-800 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-50 border border-slate-100"
                    >
                        <ChevronLeft className="w-6 h-6" />
                    </button>

                    <button
                        onClick={() => scroll('right')}
                        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-6 z-20 w-12 h-12 rounded-full bg-white shadow-2xl flex items-center justify-center text-slate-800 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-50 border border-slate-100"
                    >
                        <ChevronRight className="w-6 h-6" />
                    </button>

                    <div
                        ref={scrollRef}
                        className="flex gap-8 overflow-x-auto pb-10 px-4 snap-x no-scrollbar"
                        style={{ scrollSnapType: 'x mandatory' }}
                    >
                        <AnimatePresence mode="wait">
                            {(offersData[activeTab].length > 0 ? offersData[activeTab] : offersData['PRIMARY']).map(offer => (
                                <motion.div
                                    key={offer.id}
                                    className="snap-center"
                                    initial={{ opacity: 0, x: 50 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -50 }}
                                    transition={{ duration: 0.4, ease: "easeOut" }}
                                >
                                    <OfferCard {...offer} />
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Trust Badges */}
                <div className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-8 p-12 rounded-[3.5rem] bg-white border border-slate-100 shadow-2xl shadow-slate-200/60">
                    <div className="flex flex-col items-center text-center space-y-4">
                        <div className="w-16 h-16 rounded-2xl bg-logo-blue/10 flex items-center justify-center text-logo-blue">
                            <Zap className="w-8 h-8" />
                        </div>
                        <h4 className="text-xl font-black text-slate-800">Support 24/7</h4>
                        <p className="text-slate-500 text-sm font-medium leading-[1.6]">Une équipe de mentors disponible pour répondre à vos questions à tout moment.</p>
                    </div>
                    <div className="flex flex-col items-center text-center space-y-4">
                        <div className="w-16 h-16 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-500">
                            <ShieldCheck className="w-8 h-8" />
                        </div>
                        <h4 className="text-xl font-black text-slate-800">Contenu Certifié</h4>
                        <p className="text-slate-500 text-sm font-medium leading-[1.6]">Des programmes conformes au système éducatif officiel avec des innovations locales.</p>
                    </div>
                    <div className="flex flex-col items-center text-center space-y-4">
                        <div className="w-16 h-16 rounded-2xl bg-teal-100 flex items-center justify-center text-teal-600">
                            <Coins className="w-8 h-8" />
                        </div>
                        <h4 className="text-xl font-black text-slate-800">Flexibilité Totale</h4>
                        <p className="text-slate-500 text-sm font-medium leading-[1.6]">Abonnez-vous au mois ou à l'année selon vos besoins et votre budget.</p>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default OffersPage;
