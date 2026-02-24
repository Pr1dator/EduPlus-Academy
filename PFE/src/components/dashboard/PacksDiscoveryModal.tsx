import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Brain, Zap, Rocket, ArrowRight, Loader2 } from 'lucide-react';
import api from '../../lib/api';
import SubscriptionModal from './SubscriptionModal';

interface PacksDiscoveryModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const PacksDiscoveryModal: React.FC<PacksDiscoveryModalProps> = ({ isOpen, onClose }) => {
    const [packs, setPacks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedPack, setSelectedPack] = useState<any>(null);
    const [isSubModalOpen, setIsSubModalOpen] = useState(false);

    useEffect(() => {
        const fetchPacks = async () => {
            if (!isOpen) return;
            setLoading(true);
            try {
                const response = await api.get('/packs');
                setPacks(response.data.data);
            } catch (error) {
                console.error('Failed to fetch packs', error);
            } finally {
                setLoading(false);
            }
        };
        fetchPacks();
    }, [isOpen]);

    const handlePackClick = (pack: any) => {
        setSelectedPack(pack);
        setIsSubModalOpen(true);
    };

    return (
        <>
            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={onClose}
                            className="absolute inset-0 bg-riot-obsidian/90 backdrop-blur-md"
                        />

                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 30 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 30 }}
                            className="relative w-full max-w-5xl h-[85vh] bg-riot-obsidian border border-white/10 rounded-[3.5rem] overflow-hidden shadow-2xl flex flex-col"
                        >
                            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-logo-blue/10 blur-[100px] rounded-full -mr-32 -mt-32" />

                            {/* Header */}
                            <div className="p-10 md:p-14 flex justify-between items-center border-b border-white/5">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-3 text-logo-yellow">
                                        <Sparkles className="w-5 h-5 animate-pulse" />
                                        <span className="text-[10px] font-black uppercase tracking-[0.4em]">Elite Curriculum</span>
                                    </div>
                                    <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight">
                                        Découvrez nos <span className="text-transparent bg-clip-text bg-gradient-to-r from-logo-blue to-white italic">Packs Premium</span>
                                    </h2>
                                </div>
                                <button onClick={onClose} className="p-3 hover:bg-white/5 rounded-full transition-colors group">
                                    <X className="w-8 h-8 text-slate-400 group-hover:text-white" />
                                </button>
                            </div>

                            {/* Content */}
                            <div className="flex-1 overflow-y-auto p-10 md:p-14 custom-scrollbar">
                                {loading ? (
                                    <div className="h-full flex flex-col items-center justify-center space-y-4">
                                        <Loader2 className="w-12 h-12 text-logo-blue animate-spin" />
                                        <p className="text-slate-500 font-black uppercase text-[10px] tracking-widest">Chargement des offres...</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                        {packs.map((pack) => {
                                            const accent = pack.name.includes('Math') ? '#4F46E5' : pack.name.includes('Physique') ? '#F59E0B' : '#10B981';
                                            return (
                                                <motion.div
                                                    key={pack.id}
                                                    whileHover={{ y: -8 }}
                                                    onClick={() => handlePackClick(pack)}
                                                    className="p-8 rounded-[3rem] bg-white/[0.02] border border-white/5 hover:border-white/20 transition-all group cursor-pointer relative overflow-hidden"
                                                >
                                                    <div className="relative z-10 flex flex-col h-full justify-between space-y-8">
                                                        <div className="space-y-6">
                                                            <div className="flex justify-between items-start">
                                                                <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-xl relative" style={{ backgroundColor: accent }}>
                                                                    <div className="absolute inset-0 bg-white/10 blur-xl rounded-full" />
                                                                    {pack.name.includes('Math') ? <Brain className="w-8 h-8 relative z-10" /> :
                                                                        pack.name.includes('Physique') ? <Zap className="w-8 h-8 relative z-10" /> :
                                                                            <Rocket className="w-8 h-8 relative z-10" />}
                                                                </div>
                                                                <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">{pack.hours}H</span>
                                                            </div>
                                                            <div>
                                                                <h3 className="text-2xl font-black text-white mb-2">{pack.name}</h3>
                                                                <p className="text-sm text-slate-500 leading-relaxed line-clamp-2">{pack.description}</p>
                                                            </div>
                                                        </div>
                                                        <div className="pt-6 border-t border-white/5 flex items-center justify-between">
                                                            <span className="text-2xl font-black text-white">150 <span className="text-xs opacity-50">DT</span></span>
                                                            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white group-hover:bg-logo-blue transition-colors">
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
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <SubscriptionModal
                isOpen={isSubModalOpen}
                onClose={() => setIsSubModalOpen(false)}
                pack={selectedPack}
                onSuccess={() => {
                    setIsSubModalOpen(false);
                    onClose();
                    window.location.reload(); // Refresh to show new subscription
                }}
            />
        </>
    );
};

export default PacksDiscoveryModal;
