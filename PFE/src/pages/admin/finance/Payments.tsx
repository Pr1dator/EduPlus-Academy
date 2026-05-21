import React, { useState, useRef, useEffect } from 'react';
import {
    Search,
    CreditCard,
    FileText,
    Download,
    Clock,
    Banknote,
    ChevronDown,
    CheckCircle2,
    AlertCircle,
    Trash2,
    Maximize
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { adminService } from '../../../services/adminService';

// Modal component for Facture
const FactureModal = ({ isOpen, onClose, sub }: { isOpen: boolean, onClose: () => void, sub: any }) => {
    if (!isOpen || !sub) return null;
    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-card w-full max-w-4xl rounded-3xl border border-divider shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
                <div className="p-6 border-b border-divider flex justify-between items-center bg-elevated">
                    <h3 className="text-xl font-black text-heading flex items-center gap-2">
                        <FileText size={20} className="text-riot-teal" />
                        Détails du Paiement
                    </h3>
                    <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl transition-colors">
                        <span className="text-xl font-black">×</span>
                    </button>
                </div>

                <div className="p-8 overflow-y-auto space-y-6">
                    <div className="flex gap-4 items-center">
                        <span className="text-sm font-bold text-subtle uppercase tracking-widest">Méthode :</span>
                        <span className="px-3 py-1 rounded-lg text-xs font-black uppercase tracking-widest bg-logo-blue/10 text-logo-blue border border-logo-blue/20">
                            {sub.paymentMethod || 'Non définie'}
                        </span>
                    </div>

                    {sub.paymentMethod === 'STRIPE' ? (
                        <div className="p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                            <h4 className="text-emerald-500 font-bold mb-2">Paiement en ligne validé</h4>
                            <p className="text-sm text-heading/70">ID de Transaction : <span className="font-mono text-emerald-400">{sub.stripeSessionId}</span></p>
                        </div>
                    ) : sub.paymentMethod === 'RIB' && sub.proofUrl ? (
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <h4 className="text-sm font-bold text-heading">Preuve de virement envoyée</h4>
                                <a
                                    href={`http://localhost:5000${sub.proofUrl}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-card hover:bg-elevated border border-divider text-xs font-bold text-heading transition-colors"
                                >
                                    <Maximize size={14} />
                                    <span>Plein écran</span>
                                </a>
                            </div>
                            <div className="rounded-xl overflow-hidden border border-divider">
                                {sub.proofUrl.endsWith('.pdf') ? (
                                    <iframe src={`http://localhost:5000${sub.proofUrl}`} className="w-full h-[500px]" />
                                ) : (
                                    <img src={`http://localhost:5000${sub.proofUrl}`} alt="Preuve" className="w-full max-h-[60vh] object-contain bg-black/20" />
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="text-center p-8 bg-black/20 rounded-2xl border border-dashed border-divider">
                            <p className="text-subtle font-bold">Aucune preuve ou méthode enregistrée.</p>
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

const Dropdown = ({ options, value, onChange, placeholder }: { options: any[], value: string, onChange: (v: string) => void, placeholder: string }) => {
    const [isOpen, setIsOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false);
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const selected = options.find(o => o.value === value);

    return (
        <div className="relative" ref={ref}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center justify-between w-full min-w-[200px] bg-card border border-divider rounded-xl px-4 py-3 text-sm text-heading/70 hover:bg-elevated transition-all font-bold"
            >
                <span>{selected ? selected.label : placeholder}</span>
                <ChevronDown size={16} className={`ml-2 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="absolute z-[100] mt-2 w-full bg-card border border-divider rounded-xl shadow-2xl overflow-hidden p-1"
                    >
                        {options.map((opt) => (
                            <button
                                key={opt.value}
                                onClick={() => {
                                    onChange(opt.value);
                                    setIsOpen(false);
                                }}
                                className={`w-full text-left px-4 py-2.5 text-sm rounded-lg transition-colors hover:bg-card font-bold ${value === opt.value ? 'text-riot-teal bg-riot-teal/10' : 'text-body hover:text-heading'}`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const PaymentManagement = () => {
    const [subscriptions, setSubscriptions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedStatus, setSelectedStatus] = useState("");
    const [selectedType, setSelectedType] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedProofInfo, setSelectedProofInfo] = useState<any>(null);

    const fetchSubscriptions = async () => {
        try {
            setLoading(true);
            const res = await adminService.getSubscriptions();
            setSubscriptions(res.data || []);
        } catch (err) {
            console.error('Failed to fetch subscriptions:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSubscriptions();
    }, []);

    const handleStatusChange = async (subId: number, newStatus: string) => {
        try {
            await adminService.updateSubscriptionStatus(subId, newStatus);
            setSubscriptions(subs =>
                subs.map(s => s.id === subId ? { ...s, status: newStatus } : s)
            );
        } catch (err) {
            console.error('Failed to update status:', err);
        }
    };

    const handleDeleteSubscription = async (subId: number) => {
        if (!window.confirm('Voulez-vous vraiment supprimer cet abonnement ?')) return;
        try {
            await adminService.deleteSubscription(subId);
            setSubscriptions(subs => subs.filter(s => s.id !== subId));
        } catch (err) {
            console.error('Failed to delete subscription:', err);
            alert('Échec de la suppression de l\'abonnement');
        }
    };

    const exportToCSV = () => {
        const csvData = filtered.map(sub => ({
            'Étudiant': sub.user?.fullName || 'Inconnu',
            'Email': sub.user?.email || '',
            'Pack': sub.pack?.name || 'Pack supprimé',
            'Type': sub.type === 'INDIVIDUAL' ? 'Individuel' : 'Groupe',
            'Montant': `${sub.price?.toFixed(2)} DT`,
            'Méthode': sub.paymentMethod || 'Non définie',
            'Statut': sub.status === 'ACTIVE' ? 'Actif' : 'En attente',
            'Date': sub.createdAt ? new Date(sub.createdAt).toLocaleDateString() : '-',
            'ID Transaction': sub.stripeSessionId || '-'
        }));

        const headers = Object.keys(csvData[0] || {});
        const csvContent = [
            headers.join(','),
            ...csvData.map(row => headers.map(header => `"${row[header as keyof typeof row]}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `rapport-paiements-${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const statusOptions = [
        { value: "", label: "Tous les statuts" },
        { value: "PENDING", label: "En attente" },
        { value: "ACTIVE", label: "Actif" },
    ];

    const typeOptions = [
        { value: "", label: "Tous les types" },
        { value: "GROUP", label: "Groupe" },
        { value: "INDIVIDUAL", label: "Individuel" },
    ];

    const filtered = subscriptions.filter(sub => {
        const matchesStatus = !selectedStatus || sub.status === selectedStatus;
        const matchesType = !selectedType || sub.type === selectedType;
        const matchesSearch = !searchQuery ||
            sub.user?.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            sub.pack?.name?.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStatus && matchesType && matchesSearch;
    });

    // Group the filtered subscriptions by user
    const groupedPayments = filtered.reduce((acc: any[], sub: any) => {
        const userId = sub.user?.id || 'unknown';
        const existingGroup = acc.find(g => g.userId === userId);
        if (existingGroup) {
            existingGroup.subs.push(sub);
        } else {
            acc.push({
                userId,
                user: sub.user,
                subs: [sub]
            });
        }
        return acc;
    }, []);

    // Dynamic stats
    const totalRevenue = subscriptions.reduce((sum, s) => sum + (s.status !== 'PENDING' ? s.price : 0), 0);
    const activeCount = subscriptions.filter(s => s.status === 'ACTIVE').length;
    const pendingAmount = subscriptions.reduce((sum, s) => sum + (s.status === 'PENDING' ? s.price : 0), 0);
    const pendingCount = subscriptions.filter(s => s.status === 'PENDING').length;

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="w-12 h-12 border-4 border-riot-teal border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-12">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h2 className="text-4xl font-black text-heading mb-2">Paiements & Inscriptions 💳</h2>
                    <p className="text-body font-medium">Gérez les inscriptions et suivez les paiements des étudiants en temps réel.</p>
                </div>
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={exportToCSV}
                    className="group relative flex items-center justify-center gap-4 bg-logo-blue text-white font-black py-4 px-8 rounded-2xl transition-all duration-300 overflow-hidden shadow-lg shadow-logo-blue/20"
                >
                    <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                    <Download size={18} className="relative z-10 transition-transform duration-500 group-hover:scale-110" />
                    <span className="relative z-10 uppercase tracking-[0.2em] text-[10px] font-black">Exporter En Csv</span>
                </motion.button>
            </div>

            {/* Dynamic Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Revenus Confirmés', value: `${totalRevenue.toFixed(2)} DT`, trend: `${subscriptions.filter(s => s.status === 'ACTIVE').length} paiements`, color: 'emerald', icon: Banknote },
                    { label: 'Abonnements Actifs', value: `${activeCount}`, trend: `sur ${subscriptions.length} total`, color: 'riot-teal', icon: CreditCard },
                    { label: 'En Attente', value: `${pendingAmount.toFixed(2)} DT`, trend: `${pendingCount} abonnement${pendingCount !== 1 ? 's' : ''}`, color: 'riot-red', icon: Clock }
                ].map((stat, i) => (
                    <div key={i} className="bg-card border border-divider rounded-[2rem] p-8 group hover:bg-white/[0.08] transition-all">
                        <div className="flex justify-between items-start mb-6">
                            <div className="p-4 rounded-2xl bg-card transition-transform group-hover:scale-110">
                                <stat.icon size={24} className={stat.color === 'emerald' ? 'text-emerald-500' : stat.color === 'riot-teal' ? 'text-riot-teal' : 'text-riot-red'} />
                            </div>
                            <span className={`text-xs font-black uppercase tracking-widest ${stat.color === 'emerald' ? 'text-emerald-500' : stat.color === 'riot-teal' ? 'text-riot-teal' : 'text-riot-red'}`}>
                                {stat.trend}
                            </span>
                        </div>
                        <p className="text-sm font-black text-subtle uppercase tracking-widest mb-2">{stat.label}</p>
                        <p className="text-3xl font-black text-heading tracking-tighter">{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="bg-card border border-divider rounded-[2rem] p-6">
                <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                    <div className="relative flex-1 w-full group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-heading/30 group-focus-within:text-riot-teal transition-colors" size={18} />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Rechercher par nom ou pack..."
                            className="w-full bg-card border border-divider rounded-xl py-3 pl-12 pr-4 text-sm text-heading focus:outline-none focus:border-divider transition-all font-bold placeholder:text-heading/20"
                        />
                    </div>
                    <div className="flex gap-3">
                        <Dropdown options={statusOptions} value={selectedStatus} onChange={setSelectedStatus} placeholder="Tous les statuts" />
                        <Dropdown options={typeOptions} value={selectedType} onChange={setSelectedType} placeholder="Tous les types" />
                    </div>
                </div>
            </div>

            {/* Subscriptions Table */}
            <div className="bg-card border border-divider rounded-[2rem] overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-divider-soft">
                                <th className="py-8 px-6 text-xs font-black text-subtle uppercase tracking-[0.2em] min-w-[180px]">Étudiant</th>
                                <th className="py-8 px-6 text-xs font-black text-subtle uppercase tracking-[0.2em] min-w-[180px]">Pack</th>
                                <th className="py-8 px-6 text-xs font-black text-subtle uppercase tracking-[0.2em] min-w-[140px]">Mode</th>
                                <th className="py-8 px-6 text-xs font-black text-subtle uppercase tracking-[0.2em]">Montant</th>
                                <th className="py-8 px-6 text-xs font-black text-subtle uppercase tracking-[0.2em]">Date</th>
                                <th className="py-8 px-6 text-xs font-black text-subtle uppercase tracking-[0.2em]">Statut</th>
                                <th className="py-8 px-6 text-xs font-black text-subtle uppercase tracking-[0.2em] text-right min-w-[180px]">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {groupedPayments.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-20 text-center text-subtle text-sm font-bold">
                                        Aucun abonnement trouvé.
                                    </td>
                                </tr>
                            ) : (
                                groupedPayments.map((group) => (
                                    <React.Fragment key={group.userId}>
                                        {/* User Header Row */}
                                        <tr className="bg-white/[0.02] border-b border-divider-soft/30">
                                            <td colSpan={7} className="py-4 px-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-riot-teal/20 to-riot-blue/20 border border-divider-soft flex items-center justify-center shadow-lg">
                                                        <span className="text-riot-teal font-black text-sm">
                                                            {group.user?.fullName?.split(' ').map((n: string) => n[0]).join('') || '?'}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-black text-heading uppercase tracking-widest">{group.user?.fullName || 'Inconnu'}</p>
                                                        <p className="text-[10px] text-heading/30 font-bold uppercase tracking-[0.2em]">{group.user?.email || ''}</p>
                                                    </div>
                                                    <div className="ml-auto flex items-center gap-2 px-3 py-1 bg-elevated rounded-full border border-divider-soft">
                                                        <span className="text-[10px] font-black text-subtle uppercase tracking-widest">
                                                            {group.subs.length} Inscription{group.subs.length > 1 ? 's' : ''}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>

                                        {/* Subscription Rows for this user */}
                                        {group.subs.map((sub: any, subIdx: number) => (
                                            <tr key={sub.id} className={`group hover:bg-white/[0.03] transition-colors ${subIdx !== group.subs.length - 1 ? 'border-b border-divider-soft/10' : ''}`}>
                                                <td className="py-5 px-6">
                                                    {/* Empty or Indented Spacer if needed, but we can just leave it to keep headers aligned */}
                                                </td>
                                                <td className="py-5 px-6">
                                                    <span className="text-sm font-bold text-heading/70 group-hover:text-riot-teal transition-colors">{sub.pack?.name || 'Pack supprimé'}</span>
                                                </td>
                                                <td className="py-5 px-6">
                                                    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap text-[11px] font-black uppercase tracking-widest px-2.5 py-1.5 rounded-lg border w-max ${sub.type === 'INDIVIDUAL'
                                                        ? 'border-purple-500/30 text-purple-400 bg-purple-500/10'
                                                        : 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'
                                                        }`}>
                                                        <div className={`w-1.5 h-1.5 rounded-full ${sub.type === 'INDIVIDUAL' ? 'bg-purple-400' : 'bg-emerald-400'}`} />
                                                        {sub.type === 'INDIVIDUAL' ? 'Individuel' : 'Groupe'}
                                                    </span>
                                                </td>
                                                <td className="py-5 px-6">
                                                    <span className="text-sm font-black text-heading tracking-tight">{sub.price?.toFixed(2)} DT</span>
                                                </td>
                                                <td className="py-5 px-6">
                                                    <span className="text-[11px] font-black text-heading/20 tracking-widest uppercase">
                                                        {sub.createdAt ? new Date(sub.createdAt).toLocaleDateString() : '-'}
                                                    </span>
                                                </td>
                                                <td className="py-5 px-6">
                                                    <div className="flex items-center gap-2">
                                                        <div className={`w-1.5 h-1.5 rounded-full ${sub.status === 'ACTIVE' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]' :
                                                            'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]'
                                                            }`} />
                                                        <span className={`text-[11px] font-black uppercase tracking-tighter ${sub.status === 'ACTIVE' ? 'text-emerald-500' :
                                                            'text-amber-400'
                                                            }`}>
                                                            {sub.status === 'ACTIVE' ? 'Actif' : 'En attente'}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="py-5 px-6 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {sub.status === 'PENDING' && (
                                                            <button
                                                                onClick={() => handleStatusChange(sub.id, 'ACTIVE')}
                                                                className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white transition-all group/btn flex items-center gap-2"
                                                                title="Activer l'inscription"
                                                            >
                                                                <CheckCircle2 size={14} />
                                                            </button>
                                                        )}

                                                        <button
                                                            onClick={() => setSelectedProofInfo(sub)}
                                                            className="flex items-center gap-2 py-1.5 px-3 rounded-lg bg-riot-teal/10 text-riot-teal hover:bg-riot-teal hover:text-riot-obsidian transition-all hover:scale-105 font-black text-[9px] uppercase tracking-widest border border-riot-teal/20"
                                                            title="Voir la Facture"
                                                        >
                                                            <FileText size={12} />
                                                            Facture
                                                        </button>

                                                        {sub.status === 'ACTIVE' && (
                                                            <button
                                                                onClick={() => handleStatusChange(sub.id, 'PENDING')}
                                                                className="p-2 rounded-xl hover:bg-amber-500/10 text-subtle hover:text-amber-400 transition-all hover:scale-110"
                                                                title="Remettre en attente"
                                                            >
                                                                <AlertCircle size={14} />
                                                            </button>
                                                        )}

                                                        <button
                                                            onClick={() => handleDeleteSubscription(sub.id)}
                                                            className="p-2 rounded-xl hover:bg-red-500/10 text-subtle hover:text-red-500 transition-all hover:scale-110"
                                                            title="Supprimer l'abonnement"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </React.Fragment>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <AnimatePresence>
                <FactureModal
                    isOpen={!!selectedProofInfo}
                    onClose={() => setSelectedProofInfo(null)}
                    sub={selectedProofInfo}
                />
            </AnimatePresence>
        </div>
    );
};

export default PaymentManagement;
