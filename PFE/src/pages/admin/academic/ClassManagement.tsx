import React, { useState, useEffect, useMemo, useCallback } from 'react';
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
    BookOpen,
    Edit2,
    ShieldCheck,
    Layers
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../../lib/api';
import { isLanguageCategory } from '../../../lib/utils';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, horizontalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────
interface SpecializationData {
    id: number;
    trainer?: { fullName: string };
}

interface PackData {
    id: number;
    name: string;
    category: string;
    price: number;
    originalPrice?: number | null;
    durationMonths: number;
    description?: string | null;
    icon?: string | null;
}

interface TrainerData {
    id: number;
    fullName: string;
    role: 'TRAINER';
    specializations: {
        id: number;
        subject?: string | null;
        language?: string | null;
        languageLevel?: string | null;
    }[];
}

interface SubscriptionData {
    id: number;
    packId: number;
    pack?: { id: number; name: string; category?: string };
    type: 'GROUP' | 'INDIVIDUAL';
    price: number;
    status: 'PENDING' | 'PAID' | 'ACTIVE';
}

interface StudentData {
    id: number;
    fullName: string;
    email: string;
    role: 'STUDENT';
    selectedLevelId?: number;
    selectedLevel?: { id: number; name: string };
    studentGoal?: 'ACADEMIC' | 'LANGUAGES';
    subscriptions?: SubscriptionData[];
    testResults?: unknown[];
    groups?: { id: number; name: string }[];
}

interface GroupData {
    id: number;
    name: string;
    capacity: number;
    currentCount: number;
    isIndividual?: boolean;
    packId?: number;
    _count?: { students: number };
    pack?: PackData | null;
    students: StudentData[];
    specializations: SpecializationData[];
    trainer?: { id: number; fullName: string } | null;
}

interface LevelData {
    id: number;
    name: string;
    category: string;
    order: number;
    groups: GroupData[];
    _count?: { courses: number };
}

const categoryIcons: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
    'ALL': Filter,
    'PRIMARY': BookOpen,
    'COLLÈGE': GraduationCap,
    'SECOND': GraduationCap,
    'BAC_FRANÇAIS': BookOpen,
    'Language': Globe,
};

const categoryLabels: Record<string, string> = {
    'ALL': 'Tout',
    'PRIMARY': 'Primaire',
    'COLLÈGE': 'Collège',
    'SECOND': 'Secondaire',
    'BAC_FRANÇAIS': 'Bac Français',
    'Language': 'Langues',
};

/** Groups a student can be assigned to (pack match + individual capacity). */
function getEligibleGroupsForStudent(student: StudentData, groups: GroupData[] | undefined) {
    if (!student || !groups?.length) return [];
    return groups.filter((group: GroupData) => {
        // 1. Pack match
        if (group.packId) {
            const packMatch = student.subscriptions?.some((sub: SubscriptionData) => sub.packId === group.packId);
            if (!packMatch) return false;

            // 2. Already assigned to this pack in this level?
            // (Assumed: student.groups contains their current assignments across the system)
            const alreadyInPackGroup = student.groups?.some(sg =>
                groups.some(lg => lg.id === sg.id && lg.packId === group.packId)
            );
            if (alreadyInPackGroup) return false;
        }

        // 3. Individual capacity check
        if (group.isIndividual) {
            const current = group.students?.length ?? group._count?.students ?? 0;
            return current < group.capacity;
        }
        return true;
    });
}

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
    const [levelDetail, setLevelDetail] = useState<LevelData | null>(null);
    const [allStudents, setAllStudents] = useState<StudentData[]>([]);
    const [allTrainers, setAllTrainers] = useState<TrainerData[]>([]);
    const [loading, setLoading] = useState(true);
    const [showUnassigned, setShowUnassigned] = useState(true);
    /** Group id → student list expanded (default: collapsed) */
    const [expandedGroups, setExpandedGroups] = useState<Record<number, boolean>>({});
    const [actionLoading, setActionLoading] = useState<number | null>(null);
    const [quickStudentId, setQuickStudentId] = useState('');
    const [quickGroupId, setQuickGroupId] = useState('');
    /** Client-side name filter on students in this level */
    const [assignQuery, setAssignQuery] = useState('');

    const refreshData = useCallback(async () => {
        try {
            const [levelRes, usersRes] = await Promise.all([
                api.get(`/classes/${level.id}`),
                api.get('/users')
            ]);
            setLevelDetail(levelRes.data.data);
            const allUsers = usersRes.data.data || [];
            setAllStudents(allUsers.filter((u: StudentData) => u.role === 'STUDENT'));
            setAllTrainers(allUsers.filter((u: TrainerData) => u.role === 'TRAINER'));
        } catch (e) {
            console.error(e);
        }
    }, [level.id]);

    useEffect(() => {
        const init = async () => {
            setLoading(true);
            await refreshData();
            setLoading(false);
        };
        init();
    }, [level, refreshData]); // Refresh when the level object changes (e.g. groups added/removed)

    useEffect(() => {
        setAssignQuery('');
    }, [level.id]);

    const handleAssignStudent = async (studentId: number, groupId: number) => {
        try {
            setActionLoading(studentId);
            // Get current groups and add the new one
            const student = allStudents.find(s => s.id === studentId);
            const currentGroupIds = student?.groups?.map((g: { id: number }) => g.id) || [];
            await api.patch(`/admin/users/${studentId}/advanced`, {
                groupIds: [...currentGroupIds, groupId]
            });
            await refreshData();
            onRefresh();
        } catch (e: unknown) {
            console.error(e);
        } finally {
            setActionLoading(null);
        }
    };

    const handleRemoveFromGroup = async (studentId: number, groupId: number) => {
        try {
            setActionLoading(studentId);
            const student = allStudents.find(s => s.id === studentId);
            const currentGroupIds = (student?.groups?.map((g: { id: number }) => g.id) || []).filter((id: number) => id !== groupId);
            await api.patch(`/admin/users/${studentId}/advanced`, {
                groupIds: currentGroupIds
            });
            await refreshData();
            onRefresh();
        } catch (e: unknown) {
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
            const levelGroupIds = new Set(levelDetail?.groups?.map((g: GroupData) => g.id) || []);
            const remainingGroupIds = (student?.groups?.map((g: { id: number }) => g.id) || []).filter((id: number) => !levelGroupIds.has(id));
            await api.patch(`/admin/users/${studentId}/advanced`, {
                groupIds: remainingGroupIds
            });
            await refreshData();
            onRefresh();
        } catch (e: unknown) {
            console.error(e);
        } finally {
            setActionLoading(null);
        }
    };

    const handleAssignTrainer = async (groupId: number, trainerId: number) => {
        try {
            await api.post('/classes/assign-trainer', { groupId, trainerId });
            toast.success('Formateur affecté');
            await refreshData();
        } catch (e) {
            console.error(e);
            toast.error('Erreur d\'affectation');
        }
    };

    const handleRemoveTrainer = async (groupId: number) => {
        try {
            await api.delete(`/classes/remove-trainer/${groupId}`);
            toast.success('Formateur retiré');
            await refreshData();
        } catch (e) {
            console.error(e);
            toast.error('Erreur de retrait');
        }
    };

    // Map of studentId -> Set of packIds they are already assigned to in this level
    const studentAssignedPacksMap = useMemo(() => {
        const map: Record<number, Set<number>> = {};
        levelDetail?.groups?.forEach((g: GroupData) => {
            if (!g.packId) return;
            g.students?.forEach((s: StudentData) => {
                if (!map[s.id]) map[s.id] = new Set();
                map[s.id].add(g.packId!);
            });
        });
        return map;
    }, [levelDetail]);

    // Helper to determine if a level is a language level and extract parts
    const getLanguageLevelInfo = (lvlName: string) => {
        const parts = lvlName.split(' ');
        if (parts.length >= 2) {
            const lang = parts[0].toUpperCase(); // ENGLISH, FRENCH, GERMAN…
            const levelCode = parts[1]; // A1, A2…

            // Map level name prefix → DB language code (supports both English and legacy French names)
            const dbLangMap: Record<string, string> = {
                'ENGLISH': 'ENGLISH', 'FRENCH': 'FRENCH', 'GERMAN': 'GERMAN',
                'SPANISH': 'SPANISH', 'ITALIAN': 'ITALIAN',
                // legacy French prefixes kept for backward compatibility
                'ANGLAIS': 'ENGLISH', 'FRANÇAIS': 'FRENCH', 'ALLEMAND': 'GERMAN',
                'ESPAGNOL': 'SPANISH', 'ITALIEN': 'ITALIAN',
            };

            if (dbLangMap[lang]) {
                return { language: dbLangMap[lang], level: levelCode };
            }
        }
        return null;
    };

    const langInfo = getLanguageLevelInfo(level.name);

    const toggleGroupExpanded = (groupId: number) => {
        setExpandedGroups(prev => ({ ...prev, [groupId]: !prev[groupId] }));
    };

    const getTrainersForGroup = (group: GroupData) => {
        const eligible = allTrainers.filter(t => {
            return t.specializations?.some(s => {
                if (level.category === 'Language' || group.pack?.category === 'Language') {
                    if (!s.language) return false;
                    const langMap: Record<string, string[]> = {
                        'ENGLISH': ['anglais', 'english', 'angl', 'engl'],
                        'FRENCH': ['français', 'french', 'fran', 'fren'],
                        'SPANISH': ['espagnol', 'spanish', 'esp', 'span'],
                        'ITALIAN': ['italien', 'italian', 'ital'],
                        'GERMAN': ['allemand', 'german', 'alle', 'germ'],
                        'ARABIC': ['arabe', 'arabic', 'arab']
                    };
                    const specLang = s.language.toUpperCase();
                    const searchStrings = langMap[specLang] || [specLang.toLowerCase()];
                    const levelNameLower = (level.name || '').toLowerCase();
                    const packNameLower = (group.pack?.name || '').toLowerCase();
                    return searchStrings.some(str => levelNameLower.includes(str) || packNameLower.includes(str));
                } else {
                    if (!s.subject) return false;
                    const specSubLower = s.subject.toLowerCase();
                    const packNameLower = (group.pack?.name || '').toLowerCase();
                    const levelNameLower = (level.name || '').toLowerCase();
                    return packNameLower.includes(specSubLower) || levelNameLower.includes(specSubLower);
                }
            });
        });
        return eligible.length > 0 ? eligible : allTrainers;
    };

    const studentEligibleForThisLevel = useCallback((s: StudentData) => {
        if (level.category !== 'Language') {
            return s.selectedLevelId === level.id;
        }
        if (langInfo) {
            const testResult = s.testResults?.find((tr: unknown) => (tr as { language: string }).language === langInfo.language) as { language: string, assignedLevel: string } | undefined;
            return testResult?.assignedLevel === langInfo.level;
        }
        return false;
    }, [level.category, level.id, langInfo]);

    /** All students tied to this level (choix de niveau ou placement langue) */
    const studentsInThisLevel = useMemo(
        () => allStudents.filter(s => studentEligibleForThisLevel(s)),
        [allStudents, studentEligibleForThisLevel]
    );

    /** Grep on full name only AND exclude students whose relevant packs are all fulfilled */
    const filteredStudentsInLevel = useMemo(() => {
        const q = assignQuery.trim().toLowerCase();

        const unassigned = studentsInThisLevel.filter(s => {
            // Find packs the student owns that are relevant to this level
            const levelGroupPacks = Array.from(new Set(levelDetail?.groups?.map(g => g.packId).filter(Boolean))) as number[];
            const studentOwnedPacks = s.subscriptions?.map(sub => sub.packId) || [];
            const relevantPacks = studentOwnedPacks.filter(pid => levelGroupPacks.includes(pid));

            // If student has no relevant packs, we still show them (might be manual assign or special case)
            if (relevantPacks.length === 0) return true;

            // Check if all relevant packs are covered
            const assignedPacks = studentAssignedPacksMap[s.id] || new Set();
            const allFulfilled = relevantPacks.every(pid => assignedPacks.has(pid));

            return !allFulfilled;
        });

        if (!q) return unassigned;
        return unassigned.filter(s =>
            (s.fullName || '').toLowerCase().includes(q)
        );
    }, [studentsInThisLevel, assignQuery, levelDetail, studentAssignedPacksMap]);

    const quickStudent = useMemo(() => {
        if (!quickStudentId) return null;
        const id = Number(quickStudentId);
        return allStudents.find(st => st.id === id) ?? null;
    }, [quickStudentId, allStudents]);

    const assignEligible = Boolean(
        quickStudent &&
        studentEligibleForThisLevel(quickStudent)
    );

    const quickEligibleGroups = useMemo(
        () =>
            assignEligible && quickStudent
                ? getEligibleGroupsForStudent(quickStudent, levelDetail?.groups)
                : [],
        [assignEligible, quickStudent, levelDetail?.groups]
    );

    useEffect(() => {
        setQuickGroupId('');
    }, [quickStudentId]);

    const handleQuickAssign = async () => {
        const sid = Number(quickStudentId);
        const gid = Number(quickGroupId);
        if (!sid || !gid) return;
        await handleAssignStudent(sid, gid);
        setQuickStudentId('');
        setQuickGroupId('');
        setAssignQuery('');
    };

    const clearPickedStudent = () => {
        setQuickStudentId('');
        setQuickGroupId('');
    };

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
                        const hasLanguagePack = student.subscriptions?.some((s: SubscriptionData) => s.pack?.category === 'Language');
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
                {student.subscriptions?.map((sub: SubscriptionData) => {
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
                            const test = student.testResults?.find((tr: unknown) => (tr as { language: string }).language === dbLang) as { assignedLevel: string } | undefined;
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
                            · {Object.keys(studentAssignedPacksMap).length} étudiant{Object.keys(studentAssignedPacksMap).length !== 1 ? 's' : ''}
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
                        {levelDetail?.groups?.map((group: GroupData) => {
                            const groupOpen = Boolean(expandedGroups[group.id]);
                            const headCount = group.students?.length || group._count?.students || 0;
                            return (
                                <div key={group.id} className={`rounded-[2rem] bg-card border overflow-hidden ${group.isIndividual ? 'border-purple-500/20' : 'border-divider'}`}>
                                    {/* Group header — click to expand/collapse student list */}
                                    <div className="flex items-stretch justify-between gap-2 border-b border-divider-soft">
                                        <button
                                            type="button"
                                            aria-expanded={groupOpen}
                                            onClick={() => toggleGroupExpanded(group.id)}
                                            className="flex flex-1 flex-wrap items-center gap-4 p-8 min-w-0 text-left hover:bg-surface/40 transition-colors rounded-tl-[2rem]"
                                        >
                                            <ChevronDown
                                                size={20}
                                                className={`shrink-0 text-heading/50 transition-transform ${groupOpen ? 'rotate-180' : ''}`}
                                                aria-hidden
                                            />
                                            {group.isIndividual && (
                                                <div className="px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest bg-purple-500/15 border border-purple-500/30 text-purple-400">
                                                    👤 Individuel
                                                </div>
                                            )}
                                            <div className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest border ${group.isIndividual
                                                ? 'bg-purple-500/10 border-purple-500/20 text-purple-400'
                                                : headCount >= group.capacity
                                                    ? 'bg-red-500/10 border-red-500/20 text-red-400'
                                                    : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                                                }`}>
                                                {group.isIndividual && group.students?.length > 0
                                                    ? group.students[0].fullName
                                                    : group.name}{group.pack ? ` · ${group.pack.name}` : ''}
                                            </div>
                                            <span className="text-sm font-bold text-heading/40">
                                                {headCount} / {group.capacity} étudiants
                                            </span>
                                            <div className="w-20 h-1 bg-card rounded-full overflow-hidden shrink-0">
                                                <div
                                                    className={`h-full rounded-full transition-all ${headCount >= group.capacity ? 'bg-red-500' :
                                                        headCount >= group.capacity * 0.7 ? 'bg-amber-500' :
                                                            'bg-emerald-500'
                                                        }`}
                                                    style={{ width: `${Math.min(100, (headCount / group.capacity) * 100)}%` }}
                                                />
                                            </div>
                                        </button>
                                        <div className="flex items-center gap-2 pr-4 py-3 shrink-0">
                                            <div className="flex flex-wrap justify-end gap-1 max-w-[min(100%,18rem)] sm:max-w-sm">
                                                {group.trainer ? (
                                                    <div className="flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-2 py-1 pr-1 group/tr">
                                                        <span className="text-[10px] font-bold text-emerald-400">👨‍🏫 {group.trainer.fullName}</span>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); handleRemoveTrainer(group.id); }}
                                                            className="p-1 hover:bg-red-500/20 rounded-md text-red-400 opacity-0 group-hover/tr:opacity-100 transition-opacity"
                                                        >
                                                            <X size={10} />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-wrap gap-1">
                                                        {getTrainersForGroup(group)
                                                            .map(t => (
                                                                <button
                                                                    key={t.id}
                                                                    onClick={(e) => { e.stopPropagation(); handleAssignTrainer(group.id, t.id); }}
                                                                    className="text-[10px] font-bold px-2 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 text-indigo-400 transition-all flex items-center gap-1"
                                                                >
                                                                    <UserPlus size={10} /> {t.fullName.split(' ')[0]}
                                                                </button>
                                                            ))}
                                                    </div>
                                                )}
                                            </div>
                                            {headCount === 0 && (
                                                <button
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); onDeleteGroup(group.id); }}
                                                    className="p-2 rounded-lg text-red-400/40 hover:text-red-400 hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/20"
                                                    title="Supprimer ce groupe vide"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <AnimatePresence initial={false}>
                                        {groupOpen && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.2 }}
                                                className="overflow-hidden"
                                            >
                                                <div className="p-3">
                                                    {group.students && group.students.length > 0 ? (
                                                        <div className="divide-y divide-divider-soft/80 rounded-xl border border-divider-soft/80 overflow-hidden bg-divider-soft">
                                                            {group.students.map((student: StudentData) => (
                                                                <div
                                                                    key={student.id}
                                                                    className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-divider transition-colors"
                                                                >
                                                                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                                                        <div className="w-7 h-7 rounded-md bg-indigo-500/20 flex items-center justify-center text-indigo-400 text-[10px] font-black shrink-0">
                                                                            {student.fullName?.charAt(0)}
                                                                        </div>
                                                                        <div className="min-w-0">
                                                                            <p className="text-sm font-bold text-heading truncate leading-tight">{student.fullName}</p>
                                                                            <p className="text-[10px] text-heading/35 truncate">{student.email}</p>
                                                                        </div>
                                                                    </div>
                                                                    <div className="flex items-center gap-1 shrink-0">
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => handleRemoveFromGroup(student.id, group.id)}
                                                                            disabled={actionLoading === student.id}
                                                                            className="p-2 rounded-lg text-red-400/40 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-30"
                                                                            title="Retirer de ce groupe"
                                                                        >
                                                                            {actionLoading === student.id ? (
                                                                                <Loader2 size={14} className="animate-spin" />
                                                                            ) : (
                                                                                <UserMinus size={14} />
                                                                            )}
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => handleRemoveFromAll(student.id)}
                                                                            disabled={actionLoading === student.id}
                                                                            className="p-2 rounded-lg text-red-400/40 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-30"
                                                                            title="Retirer de tous les groupes de ce niveau"
                                                                        >
                                                                            <Trash2 size={14} />
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <p className="text-xs text-heading/25 text-center py-4">Vide</p>
                                                    )}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            );
                        })}

                        {/* Assign — open by default; distinct panel */}
                        <div className="pt-6 border-t border-divider-soft">
                            <button
                                type="button"
                                onClick={() => setShowUnassigned(!showUnassigned)}
                                className="flex items-center justify-between w-full text-left gap-4 rounded-2xl border border-riot-gold/25 bg-riot-gold/[0.06] px-6 py-5 mb-4 hover:bg-riot-gold/[0.1] transition-colors"
                            >
                                <span className="flex items-center gap-2 text-sm font-black text-riot-gold uppercase tracking-widest">
                                    <UserPlus size={18} />
                                    Affectation
                                </span>
                                <ChevronDown size={18} className={`text-riot-gold/80 shrink-0 transition-transform ${showUnassigned ? 'rotate-180' : ''}`} />
                            </button>

                            <AnimatePresence>
                                {showUnassigned && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="space-y-4 overflow-hidden"
                                    >
                                        <div className="rounded-2xl border border-divider bg-card/40 p-5 space-y-4">
                                            <p className="text-sm font-black text-heading uppercase tracking-wide">
                                                Ajouter un étudiant
                                            </p>

                                            <div className="relative">
                                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-heading/35 pointer-events-none" size={16} />
                                                <input
                                                    type="search"
                                                    value={assignQuery}
                                                    onChange={e => setAssignQuery(e.target.value)}
                                                    placeholder="Filtrer par nom…"
                                                    autoComplete="off"
                                                    className="w-full bg-elevated border border-divider rounded-xl py-2.5 pl-10 pr-3 text-sm text-heading placeholder:text-heading/30 focus:outline-none focus:border-riot-teal/50"
                                                />
                                            </div>

                                            {studentsInThisLevel.length === 0 ? (
                                                <p className="text-xs text-heading/45">Aucun étudiant rattaché à ce niveau.</p>
                                            ) : (
                                                <>
                                                    {filteredStudentsInLevel.length > 0 ? (
                                                        <ul className="max-h-52 overflow-y-auto rounded-xl border border-divider bg-divider-soft divide-y divide-divider-soft">
                                                            {filteredStudentsInLevel.map((s: StudentData) => {
                                                                const selected = quickStudentId === String(s.id);
                                                                return (
                                                                    <li key={s.id}>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => setQuickStudentId(String(s.id))}
                                                                            className={`w-full text-left px-3 py-2.5 transition-colors flex items-center justify-between gap-2 ${selected ? 'bg-riot-teal/15 border-l-2 border-riot-teal' : 'hover:bg-divider'
                                                                                }`}
                                                                        >
                                                                            <span className="min-w-0">
                                                                                <span className="block text-sm font-bold text-heading truncate">{s.fullName}</span>
                                                                                <span className="block text-[11px] text-heading/45 truncate">{s.email}</span>
                                                                            </span>
                                                                        </button>
                                                                    </li>
                                                                );
                                                            })}
                                                        </ul>
                                                    ) : (
                                                        <p className="text-xs text-heading/40">Aucun nom ne correspond.</p>
                                                    )}
                                                </>
                                            )}

                                            {quickStudentId && (
                                                <div className="rounded-xl border border-divider bg-divider-soft p-4 space-y-3">
                                                    {quickStudent ? (
                                                        <>
                                                            <div className="flex items-start justify-between gap-3">
                                                                <div className="min-w-0">
                                                                    <p className="text-base font-black text-heading truncate">{quickStudent.fullName}</p>
                                                                    <p className="text-xs text-heading/50 truncate">{quickStudent.email}</p>
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    onClick={clearPickedStudent}
                                                                    className="p-2 rounded-lg text-heading/40 hover:text-heading hover:bg-divider transition-colors shrink-0"
                                                                    title="Changer d&apos;étudiant"
                                                                >
                                                                    <X size={18} />
                                                                </button>
                                                            </div>
                                                            {!assignEligible && studentAssignedPacksMap[quickStudent.id]?.size > 0 && (
                                                                <p className="text-xs text-heading/55">
                                                                    Déjà assigné à un groupe de ce niveau. Retirez-le d&apos;abord pour le réaffecter.
                                                                </p>
                                                            )}
                                                            {assignEligible && (
                                                                <div className="pt-1 border-t border-divider-soft">
                                                                    {renderStudentInfo(quickStudent.id, true)}
                                                                </div>
                                                            )}
                                                        </>
                                                    ) : (
                                                        <p className="text-xs text-heading/40">Chargement du profil…</p>
                                                    )}
                                                </div>
                                            )}

                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-heading/35">Groupe / cohorte</label>
                                                <div className="relative">
                                                    <select
                                                        value={quickGroupId}
                                                        onChange={e => setQuickGroupId(e.target.value)}
                                                        disabled={!assignEligible || quickEligibleGroups.length === 0}
                                                        className="w-full appearance-none bg-elevated border border-divider rounded-xl py-3 px-4 pr-11 text-sm text-heading font-bold focus:outline-none focus:ring-1 focus:ring-riot-teal/40 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                                    >
                                                        <option value="">— Choisir un groupe —</option>
                                                        {quickEligibleGroups.map((group: GroupData) => {
                                                            const current = group.students?.length || group._count?.students || 0;
                                                            const indiv = Boolean(group.isIndividual);
                                                            const label = `${indiv ? 'Ind. ' : ''}${group.name}${group.pack ? ` · ${group.pack.name}` : ''} (${current}/${group.capacity})`;
                                                            return (
                                                                <option key={group.id} value={String(group.id)}>
                                                                    {label}
                                                                </option>
                                                            );
                                                        })}
                                                    </select>
                                                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-heading/30 pointer-events-none" size={18} />
                                                </div>
                                            </div>

                                            {assignEligible && quickStudentId && quickEligibleGroups.length === 0 && (
                                                <p className="text-xs text-heading/50">Aucun groupe disponible pour cet abonnement.</p>
                                            )}

                                            <button
                                                type="button"
                                                disabled={!assignEligible || !quickGroupId || actionLoading === Number(quickStudentId)}
                                                onClick={handleQuickAssign}
                                                className="w-full py-3.5 rounded-xl bg-riot-teal/90 hover:bg-riot-teal disabled:opacity-35 disabled:cursor-not-allowed text-black font-black uppercase tracking-[0.15em] text-xs transition-colors flex items-center justify-center gap-2"
                                            >
                                                {actionLoading === Number(quickStudentId) ? (
                                                    <>
                                                        <Loader2 size={16} className="animate-spin" />
                                                        Affectation…
                                                    </>
                                                ) : (
                                                    'Affecter'
                                                )}
                                            </button>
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

/** Language levels (e.g. "English B2") already imply the pack — match first word of level name to pack name.
 *  Pack names are in French ('Pack Anglais', etc.) so we map English prefixes to their French equivalents. */
function getAutoLanguagePack(level: LevelData, allPacks: PackData[]): { id: number; name: string } | null {
    if (!isLanguageCategory(level.category)) return null;
    const prefix = level.name.trim().split(/\s+/)[0];
    if (!prefix) return null;
    const englishToPackWord: Record<string, string> = {
        'english': 'anglais', 'french': 'français', 'german': 'allemand',
        'spanish': 'espagnol', 'italian': 'italien',
        // legacy French prefixes pass through unchanged
        'anglais': 'anglais', 'français': 'français', 'allemand': 'allemand',
        'espagnol': 'espagnol', 'italien': 'italien',
    };
    const searchWord = englishToPackWord[prefix.toLowerCase()] ?? prefix.toLowerCase();
    const m = allPacks.find(
        p => isLanguageCategory(p.category) && p.name.toLowerCase().includes(searchWord)
    );
    return m ? { id: m.id, name: m.name } : null;
}

const CreateGroupModal = ({
    level,
    packs,
    onClose,
    onConfirm
}: {
    level: LevelData;
    packs: PackData[];
    onClose: () => void;
    onConfirm: (packId: number, isIndividual: boolean) => void;
}) => {
    const [step, setStep] = useState<1 | 2>(1);
    const [groupKind, setGroupKind] = useState<'COHORT' | 'INDIVIDUAL'>('COHORT');
    /** Step 2 only: matières scolaires vs secours manuel pour langue si auto-pack introuvable */
    const [step2Mode, setStep2Mode] = useState<'academic' | 'languageManual'>('academic');

    const autoLangPack = getAutoLanguagePack(level, packs);
    const isLangLevel = isLanguageCategory(level.category);
    /** Langue avec correspondance pack : une seule étape (type puis créer), pas de liste matière. */
    const languageUsesAutoPack = isLangLevel && autoLangPack !== null;


    // Matières scolaires (collège, etc.) — même catégorie que le niveau
    const availablePacksAcademic = packs.filter(
        p => p.category === level.category || (level.category === 'COLLÈGE' && p.category === 'GENERAL')
    );
    const packsStep2 =
        step2Mode === 'languageManual'
            ? packs.filter(p => isLanguageCategory(p.category))
            : availablePacksAcademic;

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
                className="relative w-full max-w-2xl bg-card border border-divider rounded-[2rem] p-8 shadow-2xl overflow-hidden"
            >
                <div className="flex items-center justify-between mb-2">
                    <div>
                        <h4 className="text-xl font-black text-heading uppercase tracking-tighter">Créer un groupe</h4>
                        <p className="text-xs font-bold text-subtle uppercase tracking-widest mt-1">{level.name}</p>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-xl bg-card hover:bg-elevated text-body transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {step === 1 ? (
                    <>
                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setGroupKind('COHORT')}
                                className={`py-6 px-4 rounded-2xl border-2 text-left transition-all ${groupKind === 'COHORT'
                                    ? 'border-riot-teal/60 bg-riot-teal/15 text-riot-teal shadow-lg shadow-riot-teal/10'
                                    : 'border-divider-soft bg-divider-soft text-subtle hover:border-divider'
                                    }`}
                            >
                                <span className="text-sm font-black uppercase tracking-wider block">Cohorte</span>
                                <span className="text-[11px] text-heading/40 font-bold mt-2 block">10 places max</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setGroupKind('INDIVIDUAL')}
                                className={`py-6 px-4 rounded-2xl border-2 text-left transition-all ${groupKind === 'INDIVIDUAL'
                                    ? 'border-purple-500/60 bg-purple-500/15 text-purple-200 shadow-lg shadow-purple-500/10'
                                    : 'border-divider-soft bg-divider-soft text-subtle hover:border-divider'
                                    }`}
                            >
                                <span className="text-sm font-black uppercase tracking-wider block">Individuel</span>
                                <span className="text-[11px] text-heading/40 font-bold mt-2 block">1 place</span>
                            </button>
                        </div>
                        <div className="mt-8 flex flex-col gap-3">
                            {languageUsesAutoPack && autoLangPack ? (
                                <button
                                    type="button"
                                    onClick={() => onConfirm(autoLangPack.id, groupKind === 'INDIVIDUAL')}
                                    className="w-full py-4 rounded-xl bg-logo-yellow/90 hover:bg-logo-yellow text-black font-black uppercase tracking-[0.2em] text-xs transition-colors"
                                >
                                    Créer le groupe
                                </button>
                            ) : isLangLevel && !autoLangPack ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setStep2Mode('languageManual');
                                        setStep(2);
                                    }}
                                    className="w-full py-4 rounded-xl bg-logo-yellow/90 hover:bg-logo-yellow text-black font-black uppercase tracking-[0.2em] text-xs transition-colors"
                                >
                                    Suivant
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setStep2Mode('academic');
                                        setStep(2);
                                    }}
                                    className="w-full py-4 rounded-xl bg-logo-yellow/90 hover:bg-logo-yellow text-black font-black uppercase tracking-[0.2em] text-xs transition-colors"
                                >
                                    Suivant
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={onClose}
                                className="w-full py-3 text-xs font-black uppercase tracking-[0.3em] text-heading/30 hover:text-heading transition-colors"
                            >
                                Annuler
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="text-[11px] font-black uppercase tracking-widest text-riot-teal hover:text-riot-teal/80 mb-4"
                        >
                            ← Retour
                        </button>
                        <div className="grid grid-cols-1 gap-3 max-h-[min(360px,50vh)] overflow-y-auto pr-2 scrollbar-thin">
                            {packsStep2.map((pack) => (
                                <button
                                    key={pack.id}
                                    onClick={() => onConfirm(pack.id, groupKind === 'INDIVIDUAL')}
                                    className="w-full p-4 rounded-2xl bg-divider-soft border border-divider-soft hover:bg-riot-teal/10 hover:border-riot-teal/30 transition-all text-left flex items-center justify-between group"
                                >
                                    <div>
                                        <p className="font-bold text-heading group-hover:text-riot-teal transition-colors">{pack.name}</p>
                                        <p className="text-[10px] text-heading/25 uppercase font-black tracking-widest">{pack.category} · {pack.price} DT</p>
                                    </div>
                                    <Plus size={18} className="text-heading/10 group-hover:text-riot-teal transition-colors" />
                                </button>
                            ))}
                            {packsStep2.length === 0 && (
                                <div className="py-10 text-center border-2 border-dashed border-divider rounded-2xl">
                                    <p className="text-sm font-bold text-heading/20">
                                        {step2Mode === 'languageManual'
                                            ? 'Aucun pack langue disponible'
                                            : 'Aucune matière trouvée pour cette catégorie'}
                                    </p>
                                </div>
                            )}
                        </div>
                        <div className="mt-6">
                            <button
                                onClick={onClose}
                                className="w-full py-3 text-xs font-black uppercase tracking-[0.3em] text-heading/30 hover:text-heading transition-colors"
                            >
                                Annuler
                            </button>
                        </div>
                    </>
                )}
            </motion.div>
        </div>
    );
};


// ──────────────────────────────────────────────
// ──────────────────────────────────────────────
// Shared category metadata (used by both modals)
// ──────────────────────────────────────────────
const CATEGORY_META: Record<string, { Icon: React.ComponentType<{ size?: number; className?: string }>; label: string; accent: string }> = {
    'PRIMARY': { Icon: BookOpen, label: 'Primaire', accent: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
    'COLLÈGE': { Icon: GraduationCap, label: 'Collège', accent: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
    'SECOND': { Icon: GraduationCap, label: 'Secondaire', accent: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' },
    'BAC_FRANÇAIS': { Icon: BookOpen, label: 'Bac Lettres', accent: 'text-violet-400 bg-violet-500/10 border-violet-500/20' },
    'Language': { Icon: Globe, label: 'Langues', accent: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
};
const getCatMeta = (cat: string) =>
    CATEGORY_META[cat] ?? { Icon: Package, label: cat, accent: 'text-subtle bg-elevated border-divider' };

// ──────────────────────────────────────────────
// Manage Levels Modal (redesigned — two-panel)
// ──────────────────────────────────────────────
const ManageLevelsModal = ({
    levels, onClose, onRefresh
}: { levels: LevelData[]; onClose: () => void; onRefresh: () => void }) => {
    const [selectedCat, setSelectedCat] = useState<string | null>(null);
    const [addingCat, setAddingCat] = useState(false);
    const [newCatName, setNewCatName] = useState('');
    const [virtualCats, setVirtualCats] = useState<string[]>([]);
    const [levelName, setLevelName] = useState('');
    const [levelOrder, setLevelOrder] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editName, setEditName] = useState('');

    const categoryCounts = useMemo(() => {
        const m = new Map<string, number>();
        levels.forEach(l => m.set(l.category, (m.get(l.category) || 0) + 1));
        return m;
    }, [levels]);

    const allCats = useMemo(
        () => Array.from(new Set([...Array.from(categoryCounts.keys()), ...virtualCats])),
        [categoryCounts, virtualCats]
    );

    const levelsInCat = useMemo(
        () => selectedCat ? levels.filter(l => l.category === selectedCat).sort((a, b) => a.order - b.order) : [],
        [levels, selectedCat]
    );

    const confirmNewCat = () => {
        const name = newCatName.trim().toUpperCase().replace(/\s+/g, '_');
        if (!name) return;
        if (!allCats.includes(name)) setVirtualCats(v => [...v, name]);
        setSelectedCat(name);
        setAddingCat(false);
        setNewCatName('');
    };

    const handleAddLevel = async () => {
        if (!levelName.trim() || !selectedCat) { toast.error('Remplissez le nom du niveau.'); return; }
        setIsSubmitting(true);
        try {
            await api.post('/classes', { name: levelName.trim(), category: selectedCat, order: Number(levelOrder) || 0 });
            toast.success('Niveau ajouté');
            setLevelName('');
            setLevelOrder('');
            onRefresh();
        } catch (e: unknown) {
            const err = e as { response?: { data?: { message?: string } } };
            toast.error(err?.response?.data?.message || 'Erreur');
        } finally { setIsSubmitting(false); }
    };

    const handleUpdate = async (id: number) => {
        if (!editName.trim()) return;
        try {
            await api.patch(`/classes/${id}`, { name: editName.trim() });
            toast.success('Modifié');
            setEditingId(null);
            onRefresh();
        } catch { toast.error('Erreur de mise à jour'); }
    };

    const handleDelete = async (id: number, name: string) => {
        if (!window.confirm(`Supprimer le niveau "${name}" ?`)) return;
        try {
            await api.delete(`/classes/${id}`);
            toast.success('Supprimé');
            onRefresh();
        } catch (e: unknown) {
            const err = e as { response?: { data?: { message?: string } } };
            toast.error(err?.response?.data?.message || 'Erreur de suppression');
        }
    };

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={onClose} className="absolute inset-0 bg-overlay/60 backdrop-blur-md" />
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-5xl bg-card border border-divider rounded-[2rem] shadow-2xl overflow-hidden flex flex-col"
                style={{ maxHeight: '88vh' }}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-8 py-5 border-b border-divider shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-2xl bg-riot-teal/10 border border-riot-teal/20 flex items-center justify-center">
                            <Layers size={18} className="text-riot-teal" />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-heading">Gérer les Niveaux</h3>
                            <p className="text-xs text-subtle mt-0.5">Catégories et niveaux académiques / linguistiques</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-xl hover:bg-elevated text-subtle transition-colors"><X size={20} /></button>
                </div>

                {/* Two-column body */}
                <div className="flex flex-1 overflow-hidden">

                    {/* ── Left: Category sidebar ── */}
                    <div className="w-60 shrink-0 border-r border-divider flex flex-col bg-elevated/20">
                        <p className="text-[10px] font-black text-subtle uppercase tracking-[0.2em] px-5 pt-5 pb-3">Catégories</p>
                        <div className="flex-1 overflow-y-auto space-y-1 px-3">
                            {allCats.map(cat => {
                                const { Icon, label, accent } = getCatMeta(cat);
                                const count = categoryCounts.get(cat) || 0;
                                const isActive = selectedCat === cat;
                                return (
                                    <button
                                        key={cat}
                                        onClick={() => setSelectedCat(isActive ? null : cat)}
                                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all border ${isActive ? `${accent} shadow-sm` : 'text-body hover:bg-elevated border-transparent'}`}
                                    >
                                        <Icon size={14} className={isActive ? '' : 'text-subtle'} />
                                        <span className="flex-1 text-left uppercase tracking-wide truncate">{label}</span>
                                        <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${isActive ? 'bg-black/10' : 'bg-elevated text-subtle'}`}>
                                            {count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* New category form */}
                        <div className="p-3 border-t border-divider mt-1">
                            {addingCat ? (
                                <div className="space-y-2">
                                    <input
                                        autoFocus type="text" placeholder="Ex: TERMINALE"
                                        value={newCatName} onChange={e => setNewCatName(e.target.value)}
                                        onKeyDown={e => { if (e.key === 'Enter') confirmNewCat(); if (e.key === 'Escape') { setAddingCat(false); setNewCatName(''); } }}
                                        className="w-full bg-card border border-divider rounded-xl px-3 py-2 text-sm text-heading outline-none focus:border-riot-teal"
                                    />
                                    <div className="flex gap-2">
                                        <button onClick={confirmNewCat} className="flex-1 py-1.5 rounded-xl bg-riot-teal/10 hover:bg-riot-teal/20 text-riot-teal text-xs font-black uppercase border border-riot-teal/30 transition-colors">Créer</button>
                                        <button onClick={() => { setAddingCat(false); setNewCatName(''); }} className="px-3 py-1.5 rounded-xl hover:bg-elevated text-subtle border border-divider transition-colors"><X size={13} /></button>
                                    </div>
                                </div>
                            ) : (
                                <button
                                    onClick={() => setAddingCat(true)}
                                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-dashed border-divider hover:border-riot-teal/40 hover:text-riot-teal text-subtle text-xs font-black uppercase tracking-widest transition-all"
                                >
                                    <Plus size={13} /> Nouvelle Catégorie
                                </button>
                            )}
                        </div>
                    </div>

                    {/* ── Right: Level list ── */}
                    <div className="flex-1 flex flex-col overflow-hidden">
                        {!selectedCat ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-center p-10 gap-4">
                                <div className="w-16 h-16 rounded-3xl bg-elevated border border-divider flex items-center justify-center">
                                    <Layers size={28} className="text-subtle/40" />
                                </div>
                                <div>
                                    <p className="text-heading font-bold">Sélectionnez une catégorie</p>
                                    <p className="text-subtle text-sm mt-1 max-w-xs">Cliquez sur une catégorie à gauche pour voir ses niveaux, ou créez-en une nouvelle.</p>
                                </div>
                            </div>
                        ) : (
                            <>
                                {/* Category header */}
                                <div className="flex items-center gap-3 px-6 py-4 border-b border-divider shrink-0">
                                    {(() => { const { Icon, accent } = getCatMeta(selectedCat); return <Icon size={15} className={accent.split(' ')[0]} />; })()}
                                    <span className="font-black text-heading text-sm uppercase tracking-widest">{getCatMeta(selectedCat).label}</span>
                                    <span className="text-xs text-subtle ml-1">— {levelsInCat.length} niveau{levelsInCat.length !== 1 ? 'x' : ''}</span>
                                </div>

                                {/* Quick-add form */}
                                <div className="px-6 py-4 bg-elevated/20 border-b border-divider/50 shrink-0">
                                    <p className="text-[10px] font-black text-subtle uppercase tracking-[0.15em] mb-3">+ Ajouter un niveau</p>
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="text" placeholder="Nom du niveau  (ex: English B1, Bac SE…)"
                                            value={levelName} onChange={e => setLevelName(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && handleAddLevel()}
                                            className="flex-1 bg-card border border-divider rounded-xl px-4 py-2.5 text-sm text-heading outline-none focus:border-riot-teal transition-colors"
                                        />
                                        <input
                                            type="number" placeholder="Ordre"
                                            value={levelOrder} onChange={e => setLevelOrder(e.target.value)}
                                            className="w-20 bg-card border border-divider rounded-xl px-3 py-2.5 text-sm text-heading outline-none focus:border-riot-teal text-center"
                                        />
                                        <button
                                            onClick={handleAddLevel} disabled={isSubmitting}
                                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-riot-teal text-black text-xs font-black uppercase tracking-widest hover:bg-riot-teal/90 shadow-md shadow-riot-teal/20 transition-all disabled:opacity-50"
                                        >
                                            {isSubmitting ? <Loader2 size={14} className="animate-spin" /> : <><Plus size={13} /> Ajouter</>}
                                        </button>
                                    </div>
                                </div>

                                {/* Level rows */}
                                <div className="flex-1 overflow-y-auto p-5 space-y-2">
                                    {levelsInCat.length === 0 ? (
                                        <div className="text-center py-12">
                                            <p className="text-subtle text-sm">Aucun niveau dans cette catégorie.</p>
                                            <p className="text-subtle/50 text-xs mt-1">Saisissez le premier niveau ci-dessus.</p>
                                        </div>
                                    ) : levelsInCat.map((l, i) => (
                                        <div key={l.id} className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-card border border-divider hover:border-riot-teal/20 transition-all group">
                                            <span className="w-6 h-6 rounded-lg bg-elevated border border-divider flex items-center justify-center text-[10px] font-black text-subtle shrink-0">{i + 1}</span>
                                            {editingId === l.id ? (
                                                <input
                                                    autoFocus type="text" value={editName}
                                                    onChange={e => setEditName(e.target.value)}
                                                    onKeyDown={e => { if (e.key === 'Enter') handleUpdate(l.id); if (e.key === 'Escape') setEditingId(null); }}
                                                    className="flex-1 bg-elevated border border-riot-teal/40 rounded-xl px-3 py-1.5 text-sm text-heading outline-none"
                                                />
                                            ) : (
                                                <span className="flex-1 font-bold text-heading text-sm">{l.name}</span>
                                            )}
                                            <span className="text-[10px] text-subtle/40 font-medium hidden group-hover:block">#{l.order}</span>
                                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {editingId === l.id ? (
                                                    <>
                                                        <button onClick={() => handleUpdate(l.id)} className="p-1.5 rounded-lg bg-riot-teal/10 hover:bg-riot-teal/20 text-riot-teal border border-riot-teal/20 transition-colors"><ShieldCheck size={13} /></button>
                                                        <button onClick={() => setEditingId(null)} className="p-1.5 rounded-lg hover:bg-elevated text-subtle transition-colors"><X size={13} /></button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <button onClick={() => { setEditingId(l.id); setEditName(l.name); }} className="p-1.5 rounded-lg hover:bg-elevated text-subtle hover:text-heading transition-colors"><Edit2 size={13} /></button>
                                                        <button onClick={() => handleDelete(l.id, l.name)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-subtle hover:text-red-400 transition-colors"><Trash2 size={13} /></button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

// ──────────────────────────────────────────────
// Pack icon helper
// ──────────────────────────────────────────────
const PACK_ICONS: Record<string, string> = {
    brain: '🧠', bolt: '⚡', dna: '🧬', feather: '📝',
    book: '📖', 'book-open': '📚', microscope: '🔬',
    languages: '🌍', code: '💻', art: '🎨', music: '🎵', science: '🔭',
};
const getPackEmoji = (icon?: string | null) => (icon ? PACK_ICONS[icon] ?? '📦' : '📦');

// ──────────────────────────────────────────────
// Manage Packs Modal (redesigned — full CRUD)
// ──────────────────────────────────────────────
const ManagePacksModal = ({
    packs, levels, onClose, onRefresh
}: { packs: PackData[]; levels: LevelData[]; onClose: () => void; onRefresh: () => void }) => {
    const [activeCat, setActiveCat] = useState<string>('ALL');
    const [showAddForm, setShowAddForm] = useState(false);
    const [form, setForm] = useState({ name: '', category: '', description: '', icon: '', price: '150', originalPrice: '', durationMonths: '1' });
    const [customCatInput, setCustomCatInput] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editForm, setEditForm] = useState({ name: '', description: '', category: '', icon: '', price: '', originalPrice: '', durationMonths: '' });
    const [filterText, setFilterText] = useState('');

    const allPackCats = useMemo(() => Array.from(new Set(packs.map(p => p.category))), [packs]);
    const allCatsForSelect = useMemo(
        () => Array.from(new Set([...allPackCats, ...levels.map(l => l.category)])),
        [allPackCats, levels]
    );

    const filteredPacks = useMemo(() => packs.filter(p => {
        const matchesCat = activeCat === 'ALL' || p.category === activeCat;
        const matchesSearch = !filterText || p.name.toLowerCase().includes(filterText.toLowerCase());
        return matchesCat && matchesSearch;
    }), [packs, activeCat, filterText]);

    const resetForm = () => {
        setForm({ name: '', category: '', description: '', icon: '', price: '150', originalPrice: '', durationMonths: '1' });
        setCustomCatInput('');
    };

    const handleCreate = async () => {
        const finalCat = form.category === '__custom'
            ? customCatInput.trim().toUpperCase().replace(/\s+/g, '_')
            : form.category.trim();
        if (!form.name.trim() || !finalCat) { toast.error('Nom et catégorie requis.'); return; }
        setIsSubmitting(true);
        try {
            await api.post('/packs', {
                name: form.name.trim(), category: finalCat,
                description: form.description.trim() || null,
                icon: form.icon.trim() || null,
                price: parseFloat(form.price) || 150,
                originalPrice: form.originalPrice ? parseFloat(form.originalPrice) : null,
                durationMonths: parseInt(form.durationMonths) || 1,
            });
            toast.success('Pack créé avec succès');
            resetForm();
            setShowAddForm(false);
            onRefresh();
        } catch (e: unknown) {
            const err = e as { response?: { data?: { message?: string } } };
            toast.error(err?.response?.data?.message || 'Erreur');
        } finally { setIsSubmitting(false); }
    };

    const handleUpdate = async (id: number) => {
        try {
            await api.patch(`/packs/${id}`, {
                name: editForm.name || undefined,
                description: editForm.description || null,
                category: editForm.category || undefined,
                icon: editForm.icon || null,
                price: editForm.price ? parseFloat(editForm.price) : undefined,
                originalPrice: editForm.originalPrice ? parseFloat(editForm.originalPrice) : null,
                durationMonths: editForm.durationMonths ? parseInt(editForm.durationMonths) : undefined,
            });
            toast.success('Pack mis à jour');
            setEditingId(null);
            onRefresh();
        } catch { toast.error('Erreur de mise à jour'); }
    };

    const handleDelete = async (id: number, name: string) => {
        if (!window.confirm(`Supprimer le pack "${name}" ?`)) return;
        try {
            await api.delete(`/packs/${id}`);
            toast.success('Pack supprimé');
            onRefresh();
        } catch (e: unknown) {
            const err = e as { response?: { data?: { message?: string } } };
            toast.error(err?.response?.data?.message || 'Erreur de suppression');
        }
    };

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={onClose} className="absolute inset-0 bg-overlay/60 backdrop-blur-md" />
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-6xl bg-card border border-divider rounded-[2rem] shadow-2xl overflow-hidden flex flex-col"
                style={{ maxHeight: '90vh' }}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-8 py-5 border-b border-divider shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-2xl bg-riot-gold/10 border border-riot-gold/20 flex items-center justify-center">
                            <Package size={18} className="text-riot-gold" />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-heading">Gérer les Matières / Packs</h3>
                            <p className="text-xs text-subtle mt-0.5">{packs.length} packs — prix, descriptions, icônes</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <motion.button
                            whileTap={{ scale: 0.97 }}
                            onClick={() => { setShowAddForm(v => !v); if (showAddForm) resetForm(); }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest border transition-all ${showAddForm ? 'bg-riot-gold/15 text-riot-gold border-riot-gold/40' : 'bg-elevated hover:bg-divider text-subtle border-divider'}`}
                        >
                            <Plus size={14} /> Nouveau Pack
                        </motion.button>
                        <button onClick={onClose} className="p-2 rounded-xl hover:bg-elevated text-subtle transition-colors"><X size={20} /></button>
                    </div>
                </div>

                {/* Collapsible add form */}
                <AnimatePresence>
                    {showAddForm && (
                        <motion.div
                            key="add-form"
                            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden border-b border-divider shrink-0"
                        >
                            <div className="p-6 bg-elevated/30 space-y-4">
                                <p className="text-[10px] font-black text-subtle uppercase tracking-[0.2em]">Nouveau Pack</p>
                                {/* Row 1: name + category + icon */}
                                <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
                                    <input type="text" placeholder="Nom du pack *"
                                        value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                                        className="md:col-span-2 bg-card border border-divider rounded-xl px-4 py-2.5 text-sm text-heading outline-none focus:border-riot-gold transition-colors" />
                                    <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                                        className="md:col-span-2 bg-card border border-divider rounded-xl px-3 py-2.5 text-sm text-heading outline-none focus:border-riot-gold transition-colors appearance-none cursor-pointer">
                                        <option value="">Catégorie *</option>
                                        {allCatsForSelect.map(c => <option key={c} value={c}>{getCatMeta(c).label}</option>)}
                                        <option value="__custom">➕ Nouvelle catégorie…</option>
                                    </select>
                                    {form.category === '__custom' ? (
                                        <input type="text" placeholder="Nouvelle catégorie (ex: TERMINALE)"
                                            value={customCatInput} onChange={e => setCustomCatInput(e.target.value)}
                                            className="md:col-span-2 bg-card border border-riot-gold/30 rounded-xl px-4 py-2.5 text-sm text-heading outline-none focus:border-riot-gold" />
                                    ) : (
                                        <input type="text" placeholder="Icône (brain, bolt, dna…)"
                                            value={form.icon} onChange={e => setForm(f => ({ ...f, icon: e.target.value }))}
                                            className="md:col-span-2 bg-card border border-divider rounded-xl px-4 py-2.5 text-sm text-heading outline-none focus:border-riot-gold transition-colors" />
                                    )}
                                </div>
                                {/* Row 2: description + price + promo + duration */}
                                <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
                                    <input type="text" placeholder="Description courte"
                                        value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                                        className="md:col-span-3 bg-card border border-divider rounded-xl px-4 py-2.5 text-sm text-heading outline-none focus:border-riot-gold transition-colors" />
                                    <div className="relative">
                                        <input type="number" placeholder="Prix" value={form.price}
                                            onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                                            className="w-full bg-card border border-divider rounded-xl px-4 py-2.5 text-sm text-heading outline-none focus:border-riot-gold pr-12" />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-subtle font-black">TND</span>
                                    </div>
                                    <div className="relative">
                                        <input type="number" placeholder="Prix barré" value={form.originalPrice}
                                            onChange={e => setForm(f => ({ ...f, originalPrice: e.target.value }))}
                                            className="w-full bg-card border border-divider rounded-xl px-4 py-2.5 text-sm text-heading outline-none focus:border-riot-gold pr-12" />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-subtle/50 font-black line-through">TND</span>
                                    </div>
                                    <div className="relative">
                                        <input type="number" placeholder="Durée" value={form.durationMonths}
                                            onChange={e => setForm(f => ({ ...f, durationMonths: e.target.value }))}
                                            className="w-full bg-card border border-divider rounded-xl px-4 py-2.5 text-sm text-heading outline-none focus:border-riot-gold pr-12" />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-subtle font-black">Mois</span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between pt-1">
                                    <p className="text-[10px] text-subtle/60">
                                        Icônes dispo : brain · bolt · dna · feather · book · book-open · microscope · languages · code
                                        {form.icon && <span className="ml-2 text-heading">{getPackEmoji(form.icon)} aperçu</span>}
                                    </p>
                                    <div className="flex gap-2">
                                        <button onClick={() => { resetForm(); setShowAddForm(false); }} className="px-4 py-2 rounded-xl border border-divider text-subtle hover:text-heading text-xs font-black uppercase transition-colors">Annuler</button>
                                        <button onClick={handleCreate} disabled={isSubmitting}
                                            className="flex items-center gap-2 px-6 py-2 rounded-xl bg-riot-gold text-black text-xs font-black uppercase tracking-widest hover:bg-riot-gold/90 shadow-lg shadow-riot-gold/20 transition-all disabled:opacity-50">
                                            {isSubmitting ? <Loader2 size={14} className="animate-spin" /> : <><Plus size={13} /> Créer le Pack</>}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Category filter bar */}
                <div className="flex items-center gap-3 px-6 py-3 border-b border-divider shrink-0 flex-wrap bg-elevated/10">
                    <div className="flex flex-wrap gap-1.5 flex-1">
                        {['ALL', ...allPackCats].map(cat => {
                            const label = cat === 'ALL' ? 'Tous' : getCatMeta(cat).label;
                            const count = cat === 'ALL' ? packs.length : packs.filter(p => p.category === cat).length;
                            return (
                                <button
                                    key={cat} onClick={() => setActiveCat(cat)}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${activeCat === cat ? 'bg-brand-primary text-white border-brand-primary shadow-md shadow-brand-primary/20' : 'bg-card border-divider text-subtle hover:text-heading hover:border-brand-primary/30'}`}
                                >
                                    {label}
                                    <span className={`px-1.5 py-0.5 rounded-md text-[9px] ${activeCat === cat ? 'bg-white/20' : 'bg-elevated'}`}>{count}</span>
                                </button>
                            );
                        })}
                    </div>
                    <div className="relative shrink-0">
                        <input type="text" placeholder="Rechercher…" value={filterText} onChange={e => setFilterText(e.target.value)}
                            className="bg-card border border-divider rounded-xl px-4 py-1.5 pr-8 text-sm text-heading outline-none focus:border-brand-primary w-44 transition-colors" />
                        <Search size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-subtle" />
                    </div>
                </div>

                {/* Pack grid */}
                <div className="flex-1 overflow-y-auto p-6">
                    {filteredPacks.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
                            <Package size={36} className="text-subtle/20" />
                            <p className="text-subtle font-bold">Aucun pack dans cette catégorie.</p>
                            <button onClick={() => setShowAddForm(true)} className="text-xs text-riot-gold font-black uppercase tracking-widest hover:underline">
                                Créer le premier pack →
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {filteredPacks.map(p => {
                                const isEditing = editingId === p.id;
                                const hasPromo = p.originalPrice != null && p.originalPrice > p.price;
                                return (
                                    <div key={p.id}
                                        className={`rounded-2xl border transition-all ${isEditing ? 'border-riot-gold/40 bg-elevated/50 shadow-lg shadow-riot-gold/5' : 'bg-card border-divider hover:border-brand-primary/20'}`}
                                    >
                                        {isEditing ? (
                                            // ── Inline edit form ──
                                            <div className="p-4 space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[10px] font-black text-riot-gold uppercase tracking-widest">Modifier</span>
                                                    <button onClick={() => setEditingId(null)} className="p-1 rounded-lg hover:bg-elevated text-subtle transition-colors"><X size={14} /></button>
                                                </div>
                                                <input type="text" placeholder="Nom" value={editForm.name}
                                                    onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                                                    className="w-full bg-card border border-divider rounded-xl px-3 py-2 text-sm text-heading outline-none focus:border-riot-gold" />
                                                <input type="text" placeholder="Description" value={editForm.description}
                                                    onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))}
                                                    className="w-full bg-card border border-divider rounded-xl px-3 py-2 text-sm text-heading outline-none focus:border-riot-gold" />
                                                <div className="grid grid-cols-2 gap-2">
                                                    <select value={editForm.category} onChange={e => setEditForm(f => ({ ...f, category: e.target.value }))}
                                                        className="bg-card border border-divider rounded-xl px-2 py-2 text-sm text-heading outline-none appearance-none focus:border-riot-gold">
                                                        {allCatsForSelect.map(c => <option key={c} value={c}>{getCatMeta(c).label}</option>)}
                                                    </select>
                                                    <div className="flex items-center gap-2 bg-card border border-divider rounded-xl px-3 py-2">
                                                        <span className="text-base">{getPackEmoji(editForm.icon)}</span>
                                                        <input type="text" placeholder="icône" value={editForm.icon}
                                                            onChange={e => setEditForm(f => ({ ...f, icon: e.target.value }))}
                                                            className="flex-1 bg-transparent text-sm text-heading outline-none" />
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-3 gap-2">
                                                    <div className="relative">
                                                        <input type="number" placeholder="Prix" value={editForm.price}
                                                            onChange={e => setEditForm(f => ({ ...f, price: e.target.value }))}
                                                            className="w-full bg-card border border-divider rounded-xl px-3 py-2 pr-8 text-sm text-heading outline-none" />
                                                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-subtle font-black">TND</span>
                                                    </div>
                                                    <div className="relative">
                                                        <input type="number" placeholder="Barré" value={editForm.originalPrice}
                                                            onChange={e => setEditForm(f => ({ ...f, originalPrice: e.target.value }))}
                                                            className="w-full bg-card border border-divider rounded-xl px-3 py-2 pr-8 text-sm text-heading outline-none" />
                                                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-subtle/50 font-black">TND</span>
                                                    </div>
                                                    <div className="relative">
                                                        <input type="number" placeholder="Mois" value={editForm.durationMonths}
                                                            onChange={e => setEditForm(f => ({ ...f, durationMonths: e.target.value }))}
                                                            className="w-full bg-card border border-divider rounded-xl px-3 py-2 pr-10 text-sm text-heading outline-none" />
                                                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-subtle font-black">Mois</span>
                                                    </div>
                                                </div>
                                                <button onClick={() => handleUpdate(p.id)}
                                                    className="w-full py-2.5 rounded-xl bg-riot-gold text-black text-xs font-black uppercase tracking-widest hover:bg-riot-gold/90 transition-all flex items-center justify-center gap-2">
                                                    <ShieldCheck size={14} /> Enregistrer
                                                </button>
                                            </div>
                                        ) : (
                                            // ── Pack display card ──
                                            <div className="p-4">
                                                <div className="flex items-start justify-between mb-2">
                                                    <div className="flex items-start gap-3">
                                                        <span className="text-2xl mt-0.5 shrink-0">{getPackEmoji(p.icon)}</span>
                                                        <div className="min-w-0">
                                                            <div className="flex items-center gap-2 flex-wrap">
                                                                <p className="font-black text-heading text-sm leading-tight">{p.name}</p>
                                                                {hasPromo && <span className="text-[9px] font-black px-1.5 py-0.5 rounded-md bg-red-500 text-white shrink-0">PROMO</span>}
                                                            </div>
                                                            <span className={`inline-block mt-1 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${getCatMeta(p.category).accent}`}>
                                                                {getCatMeta(p.category).label}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-1 shrink-0 ml-1">
                                                        <button
                                                            onClick={() => {
                                                                setEditingId(p.id);
                                                                setEditForm({ name: p.name, description: p.description || '', category: p.category, icon: p.icon || '', price: String(p.price), originalPrice: String(p.originalPrice || ''), durationMonths: String(p.durationMonths) });
                                                            }}
                                                            className="p-1.5 rounded-lg hover:bg-elevated text-subtle hover:text-heading transition-colors"
                                                        ><Edit2 size={13} /></button>
                                                        <button onClick={() => handleDelete(p.id, p.name)}
                                                            className="p-1.5 rounded-lg hover:bg-red-500/10 text-subtle hover:text-red-400 transition-colors">
                                                            <Trash2 size={13} />
                                                        </button>
                                                    </div>
                                                </div>
                                                {p.description && (
                                                    <p className="text-[11px] text-subtle leading-relaxed line-clamp-2 mb-2">{p.description}</p>
                                                )}
                                                <div className="flex items-center gap-2 pt-2 border-t border-divider-soft">
                                                    {hasPromo && <span className="text-xs line-through text-heading/30 font-bold">{p.originalPrice} TND</span>}
                                                    <span className={`text-sm font-black ${hasPromo ? 'text-emerald-400' : 'text-heading'}`}>{p.price} TND</span>
                                                    <span className="text-subtle/40 text-xs">•</span>
                                                    <span className="text-[10px] text-subtle font-bold">{p.durationMonths} mois</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

// ──────────────────────────────────────────────
// Sub-components for Draggable Categories
// ──────────────────────────────────────────────
interface SortableCategoryItemProps {
    id: string;
    label: string;
    isActive: boolean;
    onClick: () => void;
    Icon: React.ComponentType<{ size?: number; className?: string }>;
}

const SortableCategoryItem = ({ id, label, isActive, onClick, Icon }: SortableCategoryItemProps) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 100 : 1,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <button
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            onClick={onClick}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all touch-none ${isActive
                ? 'bg-gradient-to-br from-indigo-600 to-indigo-700 text-white border-indigo-400 shadow-lg shadow-indigo-600/20'
                : 'bg-card text-subtle border-divider hover:text-heading hover:bg-elevated'
                } ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        >
            <Icon size={14} />
            {label}
        </button>
    );
};

// ──────────────────────────────────────────────
// Main Component
// ──────────────────────────────────────────────
const ClassManagement: React.FC = () => {
    const [levels, setLevels] = useState<LevelData[]>([]);
    const [packs, setPacks] = useState<PackData[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState('ALL');
    const [activeLanguage, setActiveLanguage] = useState('ALL');
    const [searchQuery, setSearchQuery] = useState('');

    const [selectedLevel, setSelectedLevel] = useState<LevelData | null>(null);
    const [levelForNewGroup, setLevelForNewGroup] = useState<LevelData | null>(null);

    const [showManageLevels, setShowManageLevels] = useState(false);
    const [showManagePacks, setShowManagePacks] = useState(false);

    /** Always open the 2-step modal (type cohorte vs individuel, then pack) — no silent auto-create. */
    const handleAddGroupForLevel = useCallback((lvl: LevelData) => {
        setLevelForNewGroup(lvl);
    }, []);

    const fetchLevelsData = useCallback(async () => {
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
    }, []);

    const [orderedCategories, setOrderedCategories] = useState<string[]>([]);
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    useEffect(() => {
        fetchLevelsData();
    }, [fetchLevelsData]);

    // Initialize orderedCategories once levels are loaded
    useEffect(() => {
        if (levels.length > 0) {
            const rawCats = Array.from(new Set(levels.map(l => l.category)));
            const savedOrder = localStorage.getItem('eduplus_category_order');
            if (savedOrder) {
                try {
                    const parsed = JSON.parse(savedOrder) as string[];
                    // Filter out categories that don't exist anymore and add new ones
                    const existing = parsed.filter(c => rawCats.includes(c));
                    const news = rawCats.filter(c => !parsed.includes(c));
                    setOrderedCategories([...existing, ...news]);
                } catch {
                    setOrderedCategories(rawCats);
                }
            } else {
                setOrderedCategories(rawCats);
            }
        }
    }, [levels]);

    const handleCategoryDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (over && active.id !== over.id) {
            setOrderedCategories((items: string[]) => {
                const oldIndex = items.indexOf(active.id as string);
                const newIndex = items.indexOf(over.id as string);
                const next = arrayMove(items, oldIndex, newIndex);
                localStorage.setItem('eduplus_category_order', JSON.stringify(next));
                return next;
            });
        }
    };

    const handleCreateGroup = async (levelId: number, packId: number, isIndividual = false) => {
        try {
            await api.post('/classes/groups', { levelId, packId, isIndividual });
            setLevelForNewGroup(null);
            fetchLevelsData();

            // If the student detail modal is open, refresh it as well
            if (selectedLevel && selectedLevel.id === levelId) {
                // The refresh is handled by StudentDetailModal itself via onRefresh prop
                // but we need to update the local selectedLevel object to reflect additions
                const updatedLevelsRes = await api.get('/classes');
                const updatedLevel = updatedLevelsRes.data.data.find((l: LevelData) => l.id === levelId);
                if (updatedLevel) setSelectedLevel(updatedLevel);
            }
            toast.success('Groupe créé avec succès');
        } catch (error) {
            console.error("Failed to create group", error);
            toast.error("Échec de la création du groupe");
        }
    };

    const handleDeleteGroup = useCallback(async (groupId: number) => {
        if (!window.confirm('Voulez-vous vraiment supprimer ce groupe ? Cette action est irréversible.')) return;

        try {
            await api.delete(`/classes/groups/${groupId}`);
            fetchLevelsData();

            // If the student detail modal is open, refresh it
            if (selectedLevel) {
                const updatedLevelsRes = await api.get('/classes');
                const updatedLevel = updatedLevelsRes.data.data.find((l: LevelData) => l.id === selectedLevel.id);
                if (updatedLevel) setSelectedLevel(updatedLevel);
            }
            toast.success('Groupe supprimé avec succès');
        } catch (error: unknown) {
            const err = error as { response?: { data?: { message?: string } } };
            const msg = err.response?.data?.message || "Échec de la suppression du groupe";
            toast.error(msg);
        }
    }, [selectedLevel, fetchLevelsData]);

    // Extract unique categories
    // Categories are now managed via orderedCategories state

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
            {showManageLevels && <ManageLevelsModal levels={levels} onClose={() => setShowManageLevels(false)} onRefresh={fetchLevelsData} />}
            {showManagePacks && <ManagePacksModal packs={packs} levels={levels} onClose={() => setShowManagePacks(false)} onRefresh={fetchLevelsData} />}

            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div>
                    <h2 className="text-4xl font-black text-heading mb-2">Classes & Cohortes 🏛️</h2>
                    <p className="text-body font-medium">Structurez vos niveaux, gérez les groupes et affectez les étudiants.</p>
                </div>
                <div className="flex items-center gap-4">
                    <motion.button
                        whileHover={{ scale: 1.02, y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setShowManageLevels(true)}
                        className="group flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-gradient-to-br from-riot-teal/20 to-riot-teal/5 hover:from-riot-teal/30 hover:to-riot-teal/10 text-riot-teal border border-riot-teal/30 font-black tracking-widest text-[10px] uppercase transition-all shadow-lg shadow-riot-teal/5 hover:shadow-riot-teal/10"
                    >
                        <div className="p-1.5 rounded-lg bg-riot-teal/10 group-hover:bg-riot-teal/20 transition-colors">
                            <GraduationCap size={16} />
                        </div>
                        Gérer Niveaux & Catégories
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.02, y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setShowManagePacks(true)}
                        className="group flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-gradient-to-br from-riot-gold/20 to-riot-gold/5 hover:from-riot-gold/30 hover:to-riot-gold/10 text-riot-gold border border-riot-gold/30 font-black tracking-widest text-[10px] uppercase transition-all shadow-lg shadow-riot-gold/5 hover:shadow-riot-gold/10"
                    >
                        <div className="p-1.5 rounded-lg bg-riot-gold/10 group-hover:bg-riot-gold/20 transition-colors">
                            <Package size={16} />
                        </div>
                        Gérer Matières
                    </motion.button>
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
                    <div key={i} className="flex items-center gap-4 p-5 bg-card border border-divider rounded-2xl hover:bg-divider-soft transition-all">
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
                    <div className="flex flex-wrap gap-2 flex-1 items-center">
                        <button
                            onClick={() => setActiveCategory('ALL')}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${activeCategory === 'ALL'
                                ? 'bg-gradient-to-br from-indigo-600 to-indigo-700 text-white border-indigo-400 shadow-lg shadow-indigo-600/20'
                                : 'bg-card text-subtle border-divider hover:text-heading hover:bg-elevated'
                                }`}
                        >
                            <Filter size={14} />
                            Tout
                        </button>

                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleCategoryDragEnd}
                        >
                            <SortableContext items={orderedCategories} strategy={horizontalListSortingStrategy}>
                                <div className="flex flex-wrap gap-2">
                                    {orderedCategories.map((cat) => {
                                        const Icon = categoryIcons[cat] || Filter;
                                        return (
                                            <SortableCategoryItem
                                                key={cat}
                                                id={cat}
                                                label={categoryLabels[cat] || cat}
                                                isActive={activeCategory === cat}
                                                onClick={() => setActiveCategory(cat)}
                                                Icon={Icon}
                                            />
                                        );
                                    })}
                                </div>
                            </SortableContext>
                        </DndContext>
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
                            className="p-8 rounded-[2.5rem] bg-card border border-divider hover:bg-divider-soft hover:border-divider transition-all group relative overflow-hidden flex flex-col h-full cursor-pointer"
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
                                                className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 ${group.isIndividual
                                                    ? 'bg-purple-500/10 border-purple-500/20 text-purple-400'
                                                    : (group._count?.students || group.currentCount) >= group.capacity ? 'bg-red-500/10 border-red-500/20 text-red-400'
                                                        : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                                                    }`}
                                            >
                                                {group.isIndividual && '👤 '}{group.name}{group.pack ? ` · ${group.pack.name}` : ''} ({(group._count?.students || group.currentCount)}/{group.capacity})
                                            </div>
                                        ))}
                                    </div>
                                    {(!lvl.groups || lvl.groups.length === 0) && (
                                        <span className="text-sm text-subtle italic">Aucun groupe</span>
                                    )}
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
                        key={levelForNewGroup.id}
                        level={levelForNewGroup}
                        packs={packs}
                        onClose={() => setLevelForNewGroup(null)}
                        onConfirm={(packId, isIndividual) => handleCreateGroup(levelForNewGroup.id, packId, isIndividual)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default ClassManagement;
