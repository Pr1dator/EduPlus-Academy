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
    ShieldCheck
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
            const lang = parts[0].toUpperCase(); // ANGLAIS, FRANÇAIS
            const levelCode = parts[1]; // A1, A2...

            // Map to database language names
            const dbLangMap: Record<string, string> = {
                'ANGLAIS': 'ENGLISH',
                'FRANÇAIS': 'FRENCH',
                'ITALIEN': 'ITALIAN',
                'ALLEMAND': 'GERMAN',
                'ESPAGNOL': 'SPANISH'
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

/** Langue levels (e.g. "Anglais B2") already imply the pack — match first word of level name to pack name. */
function getAutoLanguagePack(level: LevelData, allPacks: PackData[]): { id: number; name: string } | null {
    if (!isLanguageCategory(level.category)) return null;
    const prefix = level.name.trim().split(/\s+/)[0];
    if (!prefix) return null;
    const m = allPacks.find(
        p => isLanguageCategory(p.category) && p.name.toLowerCase().includes(prefix.toLowerCase())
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
// Manage Levels Modal
// ──────────────────────────────────────────────
const ManageLevelsModal = ({
    levels,
    onClose,
    onRefresh
}: {
    levels: LevelData[];
    onClose: () => void;
    onRefresh: () => void;
}) => {
    const [category, setCategory] = useState('');
    const [name, setName] = useState('');
    const [filterText, setFilterText] = useState('');
    const [activeFilterCategory, setActiveFilterCategory] = useState<string>('ALL');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingLevelId, setEditingLevelId] = useState<number | null>(null);
    const [editLevelName, setEditLevelName] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);

    const existingCategories = Array.from(new Set(levels.map(l => l.category)));

    const handleCreateLevel = async () => {
        if (!name || !category) {
            toast.error("Veuillez remplir le nom et la catégorie.");
            return;
        }
        try {
            setIsSubmitting(true);
            await api.post('/classes', { name, category, order: 0 });
            toast.success("Niveau ajouté avec succès");
            setName('');
            onRefresh();
        } catch (e: unknown) {
            const err = e as { response?: { data?: { message?: string } } };
            toast.error(err.response?.data?.message || "Erreur lors de l'ajout du niveau");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUpdateLevel = async (id: number) => {
        try {
            await api.patch(`/classes/${id}`, { name: editLevelName });
            toast.success("Niveau mis à jour");
            setEditingLevelId(null);
            onRefresh();
        } catch {
            toast.error("Erreur de mise à jour");
        }
    };

    const handleDeleteLevel = async (id: number) => {
        if (!window.confirm("Voulez-vous vraiment supprimer ce niveau ?")) return;
        try {
            await api.delete(`/classes/${id}`);
            toast.success("Niveau supprimé");
            onRefresh();
        } catch (e: unknown) {
            const err = e as { response?: { data?: { message?: string } } };
            toast.error(err.response?.data?.message || "Erreur de suppression");
        }
    };

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-overlay/60 backdrop-blur-md"
            />
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-5xl bg-card border border-divider rounded-[2rem] p-8 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-black text-heading">Gérer les Niveaux</h3>
                    <button onClick={onClose} className="p-2 rounded-xl bg-card hover:bg-elevated text-body transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Add New Level Form */}
                <div className="bg-divider-soft border border-divider p-5 rounded-2xl mb-8 space-y-4">
                    <h4 className="text-sm font-bold text-heading">Ajouter un nouveau niveau (ou Catégorie)</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="relative flex flex-col justify-center">
                            <input
                                type="text"
                                placeholder="Catégorie (Existante ou Nouvelle)"
                                value={category}
                                onChange={e => { setCategory(e.target.value); setShowSuggestions(true); }}
                                onFocus={() => setShowSuggestions(true)}
                                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                                className="bg-card w-full border border-divider rounded-xl px-4 py-2 text-sm text-heading outline-none focus:border-brand-primary"
                            />
                            {showSuggestions && existingCategories.filter(c => typeof c === 'string' && c.toLowerCase().includes(category.toLowerCase())).length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-elevated border border-divider rounded-xl shadow-2xl z-50 overflow-hidden max-h-48 overflow-y-auto">
                                    {existingCategories.filter(c => typeof c === 'string' && c.toLowerCase().includes(category.toLowerCase())).map(cat => (
                                        <div
                                            key={cat as string}
                                            className="px-4 py-3 text-sm text-heading hover:bg-divider transition-colors cursor-pointer"
                                            onMouseDown={() => { setCategory(cat as string); setShowSuggestions(false); }}
                                        >
                                            {cat as string}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                placeholder="Nom du Niveau (ex: 5ème)"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                className="bg-card flex-1 border border-divider rounded-xl px-4 py-2 text-sm text-heading outline-none focus:border-brand-primary"
                            />
                            <button
                                onClick={handleCreateLevel}
                                disabled={isSubmitting}
                                className="flex-1 rounded-xl bg-riot-teal/10 hover:bg-riot-teal/20 border border-riot-teal/30 text-riot-teal text-xs font-bold uppercase transition-colors"
                            >
                                {isSubmitting ? <Loader2 size={16} className="animate-spin mx-auto" /> : "Ajouter"}
                            </button>
                        </div>
                    </div>
                </div>

                {/* List Existing Levels */}
                <h4 className="text-sm font-bold text-heading mb-4">Niveaux Existants</h4>
                <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 mb-6 bg-card border border-divider p-2 rounded-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            onClick={() => setActiveFilterCategory('ALL')}
                            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-colors flex items-center gap-2 ${activeFilterCategory === 'ALL'
                                    ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20'
                                    : 'bg-card border border-divider text-subtle hover:bg-brand-primary/10 hover:text-brand-primary'
                                }`}
                        >
                            <Filter size={14} /> TOUT
                        </button>
                        {existingCategories.map(cat => (
                            <button
                                key={cat as string}
                                onClick={() => setActiveFilterCategory(cat as string)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-colors ${activeFilterCategory === (cat as string)
                                        ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20'
                                        : 'bg-card border border-divider text-subtle hover:bg-brand-primary/10 hover:text-brand-primary'
                                    }`}
                            >
                                {cat as string}
                            </button>
                        ))}
                    </div>
                    <div className="relative w-full xl:w-64 shrink-0">
                        <input
                            type="text"
                            placeholder="Rechercher un niveau..."
                            value={filterText}
                            onChange={(e) => setFilterText(e.target.value)}
                            className="bg-card w-full border border-divider rounded-xl px-4 py-2 pr-10 text-sm text-heading outline-none focus:border-brand-primary"
                        />
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-subtle" size={16} />
                    </div>
                </div>
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin">
                    {levels.filter(l => {
                        const matchesSearch = l.name.toLowerCase().includes(filterText.toLowerCase()) || l.category.toLowerCase().includes(filterText.toLowerCase());
                        const matchesCat = activeFilterCategory === 'ALL' || l.category === activeFilterCategory;
                        return matchesSearch && matchesCat;
                    }).map(l => (
                        <div key={l.id} className="flex justify-between items-center p-4 rounded-xl bg-card border border-divider hover:border-brand-primary/30 transition-colors">
                            <div className="flex-1 mr-4">
                                {editingLevelId === l.id ? (
                                    <input
                                        autoFocus
                                        type="text"
                                        value={editLevelName}
                                        onChange={e => setEditLevelName(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && handleUpdateLevel(l.id)}
                                        onBlur={() => setEditingLevelId(null)}
                                        className="bg-divider-soft border border-riot-teal/30 rounded-lg px-3 py-1.5 text-heading outline-none w-full"
                                    />
                                ) : (
                                    <>
                                        <p className="font-bold text-heading text-lg">{l.name}</p>
                                        <p className="text-[10px] uppercase font-black text-subtle tracking-widest mt-1">{l.category}</p>
                                    </>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => {
                                        setEditingLevelId(l.id);
                                        setEditLevelName(l.name);
                                    }}
                                    className="flex items-center gap-2 px-3 py-2 text-riot-teal hover:bg-riot-teal/10 rounded-lg transition-all border border-transparent hover:border-riot-teal/30 group/btn"
                                >
                                    <Edit2 size={14} />
                                    <span className="text-[10px] font-black uppercase tracking-widest">Modifier</span>
                                </button>
                                <button
                                    onClick={() => handleDeleteLevel(l.id)}
                                    className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors border border-transparent hover:border-red-500/30"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </motion.div>
        </div>
    );
};

// ──────────────────────────────────────────────
// Manage Packs Modal
// ──────────────────────────────────────────────
const ManagePacksModal = ({
    packs,
    levels,
    onClose,
    onRefresh
}: {
    packs: PackData[];
    levels: LevelData[];
    onClose: () => void;
    onRefresh: () => void;
}) => {
    const [category, setCategory] = useState('');
    const [name, setName] = useState('');
    const [price, setPrice] = useState<number>(150);
    const [originalPrice, setOriginalPrice] = useState<number | string>('');
    const [durationMonths, setDurationMonths] = useState<number>(1);
    const [filterText, setFilterText] = useState('');
    const [activeFilterCategory, setActiveFilterCategory] = useState<string>('ALL');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingPackId, setEditingPackId] = useState<number | null>(null);
    const [editPackData, setEditPackData] = useState({ price: 0, originalPrice: 0 as number | null });
    const [showSuggestions, setShowSuggestions] = useState(false);

    const existingCategories = Array.from(new Set(levels.map(l => l.category)));

    const handleCreatePack = async () => {
        if (!name || !category) {
            toast.error("Veuillez remplir le nom et la catégorie.");
            return;
        }
        try {
            setIsSubmitting(true);
            await api.post('/packs', { name, category, price, originalPrice: originalPrice || null, durationMonths });
            toast.success("Pack ajouté avec succès");
            setName('');
            onRefresh();
        } catch (e: unknown) {
            const err = e as { response?: { data?: { message?: string } } };
            toast.error(err.response?.data?.message || "Erreur lors de l'ajout du pack");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUpdatePack = async (id: number) => {
        try {
            await api.patch(`/packs/${id}`, {
                price: editPackData.price,
                originalPrice: editPackData.originalPrice || null
            });
            toast.success("Pack mis à jour");
            setEditingPackId(null);
            onRefresh();
        } catch {
            toast.error("Erreur de mise à jour");
        }
    };

    const handleDeletePack = async (id: number) => {
        if (!window.confirm("Voulez-vous vraiment supprimer ce pack ?")) return;
        try {
            await api.delete(`/packs/${id}`);
            toast.success("Pack supprimé");
            onRefresh();
        } catch (e: unknown) {
            const err = e as { response?: { data?: { message?: string } } };
            toast.error(err.response?.data?.message || "Erreur de suppression");
        }
    };

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-overlay/60 backdrop-blur-md"
            />
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-6xl bg-card border border-divider rounded-[2rem] p-8 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-black text-heading">Gérer les Matières</h3>
                    <button onClick={onClose} className="p-2 rounded-xl bg-card hover:bg-elevated text-body transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Add New Pack Form */}
                <div className="bg-divider-soft border border-divider p-5 rounded-2xl mb-8 space-y-4">
                    <h4 className="text-sm font-bold text-heading">Ajouter un nouveau pack</h4>
                    <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                        <div className="relative col-span-2">
                            <input
                                type="text"
                                placeholder="Catégorie"
                                value={category}
                                onChange={e => { setCategory(e.target.value); setShowSuggestions(true); }}
                                onFocus={() => setShowSuggestions(true)}
                                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                                className="bg-card w-full border border-divider rounded-xl px-4 py-2 text-sm text-heading outline-none focus:border-brand-primary"
                            />
                            {showSuggestions && existingCategories.filter(c => typeof c === 'string' && c.toLowerCase().includes(category.toLowerCase())).length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-elevated border border-divider rounded-xl shadow-2xl z-50 overflow-hidden max-h-48 overflow-y-auto">
                                    {existingCategories.filter(c => typeof c === 'string' && c.toLowerCase().includes(category.toLowerCase())).map(cat => (
                                        <div
                                            key={cat as string}
                                            className="px-4 py-3 text-sm text-heading hover:bg-divider transition-colors cursor-pointer"
                                            onMouseDown={() => { setCategory(cat as string); setShowSuggestions(false); }}
                                        >
                                            {cat as string}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        <input
                            type="text"
                            placeholder="Nom (ex: Pack Math)"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            className="bg-card col-span-2 border border-divider rounded-xl px-4 py-2 text-sm text-heading outline-none focus:border-brand-primary"
                        />
                        <input
                            type="number"
                            placeholder="Prix (TND)"
                            value={price}
                            onChange={e => setPrice(parseFloat(e.target.value) || 0)}
                            className="bg-card border border-divider rounded-xl px-4 py-2 text-sm text-heading outline-none focus:border-brand-primary"
                        />
                        <div className="flex gap-2">
                            <input
                                type="number"
                                placeholder="Prix Original (Promo)"
                                value={originalPrice}
                                onChange={e => setOriginalPrice(e.target.value)}
                                className="bg-card w-full border border-divider rounded-xl px-4 py-2 text-sm text-heading outline-none focus:border-brand-primary"
                            />
                            <input
                                type="number"
                                placeholder="Heures"
                                value={durationMonths}
                                onChange={e => setDurationMonths(parseInt(e.target.value) || 0)}
                                className="bg-card w-full border border-divider rounded-xl px-2 py-2 text-sm text-heading outline-none focus:border-brand-primary"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end">
                        <button
                            onClick={handleCreatePack}
                            disabled={isSubmitting}
                            className="px-6 py-2 rounded-xl bg-riot-teal/10 hover:bg-riot-teal/20 border border-riot-teal/30 text-riot-teal text-xs font-bold uppercase transition-colors"
                        >
                            {isSubmitting ? <Loader2 size={16} className="animate-spin mx-auto" /> : "Ajouter le Pack"}
                        </button>
                    </div>
                </div>

                {/* List Existing Packs */}
                <h4 className="text-sm font-bold text-heading mb-4">Packs Existants</h4>
                <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 mb-6 bg-card border border-divider p-2 rounded-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            onClick={() => setActiveFilterCategory('ALL')}
                            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-colors flex items-center gap-2 ${activeFilterCategory === 'ALL'
                                    ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20'
                                    : 'bg-card border border-divider text-subtle hover:bg-brand-primary/10 hover:text-brand-primary'
                                }`}
                        >
                            <Filter size={14} /> TOUT
                        </button>
                        {existingCategories.map(cat => (
                            <button
                                key={cat as string}
                                onClick={() => setActiveFilterCategory(cat as string)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-colors ${activeFilterCategory === (cat as string)
                                        ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20'
                                        : 'bg-card border border-divider text-subtle hover:bg-brand-primary/10 hover:text-brand-primary'
                                    }`}
                            >
                                {cat as string}
                            </button>
                        ))}
                    </div>
                    <div className="relative w-full xl:w-64 shrink-0">
                        <input
                            type="text"
                            placeholder="Rechercher un pack..."
                            value={filterText}
                            onChange={(e) => setFilterText(e.target.value)}
                            className="bg-card w-full border border-divider rounded-xl px-4 py-2 pr-10 text-sm text-heading outline-none focus:border-brand-primary"
                        />
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-subtle" size={16} />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin">
                    {packs.filter(p => {
                        const matchesSearch = p.name.toLowerCase().includes(filterText.toLowerCase()) || p.category.toLowerCase().includes(filterText.toLowerCase());
                        const matchesCat = activeFilterCategory === 'ALL' || p.category === activeFilterCategory;
                        return matchesSearch && matchesCat;
                    }).map(p => (
                        <div key={p.id} className="flex justify-between items-center p-4 rounded-xl bg-card border border-divider hover:border-brand-primary/30 transition-colors group">
                            <div className="flex-1 mr-4">
                                <p className="font-bold text-heading truncate text-lg flex items-center gap-2">
                                    {p.name}
                                    {p.originalPrice && p.originalPrice > p.price && (
                                        <span className="bg-red-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-md animate-pulse">PROMO</span>
                                    )}
                                </p>

                                {editingPackId === p.id ? (
                                    <div className="flex items-center gap-3 mt-3 bg-white/5 p-3 rounded-xl border border-riot-teal/20">
                                        <div className="flex-1">
                                            <p className="text-[10px] font-black text-riot-teal uppercase tracking-widest mb-1">Prix Promo</p>
                                            <input
                                                autoFocus
                                                type="number"
                                                value={editPackData.price}
                                                onChange={e => setEditPackData({ ...editPackData, price: parseFloat(e.target.value) || 0 })}
                                                className="bg-card border border-divider rounded-lg px-3 py-2 text-sm text-heading outline-none w-full focus:border-riot-teal"
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-[10px] font-black text-subtle uppercase tracking-widest mb-1">Prix Réel (Barré)</p>
                                            <input
                                                type="number"
                                                value={editPackData.originalPrice || ''}
                                                onChange={e => setEditPackData({ ...editPackData, originalPrice: e.target.value ? parseFloat(e.target.value) : null })}
                                                placeholder="Sans promo"
                                                className="bg-card border border-divider rounded-lg px-3 py-2 text-sm text-heading outline-none w-full"
                                            />
                                        </div>
                                        <button
                                            onClick={() => handleUpdatePack(p.id)}
                                            className="self-end mb-1 p-2.5 bg-riot-teal text-black rounded-xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-riot-teal/20"
                                            title="Enregistrer"
                                        >
                                            <ShieldCheck size={18} />
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-3 mt-1 cursor-pointer group/price" onClick={() => {
                                        setEditingPackId(p.id);
                                        setEditPackData({ price: p.price, originalPrice: p.originalPrice ?? null });
                                    }}>
                                        <p className="text-[10px] uppercase font-black text-subtle tracking-widest">{p.category} • {p.durationMonths} Mois</p>
                                        <div className="h-4 w-px bg-divider mx-1" />
                                        <div className="flex items-center gap-2">
                                            {p.originalPrice && p.originalPrice > p.price && (
                                                <span className="text-xs line-through text-heading/30 font-bold">{p.originalPrice} TND</span>
                                            )}
                                            <span className={`text-sm font-black tracking-tighter ${p.originalPrice && p.originalPrice > p.price ? 'text-emerald-400' : 'text-heading'}`}>
                                                {p.price} TND
                                            </span>
                                            <Edit2 size={10} className="text-subtle opacity-0 group-hover/price:opacity-100 transition-opacity" />
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => handleDeletePack(p.id)}
                                    className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors border border-transparent hover:border-red-500/30"
                                    title="Supprimer"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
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
