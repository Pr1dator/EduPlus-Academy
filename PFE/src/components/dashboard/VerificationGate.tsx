import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CreditCard,
    Languages,
    ArrowRight,
    ShieldCheck,
    Loader2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';

interface VerificationGateProps {
    children: React.ReactNode;
}

const VerificationGate: React.FC<VerificationGateProps> = ({ children }) => {
    const { user, refreshUser } = useAuth();
    const [step, setStep] = useState<'CHOICE' | 'PAYMENT' | 'TEST'>('CHOICE');
    const [loading, setLoading] = useState(false);

    const hasLanguagePack = user?.subscriptions?.some(
        s => (s.pack?.category === 'Language' || s.pack?.category === 'Langues') && (s.status === 'ACTIVE' || s.status === 'PAID')
    );

    // Check if there are untested active language packs
    const testedLanguages = user?.testResults?.map((r: any) => r.language) || [];
    const hasUntestedLanguages = hasLanguagePack && user?.subscriptions?.some(
        s => (s.pack?.category === 'Language' || s.pack?.category === 'Langues') &&
            (s.status === 'ACTIVE' || s.status === 'PAID') &&
            !testedLanguages.some((tl: string) => {
                const packName = s.pack?.name || '';
                if (tl === 'ENGLISH' && (packName.includes('Anglais') || packName.includes('English'))) return true;
                if (tl === 'FRENCH' && (packName.includes('Français') || packName.includes('French'))) return true;
                if (tl === 'ITALIAN' && (packName.includes('Italien') || packName.includes('Italian'))) return true;
                if (tl === 'SPANISH' && (packName.includes('Espagnol') || packName.includes('Spanish'))) return true;
                if (tl === 'GERMAN' && (packName.includes('Allemand') || packName.includes('German'))) return true;
                return false;
            })
    );

    // If user is Admin or Trainer (Formateur), bypass the verification gate
    if (user?.role === 'ADMIN' || user?.role === 'TRAINER') {
        return <>{children}</>;
    }

    // If payment verified and all language tests completed (or no language pack), show content
    if (user?.isPaymentVerified && !hasUntestedLanguages) {
        return <>{children}</>;
    }

    const handlePaymentComplete = async () => {
        setLoading(true);
        setTimeout(async () => {
            try {
                await api.patch('/users/profile', { isPaymentVerified: true });
                if (!hasLanguagePack) {
                    // Automatically mark as passed if no language pack needed
                    await api.patch('/users/profile', { hasPassedPlacementTest: true });
                }
                await refreshUser();

                if (hasLanguagePack) {
                    setStep('TEST');
                }
                // If no language pack, the refreshUser will trigger the re-render and Case 2 will handle it
            } catch (error) {
                console.error('Payment verification failed', error);
            } finally {
                setLoading(false);
            }
        }, 2000);
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center p-6">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-2xl bg-card border border-divider rounded-[3rem] overflow-hidden shadow-2xl backdrop-blur-md"
            >
                <div className="p-10 md:p-14 text-center">
                    <AnimatePresence mode="wait">
                        {step === 'CHOICE' && (
                            <motion.div
                                key="choice"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="space-y-8"
                            >
                                <div className="w-20 h-20 rounded-3xl bg-logo-blue/20 flex items-center justify-center mx-auto mb-6">
                                    <ShieldCheck className="w-10 h-10 text-logo-blue" />
                                </div>
                                <div className="space-y-4">
                                    <h2 className="text-4xl font-black text-heading">Vérification Requise</h2>
                                    <p className="text-body font-medium leading-relaxed">
                                        Pour accéder à vos cours et outils d'apprentissage, vous devez d'abord vérifier votre compte et passer le test de niveau.
                                    </p>
                                </div>

                                <div className={`grid grid-cols-1 ${hasLanguagePack ? 'md:grid-cols-2' : ''} gap-4 pt-4`}>
                                    <div className="p-6 rounded-3xl bg-elevated border border-divider text-left space-y-3">
                                        <CreditCard className="text-logo-yellow" />
                                        <div className="text-heading font-bold">1. Paiement</div>
                                        <p className="text-xs text-subtle">Vérification de la carte bancaire pour les frais d'inscription.</p>
                                    </div>
                                    {hasLanguagePack && (
                                        <div className="p-6 rounded-3xl bg-elevated border border-divider text-left space-y-3">
                                            <Languages className="text-logo-blue" />
                                            <div className="text-heading font-bold">2. Test de Niveau</div>
                                            <p className="text-xs text-subtle">Évaluation QCM pour déterminer votre groupe linguistique.</p>
                                        </div>
                                    )}
                                </div>

                                <button
                                    onClick={() => setStep('PAYMENT')}
                                    className="w-full py-5 rounded-2xl bg-logo-blue text-heading font-black text-xl shadow-xl shadow-logo-blue/30 flex items-center justify-center gap-3 group"
                                >
                                    Commencer la Vérification
                                    <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                                </button>
                            </motion.div>
                        )}

                        {step === 'PAYMENT' && (
                            <motion.div
                                key="payment"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="space-y-8"
                            >
                                <div className="text-left space-y-6">
                                    <h3 className="text-2xl font-black text-heading">Informations de Paiement</h3>
                                    <div className="space-y-4">
                                        <div className="p-4 rounded-xl bg-elevated border border-divider">
                                            <label className="text-[10px] font-black uppercase text-subtle block mb-2 tracking-widest">Numéro de Carte</label>
                                            <input type="text" placeholder="•••• •••• •••• ••••" className="w-full bg-transparent text-heading font-bold outline-none" />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="p-4 rounded-xl bg-elevated border border-divider">
                                                <label className="text-[10px] font-black uppercase text-subtle block mb-2 tracking-widest">Expiration</label>
                                                <input type="text" placeholder="MM/YY" className="w-full bg-transparent text-heading font-bold outline-none" />
                                            </div>
                                            <div className="p-4 rounded-xl bg-elevated border border-divider">
                                                <label className="text-[10px] font-black uppercase text-subtle block mb-2 tracking-widest">CVC</label>
                                                <input type="text" placeholder="•••" className="w-full bg-transparent text-heading font-bold outline-none" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={handlePaymentComplete}
                                    disabled={loading}
                                    className="w-full py-5 rounded-2xl bg-emerald-500 text-heading font-black text-xl shadow-xl shadow-emerald-500/30 flex items-center justify-center gap-3"
                                >
                                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Vérifier la Carte"}
                                </button>
                            </motion.div>
                        )}

                        {step === 'TEST' && (
                            <motion.div
                                key="test"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="space-y-8"
                            >
                                <div className="w-20 h-20 rounded-3xl bg-emerald-500/20 flex items-center justify-center mx-auto mb-6">
                                    <Languages className="w-10 h-10 text-emerald-500" />
                                </div>
                                <div className="space-y-4">
                                    <h2 className="text-4xl font-black text-heading">Paiement Validé !</h2>
                                    <p className="text-body font-medium leading-relaxed">
                                        Votre paiement a été confirmé. La dernière étape est le test de langue (QCM) pour évaluer votre niveau.
                                    </p>
                                </div>

                                <button
                                    onClick={() => window.location.href = '/language-test'}
                                    className="w-full py-5 rounded-2xl bg-logo-blue text-heading font-black text-xl shadow-xl shadow-logo-blue/30"
                                >
                                    Passer le Test QCM
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
};

export default VerificationGate;
