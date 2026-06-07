import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    Users,
    Award,
    AlertCircle,
    Search,
    Loader2,
    Clock,
    RefreshCw,
    ChevronDown,
    Filter
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../lib/api';
import { getImageUrl } from '../../lib/utils';

interface StudentData {
    id: number;
    name: string;
    email: string;
    avatar: string | null;
    classInfo: string;
    progress: number;
    completedLessons: number;
    totalLessons: number;
    avgScore: number | null;
    quizCount: number;
    lastActive: string;
    status: string;
}

interface MonitoringStats {
    avgCompletion: number;
    newEnrollmentsThisMonth: number;
    totalStudents: number;
    inactiveCount: number;
}

const StudentMonitoring: React.FC = () => {
    const [students, setStudents] = useState<StudentData[]>([]);
    const [stats, setStats] = useState<MonitoringStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedClass, setSelectedClass] = useState('');
    const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
    const [classDropdownOpen, setClassDropdownOpen] = useState(false);

    const fetchData = useCallback(async (isManual = false) => {
        try {
            if (isManual) setRefreshing(true);
            else setLoading(true);

            const res = await api.get('/trainer/students');
            if (res.data.status === 'success') {
                setStudents(res.data.data.students);
                setStats(res.data.data.stats);
                setLastRefresh(new Date());
            }
        } catch (err) {
            console.error('Error fetching student monitoring:', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Close class dropdown when clicking outside
    useEffect(() => {
        const handleClick = () => setClassDropdownOpen(false);
        if (classDropdownOpen) {
            document.addEventListener('click', handleClick);
        }
        return () => document.removeEventListener('click', handleClick);
    }, [classDropdownOpen]);

    const uniqueClasses = useMemo(() => {
        const classes = new Set(students.map(s => s.classInfo));
        return Array.from(classes).sort();
    }, [students]);

    const formatLastActive = (isoDate: string) => {
        const now = new Date();
        const d = new Date(isoDate);
        const diffMs = now.getTime() - d.getTime();
        const diffMin = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMin < 5) return 'En ligne';
        if (diffMin < 60) return `Il y a ${diffMin} min`;
        if (diffHours < 24) return `Il y a ${diffHours}h`;
        if (diffDays < 7) return `Il y a ${diffDays}j`;
        if (diffDays < 30) return `Il y a ${Math.floor(diffDays / 7)} sem.`;
        return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Presque fini': return 'bg-emerald-500/10 text-emerald-500';
            case 'En avance': return 'bg-riot-teal/10 text-riot-teal';
            case 'Régulier': return 'bg-logo-blue/10 text-logo-blue';
            case 'Début': return 'bg-elevated text-subtle';
            default: return 'bg-elevated text-subtle';
        }
    };

    const filteredStudents = useMemo(() => {
        return students.filter(s => {
            const matchesSearch =
                s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                s.email.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesClass = !selectedClass || s.classInfo === selectedClass;
            return matchesSearch && matchesClass;
        });
    }, [students, searchQuery, selectedClass]);

    const filteredStats = useMemo(() => {
        if (!selectedClass) return stats;
        const subset = filteredStudents;
        if (subset.length === 0) return { avgCompletion: 0, newEnrollmentsThisMonth: 0, totalStudents: 0, inactiveCount: 0 };
        const twoWeeksAgo = new Date();
        twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
        return {
            avgCompletion: Math.round(subset.reduce((s, st) => s + st.progress, 0) / subset.length),
            newEnrollmentsThisMonth: stats?.newEnrollmentsThisMonth ?? 0,
            totalStudents: subset.length,
            inactiveCount: subset.filter(s => new Date(s.lastActive) < twoWeeksAgo).length,
        };
    }, [filteredStudents, selectedClass, stats]);

    if (loading) {
        return (
            <div className="flex items-center justify-center py-32">
                <Loader2 className="w-10 h-10 text-logo-blue animate-spin" />
            </div>
        );
    }

    const displayStats = filteredStats;

    return (
        <div className="space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black text-heading">Suivi des Étudiants</h2>
                    <p className="text-body font-medium">Analysez les performances individuelles et collectives de vos classes.</p>
                </div>
                <div className="flex items-center gap-3">
                    {lastRefresh && (
                        <span className="text-[10px] text-subtle font-medium">
                            Mis à jour {formatLastActive(lastRefresh.toISOString())}
                        </span>
                    )}
                    <button
                        onClick={() => fetchData(true)}
                        disabled={refreshing}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-card border border-divider text-body font-bold text-sm hover:text-heading hover:border-divider transition-all disabled:opacity-50"
                    >
                        <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                        Actualiser
                    </button>
                </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    {
                        icon: Users,
                        value: displayStats ? displayStats.totalStudents.toString() : '—',
                        label: selectedClass ? `Étudiants — ${selectedClass}` : 'Étudiants Inscrits',
                        color: 'text-logo-blue',
                    },
                    {
                        icon: Award,
                        value: displayStats ? displayStats.newEnrollmentsThisMonth.toString() : '—',
                        label: 'Inscriptions ce mois',
                        color: 'text-logo-yellow',
                    },
                    {
                        icon: AlertCircle,
                        value: displayStats ? displayStats.inactiveCount.toString() : '—',
                        label: 'Inactifs (+14 jours)',
                        color: displayStats && displayStats.inactiveCount > 0 ? 'text-red-400' : 'text-emerald-500',
                    },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="p-8 rounded-[2.5rem] bg-white/[0.03] border border-divider relative overflow-hidden group"
                    >
                        <div className="relative z-10">
                            <stat.icon className={`w-8 h-8 ${stat.color} mb-6 opacity-50 group-hover:opacity-100 transition-opacity`} />
                            <h4 className="text-4xl font-black mb-1 text-heading">{stat.value}</h4>
                            <p className="text-subtle text-[10px] font-black uppercase tracking-widest">{stat.label}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Student Table/List */}
            <div className="bg-white/[0.03] border border-divider rounded-[3rem] overflow-hidden">
                <div className="p-8 border-b border-divider-soft flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <h3 className="text-xl font-black text-heading">Liste des Étudiants</h3>
                        {selectedClass && (
                            <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-logo-blue/10 text-logo-blue border border-logo-blue/20">
                                {selectedClass}
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                        {/* Class filter dropdown */}
                        <div className="relative" onClick={e => e.stopPropagation()}>
                            <button
                                onClick={() => setClassDropdownOpen(v => !v)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-bold transition-all ${
                                    selectedClass
                                        ? 'bg-logo-blue/10 border-logo-blue/30 text-logo-blue'
                                        : 'bg-elevated border-divider-soft text-body hover:text-heading'
                                }`}
                            >
                                <Filter className="w-4 h-4" />
                                {selectedClass || 'Toutes les classes'}
                                <ChevronDown className={`w-3 h-3 transition-transform ${classDropdownOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {classDropdownOpen && (
                                <div className="absolute right-0 top-full mt-2 z-50 w-64 bg-card border border-divider rounded-2xl shadow-2xl overflow-hidden">
                                    <button
                                        onClick={() => { setSelectedClass(''); setClassDropdownOpen(false); }}
                                        className={`w-full text-left px-4 py-3 text-sm font-bold transition-colors ${!selectedClass ? 'text-logo-blue bg-logo-blue/5' : 'text-body hover:text-heading hover:bg-elevated'}`}
                                    >
                                        Toutes les classes
                                    </button>
                                    {uniqueClasses.map(cls => (
                                        <button
                                            key={cls}
                                            onClick={() => { setSelectedClass(cls); setClassDropdownOpen(false); }}
                                            className={`w-full text-left px-4 py-3 text-sm font-bold transition-colors border-t border-divider-soft ${selectedClass === cls ? 'text-logo-blue bg-logo-blue/5' : 'text-body hover:text-heading hover:bg-elevated'}`}
                                        >
                                            {cls}
                                        </button>
                                    ))}
                                    {uniqueClasses.length === 0 && (
                                        <p className="px-4 py-3 text-xs text-subtle italic">Aucune classe disponible</p>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Search */}
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-subtle" />
                            <input
                                type="text"
                                placeholder="Rechercher..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="bg-elevated border border-divider-soft rounded-xl pl-12 pr-6 py-2 text-sm text-heading focus:outline-none focus:border-logo-blue transition-all"
                            />
                        </div>
                    </div>
                </div>

                {/* Active filters row */}
                {(selectedClass || searchQuery) && (
                    <div className="px-8 py-3 border-b border-divider-soft bg-elevated/30 flex items-center gap-3 text-xs text-subtle font-medium">
                        <span>{filteredStudents.length} résultat{filteredStudents.length !== 1 ? 's' : ''}</span>
                        {selectedClass && (
                            <button
                                onClick={() => setSelectedClass('')}
                                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-logo-blue/10 text-logo-blue font-bold hover:bg-logo-blue/20 transition-colors"
                            >
                                {selectedClass} ×
                            </button>
                        )}
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-elevated border border-divider-soft text-body font-bold hover:text-heading transition-colors"
                            >
                                "{searchQuery}" ×
                            </button>
                        )}
                    </div>
                )}

                {filteredStudents.length === 0 ? (
                    <div className="p-16 text-center">
                        <Users className="w-12 h-12 mx-auto mb-4 text-subtle opacity-20" />
                        <p className="text-subtle font-bold text-lg mb-1">
                            {searchQuery || selectedClass ? 'Aucun résultat' : 'Aucun étudiant inscrit'}
                        </p>
                        <p className="text-subtle text-sm">
                            {searchQuery || selectedClass
                                ? 'Essayez un autre filtre ou terme de recherche.'
                                : 'Les étudiants apparaîtront ici une fois inscrits à vos cours.'}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-divider-soft bg-card text-[10px] font-black uppercase tracking-[0.2em] text-subtle">
                                    <th className="px-8 py-5">Étudiant</th>
                                    <th className="px-8 py-5">Dernier Quiz</th>
                                    <th className="px-8 py-5">Dernière Activité</th>
                                    <th className="px-8 py-5">Statut</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredStudents.map((student) => (
                                    <tr key={student.id} className="group hover:bg-card transition-colors">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                {student.avatar ? (
                                                    <img
                                                        src={getImageUrl(student.avatar)}
                                                        alt=""
                                                        className="w-10 h-10 rounded-xl object-cover border border-divider-soft"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-xl bg-elevated flex items-center justify-center font-bold text-xs text-heading">
                                                        {student.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                                    </div>
                                                )}
                                                <div>
                                                    <p className="font-bold text-sm text-heading">{student.name}</p>
                                                    <div className="flex flex-col gap-0.5">
                                                        <p className="text-[10px] text-subtle line-clamp-1">{student.email}</p>
                                                        <p className="text-[9px] font-black uppercase tracking-wider text-logo-yellow/80">{student.classInfo}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            {student.avgScore !== null ? (
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-2 h-2 rounded-full ${
                                                        student.avgScore >= 80 ? 'bg-emerald-500' :
                                                        student.avgScore >= 60 ? 'bg-riot-teal' :
                                                        student.avgScore >= 40 ? 'bg-logo-yellow' : 'bg-red-400'
                                                    }`} />
                                                    <span className="font-bold text-sm text-heading">{student.avgScore}%</span>
                                                    <span className="text-[10px] text-subtle">({student.quizCount} quiz)</span>
                                                </div>
                                            ) : (
                                                <span className="text-subtle text-xs font-medium italic">Aucun quiz</span>
                                            )}
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-2">
                                                <Clock size={12} className="text-subtle" />
                                                <span className="text-xs font-bold text-body">
                                                    {formatLastActive(student.lastActive)}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${getStatusColor(student.status)}`}>
                                                {student.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Inactive Students Alert */}
            {displayStats && displayStats.inactiveCount > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-10 rounded-[3rem] bg-white/[0.03] border border-divider relative overflow-hidden group border-logo-yellow/20"
                >
                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="flex items-center gap-6">
                            <div className="w-16 h-16 rounded-[2rem] bg-logo-yellow/10 flex items-center justify-center text-logo-yellow">
                                <AlertCircle className="w-8 h-8" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-black text-heading">Besoin d'attention</h3>
                                <p className="text-body font-medium">
                                    {displayStats.inactiveCount} étudiant{displayStats.inactiveCount > 1 ? 's' : ''} n'{displayStats.inactiveCount > 1 ? 'ont' : 'a'} pas progressé depuis plus de 2 semaines.
                                </p>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </div>
    );
};

export default StudentMonitoring;
