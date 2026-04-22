import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, ArrowRight, ShieldCheck, Users, User, Loader2 } from 'lucide-react';
import api from '../../lib/api';

interface SubscriptionModalProps {
    isOpen: boolean;
    onClose: () => void;
    pack: any;
    onSuccess: () => void;
}

const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ isOpen, onClose, pack, onSuccess }) => {
    const [type, setType] = useState<'GROUP' | 'INDIVIDUAL'>('GROUP');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubscribe = async () => {
        if (!pack) return;
        setLoading(true);
        setError(null);

        try {
            await api.post('/subscriptions', {
                packId: pack.id,
                type
            });
            onSuccess();
            onClose();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Une erreur est survenue lors de l\'abonnement.');
        } finally {
            setLoading(false);
        }
    };

    const modes = [
        {
            id: 'GROUP',
            label: 'Mode Groupe',
            icon: Users,
            desc: 'Apprentissage collaboratif (4-10 étudiants).',
            price: pack?.currentPrice || '150'
        },
        {
            id: 'INDIVIDUAL',
            label: 'Mode Individuel',
            icon: User,
            desc: 'Coaching exclusif 1-à-1 tailored pour vous.',
            price: (parseInt(pack?.currentPrice || '150') * 4).toString()
        }
    ];

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[1100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-overlay/80 backdrop-blur-xl"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-2xl bg-card/90 backdrop-blur-3xl border border-divider rounded-[3rem] overflow-hidden shadow-2xl"
                    >
                        <div className="absolute -top-24 -left-24 w-64 h-64 bg-logo-blue/20 blur-[80px] rounded-full pointer-events-none" />
                        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-logo-yellow/10 blur-[80px] rounded-full pointer-events-none" />

                        <div className="relative z-10 p-8 md:p-12 space-y-8">
                            <div className="flex justify-between items-start">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-3 text-logo-blue mb-2">
                                        <div className="p-2 rounded-lg bg-logo-blue/10">
                                            <ShieldCheck className="w-5 h-5 text-logo-blue" />
                                        </div>
                                        <span className="text-[10px] font-black uppercase tracking-[0.3em]">Confirmation d'Admission</span>
                                    </div>
                                    <h2 className="text-3xl md:text-4xl font-black text-heading tracking-tight leading-tight italic">
                                        Pack {pack?.name}
                                    </h2>
                                </div>
                                <button onClick={onClose} className="p-3 hover:bg-elevated rounded-full transition-colors group">
                                    <X className="w-6 h-6 text-subtle group-hover:text-heading" />
                                </button>
                            </div>

                            {error && (
                                <motion.div 
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-medium flex items-center gap-3"
                                >
                                    <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                                    {error}
                                </motion.div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {modes.map((mode) => (
                                    <button
                                        key={mode.id}
                                        onClick={() => setType(mode.id as any)}                                            className={`p-8 rounded-[2.5rem] border-2 transition-all duration-500 text-left relative flex flex-col justify-between min-h-[220px] group ${type === mode.id
                                                ? 'bg-logo-blue text-heading border-logo-blue shadow-2xl scale-[1.02]'
                                                : 'bg-elevated/50 backdrop-blur-md border-divider-soft hover:border-divider text-heading hover:scale-[1.01]'
                                            }`}
                                    >
                                        <div className="flex justify-between items-start">
                                            <div className={`p-3 rounded-2xl ${type === mode.id ? 'bg-white/20' : 'bg-card'}`}>
                                                <mode.icon className={`w-8 h-8 ${type === mode.id ? 'text-heading' : 'text-logo-blue'}`} />
                                            </div>
                                            {type === mode.id && <Check className="w-6 h-6 text-heading stroke-[4]" />}
                                        </div>
                                        <div>
                                            <span className="text-xl font-black block mb-2">{mode.label}</span>
                                            <p className={`text-xs font-medium mb-4 ${type === mode.id ? 'text-heading/80' : 'text-body opacity-70'}`}>
                                                {mode.desc}
                                            </p>
                                            <div className="flex items-baseline gap-1">
                                                <span className="text-2xl font-black">{mode.price}</span>
                                                <span className="text-[10px] uppercase font-black opacity-60">DT</span>
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>

                            <div className="space-y-4">
                                <motion.button
                                    whileHover={{ scale: 1.02, y: -2 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={handleSubscribe}
                                    disabled={loading}
                                    className="w-full py-6 rounded-2xl bg-logo-blue text-heading font-black text-xl flex items-center justify-center gap-3 shadow-xl shadow-logo-blue/30 disabled:opacity-50 transition-all group relative overflow-hidden"
                                >
                                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    {loading ? (
                                        <Loader2 className="w-6 h-6 animate-spin" />
                                    ) : (
                                        <>
                                            Confirmer & Payer
                                            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                                        </>
                                    )}
                                </motion.button>

                                <p className="text-center text-subtle text-[10px] font-black uppercase tracking-widest leading-relaxed opacity-60">
                                    En confirmant, vous serez redirigé vers la passerelle de paiement.<br />Votre accès sera activé après vérification par l'admin.
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default SubscriptionModal;
