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
import { adminService } from '../../../services/adminService';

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

const AddUserModal = ({ onClose, onAdd, initialData, levels, packs }: { onClose: () => void, onAdd: (user: any) => void, initialData?: any, levels: any[], packs: any[] }) => {
    const [formData, setFormData] = useState(initialData || {
        fullName: '',
        email: '',
        role: 'STUDENT',
        password: '',
        isVerified: false,
        groupIds: [],
        specializations: []
    });

    const isEditing = !!initialData;

    useEffect(() => {
        if (initialData) {
            setFormData({
                ...initialData,
                groupIds: initialData.groups?.map((g: any) => g.id) || [],
                specializations: initialData.specializations?.map((s: any) => ({
                    type: s.language ? 'LANGUAGE' : 'SUBJECT',
                    subject: s.subject,
                    language: s.language,
                    languageLevel: s.languageLevel,
                    groupIds: s.groups?.map((g: any) => g.id) || []
                })) || []
            });
        }
    }, [initialData]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onAdd(formData);
    };

    const addSpecialization = () => {
        setFormData({
            ...formData,
            specializations: [...formData.specializations, { type: 'SUBJECT', subject: '', groupIds: [] }]
        });
    };

    const removeSpecialization = (index: number) => {
        const newSpecs = [...formData.specializations];
        newSpecs.splice(index, 1);
        setFormData({ ...formData, specializations: newSpecs });
    };

    const updateSpec = (index: number, field: string, value: any) => {
        const newSpecs = [...formData.specializations];
        newSpecs[index] = { ...newSpecs[index], [field]: value };

        // Clear irrelevant fields when switching type
        if (field === 'type') {
            if (value === 'SUBJECT') {
                newSpecs[index].language = null;
                newSpecs[index].languageLevel = null;
            } else {
                newSpecs[index].subject = null;
                newSpecs[index].groupIds = [];
            }
        }

        setFormData({ ...formData, specializations: newSpecs });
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
                className="relative w-full max-w-2xl bg-riot-obsidian border border-white/10 rounded-[2.5rem] p-10 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
                <div className="flex items-center justify-between mb-10">
                    <div>
                        <h3 className="text-3xl font-black text-white tracking-tight">{isEditing ? 'Modifier Utilisateur ✏️' : 'Nouvel Utilisateur ✨'}</h3>
                        <p className="text-slate-500 text-sm font-bold uppercase tracking-widest mt-2">{isEditing ? 'Mettre à jour les paramètres avancés' : 'Élargissez votre communauté'}</p>
                    </div>
                    <button onClick={onClose} className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-400 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="relative group">
                            <User className="absolute left-5 top-1/2 -translate-y-1/2 text-white/30" size={20} />
                            <input
                                required
                                type="text"
                                placeholder="Nom complet"
                                value={formData.fullName}
                                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-14 pr-6 text-base text-white focus:outline-none focus:border-white/30 transition-all font-bold placeholder:text-white/20"
                            />
                        </div>

                        <div className="relative group">
                            <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-white/30" size={20} />
                            <input
                                required
                                type="email"
                                placeholder="Adresse e-mail"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-14 pr-6 text-base text-white focus:outline-none focus:border-white/30 transition-all font-bold placeholder:text-white/20"
                            />
                        </div>
                    </div>

                    {!isEditing && (
                        <div className="relative group">
                            <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-white/30" size={20} />
                            <input
                                required
                                type="password"
                                placeholder="Mot de passe temporaire"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-14 pr-6 text-base text-white focus:outline-none focus:border-white/30 transition-all font-bold placeholder:text-white/20"
                            />
                        </div>
                    )}

                    <div className="flex flex-col md:flex-row items-center justify-between p-6 bg-white/5 rounded-[2rem] border border-white/10 gap-6">
                        <div className="flex items-center gap-3">
                            {['STUDENT', 'TRAINER', 'ADMIN'].map((role) => (
                                <button
                                    key={role}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, role })}
                                    className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-[0.2em] transition-all ${formData.role === role ? 'bg-logo-yellow text-black' : 'text-slate-500 bg-white/5 hover:bg-white/10'}`}
                                >
                                    {role === 'STUDENT' ? 'Étudiant' : role === 'TRAINER' ? 'Formateur' : 'Admin'}
                                </button>
                            ))}
                        </div>
                        <label className="flex items-center gap-3 cursor-pointer group">
                            <span className="text-xs font-black uppercase tracking-widest text-slate-500 group-hover:text-white transition-colors">Vérifié</span>
                            <div className="relative">
                                <input
                                    type="checkbox"
                                    checked={formData.isVerified}
                                    onChange={(e) => setFormData({ ...formData, isVerified: e.target.checked })}
                                    className="sr-only peer"
                                />
                                <div className="w-12 h-6 bg-white/10 peer-checked:bg-emerald-500/20 rounded-full border border-white/10 transition-all" />
                                <div className="absolute left-1 top-1 w-4 h-4 bg-white/30 peer-checked:bg-emerald-500 peer-checked:left-7 rounded-full transition-all" />
                            </div>
                        </label>
                    </div>

                    {/* Advanced Section for Trainers */}
                    {formData.role === 'TRAINER' && (
                        <div className="space-y-6 pt-6 border-t border-white/5">
                            <div className="flex items-center justify-between">
                                <h4 className="text-lg font-black text-riot-teal uppercase tracking-widest">Compétences & Matières 📚</h4>
                                <button
                                    type="button"
                                    onClick={addSpecialization}
                                    className="px-6 py-3 rounded-xl bg-riot-teal text-black text-xs font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg shadow-riot-teal/20"
                                >
                                    Ajouter
                                </button>
                            </div>

                            <div className="space-y-6">
                                {formData.specializations.map((spec: any, idx: number) => (
                                    <div key={idx} className="p-8 bg-white/5 rounded-[2.5rem] border border-white/10 relative space-y-6">
                                        <button
                                            type="button"
                                            onClick={() => removeSpecialization(idx)}
                                            className="absolute top-4 right-4 text-riot-red/50 hover:text-riot-red p-2 hover:bg-riot-red/10 rounded-xl transition-all"
                                        >
                                            <Trash2 size={20} />
                                        </button>

                                        {/* Type Choice */}
                                        <div className="flex gap-4">
                                            {['SUBJECT', 'LANGUAGE'].map((type) => (
                                                <button
                                                    key={type}
                                                    type="button"
                                                    onClick={() => updateSpec(idx, 'type', type)}
                                                    className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${spec.type === type
                                                        ? 'bg-white/10 border-white/30 text-white'
                                                        : 'bg-transparent border-white/5 text-slate-500 hover:border-white/10'}`}
                                                >
                                                    {type === 'SUBJECT' ? 'Matière Académique' : 'Langue Étrangère'}
                                                </button>
                                            ))}
                                        </div>

                                        {spec.type === 'SUBJECT' ? (
                                            <div className="space-y-6">
                                                <div className="space-y-3">
                                                    <p className="text-xs font-black text-white/30 uppercase tracking-widest">1. Choisir le(s) groupe(s)</p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {levels.map(level => (
                                                            level.groups.map((group: any) => (
                                                                <button
                                                                    key={group.id}
                                                                    type="button"
                                                                    onClick={() => {
                                                                        const currentGroups = spec.groupIds || [];
                                                                        const isSelected = currentGroups.includes(group.id);
                                                                        const newGroups = isSelected
                                                                            ? currentGroups.filter((id: number) => id !== group.id)
                                                                            : [...currentGroups, group.id];
                                                                        updateSpec(idx, 'groupIds', newGroups);
                                                                    }}
                                                                    className={`px-4 py-2 rounded-xl text-[10px] font-bold border transition-all ${spec.groupIds?.includes(group.id)
                                                                        ? 'bg-riot-teal border-riot-teal text-black shadow-lg shadow-riot-teal/20'
                                                                        : 'bg-white/5 border-white/10 text-slate-500 hover:border-white/30'
                                                                        }`}
                                                                >
                                                                    {level.name} - {group.name}
                                                                </button>
                                                            ))
                                                        ))}
                                                    </div>
                                                </div>

                                                {spec.groupIds && spec.groupIds.length > 0 && (
                                                    <div className="space-y-3 p-6 bg-white/5 rounded-2xl border border-white/10">
                                                        <p className="text-xs font-black text-riot-teal uppercase tracking-widest">2. Sélectionner la matière</p>
                                                        <div className="flex flex-wrap gap-3">
                                                            {(() => {
                                                                const firstGroupId = spec.groupIds[0];
                                                                let category = "";
                                                                levels.forEach(l => l.groups.forEach((g: any) => {
                                                                    if (g.id === firstGroupId) category = l.category;
                                                                }));

                                                                const filteredPacks = packs.filter(p => p.category === category);

                                                                if (filteredPacks.length === 0) return <p className="text-xs text-white/20 italic">Aucune matière trouvée pour ce niveau.</p>;

                                                                return filteredPacks.map(pack => (
                                                                    <button
                                                                        key={pack.id}
                                                                        type="button"
                                                                        onClick={() => updateSpec(idx, 'subject', pack.name)}
                                                                        className={`px-5 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-widest border transition-all ${spec.subject === pack.name
                                                                            ? 'bg-logo-yellow border-logo-yellow text-black'
                                                                            : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:border-white/30'
                                                                            }`}
                                                                    >
                                                                        {pack.name}
                                                                    </button>
                                                                ));
                                                            })()}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="space-y-3">
                                                    <p className="text-xs font-black text-white/30 uppercase tracking-widest">1. Choisir la Langue</p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {packs.filter(p => p.category === 'Language').map(lang => (
                                                            <button
                                                                key={lang.id}
                                                                type="button"
                                                                onClick={() => updateSpec(idx, 'language', lang.name.replace('Pack ', ''))}
                                                                className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${spec.language === lang.name.replace('Pack ', '')
                                                                    ? 'bg-logo-yellow border-logo-yellow text-black'
                                                                    : 'bg-white/5 border-white/10 text-slate-500 hover:text-white hover:border-white/30'
                                                                    }`}
                                                            >
                                                                {lang.name.replace('Pack ', '')}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="space-y-3">
                                                    <p className="text-xs font-black text-white/30 uppercase tracking-widest">2. Niveau Maîtrisé</p>
                                                    <select
                                                        value={spec.languageLevel || ''}
                                                        onChange={(e) => updateSpec(idx, 'languageLevel', e.target.value)}
                                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3.5 text-sm text-white focus:outline-none focus:border-white/30 font-bold"
                                                    >
                                                        <option value="" className="bg-riot-obsidian">Tous les niveaux</option>
                                                        <option value="BEGINNER" className="bg-riot-obsidian text-slate-400 font-bold">Débutant (A1-A2)</option>
                                                        <option value="INTERMEDIATE" className="bg-riot-obsidian text-slate-400 font-bold">Intermédiaire (B1-B2)</option>
                                                        <option value="ADVANCED" className="bg-riot-obsidian text-slate-400 font-bold">Avancé (C1-C2)</option>
                                                    </select>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Advanced Section for Students */}
                    {formData.role === 'STUDENT' && (
                        <div className="space-y-6 pt-6 border-t border-white/5">
                            <h4 className="text-lg font-black text-riot-blue uppercase tracking-widest">Affectation aux Groupes Académiques 🎓</h4>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                {levels.map(level => (
                                    level.groups.map((group: any) => (
                                        <button
                                            key={group.id}
                                            type="button"
                                            onClick={() => {
                                                const currentGroups = formData.groupIds || [];
                                                const newGroups = currentGroups.includes(group.id)
                                                    ? currentGroups.filter((id: number) => id !== group.id)
                                                    : [...currentGroups, group.id];
                                                setFormData({ ...formData, groupIds: newGroups });
                                            }}
                                            className={`px-4 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all text-center leading-tight ${formData.groupIds?.includes(group.id)
                                                ? 'bg-riot-blue border-riot-blue text-white shadow-lg shadow-riot-blue/20'
                                                : 'bg-white/5 border-white/10 text-slate-500 hover:bg-white/8'
                                                }`}
                                        >
                                            <div className="text-[8px] opacity-50 mb-1">{level.name}</div>
                                            {group.name}
                                        </button>
                                    ))
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="pt-10 flex gap-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-5 px-8 rounded-2xl bg-white/5 text-white/50 font-black uppercase tracking-widest text-xs hover:bg-white/10 transition-all border border-white/10"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            className="flex-1 py-5 px-8 rounded-2xl bg-logo-yellow text-black font-black uppercase tracking-widest text-xs hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-logo-yellow/20"
                        >
                            {isEditing ? 'Enregistrer les modifications' : 'Créer l\'utilisateur'}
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
    const [levels, setLevels] = useState<any[]>([]);
    const [packs, setPacks] = useState<any[]>([]);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await adminService.getUsers();
            const levelsRes = await adminService.getClasses();
            const packsRes = await adminService.getPacks();
            setUsers(response.data);
            setLevels(levelsRes.data);
            setPacks(packsRes.data);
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
            const response = await adminService.advancedUpdateUser(editingUser.id, updatedData);
            setUsers(users.map(u => u.id === editingUser.id ? { ...u, ...response.data } : u));
            setEditingUser(null);
        } catch (error) {
            alert('Erreur lors de la mise à jour avancée');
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
                        levels={levels}
                        packs={packs}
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
                                <th className="py-6 px-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Abonnements</th>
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

                                                {user.phone && (
                                                    <p className="text-[10px] text-white/20 font-medium mt-0.5 flex items-center gap-1">
                                                        <span className="opacity-50 text-[8px]">📞</span> {user.phone}
                                                    </p>
                                                )}

                                                {user.role === 'STUDENT' && user.groups && user.groups.length > 0 && (
                                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                                        {Array.from(new Set(user.groups.map((g: any) => g.level.name))).map((levelName: any, lIdx: number) => (
                                                            <div key={lIdx} className="flex items-center gap-1.5 px-2 py-0.5 bg-riot-blue/10 border border-riot-blue/20 rounded-md">
                                                                <span className="text-[9px] font-black uppercase tracking-tighter text-riot-blue">
                                                                    {levelName}
                                                                </span>
                                                                <div className="flex gap-1 border-l border-white/10 pl-1.5">
                                                                    {user.groups
                                                                        .filter((g: any) => g.level.name === levelName)
                                                                        .map((g: any, gIdx: number) => (
                                                                            <span key={gIdx} className="text-[8px] font-bold text-white/40">
                                                                                {g.name}
                                                                            </span>
                                                                        ))}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {user.role === 'TRAINER' && user.specializations && user.specializations.length > 0 && (
                                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                                        {user.specializations.map((spec: any, sIdx: number) => (
                                                            <div key={sIdx} className="flex flex-col gap-1 p-2 bg-white/5 border border-white/10 rounded-xl">
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-[10px] font-black uppercase tracking-tighter text-riot-teal">
                                                                        {spec.subject || spec.language}
                                                                    </span>
                                                                    {spec.languageLevel && (
                                                                        <span className="text-[9px] font-bold text-white/30 px-1.5 py-0.5 bg-white/5 rounded-md border border-white/5">
                                                                            {spec.languageLevel === 'BEGINNER' ? 'A1-A2' :
                                                                                spec.languageLevel === 'INTERMEDIATE' ? 'B1-B2' : 'C1-C2'}
                                                                        </span>
                                                                    )}
                                                                </div>

                                                                {spec.groups && spec.groups.length > 0 && (
                                                                    <div className="flex flex-wrap gap-1.5 mt-0.5">
                                                                        {Array.from(new Set(spec.groups.map((g: any) => g.level.name))).map((levelName: any, lIdx: number) => (
                                                                            <span key={lIdx} className="text-[8px] font-bold text-white/40 flex items-center gap-1">
                                                                                <span className="text-white/20">•</span>
                                                                                <span className="text-white/60">{levelName}</span>
                                                                                <span className="opacity-50">
                                                                                    ({spec.groups
                                                                                        .filter((g: any) => g.level.name === levelName)
                                                                                        .map((g: any) => g.name)
                                                                                        .join(', ')})
                                                                                </span>
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    {/* Abonnements Column */}
                                    <td className="py-5 px-6">
                                        {user.role === 'STUDENT' && user.subscriptions && user.subscriptions.length > 0 ? (
                                            <div className="space-y-2 max-w-[260px]">
                                                {user.studentGoal && (
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest border ${user.studentGoal === 'LANGUAGES' ? 'border-amber-500/20 text-amber-400 bg-amber-500/5' :
                                                            user.studentGoal === 'BOTH' ? 'border-purple-500/20 text-purple-400 bg-purple-500/5' :
                                                                'border-indigo-500/20 text-indigo-400 bg-indigo-500/5'
                                                        }`}>
                                                        {user.studentGoal === 'LANGUAGES' ? '\ud83c\udf0d Langues' : user.studentGoal === 'BOTH' ? '\ud83c\udf93\ud83c\udf0d Mixte' : '\ud83c\udf93 Acad\u00e9mique'}
                                                    </span>
                                                )}
                                                {user.subscriptions.map((sub: any) => (
                                                    <div key={sub.id} className="flex items-center gap-2 flex-wrap">
                                                        <span className="text-[10px] font-bold text-white/70 truncate max-w-[100px]">{sub.pack?.name || 'Pack'}</span>
                                                        <span className={`text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${sub.type === 'INDIVIDUAL'
                                                                ? 'border-purple-500/30 text-purple-400 bg-purple-500/10'
                                                                : 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'
                                                            }`}>
                                                            {sub.type === 'INDIVIDUAL' ? 'Individuel' : 'Groupe'}
                                                        </span>
                                                        <span className={`text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${sub.status === 'ACTIVE' ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10' :
                                                                sub.status === 'PAID' ? 'border-blue-500/30 text-blue-400 bg-blue-500/10' :
                                                                    'border-amber-500/30 text-amber-400 bg-amber-500/10'
                                                            }`}>
                                                            {sub.status}
                                                        </span>
                                                        <span className="text-[9px] font-bold text-white/30">{sub.price} DT</span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <span className="text-[10px] text-white/20 italic">-</span>
                                        )}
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
                                                {
                                                    icon: ShieldCheck,
                                                    color: 'text-emerald-500 hover:scale-125',
                                                    label: 'Accepter Profile',
                                                    show: user.role === 'STUDENT' && !user.isVerified,
                                                    action: () => handleToggleStatus(user)
                                                },
                                                { icon: Edit2, color: 'hover:text-riot-teal', label: 'Modifier', show: true, action: () => setEditingUser(user) },
                                                { icon: user.isVerified ? ShieldCheck : ShieldAlert, color: user.isVerified ? 'hover:text-emerald-500' : 'hover:text-riot-red', show: user.role !== 'STUDENT' || user.isVerified, label: 'Statut', action: () => handleToggleStatus(user) },
                                                { icon: Trash2, color: 'hover:text-riot-red', label: 'Supprimer', show: true, action: () => handleDeleteUser(user.id) }
                                            ].filter(b => b.show).map((btn, idx) => (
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
