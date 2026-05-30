import React from 'react';
import { motion } from 'framer-motion';
import {
    BookOpen,
    Layers,
    ShieldCheck,
    CheckCircle2,
    Clock,
    ArrowRight,
    Zap,
    Users,
    User,
    XCircle,
    Loader2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PacksDiscoveryModal from '../../components/dashboard/PacksDiscoveryModal';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const SubscriptionsPage: React.FC = () => {
    const { user, refreshUser } = useAuth();
    const subscriptions = user?.subscriptions || [];
    const [isDiscoveryOpen, setIsDiscoveryOpen] = React.useState(false);
    const [cancelLoadingId, setCancelLoadingId] = React.useState<number | null>(null);

    React.useEffect(() => {
        refreshUser();
    }, []);

    const handleCancelSubscription = async (subId: number) => {
        if (!window.confirm('Voulez-vous vraiment annuler cet abonnement ?')) return;
        setCancelLoadingId(subId);
        try {
            await api.delete(`/subscriptions/${subId}`);
            await refreshUser();
            toast.success('Abonnement annulé avec succès');
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Échec de l\'annulation de l\'abonnement.');
        } finally {
            setCancelLoadingId(null);
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-12 pb-20">
            {/* Header Section */}
            <div className="relative p-12 rounded-[3.5rem] bg-white/[0.03] border border-divider overflow-hidden group">
                <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-logo-yellow/10 blur-[100px] rounded-full -mr-32 -mt-32 transition-all duration-700 group-hover:bg-logo-yellow/20 pointer-events-none" />

                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 text-logo-yellow">
                            <Layers size={21} className="animate-pulse" />
                            <span className="text-xs font-black uppercase tracking-[0.4em]">Portail Admissions</span>
                        </div>
                        <h2 className="text-5xl md:text-6xl font-black text-heading tracking-tight">
                            Mes <span className="text-transparent bg-clip-text bg-gradient-to-r from-logo-yellow to-logo-blue italic">Abonnements</span>
                        </h2>
                        <p className="text-body font-medium max-w-2xl leading-relaxed">
                            Gérez vos accès premium, consultez vos packs actifs et suivez l'état de votre admission EduPlus Academy.
                        </p>
                    </div>
                    {subscriptions.length > 0 && (
                        <button
                            onClick={() => setIsDiscoveryOpen(true)}
                            className="px-8 py-4 rounded-2xl bg-logo-yellow text-black font-black uppercase tracking-widest text-[11px] hover:scale-105 active:scale-95 transition-all shadow-xl shadow-logo-yellow/20 flex items-center gap-2 h-fit"
                        >
                            <Zap size={16} />
                            S'abonner à d'autres packs
                        </button>
                    )}
                </div>
            </div>

            {/* Subscriptions Grid */}
            {subscriptions.length > 0 ? (
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="grid grid-cols-1 md:grid-cols-2 gap-8"
                >
                    {subscriptions.map((sub: any) => (
                        <motion.div
                            key={sub.id}
                            variants={itemVariants}
                            className="p-8 rounded-[3rem] bg-card border border-divider hover:border-divider transition-all group relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                                <ShieldCheck size={120} />
                            </div>

                            <div className="flex flex-col h-full justify-between space-y-8 relative z-10">
                                <div className="space-y-6">
                                    <div className="flex justify-between items-start">
                                        <div className="w-14 h-14 rounded-2xl bg-logo-yellow/10 flex items-center justify-center text-logo-yellow shadow-inner">
                                            <BookOpen size={24} />
                                        </div>
                                        <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${sub.status === 'ACTIVE'
                                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                                            : 'bg-logo-yellow/10 border-logo-yellow/20 text-logo-yellow'
                                            }`}>
                                            {sub.status === 'ACTIVE' ? 'Actif' : 'En attente'}
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-2xl font-black text-heading mb-2">{sub.pack?.name || 'Pack Académique'}</h3>
                                        <div className="flex items-center gap-4 text-subtle text-xs font-bold font-outfit uppercase tracking-widest">
                                            <div className="flex items-center gap-1.5 text-logo-blue">
                                                {sub.type === 'INDIVIDUAL' ? <User size={12} /> : <Users size={12} />}
                                                <span>Mode {sub.type}</span>
                                            </div>
                                            <span className="opacity-20">|</span>
                                            <div className="flex items-center gap-1.5">
                                                <Clock size={12} />
                                                <span>{sub.pack?.durationMonths || 1} Mois</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-8 border-t border-divider-soft flex items-center justify-between">
                                    <div>
                                        <p className="text-[10px] font-black text-subtle uppercase tracking-widest mb-1">Investissement</p>
                                        <span className="text-3xl font-black text-heading">{sub.price} <span className="text-sm opacity-50">DT</span></span>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => handleCancelSubscription(sub.id)}
                                            disabled={cancelLoadingId === sub.id}
                                            className="w-12 h-12 rounded-2xl bg-card border border-divider flex items-center justify-center text-red-500 hover:bg-red-500/10 hover:border-red-500/30 transition-all disabled:opacity-50"
                                            title="Annuler l'abonnement"
                                        >
                                            {cancelLoadingId === sub.id ? <Loader2 size={18} className="animate-spin" /> : <XCircle size={18} />}
                                        </button>
                                        <button className="w-12 h-12 rounded-2xl bg-card border border-divider flex items-center justify-center text-heading hover:bg-logo-yellow hover:text-black hover:border-logo-yellow transition-all">
                                            <ArrowRight size={20} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
            ) : (
                <div className="text-center py-20 p-8 rounded-[4rem] bg-white/[0.02] border border-dashed border-divider">
                    <div className="w-20 h-20 rounded-full bg-card flex items-center justify-center mx-auto mb-6 text-slate-600">
                        <Zap size={32} />
                    </div>
                    <h3 className="text-2xl font-black text-heading mb-4">Aucun abonnement trouvé</h3>
                    <p className="text-subtle mb-8 max-w-sm mx-auto">
                        Vous n'avez pas encore souscrit à des packs premium. Explorez nos offres pour booster votre apprentissage.
                    </p>
                    <button
                        onClick={() => setIsDiscoveryOpen(true)}
                        className="px-8 py-4 rounded-2xl bg-logo-yellow text-black font-black uppercase tracking-widest text-[11px] hover:scale-105 active:scale-95 transition-all shadow-xl shadow-logo-yellow/20"
                    >
                        Découvrir les Packs
                    </button>
                </div>
            )}

            {/* Modal for Pack Discovery */}
            <PacksDiscoveryModal isOpen={isDiscoveryOpen} onClose={() => setIsDiscoveryOpen(false)} />

            {/* Help Card */}
            <div className="p-8 rounded-[3rem] bg-gradient-to-br from-logo-blue/10 to-transparent border border-divider flex flex-col md:flex-row items-center gap-8 justify-between">
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-3xl bg-logo-blue/20 flex items-center justify-center text-logo-blue">
                        <CheckCircle2 size={32} />
                    </div>
                    <div>
                        <h4 className="text-lg font-black text-heading mb-1">Besoin d'aide ?</h4>
                        <p className="text-sm text-body">Si vous avez des questions sur votre abonnement, contactez notre support.</p>
                    </div>
                </div>
                <button className="px-8 py-4 rounded-2xl border border-divider text-heading font-black uppercase tracking-widest text-[10px] hover:bg-card transition-all">
                    Contacter Support
                </button>
            </div>
        </div>
    );
};

export default SubscriptionsPage;
