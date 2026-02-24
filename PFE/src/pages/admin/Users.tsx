import { useState, useRef, useEffect } from 'react';
import {
    Search,
    Filter,
    Edit2,
    Trash2,
    ShieldCheck,
    ShieldAlert,
    UserPlus,
    ChevronDown,
    X,
    Mail,
    User,
    Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { adminService } from '../../services/adminService';

// --- Sub-components ---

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
                className="flex items-center justify-between w-full min-w-[180px] bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white/70 hover:bg-white/10 transition-all font-bold"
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
                                    className={`w-full text-left px-3 py-2.5 text-sm rounded-lg transition-colors hover:bg-white/5 font-bold ${value === opt.value ? 'text-riot-teal bg-riot-teal/10' : 'text-slate-400 hover:text-white'}`}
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

const AddUserModal = ({ onClose, onAdd, initialData }: { onClose: () => void, onAdd: (user: any) => void, initialData?: any }) => {
    const [formData, setFormData] = useState(initialData || {
        fullName: '',
        email: '',
        role: 'STUDENT',
        password: ''
    });

    const isEditing = !!initialData;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onAdd(formData);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-lg bg-riot-obsidian border border-white/10 rounded-[2.5rem] p-8 shadow-2xl overflow-hidden"
            >
                {/* Decoration */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-logo-yellow/10 blur-3xl rounded-full -mr-16 -mt-16" />

                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h3 className="text-2xl font-black text-white tracking-tight">{isEditing ? 'Modifier Utilisateur ✏️' : 'Nouvel Utilisateur ✨'}</h3>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">{isEditing ? 'Mettre à jour les informations' : 'Élargissez votre communauté'}</p>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                        <div className="relative group">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-logo-yellow transition-colors" size={18} />
                            <input
                                required
                                type="text"
                                placeholder="Nom complet"
                                value={formData.fullName}
                                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-white/30 transition-all font-bold"
                            />
                        </div>

                        <div className="relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-logo-yellow transition-colors" size={18} />
                            <input
                                required
                                type="email"
                                placeholder="Adresse e-mail"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-white/30 transition-all font-bold"
                            />
                        </div>

                        {!isEditing && (
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-logo-yellow transition-colors" size={18} />
                                <input
                                    required
                                    type="password"
                                    placeholder="Mot de passe temporaire"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-white/30 transition-all font-bold"
                                />
                            </div>
                        )}

                        <div className="grid grid-cols-3 gap-3">
                            {['STUDENT', 'TRAINER', 'ADMIN'].map((role) => (
                                <button
                                    key={role}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, role })}
                                    className={`py-3 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all ${formData.role === role
                                        ? 'bg-logo-yellow/10 border-logo-yellow text-logo-yellow shadow-[0_0_20px_rgba(255,183,0,0.2)]'
                                        : 'bg-white/5 border-white/10 text-slate-500 hover:bg-white/8'
                                        }`}
                                >
                                    {role}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="pt-4 flex gap-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-4 px-6 rounded-2xl bg-white/5 text-white/70 font-black uppercase tracking-widest text-[10px] hover:bg-white/10 transition-all border border-white/10"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            className="flex-1 py-4 px-6 rounded-2xl bg-logo-yellow text-black font-black uppercase tracking-widest text-[10px] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-logo-yellow/20"
                        >
                            {isEditing ? 'Sauvegarder' : 'Créer le compte'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

// --- Main Component ---

const UserManagement = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedRole, setSelectedRole] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<any>(null);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await adminService.getUsers();
            setUsers(response.data);
        } catch (error) {
            console.error('Failed to fetch users:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleDeleteUser = async (id: number) => {
        if (window.confirm('Voulez-vous vraiment supprimer cet utilisateur ?')) {
            try {
                await adminService.deleteUser(id);
                setUsers(users.filter(u => u.id !== id));
            } catch (error) {
                alert('Erreur lors de la suppression');
            }
        }
    };

    const handleToggleStatus = async (user: any) => {
        try {
            const newStatus = !user.isVerified;
            await adminService.updateUser(user.id, { isVerified: newStatus });
            setUsers(users.map(u => u.id === user.id ? { ...u, isVerified: newStatus } : u));
        } catch (error) {
            alert('Erreur lors de la mise à jour du statut');
        }
    };

    const handleUpdateUser = async (updatedData: any) => {
        try {
            const response = await adminService.updateUser(editingUser.id, updatedData);
            setUsers(users.map(u => u.id === editingUser.id ? { ...u, ...response.data } : u));
            setEditingUser(null);
        } catch (error) {
            alert('Erreur lors de la mise à jour');
        }
    };

    const roleOptions = [
        { value: "", label: "Tous les Rôles" },
        { value: "STUDENT", label: "Étudiants" },
        { value: "TRAINER", label: "Formateurs" },
        { value: "ADMIN", label: "Administrateurs" },
    ];

    const filteredUsers = users.filter(user => {
        const matchesRole = !selectedRole || user.role === selectedRole;
        const matchesSearch = user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.email.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesRole && matchesSearch;
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="w-12 h-12 border-4 border-riot-teal border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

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
                        backgroundColor: "#ffb700",
                        boxShadow: "0 0 40px rgba(255, 183, 0, 0.4)",
                    }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setIsAddModalOpen(true)}
                    className="group relative flex items-center justify-center gap-4 bg-logo-yellow text-black font-black py-5 px-10 rounded-2xl transition-all duration-500 overflow-hidden border border-white/10 shadow-lg shadow-black/20"
                >
                    <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                    <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-[1500ms] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg] pointer-events-none" />
                    <UserPlus size={20} className="relative z-10 text-black group-hover:scale-110 transition-transform duration-500" />
                    <span className="relative z-10 uppercase tracking-[0.2em] text-xs font-black text-black">Ajouter un utilisateur</span>
                </motion.button>
            </div>

            <AnimatePresence>
                {(isAddModalOpen || editingUser) && (
                    <AddUserModal
                        initialData={editingUser}
                        onClose={() => {
                            setIsAddModalOpen(false);
                            setEditingUser(null);
                        }}
                        onAdd={(newData) => {
                            if (editingUser) {
                                handleUpdateUser(newData);
                            } else {
                                // For now, we don't have direct create but could call a custom endpoint
                                alert('Fonctionnalité en cours de déploiement: utilisez le formulaire public pour l\'instant.');
                                setIsAddModalOpen(false);
                            }
                        }}
                    />
                )}
            </AnimatePresence>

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
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-white/30 transition-all placeholder:text-white/20 font-bold"
                        />
                    </div>
                    <div className="flex items-center gap-4 w-full lg:w-auto">
                        <Dropdown
                            options={roleOptions}
                            value={selectedRole}
                            onChange={setSelectedRole}
                            placeholder="Filtrer par rôle"
                        />
                        <button className="flex items-center space-x-2 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white/70 hover:bg-white/10 transition-all whitespace-nowrap font-bold">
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
                                                <span className="text-riot-teal font-black text-lg">{user.fullName.split(' ').map((n: string) => n[0]).join('')}</span>
                                            </div>
                                            <div>
                                                <p className="font-bold text-white text-lg group-hover:text-riot-teal transition-colors tracking-tight">{user.fullName}</p>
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
                                                <div className={`w-1.5 h-1.5 rounded-full mr-2 ${user.isVerified ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]' : 'bg-riot-red shadow-[0_0_8px_rgba(239,68,68,0.6)]'}`} />
                                                <span className="text-[10px] font-bold text-white/50 uppercase tracking-tighter">{user.isVerified ? 'Vérifié' : 'Non Vérifié'}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-5 px-6">
                                        <span className="text-xs font-black text-white/30 tracking-widest">{new Date(user.createdAt).toLocaleDateString()}</span>
                                    </td>
                                    <td className="py-5 px-6 text-right">
                                        <div className="flex items-center justify-end gap-2 text-glow-yellow">
                                            {[
                                                { icon: Edit2, color: 'hover:text-riot-teal', label: 'Modifier', action: () => setEditingUser(user) },
                                                { icon: user.isVerified ? ShieldCheck : ShieldAlert, color: user.isVerified ? 'hover:text-emerald-500' : 'hover:text-riot-red', label: 'Statut', action: () => handleToggleStatus(user) },
                                                { icon: Trash2, color: 'hover:text-riot-red', label: 'Supprimer', action: () => handleDeleteUser(user.id) }
                                            ].map((btn, idx) => (
                                                <button
                                                    key={idx}
                                                    onClick={btn.action}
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
