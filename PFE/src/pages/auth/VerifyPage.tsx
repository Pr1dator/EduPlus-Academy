import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CreditCard,
    Languages,
    ArrowRight,
    Loader2,
    Mail,
    CheckCircle2,
    Building2,
    ExternalLink,
    Upload
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const VerifyPage: React.FC = () => {
    const { user, refreshUser } = useAuth();
    const navigate = useNavigate();
    const [step, setStep] = useState<'EMAIL' | 'PAYMENT' | 'TEST' | 'SUCCESS'>('EMAIL');
    const [paymentMethod, setPaymentMethod] = useState<'CC' | 'RIB' | 'PAYPAL' | null>(null);
    const [loading, setLoading] = useState(false);
    const [verifiedEmail, setVerifiedEmail] = useState(user?.isVerified || false);
    const [ribFile, setRibFile] = useState<File | null>(null);

    const hasLanguagePack = user?.subscriptions?.some(
        s => (s.pack?.category === 'Language' || s.pack?.category === 'Langues')
    );

    useEffect(() => {
        const queryParams = new URLSearchParams(window.location.search);
        const stripeStatus = queryParams.get('stripe');
        const sessionId = queryParams.get('session_id');

        const verifyStripe = async () => {
            if (stripeStatus === 'success' && sessionId) {
                setLoading(true);
                try {
                    await api.get(`/payments/verify-session?session_id=${sessionId}`);
                    await refreshUser();
                    // Clean URL
                    window.history.replaceState({}, document.title, window.location.pathname);
                } catch (error) {
                    console.error('Failed to verify session:', error);
                } finally {
                    setLoading(false);
                }
            } else if (stripeStatus === 'success') {
                 // Fallback if no session_id
                 refreshUser();
            }
        };

        verifyStripe();

        // Let the effect run whenever user or hasLanguagePack changes
    }, [window.location.search]); // We want to run this specifically on load/url change

    useEffect(() => {
        if (user?.isVerified && !user?.isPaymentVerified) {
            setStep('PAYMENT');
        } else if (user?.isVerified && user?.isPaymentVerified) {
            if (hasLanguagePack) {
                setStep('TEST');
            } else {
                setStep('SUCCESS');
            }
        }
    }, [user, hasLanguagePack]);

    const handleEmailVerify = async () => {
        setLoading(true);
        try {
            // Mock email verification
            await api.patch('/users/profile', { isVerified: true });
            await refreshUser();
            setVerifiedEmail(true);
            setStep('PAYMENT');
            toast.success('Email vérifié avec succès');
        } catch (error) {
            console.error('Email verification failed', error);
            toast.error('Erreur lors de la vérification');
        } finally {
            setLoading(false);
        }
    };

    const handleCCSuccess = async () => {
        setLoading(true);
        try {
            const res = await api.post('/payments/create-checkout-session');
            if (res.data?.data?.url) {
                window.location.href = res.data.data.url;
            }
        } catch (error) {
            console.error('Payment failed', error);
            setLoading(false);
        }
    };

    const handleRIBSubmit = async () => {
        if (!ribFile) {
            toast.error("Veuillez téléverser un fichier");
            return;
        }
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('image', ribFile);
            const uploadRes = await api.post('/upload/image', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            await api.post('/payments/rib', { proofUrl: uploadRes.data.data.url });

            if (!hasLanguagePack) {
                await api.patch('/users/profile', { hasPassedPlacementTest: true });
            }
            await refreshUser();
            if (hasLanguagePack) {
                setStep('TEST');
            } else {
                setStep('SUCCESS');
            }
            toast.success('Reçu soumis avec succès');
        } catch (error) {
            console.error('RIB submission failed', error);
            toast.error('Erreur lors de la soumission du RIB');
        } finally {
            setLoading(false);
        }
    };

    const handlePayPalSuccess = async () => {
        setLoading(true);
        try {
            await api.patch('/users/profile', { isPaymentVerified: true });
            if (!hasLanguagePack) {
                await api.patch('/users/profile', { hasPassedPlacementTest: true });
            }
            await refreshUser();
            if (hasLanguagePack) {
                setStep('TEST');
            } else {
                setStep('SUCCESS');
            }
            toast.success('Paiement PayPal réussi');
        } catch (error) {
            console.error('PayPal failed', error);
            toast.error('Erreur lors du paiement PayPal');
        } finally {
            setLoading(false);
        }
    };

    const handleSkipTest = () => {
        navigate('/student-dashboard');
    };

    const renderEmailStep = () => (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
        >
            <div className="w-20 h-20 rounded-3xl bg-logo-blue/20 flex items-center justify-center mx-auto mb-6">
                <Mail className="w-10 h-10 text-logo-blue" />
            </div>
            <div className="space-y-4">
                <h2 className="text-4xl font-black text-heading">Vérifiez votre Email</h2>
                <p className="text-body font-medium leading-relaxed">
                    Un email de confirmation a été envoyé à <span className="text-heading font-bold">{user?.email}</span>.
                    Veuillez cliquer sur le lien pour continuer.
                </p>
            </div>

            <div className="p-6 rounded-3xl bg-card border border-divider text-left flex items-start gap-4">
                <div className="mt-1">
                    <CheckCircle2 className={verifiedEmail ? "text-emerald-500" : "text-slate-600"} />
                </div>
                <div>
                    <h4 className="text-heading font-bold">Lien de confirmation</h4>
                    <p className="text-xs text-subtle">
                        {verifiedEmail ? "Votre email est déjà vérifié." : "Nous attendons la confirmation de votre adresse email."}
                    </p>
                </div>
            </div>

            <button
                onClick={handleEmailVerify}
                disabled={loading}
                className="w-full py-5 rounded-2xl bg-logo-blue text-heading font-black text-xl shadow-xl shadow-logo-blue/30 flex items-center justify-center gap-3 group disabled:opacity-50"
            >
                {loading ? <Loader2 className="animate-spin" /> : (
                    <>
                        Simuler Vérification Email
                        <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                    </>
                )}
            </button>
        </motion.div>
    );

    const renderPaymentStep = () => (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-8"
        >
            <div className="space-y-2">
                <h2 className="text-3xl font-black text-heading">Activation du Compte</h2>
                <p className="text-body">Choisissez votre méthode de paiement pour accéder au portail.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                    onClick={() => setPaymentMethod('CC')}
                    className={`p-6 rounded-3xl border transition-all flex flex-col items-center gap-3 ${paymentMethod === 'CC' ? 'bg-logo-blue/20 border-logo-blue' : 'bg-card border-divider hover:border-divider'}`}
                >
                    <CreditCard className={paymentMethod === 'CC' ? 'text-logo-blue' : 'text-body'} />
                    <span className="text-sm font-bold text-heading">Carte Bancaire</span>
                </button>
                <button
                    onClick={() => setPaymentMethod('RIB')}
                    className={`p-6 rounded-3xl border transition-all flex flex-col items-center gap-3 ${paymentMethod === 'RIB' ? 'bg-logo-blue/20 border-logo-blue' : 'bg-card border-divider hover:border-divider'}`}
                >
                    <Building2 className={paymentMethod === 'RIB' ? 'text-logo-blue' : 'text-body'} />
                    <span className="text-sm font-bold text-heading">Virement (RIB)</span>
                </button>
                <button
                    onClick={() => setPaymentMethod('PAYPAL')}
                    className={`p-6 rounded-3xl border transition-all flex flex-col items-center gap-3 ${paymentMethod === 'PAYPAL' ? 'bg-logo-blue/20 border-logo-blue' : 'bg-card border-divider hover:border-divider'}`}
                >
                    <ExternalLink className={paymentMethod === 'PAYPAL' ? 'text-logo-blue' : 'text-body'} />
                    <span className="text-sm font-bold text-heading">PayPal</span>
                </button>
            </div>

            <div className="mt-8 text-left">
                <AnimatePresence mode="wait">
                    {paymentMethod === 'CC' && (
                        <motion.div key="cc" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                            <div className="p-6 rounded-2xl bg-card border border-dashed border-logo-blue space-y-4 text-center">
                                <CreditCard className="w-12 h-12 text-logo-blue mx-auto" />
                                <h4 className="text-sm font-bold text-heading">Paiement Sécurisé par Stripe</h4>
                                <p className="text-xs text-subtle">
                                    Vous allez être redirigé vers l'interface de paiement sécurisée de Stripe pour valider votre carte et régler votre abonnement.
                                </p>
                            </div>
                            <button onClick={handleCCSuccess} disabled={loading} className="w-full py-4 rounded-xl bg-emerald-500 text-heading font-black hover:bg-emerald-600 transition-colors flex items-center justify-center gap-2">
                                {loading ? <Loader2 className="animate-spin" /> : "Payer par Carte"}
                            </button>
                        </motion.div>
                    )}

                    {paymentMethod === 'RIB' && (
                        <motion.div key="rib" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                            <div className="p-6 rounded-2xl bg-card border border-dashed border-divider space-y-4">
                                <h4 className="text-sm font-bold text-logo-blue uppercase tracking-widest text-center">Coordonnées Bancaires</h4>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center bg-black/20 p-3 rounded-lg">
                                        <span className="text-xs text-subtle">Banque</span>
                                        <span className="text-sm text-heading font-mono">BIAT Tunisia</span>
                                    </div>
                                    <div className="flex justify-between items-center bg-black/20 p-3 rounded-lg">
                                        <span className="text-xs text-subtle">RIB</span>
                                        <span className="text-sm text-heading font-mono">08 001 000123456789 45</span>
                                    </div>
                                    <div className="flex justify-between items-center bg-black/20 p-3 rounded-lg">
                                        <span className="text-xs text-subtle">Titulaire</span>
                                        <span className="text-sm text-heading font-mono">EDUPLUS ACADEMY SARL</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-body">Preuve de virement (Capture/PDF)</label>
                                <div className="relative group">
                                    <input
                                        type="file"
                                        accept="image/*,.pdf"
                                        onChange={(e) => setRibFile(e.target.files?.[0] || null)}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                    />
                                    <div className={`w-full py-8 border-2 border-dashed ${ribFile ? 'border-logo-blue bg-logo-blue/5' : 'border-divider'} rounded-2xl flex flex-col items-center justify-center text-subtle group-hover:border-logo-blue/50 transition-colors`}>
                                        <Upload className={`mb-2 ${ribFile ? 'text-logo-blue' : ''}`} />
                                        <span className={`text-xs font-bold ${ribFile ? 'text-heading' : ''}`}>
                                            {ribFile ? ribFile.name : "Cliquez pour téléverser votre reçu"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <button onClick={handleRIBSubmit} disabled={loading} className="w-full py-4 rounded-xl bg-logo-blue text-heading font-black hover:bg-logo-blue-hover transition-colors flex items-center justify-center gap-2">
                                {loading ? <Loader2 className="animate-spin" /> : "Soumettre le reçu"}
                            </button>
                        </motion.div>
                    )}

                    {paymentMethod === 'PAYPAL' && (
                        <motion.div key="paypal" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 flex flex-col items-center">
                            <div className="w-full p-8 rounded-2xl bg-[#0070ba]/10 border border-[#0070ba]/20 flex flex-col items-center text-center">
                                <img src="https://www.paypalobjects.com/webstatic/mktg/logo/pp_cc_mark_111x69.jpg" alt="PayPal" className="h-12 mb-4" />
                                <p className="text-body text-sm mb-6">Payez en toute sécurité via votre compte PayPal.</p>
                                <button onClick={handlePayPalSuccess} disabled={loading} className="w-full max-w-xs py-3 rounded-full bg-[#ffc439] hover:bg-[#f4bb34] text-riot-obsidian font-black flex items-center justify-center gap-2 transition-all">
                                    {loading ? <Loader2 className="animate-spin" /> : <>Payer avec <span className="text-[#003087]">PayPal</span></>}
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );

    const renderTestStep = () => (
        <motion.div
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

            <div className="grid grid-cols-1 gap-4 pt-4">
                <button
                    onClick={() => window.location.href = '/language-test'}
                    className="w-full py-5 rounded-2xl bg-logo-blue text-heading font-black text-xl shadow-xl shadow-logo-blue/30"
                >
                    Passer le Test de Niveau
                </button>
                <button
                    onClick={handleSkipTest}
                    className="w-full py-4 rounded-2xl bg-card border border-divider text-heading font-bold hover:bg-elevated transition-colors"
                >
                    Passer plus tard
                </button>
            </div>
        </motion.div>
    );

    const renderSuccessStep = () => (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8"
        >
            <div className="w-20 h-20 rounded-3xl bg-emerald-500/20 flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-emerald-500" />
            </div>
            <div className="space-y-4">
                <h2 className="text-4xl font-black text-heading">Félicitations !</h2>
                <p className="text-body font-medium leading-relaxed">
                    Votre paiement a été confirmé et votre compte est désormais actif. Vous pouvez dès à présent accéder à votre espace d'apprentissage.
                </p>
            </div>

            <div className="pt-4">
                <button
                    onClick={() => navigate('/student-dashboard')}
                    className="w-full py-5 rounded-2xl bg-logo-blue text-heading font-black text-xl shadow-xl shadow-logo-blue/30 flex items-center justify-center gap-3"
                >
                    Accéder au Dashboard
                    <ArrowRight className="w-6 h-6" />
                </button>
            </div>
        </motion.div>
    );

    return (
        <div className="min-h-screen bg-riot-obsidian flex items-center justify-center p-6 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-logo-blue/10 via-transparent to-transparent">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-3xl bg-white/[0.03] border border-divider rounded-[3rem] overflow-hidden shadow-2xl backdrop-blur-md"
            >
                <div className="p-10 md:p-14 text-center">
                    <div className="mb-10 flex justify-center gap-2">
                        {hasLanguagePack ? (
                            <>
                                <div className={`h-1.5 w-12 rounded-full transition-colors ${step === 'EMAIL' ? 'bg-logo-blue' : 'bg-emerald-500'}`} />
                                <div className={`h-1.5 w-12 rounded-full transition-colors ${step === 'PAYMENT' ? 'bg-logo-blue' : step === 'EMAIL' ? 'bg-elevated' : 'bg-emerald-500'}`} />
                                <div className={`h-1.5 w-12 rounded-full transition-colors ${step === 'TEST' ? 'bg-logo-blue' : 'bg-elevated'}`} />
                            </>
                        ) : (
                            <>
                                <div className={`h-1.5 w-12 rounded-full transition-colors ${step === 'EMAIL' ? 'bg-logo-blue' : 'bg-emerald-500'}`} />
                                <div className={`h-1.5 w-12 rounded-full transition-colors ${step === 'PAYMENT' ? 'bg-logo-blue' : step === 'EMAIL' ? 'bg-elevated' : 'bg-emerald-500'}`} />
                                <div className={`h-1.5 w-12 rounded-full transition-colors ${step === 'SUCCESS' ? 'bg-logo-blue' : 'bg-elevated'}`} />
                            </>
                        )}
                    </div>

                    <AnimatePresence mode="wait">
                        {step === 'EMAIL' && renderEmailStep()}
                        {step === 'PAYMENT' && renderPaymentStep()}
                        {step === 'TEST' && renderTestStep()}
                        {step === 'SUCCESS' && renderSuccessStep()}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
};

export default VerifyPage;
