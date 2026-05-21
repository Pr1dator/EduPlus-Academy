import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Brain, Zap, Rocket, ArrowRight, Loader2, Languages } from 'lucide-react';
import api from '../../lib/api';
import SubscriptionModal from './SubscriptionModal';
import { useAuth } from '../../context/AuthContext';

interface PacksDiscoveryModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const PacksDiscoveryModal: React.FC<PacksDiscoveryModalProps> = ({ isOpen, onClose }) => {
    const { user, refreshUser } = useAuth();
    const [packs, setPacks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedPack, setSelectedPack] = useState<any>(null);
    const [isSubModalOpen, setIsSubModalOpen] = useState(false);
    const [activeCategory, setActiveCategory] = useState<'ACADEMIC' | 'Language'>('ACADEMIC');

    useEffect(() => {
        const fetchPacks = async () => {
            if (!isOpen || !user?.levelId) return;
            setLoading(true);
            try {
                const response = await api.get(`/packs?levelId=${user.levelId}`);
                setPacks(response.data.data);
            } catch (error) {
                console.error('Failed to fetch packs', error);
            } finally {
                setLoading(false);
            }
        };
        fetchPacks();
    }, [isOpen, user?.levelId]);

    const filteredPacks = useMemo(() => {
        const subscribedPackIds = new Set(user?.subscriptions?.map((s: any) => s.packId) || []);
        return packs.filter(p => {
            if (subscribedPackIds.has(p.id)) return false;
            if (activeCategory === 'Language') return p.category === 'Language';
            return p.category !== 'Language';
        });
    }, [packs, activeCategory, user?.subscriptions]);

    const categories = [
        { id: 'ACADEMIC', label: 'Matières', icon: Brain },
        { id: 'Language', label: 'Langues', icon: Languages },
    ];

    const handlePackClick = (pack: any) => {
        setSelectedPack(pack);
        setIsSubModalOpen(true);
    };

    return (
        <>
            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
                        {/* Backdrop - now outside the flex container to ensure true fullscreen coverage */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={onClose}
                            className="fixed inset-0 bg-overlay/60 backdrop-blur-xl"
                        />

                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 30 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 30 }}
                            className="relative w-full max-w-5xl h-[85vh] bg-card/80 backdrop-blur-3xl border border-divider rounded-[3.5rem] overflow-hidden shadow-2xl flex flex-col"
                        >
                            {/* Ambient Background Glow */}
                            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-logo-blue/10 blur-[100px] rounded-full -mr-32 -mt-32 pointer-events-none" />
                            <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-logo-yellow/5 blur-[80px] rounded-full -ml-20 -mb-20 pointer-events-none" />

                            {/* Header */}
                            <div className="p-10 md:p-14 border-b border-divider-soft space-y-8 relative shrink-0">
                                <div className="flex justify-between items-center">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-3 text-logo-yellow">
                                            <Sparkles className="w-5 h-5 animate-pulse" />
                                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-logo-yellow">Elite Curriculum</span>
                                        </div>
                                        <h2 className="text-4xl md:text-5xl font-black text-heading tracking-tight">
                                            Découvrez nos <span className="text-transparent bg-clip-text bg-gradient-to-r from-logo-blue to-logo-yellow italic">Packs Premium</span>
                                        </h2>
                                    </div>
                                    <button onClick={onClose} className="p-3 hover:bg-elevated rounded-full transition-colors group">
                                        <X className="w-8 h-8 text-subtle group-hover:text-heading" />
                                    </button>
                                </div>

                                {/* Category Filter */}
                                <div className="flex flex-wrap gap-4 bg-elevated/50 p-2 rounded-[2rem] border border-divider-soft max-w-fit backdrop-blur-3xl">
                                    {categories.map((cat) => (
                                        <button
                                            key={cat.id}
                                            onClick={() => setActiveCategory(cat.id as any)}
                                            className={`flex items-center gap-3 px-6 py-3 rounded-[1.5rem] transition-all duration-500 font-black text-[10px] uppercase tracking-widest ${activeCategory === cat.id ? 'bg-logo-blue text-heading shadow-xl shadow-logo-blue/30' : 'text-body hover:text-heading hover:bg-card-hover'}`}
                                        >
                                            <cat.icon className={`w-4 h-4 ${activeCategory === cat.id ? 'text-heading' : 'text-logo-blue/60'}`} />
                                            {cat.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Content Area with Glassy Scroll Transition */}
                            <div className="relative flex-1 overflow-hidden">
                                <div className="h-full overflow-y-auto p-10 md:p-14 custom-scrollbar">
                                    {loading ? (
                                        <div className="h-full flex flex-col items-center justify-center space-y-4">
                                            <Loader2 className="w-12 h-12 text-logo-blue animate-spin" />
                                            <p className="text-body font-black uppercase text-[10px] tracking-widest">Chargement des offres...</p>
                                        </div>
                                    ) : filteredPacks.length === 0 ? (
                                        <div className="h-full flex flex-col items-center justify-center space-y-4 opacity-50">
                                            <Zap className="w-12 h-12 text-slate-600" />
                                            <p className="text-body font-black uppercase text-[10px] tracking-widest">Aucun pack disponible dans cette catégorie</p>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                            {filteredPacks.map((pack) => {
                                                const accent = pack.category === 'Language' ? '#059669' : '#4F46E5';
                                                return (
                                                    <motion.div
                                                        key={pack.id}
                                                        whileHover={{ y: -8 }}
                                                        onClick={() => handlePackClick(pack)}
                                                        className="p-8 rounded-[3rem] bg-elevated/40 backdrop-blur-md border border-divider-soft hover:border-divider-strong transition-all group cursor-pointer relative overflow-hidden h-full flex flex-col"
                                                    >
                                                        <div className="relative z-10 flex flex-col h-full justify-between space-y-8">
                                                            <div className="space-y-6">
                                                                <div className="flex justify-between items-start">
                                                                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-heading shadow-xl relative" style={{ backgroundColor: accent }}>
                                                                        <div className="absolute inset-0 bg-white/20 blur-xl rounded-full" />
                                                                        {pack.category === 'Language' ? <Languages className="w-8 h-8 relative z-10" /> :
                                                                            pack.name.includes('Math') ? <Brain className="w-8 h-8 relative z-10" /> :
                                                                                pack.name.includes('Physique') ? <Zap className="w-8 h-8 relative z-10" /> :
                                                                                    <Rocket className="w-8 h-8 relative z-10" />}
                                                                    </div>
                                                                    <span className="text-[10px] font-black uppercase text-subtle tracking-widest">{pack.durationMonths} Mois</span>
                                                                </div>
                                                                <div>
                                                                    <h3 className="text-2xl font-black text-heading mb-2">{pack.name}</h3>
                                                                    <p className="text-sm text-body leading-relaxed line-clamp-2">{pack.description}</p>
                                                                </div>
                                                            </div>
                                                            <div className="pt-6 border-t border-divider-soft flex items-center justify-between mt-auto">
                                                                <span className="text-2xl font-black text-heading">150 <span className="text-xs opacity-50">DT</span></span>
                                                                <div className="w-10 h-10 rounded-xl bg-elevated flex items-center justify-center text-body group-hover:bg-logo-blue group-hover:text-heading transition-colors">
                                                                    <ArrowRight className="w-5 h-5" />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <SubscriptionModal
                isOpen={isSubModalOpen}
                onClose={() => setIsSubModalOpen(false)}
                pack={selectedPack}
                onSuccess={async () => {
                    const isLanguage = selectedPack?.category === 'Language' || selectedPack?.category === 'Langues';
                    setIsSubModalOpen(false);
                    onClose();
                    
                    // Fetch updated user state
                    await refreshUser();
                    
                    if (isLanguage) {
                        localStorage.setItem('eduplus_active_tab_student', 'level_test');
                        window.location.href = '/student-dashboard';
                    }
                }}
            />
        </>
    );
};
export default PacksDiscoveryModal;