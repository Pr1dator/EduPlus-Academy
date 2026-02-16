import { useState, useRef, useEffect } from 'react';
import {
    Search,
    Filter,
    Edit2,
    Trash2,
    ShieldCheck,
    ShieldAlert,
    UserPlus,
    ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const initialUsers = [
    { id: 1, name: 'Alex Smith', email: 'alex@student.com', role: 'STUDENT', status: 'Actif', date: '2024-01-15' },
    { id: 2, name: 'Jean Dupont', email: 'jean.dupont@eduplus.com', role: 'TRAINER', status: 'Actif', date: '2023-11-20' },
    { id: 3, name: 'Admin One', email: 'admin@eduplus.com', role: 'ADMIN', status: 'Actif', date: '2023-01-01' },
    { id: 4, name: 'Marie Curie', email: 'marie@student.com', role: 'STUDENT', status: 'Inactif', date: '2024-02-10' },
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
                className="flex items-center justify-between w-full min-w-[180px] bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white/70 hover:bg-white/10 transition-all"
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
                        className="absolute z-[100] mt-2 w-full bg-riot-obsidian border border-white/10 rounded-xl shadow-2xl overflow-hidden"
                    >
                        <div className="p-1">
                            {options.map((opt) => (
                                <button
                                    key={opt.value}
                                    onClick={() => {
                                        onChange(opt.value);
                                        setIsOpen(false);
                                    }}
                                    className={`w-full text-left px-3 py-2.5 text-sm rounded-lg transition-colors hover:bg-white/5 ${value === opt.value ? 'text-riot-teal bg-riot-teal/10' : 'text-slate-400 hover:text-white'}`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const UserManagement = () => {
    const [users] = useState(initialUsers);
    const [selectedRole, setSelectedRole] = useState("");
    const [searchQuery, setSearchQuery] = useState("");

    const roleOptions = [
        { value: "", label: "Tous les Rôles" },
        { value: "STUDENT", label: "Étudiants" },
        { value: "TRAINER", label: "Formateurs" },
        { value: "ADMIN", label: "Administrateurs" },
    ];

    const filteredUsers = users.filter(user => {
        const matchesRole = !selectedRole || user.role === selectedRole;
        const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.email.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesRole && matchesSearch;
    });

    return (
        <div className="space-y-8 pb-12">
            {/* Header Actions */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h2 className="text-4xl font-black text-white mb-2">Gestion des Utilisateurs 👥</h2>
                    <p className="text-slate-400 font-medium">Administrez les comptes, gérez les rôles et contrôlez les accès.</p>
                </div>

                <motion.button
                    whileHover={{
                        backgroundColor: "#4338ca",
                        boxShadow: "0 0 40px rgba(79, 70, 229, 0.4)",
                    }}
                    whileTap={{ scale: 0.98 }}
                    className="group relative flex items-center justify-center space-x-4 bg-[#4f46e5] text-white font-black py-5 px-10 rounded-2xl transition-all duration-500 overflow-hidden border border-white/10 shadow-lg shadow-black/20"
                >
                    {/* Subtle Internal Glow */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

                    {/* Sophisticated Shimmer */}
                    <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-[1500ms] bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-[-20deg] pointer-events-none" />

                    <UserPlus size={24} className="relative z-10 text-white group-hover:scale-110 transition-transform duration-500" />
                    <span className="relative z-10 uppercase tracking-[0.2em] text-xs font-black text-white">Ajouter un utilisateur</span>
                </motion.button>
            </div>

            {/* Filters Section */}
            <div className="bg-white/5 border border-white/10 rounded-[2rem] p-6">
                <div className="flex flex-col lg:flex-row gap-4 items-center">
                    <div className="relative flex-1 w-full group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-riot-teal transition-colors" size={18} />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Rechercher par nom, email..."
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-white/30 transition-all placeholder:text-white/20"
                        />
                    </div>
                    <div className="flex items-center gap-4 w-full lg:w-auto">
                        <Dropdown
                            options={roleOptions}
                            value={selectedRole}
                            onChange={setSelectedRole}
                            placeholder="Filtrer par rôle"
                        />
                        <button className="flex items-center space-x-2 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white/70 hover:bg-white/10 transition-all whitespace-nowrap">
                            <Filter size={18} />
                            <span>Plus de filtres</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Table Container */}
            <div className="bg-white/5 border border-white/10 rounded-[2rem] overflow-hidden">
                <div className="overflow-x-auto overflow-visible">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/5">
                                <th className="py-6 px-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Utilisateur</th>
                                <th className="py-6 px-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Rôle / Statut</th>
                                <th className="py-6 px-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Date Inscription</th>
                                <th className="py-6 px-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredUsers.map((user) => (
                                <tr key={user.id} className="group hover:bg-white/[0.02] transition-colors">
                                    <td className="py-5 px-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-riot-teal/20 to-riot-blue/20 flex items-center justify-center border border-white/5 group-hover:scale-110 transition-transform shadow-lg shadow-black/20">
                                                <span className="text-riot-teal font-black text-lg">{user.name.split(' ').map(n => n[0]).join('')}</span>
                                            </div>
                                            <div>
                                                <p className="font-bold text-white text-lg group-hover:text-riot-teal transition-colors tracking-tight">{user.name}</p>
                                                <p className="text-[10px] text-white/30 uppercase tracking-[0.1em] mt-0.5">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-5 px-6">
                                        <div className="space-y-2">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${user.role === 'ADMIN' ? 'border-riot-gold/20 text-riot-gold bg-riot-gold/5' :
                                                user.role === 'TRAINER' ? 'border-riot-teal/20 text-riot-teal bg-riot-teal/5' :
                                                    'border-riot-blue/20 text-riot-blue bg-riot-blue/5'
                                                }`}>
                                                {user.role}
                                            </span>
                                            <div className="flex items-center">
                                                <div className={`w-1.5 h-1.5 rounded-full mr-2 ${user.status === 'Actif' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]' : 'bg-riot-red shadow-[0_0_8px_rgba(239,68,68,0.6)]'}`} />
                                                <span className="text-[10px] font-bold text-white/50 uppercase tracking-tighter">{user.status}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-5 px-6">
                                        <span className="text-xs font-black text-white/30 tracking-widest">{user.date}</span>
                                    </td>
                                    <td className="py-5 px-6 text-right">
                                        <div className="flex items-center justify-end gap-2 text-glow-yellow">
                                            {[
                                                { icon: Edit2, color: 'hover:text-riot-teal', label: 'Modifier' },
                                                { icon: user.status === 'Actif' ? ShieldCheck : ShieldAlert, color: user.status === 'Actif' ? 'hover:text-emerald-500' : 'hover:text-riot-red', label: 'Statut' },
                                                { icon: Trash2, color: 'hover:text-riot-red', label: 'Supprimer' }
                                            ].map((btn, idx) => (
                                                <button
                                                    key={idx}
                                                    className={`p-2.5 rounded-xl bg-white/0 hover:bg-white/5 text-slate-500 transition-all duration-300 ${btn.color} hover:scale-110`}
                                                    title={btn.label}
                                                >
                                                    <btn.icon size={18} />
                                                </button>
                                            ))}
                                        </div>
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

export default UserManagement;
