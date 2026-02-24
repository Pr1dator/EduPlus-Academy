import { useState, useRef, useEffect } from 'react';
import {
    Search,
    CreditCard,
    FileText,
    Download,
    Clock,
    Gift,
    Banknote,
    ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const payments = [
    { id: 1, user: 'Ahmed sioud', type: 'Abonnement', amount: '29,99 DT', status: 'Payé', date: '2024-02-14' },
    { id: 2, user: 'Sara fatnassi', type: 'Par cours', amount: '49,99 DT', status: 'Payé', date: '2024-02-12' },
    { id: 3, user: 'Karim Idrissi', type: 'Abonnement', amount: '29,99 DT', status: 'En attente', date: '2024-02-15' },
    { id: 4, user: 'Laila somrani', type: 'Par cours', amount: '79,99 DT', status: 'Payé', date: '2024-02-10' },
];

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
                className="flex items-center justify-between w-full min-w-[200px] bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white/70 hover:bg-white/10 transition-all"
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
                        className="absolute z-[100] mt-2 w-full bg-riot-obsidian border border-white/10 rounded-xl shadow-2xl overflow-hidden p-1"
                    >
                        {options.map((opt) => (
                            <button
                                key={opt.value}
                                onClick={() => {
                                    onChange(opt.value);
                                    setIsOpen(false);
                                }}
                                className={`w-full text-left px-4 py-2.5 text-sm rounded-lg transition-colors hover:bg-white/5 ${value === opt.value ? 'text-riot-teal bg-riot-teal/10' : 'text-slate-400 hover:text-white'}`}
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
    const [selectedType, setSelectedType] = useState("");
    const [searchQuery, setSearchQuery] = useState("");

    const typeOptions = [
        { value: "", label: "Tous les types" },
        { value: "subscription", label: "Abonnement" },
        { value: "course", label: "Par cours" },
    ];

    const handleExportReport = () => {
        // Prepare CSV Content
        const headers = ['ID', 'Utilisateur', 'Type', 'Montant', 'Statut', 'Date'];
        const csvRows = [
            headers.join(','), // Header row
            ...payments.map(p => [
                p.id,
                `"${p.user}"`, // Handle names with potential commas
                p.type,
                `"${p.amount}"`,
                p.status,
                p.date
            ].join(','))
        ].join('\n');

        // Create Blob and trigger download
        const blob = new Blob([csvRows], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `Rapport_Paiements_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-8 pb-12">
            {/* Header Actions */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h2 className="text-4xl font-black text-white mb-2">Paiements & Abonnements 💳</h2>
                    <p className="text-slate-400 font-medium">Suivez les revenus et gérez l'écosystème financier de la plateforme.</p>
                </div>

                <div className="flex items-center gap-4">
                    <motion.button
                        whileHover={{
                            backgroundColor: "rgba(255, 255, 255, 0.1)",
                            borderColor: "rgba(255, 255, 255, 0.2)",
                        }}
                        whileTap={{ scale: 0.95 }}
                        className="flex items-center space-x-3 bg-white/5 border border-white/10 text-white font-black py-4 px-6 rounded-2xl transition-all group overflow-hidden relative"
                    >
                        <Gift size={20} className="text-riot-gold group-hover:scale-110 transition-transform relative z-10" />
                        <span className="uppercase tracking-[0.2em] text-[10px] font-black relative z-10">Promotions</span>
                    </motion.button>

                    <motion.button
                        whileHover={{
                            backgroundColor: "#009ed9", // Darker shade of logo-blue
                            boxShadow: "0 0 40px rgba(0, 174, 239, 0.4)",
                        }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleExportReport}
                        className="group relative flex items-center justify-center gap-4 bg-logo-blue text-white font-black py-5 px-10 rounded-2xl transition-all duration-500 overflow-hidden border border-white/10 shadow-lg shadow-black/20"
                    >
                        {/* Subtle Internal Glow */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

                        {/* Sophisticated Shimmer */}
                        <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-[1500ms] bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-[-20deg] pointer-events-none" />

                        <Download size={20} className="relative z-10 text-white group-hover:scale-110 transition-transform duration-500" />
                        <span className="relative z-10 uppercase tracking-[0.2em] text-xs font-black text-white">Exporter Rapport</span>
                    </motion.button>
                </div>
            </div>

            {/* Stats Summary - Optimized Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Revenus du mois', value: '12,450.00 DT', trend: '+18% vs mois dernier', color: 'emerald', icon: Banknote },
                    { label: 'Abonnements Actifs', value: '482', trend: '+24 nouveaux', color: 'riot-teal', icon: CreditCard },
                    { label: 'Paiements en attente', value: '1,240.00 DT', trend: '5 factures en retard', color: 'riot-red', icon: Clock }
                ].map((stat, i) => (
                    <div key={i} className="bg-white/5 border border-white/10 rounded-[2rem] p-8 group hover:bg-white/[0.08] transition-all">
                        <div className="flex justify-between items-start mb-6">
                            <div className={`p-4 rounded-2xl bg-white/5 text-${stat.color}-500 transition-transform group-hover:scale-110`}>
                                <stat.icon size={24} />
                            </div>
                            <span className={`text-[10px] font-black uppercase tracking-widest text-${stat.color === 'emerald' ? 'emerald-500' : stat.color === 'riot-teal' ? 'riot-teal' : 'riot-red'}`}>
                                {stat.trend}
                            </span>
                        </div>
                        <p className="text-sm font-black text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
                        <p className="text-3xl font-black text-white tracking-tighter">{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="bg-white/5 border border-white/10 rounded-[2rem] p-6">
                <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                    <div className="relative flex-1 w-full group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-riot-teal transition-colors" size={18} />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Rechercher par utilisateur ou ID..."
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-white/30 transition-all"
                        />
                    </div>
                    <Dropdown
                        options={typeOptions}
                        value={selectedType}
                        onChange={setSelectedType}
                        placeholder="Tous les types"
                    />
                </div>
            </div>

            {/* Payments Table */}
            <div className="bg-white/5 border border-white/10 rounded-[2rem] overflow-hidden">
                <div className="overflow-x-auto overflow-visible">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/5 text-glow-yellow">
                                <th className="py-6 px-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Utilisateur</th>
                                <th className="py-6 px-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Type</th>
                                <th className="py-6 px-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Montant</th>
                                <th className="py-6 px-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Date</th>
                                <th className="py-6 px-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Statut</th>
                                <th className="py-6 px-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Facture</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {payments.map((payment) => (
                                <tr key={payment.id} className="group hover:bg-white/[0.02] transition-colors">
                                    <td className="py-5 px-8">
                                        <div className="flex items-center">
                                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-white/10 to-transparent border border-white/5 flex items-center justify-center mr-4 group-hover:scale-110 transition-transform shadow-lg">
                                                <Banknote size={16} className="text-riot-teal" />
                                            </div>
                                            <span className="text-sm font-bold text-white group-hover:text-riot-teal transition-colors">{payment.user}</span>
                                        </div>
                                    </td>
                                    <td className="py-5 px-8">
                                        <span className="text-[10px] font-black uppercase text-white/30 tracking-widest">{payment.type}</span>
                                    </td>
                                    <td className="py-5 px-8 text-sm font-black text-white tracking-tight">
                                        {payment.amount}
                                    </td>
                                    <td className="py-5 px-8 text-[10px] font-black text-white/20 tracking-widest uppercase">
                                        {payment.date}
                                    </td>
                                    <td className="py-5 px-8">
                                        <div className="flex items-center">
                                            <div className={`w-1.5 h-1.5 rounded-full mr-2 ${payment.status === 'Payé' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]' : 'bg-riot-gold shadow-[0_0_8px_rgba(255,183,0,0.6)]'}`} />
                                            <span className={`text-[10px] font-black uppercase tracking-tighter ${payment.status === 'Payé' ? 'text-emerald-500' : 'text-riot-gold'}`}>
                                                {payment.status}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="py-5 px-8 text-right">
                                        <button className="p-3 rounded-xl bg-white/0 hover:bg-white/5 text-slate-500 hover:text-riot-teal transition-all duration-300 hover:scale-110" title="Télécharger PDF">
                                            <FileText size={20} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PaymentManagement;
