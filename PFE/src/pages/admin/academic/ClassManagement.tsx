import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    ChevronRight,
    Loader2,
    GraduationCap,
    Globe,
    Users,
    Search,
    X,
    UserPlus,
    UserMinus,
    Trash2,
    Package,
    Filter,
    ChevronDown,
    BookOpen
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../../lib/api';
import { isLanguageCategory } from '../../../lib/utils';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────
interface GroupData {
    id: number;
    name: string;
    capacity: number;
    currentCount: number;
    _count?: { students: number };
    pack?: { id: number; name: string } | null;
    students: any[];
    specializations: any[];
}

interface LevelData {
    id: number;
    name: string;
    category: string;
    order: number;
    groups: GroupData[];
    _count?: { courses: number };
}

const categoryIcons: Record<string, any> = {
    'ALL': Filter,
    'PRIMARY': BookOpen,
    'COLLÈGE': GraduationCap,
    'SECOND': GraduationCap,
    'Language': Globe,
};

const categoryLabels: Record<string, string> = {
    'ALL': 'Tout',
    'PRIMARY': 'Primaire',
    'COLLÈGE': 'Collège',
    'SECOND': 'Secondaire',
    'Language': 'Langues',
};

// ──────────────────────────────────────────────
// Student Detail Modal
// ──────────────────────────────────────────────

const StudentDetailModal = ({
    level,
    onClose,
    onRefresh,
    onAddGroup,
    onDeleteGroup
}: {
    level: LevelData;
    onClose: () => void;
    onRefresh: () => void;
    onAddGroup: () => void;
    onDeleteGroup: (groupId: number) => void;
}) => {
    const [levelDetail, setLevelDetail] = useState<any>(null);
    const [allStudents, setAllStudents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showUnassigned, setShowUnassigned] = useState(false);
    const [actionLoading, setActionLoading] = useState<number | null>(null);

    const refreshData = async () => {
        try {
            const [levelRes, usersRes] = await Promise.all([
                api.get(`/classes/${level.id}`),
                api.get('/users')
            ]);
            setLevelDetail(levelRes.data.data);
            setAllStudents((usersRes.data.data || []).filter((u: any) => u.role === 'STUDENT'));
            onRefresh();
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        const init = async () => {
            setLoading(true);
            await refreshData();
            setLoading(false);
        };
        init();
    }, [level]); // Refresh when the level object changes (e.g. groups added/removed)

    const handleAssignStudent = async (studentId: number, groupId: number) => {
        try {
            setActionLoading(studentId);
            // Get current groups and add the new one
            const student = allStudents.find(s => s.id === studentId);
            const currentGroupIds = student?.groups?.map((g: any) => g.id) || [];
            await api.patch(`/admin/users/${studentId}/advanced`, {
                groupIds: [...currentGroupIds, groupId]
            });
            await refreshData();
        } catch (e) {
            console.error(e);
        } finally {
            setActionLoading(null);
        }
    };

    const handleRemoveFromGroup = async (studentId: number, groupId: number) => {
        try {
            setActionLoading(studentId);
            const student = allStudents.find(s => s.id === studentId);
            const currentGroupIds = (student?.groups?.map((g: any) => g.id) || []).filter((id: number) => id !== groupId);
            await api.patch(`/admin/users/${studentId}/advanced`, {
                groupIds: currentGroupIds
            });
            await refreshData();
        } catch (e) {
            console.error(e);
        } finally {
            setActionLoading(null);
        }
    };

    const handleRemoveFromAll = async (studentId: number) => {
        if (!window.confirm('Retirer cet étudiant de tous les groupes de ce niveau ?')) return;
        try {
            setActionLoading(studentId);
            const student = allStudents.find(s => s.id === studentId);
            // Keep groups that don't belong to this level
            const levelGroupIds = new Set(levelDetail?.groups?.map((g: any) => g.id) || []);
            const remainingGroupIds = (student?.groups?.map((g: any) => g.id) || []).filter((id: number) => !levelGroupIds.has(id));
            await api.patch(`/admin/users/${studentId}/advanced`, {
                groupIds: remainingGroupIds
            });
            await refreshData();
        } catch (e) {
            console.error(e);
        } finally {
            setActionLoading(null);
        }
    };

    // Students assigned to groups in this level
    const assignedStudentIds = new Set<number>();
    levelDetail?.groups?.forEach((g: any) => {
        g.students?.forEach((s: any) => assignedStudentIds.add(s.id));
    });

    // Helper to determine if a level is a language level and extract parts
    const getLanguageLevelInfo = (lvlName: string) => {
        const parts = lvlName.split(' ');
        if (parts.length >= 2) {
            const lang = parts[0].toUpperCase(); // ANGLAIS, FRANÇAIS
            const level = parts[1]; // A1, A2...

            // Map to database language names
            const dbLangMap: Record<string, string> = {
                'ANGLAIS': 'ENGLISH',
                'FRANÇAIS': 'FRENCH',
                'ITALIEN': 'ITALIAN',
                'ALLEMAND': 'GERMAN',
                'ESPAGNOL': 'SPANISH'
            };


            if (dbLangMap[lang]) {
                return { language: dbLangMap[lang], level };
            }
        }
        return null;
    };

    const langInfo = getLanguageLevelInfo(level.name);

    // Unassigned students — filtered to only those who chose THIS level OR have THIS language placement
    const unassignedStudents = allStudents.filter(s => {
        if (assignedStudentIds.has(s.id)) return false;

        let matchesSearch = !search ||
            s.fullName?.toLowerCase().includes(search.toLowerCase()) ||
            s.email?.toLowerCase().includes(search.toLowerCase());

        if (!matchesSearch) return false;

        // For Academic levels: filter by selectedLevelId
        if (level.category !== 'Language') {
            return s.selectedLevelId === level.id;
        }

        // For Language levels: filter by placement test results
        if (langInfo) {
            const testResult = s.testResults?.find((tr: any) => tr.language === langInfo.language);
            // Show student if they were assigned THIS specific level (e.g. A1) in the placement test
            return testResult?.assignedLevel === langInfo.level;
        }

        return false;
    });


    // Helper to render subscription info
    const renderStudentInfo = (studentId: number, compact?: boolean) => {
        const student = allStudents.find(s => s.id === studentId);
        if (!student) return null;

        return (
            <div className={`flex flex-wrap items-center gap-1.5 ${compact ? 'mt-1' : 'mt-2'}`}>
                {/* Chosen Level */}
                {student.selectedLevel && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md border border-sky-500/30 text-sky-400 bg-sky-500/10">
                        📚 {student.selectedLevel.name}
                    </span>
                )}
                {/* Goal */}
                {student.studentGoal && (
                    (() => {
                        const hasLanguagePack = student.subscriptions?.some((s: any) => s.pack?.category === 'Language');
                        const isMixed = student.studentGoal === 'ACADEMIC' && hasLanguagePack;

                        return (
                            <span className={`text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${student.studentGoal === 'LANGUAGES'
                                ? 'border-amber-500/30 text-amber-400 bg-amber-500/10'
                                : isMixed
                                    ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'
                                    : 'border-indigo-500/30 text-indigo-400 bg-indigo-500/10'
                                }`}>
                                {student.studentGoal === 'LANGUAGES' ? '🌍 Formation Langues' :
                                    isMixed ? '🎓🌍 Mixte' : '🎓 Étudiant Académique'}
                            </span>
                        );
                    })()
                )}




                {/* Subscriptions */}
                {student.subscriptions?.map((sub: any) => {
                    // Find if this is a language pack and if there's a test result
                    let testLevel = '';
                    if (sub.pack?.category === 'Language') {
                        const langName = sub.pack.name.replace('Pack ', '').toUpperCase();
                        const dbLangMap: Record<string, string> = {
                            'ANGLAIS': 'ENGLISH',
                            'FRANÇAIS': 'FRENCH',
                            'ITALIEN': 'ITALIAN',
                            'ALLEMAND': 'GERMAN',
                            'ESPAGNOL': 'SPANISH'
                        };
                        const dbLang = dbLangMap[langName];
                        if (dbLang) {
                            const test = student.testResults?.find((tr: any) => tr.language === dbLang);
                            if (test) testLevel = test.assignedLevel;
                        }
                    }

                    return (
                        <span key={sub.id} className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${sub.type === 'INDIVIDUAL'
                            ? 'border-purple-500/30 text-purple-400 bg-purple-500/10'
                            : 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'
                            }`}>
                            {sub.pack?.name || 'Pack'}
                            {testLevel && <span className="ml-1 text-riot-gold font-black">[{testLevel}]</span>}
                            · {sub.type === 'INDIVIDUAL' ? 'Individuel' : 'Groupe'} · {sub.price} DT
                            {sub.status !== 'ACTIVE' && (
                                <span className={`ml-1 ${sub.status === 'PENDING' ? 'text-amber-400' : 'text-blue-400'}`}>
                                    ({sub.status === 'PENDING' ? 'En attente' : 'Payé'})
                                </span>
                            )}
                        </span>
                    );
                })}

                {(!student.subscriptions || student.subscriptions.length === 0) && (
                    <span className="text-xs text-heading/20 italic">Aucun abonnement</span>
                )}
            </div>
        );
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-overlay backdrop-blur-sm"
            />
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-5xl bg-card border border-divider rounded-[2.5rem] p-10 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h3 className="text-3xl font-black text-heading tracking-tight">{level.name}</h3>
                        <p className="text-subtle text-base font-bold uppercase tracking-widest mt-1">
                            {categoryLabels[level.category] || level.category} · {level.groups.length} groupe{level.groups.length !== 1 ? 's' : ''}
                            · {Array.from(assignedStudentIds).length} étudiant{Array.from(assignedStudentIds).length !== 1 ? 's' : ''}
                        </p>

                    </div>
                    <div className="flex items-center gap-3">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={(e) => { e.stopPropagation(); onAddGroup(); }}
                            className="p-3 rounded-2xl bg-logo-yellow/10 border border-logo-yellow/20 text-logo-yellow hover:bg-logo-yellow/20 transition-all flex items-center gap-2"
                            title="Ajouter un groupe à ce niveau"
                        >
                            <Plus size={20} />
                            <span className="text-xs font-black uppercase tracking-widest hidden sm:inline">Nouveau Groupe</span>
                        </motion.button>
                        <button onClick={onClose} className="p-3 rounded-2xl bg-card hover:bg-elevated text-body transition-colors">
                            <X size={24} />
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <Loader2 className="w-10 h-10 animate-spin text-riot-teal" />
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Groups with Students */}
                        {levelDetail?.groups?.map((group: any) => (
                            <div key={group.id} className="rounded-[2rem] bg-card border border-divider overflow-hidden">
                                {/* Group Header */}
                                <div className="flex items-center justify-between p-5 border-b border-divider-soft">
                                    <div className="flex items-center gap-3">
                                        <div className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest border ${(group.students?.length || group._count?.students || 0) >= group.capacity
                                            ? 'bg-red-500/10 border-red-500/20 text-red-400'
                                            : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                                            }`}>
                                            {group.name}{group.pack ? ` · ${group.pack.name}` : ''}
                                        </div>
                                        <span className="text-sm font-bold text-heading/40">
                                            {group.students?.length || group._count?.students || 0} / {group.capacity} étudiants
                                        </span>
                                        {/* Capacity bar mini */}
                                        <div className="w-20 h-1 bg-card rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full transition-all ${(group.students?.length || group._count?.students || 0) >= group.capacity ? 'bg-red-500' :
                                                    (group.students?.length || group._count?.students || 0) >= group.capacity * 0.7 ? 'bg-amber-500' :
                                                        'bg-emerald-500'
                                                    }`}
                                                style={{ width: `${Math.min(100, (((group.students?.length || group._count?.students || 0)) / group.capacity) * 100)}%` }}
                                            />
                                        </div>
                                    </div>
                                    {group.specializations?.length > 0 && (
                                        <div className="flex gap-1.5 flex-wrap">
                                            {group.specializations.map((spec: any) => (
                                                <span key={spec.id} className="text-xs font-bold px-2.5 py-1 rounded-lg bg-riot-teal/10 border border-riot-teal/20 text-riot-teal">
                                                    👨‍🏫 {spec.trainer?.fullName}
                                                </span>
                                            ))}
                                        </div>
                                    )}

                                    {/* Group Actions (Delete) */}
                                    <div className="flex items-center gap-2">
                                        {(group.students?.length || group._count?.students || 0) === 0 && (
                                            <button
                                                onClick={() => onDeleteGroup(group.id)}
                                                className="p-2 rounded-lg text-red-400/40 hover:text-red-400 hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/20"
                                                title="Supprimer ce groupe vide"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Student List */}
                                <div className="p-4">
                                    {group.students && group.students.length > 0 ? (
                                        <div className="space-y-2">
                                            {group.students.map((student: any) => (
                                                <div key={student.id} className="flex items-start justify-between p-4 rounded-xl bg-white/[0.03] border border-divider-soft hover:bg-white/[0.06] transition-all group/student">
                                                    <div className="flex items-start gap-3 flex-1 min-w-0">
                                                        <div className="w-9 h-9 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400 text-sm font-black shrink-0 mt-0.5">
                                                            {student.fullName?.charAt(0)}
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex items-center gap-2">
                                                                <p className="text-sm font-bold text-heading">{student.fullName}</p>
                                                                <p className="text-xs text-heading/25">{student.email}</p>
                                                            </div>
                                                            {renderStudentInfo(student.id)}
                                                        </div>
                                                    </div>
                                                    {/* Actions */}
                                                    <div className="flex items-center gap-1.5 ml-3 shrink-0 opacity-40 group-hover/student:opacity-100 transition-opacity">
                                                        <button
                                                            onClick={() => handleRemoveFromGroup(student.id, group.id)}
                                                            disabled={actionLoading === student.id}
                                                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider border border-red-500/20 text-red-400 bg-red-500/5 hover:bg-red-500/15 transition-all hover:scale-105 active:scale-95 disabled:opacity-30"
                                                            title="Retirer de ce groupe"
                                                        >
                                                            {actionLoading === student.id ? (
                                                                <Loader2 size={12} className="animate-spin" />
                                                            ) : (
                                                                <>
                                                                    <UserMinus size={12} />
                                                                    Retirer
                                                                </>
                                                            )}
                                                        </button>
                                                        <button
                                                            onClick={() => handleRemoveFromAll(student.id)}
                                                            disabled={actionLoading === student.id}
                                                            className="p-1.5 rounded-lg text-red-400/50 hover:text-red-400 hover:bg-red-500/10 transition-all"
                                                            title="Retirer de tous les groupes de ce niveau"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-xs text-heading/20 italic text-center py-6">Aucun étudiant dans ce groupe</p>
                                    )}
                                </div>
                            </div>
                        ))}

                        {/* Assign Students Section */}
                        <div className="pt-4 border-t border-divider-soft">
                            <button
                                onClick={() => setShowUnassigned(!showUnassigned)}
                                className="flex items-center gap-3 text-sm font-black text-riot-gold uppercase tracking-widest mb-4 hover:text-riot-gold/80 transition-colors"
                            >
                                <UserPlus size={18} />
                                Affecter un étudiant à un groupe
                                <ChevronDown size={16} className={`transition-transform ${showUnassigned ? 'rotate-180' : ''}`} />
                            </button>

                            <AnimatePresence>
                                {showUnassigned && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="space-y-4 overflow-hidden"
                                    >
                                        {/* Search */}
                                        <div className="relative">
                                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-heading/30" size={16} />
                                            <input
                                                type="text"
                                                value={search}
                                                onChange={(e) => setSearch(e.target.value)}
                                                placeholder="Rechercher un étudiant par nom ou email..."
                                                className="w-full bg-card border border-divider rounded-xl py-3 pl-11 pr-4 text-sm text-heading focus:outline-none focus:border-divider transition-all font-bold placeholder:text-heading/20"
                                            />
                                        </div>

                                        {/* Student Cards */}
                                        <div className="max-h-[400px] overflow-y-auto space-y-2 pr-2 scrollbar-thin">
                                            {unassignedStudents.length === 0 ? (
                                                <p className="text-xs text-heading/20 italic text-center py-8">
                                                    {search ? 'Aucun étudiant trouvé pour cette recherche' : 'Tous les étudiants sont déjà assignés à ce niveau'}
                                                </p>
                                            ) : (
                                                unassignedStudents.slice(0, 30).map((student) => (
                                                    <div key={student.id} className="flex items-start justify-between p-4 rounded-xl bg-white/[0.03] border border-divider-soft hover:bg-white/[0.06] transition-all">
                                                        <div className="flex items-start gap-3 flex-1 min-w-0">
                                                            <div className="w-9 h-9 rounded-lg bg-riot-gold/20 flex items-center justify-center text-riot-gold text-xs font-black shrink-0 mt-0.5">
                                                                {student.fullName?.charAt(0)}
                                                            </div>
                                                            <div className="min-w-0 flex-1">
                                                                <div className="flex items-center gap-2">
                                                                    <p className="text-sm font-bold text-heading truncate">{student.fullName}</p>
                                                                    <p className="text-[9px] text-heading/25">{student.email}</p>
                                                                </div>
                                                                {renderStudentInfo(student.id)}
                                                            </div>
                                                        </div>

                                                        {/* Assign Buttons */}
                                                        <div className="flex flex-col gap-1.5 ml-4 shrink-0">
                                                            <span className="text-[10px] font-black uppercase tracking-widest text-heading/20 text-center mb-0.5">Affecter à</span>
                                                            <div className="flex gap-1.5">
                                                                {levelDetail?.groups?.filter((group: any) => {
                                                                    // If group is linked to a pack, check if student has a subscription for it
                                                                    if (group.packId) {
                                                                        return student.subscriptions?.some((sub: any) => sub.packId === group.packId);
                                                                    }
                                                                    // If no packId, keep it (general groups)
                                                                    return true;
                                                                }).map((group: any) => (
                                                                    <button
                                                                        key={group.id}
                                                                        disabled={(group.students?.length || group._count?.students || 0) >= group.capacity || actionLoading === student.id}
                                                                        onClick={() => handleAssignStudent(student.id, group.id)}
                                                                        className={`px-3 py-2 rounded-lg text-xs font-black uppercase tracking-wider border transition-all ${(group.students?.length || group._count?.students || 0) >= group.capacity
                                                                            ? 'border-divider-soft text-heading/10 cursor-not-allowed'
                                                                            : 'border-riot-teal/30 text-riot-teal bg-riot-teal/10 hover:bg-riot-teal/20 hover:scale-105 active:scale-95'
                                                                            }`}
                                                                    >
                                                                        {actionLoading === student.id ? '...' : (
                                                                            <span className="flex items-center gap-1.5">
                                                                                {group.name}
                                                                                {group.pack && <span className="opacity-50 text-[10px] tracking-tight">{group.pack.name}</span>}
                                                                                <span className="opacity-30">({group.students?.length || group._count?.students || 0}/{group.capacity})</span>
                                                                            </span>
                                                                        )}
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                            {unassignedStudents.length > 30 && (
                                                <p className="text-xs font-bold text-heading/20 text-center py-2">
                                                    {unassignedStudents.length - 30} étudiants supplémentaires — utilisez la recherche
                                                </p>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                )}
            </motion.div>
        </div>
    );
};

// ──────────────────────────────────────────────
// Create Group Modal
// ──────────────────────────────────────────────

const CreateGroupModal = ({
    level,
    packs,
    onClose,
    onConfirm
}: {
    level: LevelData;
    packs: any[];
    onClose: () => void;
    onConfirm: (packId: number) => void;
}) => {
    // Filter packs by level category
    const availablePacks = packs.filter(p => p.category === level.category || (level.category === 'COLLÈGE' && p.category === 'GENERAL'));

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-overlay/60 backdrop-blur-md"
            />
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 30 }}
                className="relative w-full max-w-lg bg-card border border-divider rounded-[2rem] p-8 shadow-2xl overflow-hidden"
            >
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h4 className="text-xl font-black text-heading uppercase tracking-tighter">Créer un Groupe 🏷️</h4>
                        <p className="text-xs font-bold text-subtle uppercase tracking-widest mt-1">Niveau: {level.name}</p>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-xl bg-card hover:bg-elevated text-body transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="space-y-4">
                    <p className="text-[10px] font-black text-heading/40 uppercase tracking-[0.2em] mb-4">Choisir la Matière (Pack)</p>
                    
                    <div className="grid grid-cols-1 gap-3 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin">
                        {availablePacks.map((pack) => (
                            <button
                                key={pack.id}
                                onClick={() => onConfirm(pack.id)}
                                className="w-full p-4 rounded-2xl bg-white/[0.03] border border-divider-soft hover:bg-riot-teal/10 hover:border-riot-teal/30 transition-all text-left flex items-center justify-between group"
                            >
                                <div>
                                    <p className="font-bold text-heading group-hover:text-riot-teal transition-colors">{pack.name}</p>
                                    <p className="text-[10px] text-heading/25 uppercase font-black tracking-widest">{pack.category} · {pack.price} DT</p>
                                </div>
                                <Plus size={18} className="text-heading/10 group-hover:text-riot-teal transition-colors" />
                            </button>
                        ))}
                        {availablePacks.length === 0 && (
                            <div className="py-10 text-center border-2 border-dashed border-divider rounded-2xl">
                                <p className="text-sm font-bold text-heading/20">Aucune matière trouvée pour cette catégorie</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="mt-8">
                    <button
                        onClick={onClose}
                        className="w-full py-4 text-xs font-black uppercase tracking-[0.3em] text-heading/30 hover:text-heading transition-colors"
                    >
                        Annuler
                    </button>
                </div>
            </motion.div>
        </div>
    );
};


// ──────────────────────────────────────────────
// Main Component
// ──────────────────────────────────────────────
const ClassManagement: React.FC = () => {
    const [levels, setLevels] = useState<LevelData[]>([]);
    const [packs, setPacks] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState('ALL');
    const [activeLanguage, setActiveLanguage] = useState('ALL');
    const [searchQuery, setSearchQuery] = useState('');

    const [selectedLevel, setSelectedLevel] = useState<LevelData | null>(null);
    const [levelForNewGroup, setLevelForNewGroup] = useState<LevelData | null>(null);

    const handleAddGroupForLevel = (lvl: LevelData) => {
        if (isLanguageCategory(lvl.category)) {
            const prefix = lvl.name.split(' ')[0];
            const matchingPack = packs.find(p =>
                isLanguageCategory(p.category) &&
                p.name.toLowerCase().includes(prefix.toLowerCase())
            );
            if (matchingPack) {
                handleCreateGroup(lvl.id, matchingPack.id);
                return;
            }
        }
        setLevelForNewGroup(lvl);
    };

    const fetchLevelsData = async () => {
        setIsLoading(true);
        try {
            const [levelsRes, packsRes] = await Promise.all([
                api.get('/classes'),
                api.get('/packs')
            ]);
            setLevels(levelsRes.data.data);
            setPacks(packsRes.data.data || []);
        } catch (error) {
            console.error("Failed to fetch data", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchLevelsData();
    }, []);

    const handleCreateGroup = async (levelId: number, packId: number) => {
        try {
            await api.post('/classes/groups', { levelId, packId });
            setLevelForNewGroup(null);
            fetchLevelsData();
            
            // If the student detail modal is open, refresh it as well
            if (selectedLevel && selectedLevel.id === levelId) {
                // The refresh is handled by StudentDetailModal itself via onRefresh prop
                // but we need to update the local selectedLevel object to reflect additions
                const updatedLevelsRes = await api.get('/classes');
                const updatedLevel = updatedLevelsRes.data.data.find((l: any) => l.id === levelId);
                if (updatedLevel) setSelectedLevel(updatedLevel);
            }
            toast.success('Groupe créé avec succès');
        } catch (error) {
            console.error("Failed to create group", error);
            toast.error("Échec de la création du groupe");
        }
    };

    const handleDeleteGroup = async (groupId: number) => {
        if (!window.confirm('Voulez-vous vraiment supprimer ce groupe ? Cette action est irréversible.')) return;
        
        try {
            await api.delete(`/classes/groups/${groupId}`);
            fetchLevelsData();
            
            // If the student detail modal is open, refresh it
            if (selectedLevel) {
                const updatedLevelsRes = await api.get('/classes');
                const updatedLevel = updatedLevelsRes.data.data.find((l: any) => l.id === selectedLevel.id);
                if (updatedLevel) setSelectedLevel(updatedLevel);
            }
            toast.success('Groupe supprimé avec succès');
        } catch (error: any) {
            const msg = error.response?.data?.message || "Échec de la suppression du groupe";
            toast.error(msg);
        }
    };

    // Extract unique categories
    const categories = ['ALL', ...Array.from(new Set(levels.map(l => l.category)))];

    // Extract unique languages if in Language category
    const availableLanguages = activeCategory === 'Language'
        ? ['ALL', ...Array.from(new Set(levels
            .filter(l => l.category === 'Language')
            .map(l => l.name.split(' ')[0])
        ))]
        : [];

    // Filter
    const filteredLevels = levels.filter(lvl => {
        const matchesCat = activeCategory === 'ALL' || lvl.category === activeCategory;
        const matchesLang = activeCategory !== 'Language' || activeLanguage === 'ALL' || lvl.name.startsWith(activeLanguage);
        const matchesSearch = !searchQuery || lvl.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCat && matchesLang && matchesSearch;
    });


    // Stats
    const totalStudents = levels.reduce((sum, l) => sum + l.groups.reduce((gs, g) => gs + (g._count?.students || g.currentCount), 0), 0);
    const totalGroups = levels.reduce((sum, l) => sum + l.groups.length, 0);
    const fullGroups = levels.reduce((sum, l) => sum + l.groups.filter(g => (g._count?.students || g.currentCount) >= g.capacity).length, 0);




    return (
        <div className="space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div>
                    <h2 className="text-4xl font-black text-heading mb-2">Classes & Cohortes 🏛️</h2>
                    <p className="text-body font-medium">Structurez vos niveaux, gérez les groupes et affectez les étudiants.</p>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                    { label: 'Niveaux', value: levels.length, icon: GraduationCap, color: 'text-indigo-400' },
                    { label: 'Groupes', value: totalGroups, icon: Users, color: 'text-riot-teal' },
                    { label: 'Étudiants', value: totalStudents, icon: Users, color: 'text-riot-gold' },
                    { label: 'Groupes Pleins', value: fullGroups, icon: Package, color: fullGroups > 0 ? 'text-red-400' : 'text-emerald-400' },
                ].map((stat, i) => (
                    <div key={i} className="flex items-center gap-4 p-5 bg-card border border-divider rounded-2xl hover:bg-white/[0.08] transition-all">
                        <div className={`p-3 rounded-xl bg-card ${stat.color}`}>
                            <stat.icon size={20} />
                        </div>
                        <div>
                            <p className="text-2xl font-black text-heading tracking-tighter">{stat.value}</p>
                            <p className="text-xs font-black text-subtle uppercase tracking-widest">{stat.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Category Filter + Search */}
            <div className="bg-card border border-divider rounded-[2rem] p-5">
                <div className="flex flex-col lg:flex-row gap-4 items-center">
                    {/* Category Pills */}
                    <div className="flex flex-wrap gap-2 flex-1">
                        {categories.map((cat) => {
                            const Icon = categoryIcons[cat] || Filter;
                            return (
                                <button
                                    key={cat}
                                    onClick={() => setActiveCategory(cat)}
                                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest border transition-all ${activeCategory === cat
                                        ? 'bg-indigo-600 text-heading border-indigo-500 shadow-lg shadow-indigo-600/20'
                                        : 'bg-card text-subtle border-divider hover:text-heading hover:bg-elevated'
                                        }`}
                                >
                                    <Icon size={14} />
                                    {categoryLabels[cat] || cat}
                                </button>
                            );
                        })}
                    </div>

                    {/* Search */}
                    <div className="relative w-full lg:w-auto">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-heading/30" size={16} />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Rechercher un niveau..."
                            className="w-full lg:w-[240px] bg-card border border-divider rounded-xl py-2.5 pl-11 pr-4 text-sm text-heading focus:outline-none focus:border-divider transition-all font-bold placeholder:text-heading/20"
                        />
                    </div>
                </div>

                {/* Secondary Language Filter Layer */}
                {activeCategory === 'Language' && (
                    <div className="mt-4 pt-4 border-t border-divider-soft flex flex-wrap gap-2">
                        {availableLanguages.map((lang) => (
                            <button
                                key={lang}
                                onClick={() => setActiveLanguage(lang)}
                                className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest border transition-all ${activeLanguage === lang
                                    ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                                    : 'bg-card text-subtle border-divider-soft hover:text-heading hover:bg-elevated'
                                    }`}
                            >
                                {lang === 'ALL' ? 'Toutes les langues' : lang}
                            </button>
                        ))}
                    </div>
                )}
            </div>


            {/* Level Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {isLoading ? (
                    <div className="col-span-full flex justify-center py-32">
                        <Loader2 className="w-12 h-12 animate-spin text-riot-teal" />
                    </div>
                ) : filteredLevels.length === 0 ? (
                    <div className="col-span-full text-center py-32 text-subtle bg-card border border-divider rounded-[3rem] font-black uppercase tracking-widest text-xs">
                        Aucun niveau trouvé.
                    </div>
                ) : filteredLevels.map((lvl, idx) => {
                    const totalStudentsInLevel = lvl.groups.reduce((s, g) => s + (g._count?.students || g.currentCount), 0);
                    const totalCapacity = lvl.groups.reduce((s, g) => s + g.capacity, 0);
                    const fillPercent = totalCapacity > 0 ? Math.round((totalStudentsInLevel / totalCapacity) * 100) : 0;
                    const isLanguage = lvl.category === 'Language';

                    return (
                        <motion.div
                            key={lvl.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className="p-8 rounded-[2.5rem] bg-card border border-divider hover:bg-white/[0.08] hover:border-divider transition-all group relative overflow-hidden flex flex-col h-full cursor-pointer"
                            onClick={() => setSelectedLevel(lvl)}
                        >
                            <div className={`absolute top-0 right-0 w-40 h-40 blur-[50px] rounded-full -mr-16 -mt-16 transition-colors ${isLanguage ? 'bg-amber-500/5 group-hover:bg-amber-500/10' : 'bg-riot-teal/5 group-hover:bg-riot-teal/10'
                                }`} />

                            <div className="relative z-10 space-y-5 flex-grow">
                                <div className="flex items-center justify-between">
                                    <span className={`text-xs font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-full border ${isLanguage
                                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                        : 'bg-riot-teal/10 text-riot-teal border-riot-teal/20'
                                        }`}>
                                        {isLanguage ? '🌍 ' : ''}{categoryLabels[lvl.category] || lvl.category}
                                    </span>
                                    {isLanguage ? (
                                        <Globe size={20} className="text-amber-500/40 group-hover:text-amber-400 transition-colors" />
                                    ) : (
                                        <GraduationCap size={20} className="text-slate-600 group-hover:text-riot-gold transition-colors" />
                                    )}
                                </div>

                                <h3 className="text-2xl font-black text-heading group-hover:text-riot-teal transition-colors tracking-tighter">
                                    {lvl.name}
                                </h3>

                                {/* Capacity Bar */}
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs font-black text-heading/30 uppercase tracking-widest">Taux de remplissage</span>
                                        <span className="text-xs font-black text-heading/50">{totalStudentsInLevel}/{totalCapacity}</span>
                                    </div>
                                    <div className="h-1.5 bg-card rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${fillPercent}%` }}
                                            transition={{ duration: 1, delay: idx * 0.05 }}
                                            className={`h-full rounded-full ${fillPercent >= 90 ? 'bg-red-500' :
                                                fillPercent >= 60 ? 'bg-amber-500' :
                                                    'bg-emerald-500'
                                                }`}
                                        />
                                    </div>
                                </div>

                                {/* Groups Section */}
                                <div className="space-y-3">
                                    <p className="text-xs font-black uppercase tracking-widest text-slate-600">Groupes</p>
                                    <div className="flex flex-wrap gap-2">
                                        {lvl.groups?.map((group) => (
                                            <div
                                                key={group.id}
                                                className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 ${(group._count?.students || group.currentCount) >= group.capacity ? 'bg-red-500/10 border-red-500/20 text-red-400'
                                                    : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                                                    }`}>
                                                {group.name}{group.pack ? ` · ${group.pack.name}` : ''} ({(group._count?.students || group.currentCount)}/{group.capacity})
                                            </div>
                                        ))}
                                        {(!lvl.groups || lvl.groups.length === 0) && (
                                            <span className="text-sm text-subtle italic">Aucun groupe</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="relative z-10 mt-6 pt-5 border-t border-divider-soft flex gap-3">
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleAddGroupForLevel(lvl);
                                    }}
                                    className="flex-1 py-3.5 rounded-xl bg-logo-yellow/10 border border-logo-yellow/30 text-logo-yellow font-black uppercase tracking-[0.15em] text-xs flex items-center justify-center gap-2 hover:bg-logo-yellow/30 transition-all shadow-lg shadow-logo-yellow/10"
                                >
                                    <Plus size={12} /> Groupe
                                </motion.button>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedLevel(lvl);
                                    }}
                                    className="flex-1 py-3.5 rounded-xl bg-card border border-divider font-black uppercase tracking-[0.15em] text-xs hover:bg-elevated transition-all flex items-center justify-center gap-2 text-body hover:text-heading"
                                >
                                    Détails <ChevronRight size={12} />
                                </button>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Student Detail Modal */}
            <AnimatePresence>
                {selectedLevel && (
                    <StudentDetailModal
                        level={selectedLevel}
                        onClose={() => setSelectedLevel(null)}
                        onRefresh={fetchLevelsData}
                        onAddGroup={() => handleAddGroupForLevel(selectedLevel!)}
                        onDeleteGroup={handleDeleteGroup}
                    />
                )}
            </AnimatePresence>

            {/* Create Group Modal */}
            <AnimatePresence>
                {levelForNewGroup && (
                    <CreateGroupModal
                        level={levelForNewGroup}
                        packs={packs}
                        onClose={() => setLevelForNewGroup(null)}
                        onConfirm={(packId) => handleCreateGroup(levelForNewGroup.id, packId)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default ClassManagement;
