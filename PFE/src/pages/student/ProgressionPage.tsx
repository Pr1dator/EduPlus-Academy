import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    TrendingUp,
    Award,
    Target,
    BookOpen,
    Layers,
    Video,
    Film,
    ChevronDown,
    ChevronRight,
    Loader2,
    GraduationCap,
    Clock,
    CheckCircle2,
    Globe,
    Users,
    Zap,
    AlertCircle
} from 'lucide-react';
import api from '../../lib/api';

interface ModuleData {
    id: number;
    title: string;
    order: number;
    _count: { lessons: number };
}

interface CourseData {
    id: number;
    title: string;
    description: string | null;
    subject: string | null;
    language: string | null;
    languageLevel: string | null;
    type: string;
    category: string | null;
    thumbnailUrl: string | null;
    isEnrolled: boolean;
    enrolledAt: string | null;
    totalLessons: number;
    completedLessons: number;
    progressPercent: number;
    author: { fullName: string };
    level: { name: string; category: string } | null;
    pack: { name: string; category: string } | null;
    modules: ModuleData[];
    _count: { modules: number; students: number };
}

interface TestResult {
    id: number;
    language: string;
    score: number | null;
    assignedLevel: string | null;
    verifiedAt: string | null;
}

interface SubscriptionData {
    id: number;
    status: string;
    type: string;
    price: number;
    createdAt: string;
    pack: { id: number; name: string; category: string; durationMonths: number; price: number };
}

interface GroupData {
    id: number;
    name: string;
    level: { name: string; category: string };
    pack: { name: string; category: string } | null;
    studentCount: number;
}

interface LiveSessionData {
    id: number;
    title: string;
    status: string;
    scheduledAt: string | null;
    startedAt: string | null;
    endedAt: string | null;
    recordingUrl: string | null;
    group: { name: string; level: string; pack: string };
    trainer: string;
}

interface ProgressionData {
    kpis: {
        coursesCount: number;
        enrolledCount: number;
        totalModules: number;
        totalLessons: number;
        averageTestScore: number;
        testResultsCount: number;
        activePacksCount: number;
        completedLessonsCount: number;
        liveSessionsTotal: number;
        liveSessionsEnded: number;
        liveSessionsWithRecording: number;
    };
    courses: CourseData[];
    coursesBySubject: Record<string, CourseData[]>;
    testResults: TestResult[];
    subscriptions: SubscriptionData[];
    groups: GroupData[];
    liveSessions: LiveSessionData[];
}

const languageLabels: Record<string, string> = {
    FRENCH: 'Français',
    ENGLISH: 'Anglais',
    ITALIAN: 'Italien',
    SPANISH: 'Espagnol',
    GERMAN: 'Allemand',
};

const levelColors: Record<string, string> = {
    A1: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    A2: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    B1: 'bg-logo-blue/20 text-logo-blue border-logo-blue/30',
    B2: 'bg-logo-blue/20 text-logo-blue border-logo-blue/30',
    C1: 'bg-logo-yellow/20 text-logo-yellow border-logo-yellow/30',
    C2: 'bg-logo-yellow/20 text-logo-yellow border-logo-yellow/30',
};

const ProgressionPage: React.FC = () => {
    const [data, setData] = useState<ProgressionData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [expandedSubjects, setExpandedSubjects] = useState<Set<string>>(new Set());

    useEffect(() => {
        const fetchProgression = async () => {
            try {
                const res = await api.get('/users/student-progression');
                setData(res.data.data);
                // Auto-expand first subject
                const subjects = Object.keys(res.data.data.coursesBySubject || {});
                if (subjects.length > 0) {
                    setExpandedSubjects(new Set([subjects[0]]));
                }
            } catch (err) {
                console.error('Failed to fetch progression:', err);
                setError('Impossible de charger vos données de progression.');
            } finally {
                setLoading(false);
            }
        };
        fetchProgression();
    }, []);

    const toggleSubject = (subject: string) => {
        setExpandedSubjects(prev => {
            const next = new Set(prev);
            if (next.has(subject)) next.delete(subject);
            else next.add(subject);
            return next;
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-32">
                <Loader2 className="w-10 h-10 animate-spin text-logo-blue" />
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="text-center py-20 rounded-3xl bg-white/[0.02] border border-dashed border-divider">
                <AlertCircle className="w-14 h-14 text-red-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-subtle mb-2">Erreur</h3>
                <p className="text-slate-600 text-sm">{error || 'Données indisponibles'}</p>
            </div>
        );
    }

    const { kpis, coursesBySubject, testResults, subscriptions, groups, liveSessions } = data;
    const activeSubscriptions = subscriptions.filter(s => s.status === 'ACTIVE');
    const subjectKeys = Object.keys(coursesBySubject);

    return (
        <div className="space-y-8 pb-20">
            {/* Header */}
            <div className="relative p-8 md:p-12 rounded-[3rem] bg-white/[0.03] border border-divider overflow-hidden group">
                <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-logo-blue/10 blur-[100px] rounded-full -mr-32 -mt-32 group-hover:bg-logo-blue/20 transition-all duration-700" />
                <div className="relative z-10">
                    <div className="flex items-center gap-3 text-logo-blue mb-4">
                        <TrendingUp size={21} className="animate-pulse" />
                        <span className="text-xs font-black uppercase tracking-[0.4em]">Tableau de Progression</span>
                    </div>
                    <h2 className="text-4xl md:text-5xl font-black text-heading tracking-tight">
                        Votre <span className="text-transparent bg-clip-text bg-gradient-to-r from-logo-blue to-logo-yellow italic">Progression</span>
                    </h2>
                    <p className="text-body font-medium mt-2 max-w-2xl">
                        Suivez vos cours, résultats de tests et activités en temps réel.
                    </p>
                </div>
            </div>

            {/* KPI Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                {[
                    { label: 'Cours Accessibles', value: kpis.coursesCount, icon: BookOpen, color: 'text-logo-blue', sub: `${kpis.completedLessonsCount}/${kpis.totalLessons} leçons complétées` },
                    { label: 'Packs Actifs', value: kpis.activePacksCount, icon: Layers, color: 'text-logo-yellow', sub: `${subscriptions.length} total` },
                    { label: 'Score Moyen Tests', value: kpis.testResultsCount > 0 ? `${kpis.averageTestScore}%` : 'N/A', icon: Target, color: 'text-riot-teal', sub: `${kpis.testResultsCount} test${kpis.testResultsCount !== 1 ? 's' : ''} passé${kpis.testResultsCount !== 1 ? 's' : ''}` },
                    { label: 'Sessions Live', value: kpis.liveSessionsTotal, icon: Video, color: 'text-red-400', sub: `${kpis.liveSessionsEnded} terminée${kpis.liveSessionsEnded !== 1 ? 's' : ''} · ${kpis.liveSessionsWithRecording} replay${kpis.liveSessionsWithRecording !== 1 ? 's' : ''}` },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                        className="p-5 md:p-6 rounded-[2rem] bg-card border border-divider relative overflow-hidden group"
                    >
                        <div className="relative z-10">
                            <p className="text-[10px] font-black uppercase tracking-widest text-subtle mb-3">{stat.label}</p>
                            <div className="flex items-end justify-between mb-2">
                                <h3 className="text-2xl md:text-3xl font-black text-heading">{stat.value}</h3>
                                <stat.icon className={`w-7 h-7 opacity-20 ${stat.color} group-hover:opacity-100 transition-opacity`} />
                            </div>
                            <p className="text-[10px] font-bold text-subtle">{stat.sub}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Courses by Subject */}
            {subjectKeys.length > 0 ? (
                <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-widest text-subtle flex items-center gap-2 px-2">
                        <BookOpen className="w-4 h-4 text-logo-blue" /> Mes Cours par Matière
                    </h3>
                    {subjectKeys.map((subject) => {
                        const courses = coursesBySubject[subject];
                        const isExpanded = expandedSubjects.has(subject);
                        const totalLessonsInSubject = courses.reduce((s, c) => s + c.totalLessons, 0);

                        return (
                            <div key={subject} className="rounded-[2rem] bg-white/[0.03] border border-divider overflow-hidden">
                                {/* Subject Header */}
                                <button
                                    onClick={() => toggleSubject(subject)}
                                    className="w-full flex items-center justify-between p-6 hover:bg-white/[0.02] transition-colors"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-logo-blue/10 flex items-center justify-center">
                                            <BookOpen className="w-5 h-5 text-logo-blue" />
                                        </div>
                                        <div className="text-left">
                                            <h4 className="text-lg font-black text-heading">{subject}</h4>
                                            <p className="text-xs text-subtle font-medium">
                                                {courses.length} cours · {totalLessonsInSubject} leçons
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="hidden md:inline-block px-3 py-1 rounded-lg bg-logo-blue/10 text-logo-blue text-[10px] font-black uppercase tracking-widest">
                                            {courses.length} cours
                                        </span>
                                        <ChevronDown className={`w-5 h-5 text-subtle transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                                    </div>
                                </button>

                                {/* Courses List */}
                                <AnimatePresence>
                                    {isExpanded && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.3 }}
                                            className="overflow-hidden"
                                        >
                                            <div className="px-6 pb-6 space-y-3">
                                                {courses.map((course) => (
                                                    <div
                                                        key={course.id}
                                                        className="p-4 rounded-2xl bg-card border border-divider hover:border-divider transition-all group/card flex flex-col md:flex-row md:items-center gap-4"
                                                    >
                                                        {/* Thumbnail */}
                                                        <div className="w-full md:w-32 h-20 rounded-xl bg-elevated flex items-center justify-center overflow-hidden flex-shrink-0">
                                                            {course.thumbnailUrl ? (
                                                                <img
                                                                    src={course.thumbnailUrl.startsWith('http') ? course.thumbnailUrl : `http://localhost:5000${course.thumbnailUrl}`}
                                                                    alt={course.title}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            ) : (
                                                                <div className="w-full h-full bg-gradient-to-br from-logo-blue/10 to-logo-yellow/10 flex items-center justify-center">
                                                                    <BookOpen className="w-6 h-6 text-heading/20" />
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* Info */}
                                                        <div className="flex-1 min-w-0">
                                                            <h5 className="font-bold text-heading group-hover/card:text-logo-blue transition-colors truncate">
                                                                {course.title}
                                                            </h5>
                                                            <p className="text-xs text-subtle mt-1">
                                                                Par {course.author.fullName}
                                                                {course.level && ` · ${course.level.name}`}
                                                            </p>
                                                            <div className="flex items-center gap-3 mt-2 flex-wrap">
                                                                <span className="text-[10px] font-bold text-slate-500">
                                                                    {course._count.modules} module{course._count.modules !== 1 ? 's' : ''}
                                                                </span>
                                                                <span className="text-slate-700">·</span>
                                                                <span className="text-[10px] font-bold text-slate-500">
                                                                    {course.totalLessons} leçon{course.totalLessons !== 1 ? 's' : ''}
                                                                </span>
                                                                {course.languageLevel && (
                                                                    <span className={`px-2 py-0.5 rounded text-[10px] font-black border ${levelColors[course.languageLevel] || 'bg-card text-subtle border-divider'}`}>
                                                                        {course.languageLevel}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Module breakdown */}
                                                        <div className="hidden lg:flex items-center gap-1.5 flex-shrink-0">
                                                            {course.modules.slice(0, 5).map((mod) => (
                                                                <div
                                                                    key={mod.id}
                                                                    title={`${mod.title} (${mod._count.lessons} leçons)`}
                                                                    className="w-8 h-8 rounded-lg bg-logo-blue/10 border border-logo-blue/20 flex items-center justify-center text-[10px] font-black text-logo-blue hover:bg-logo-blue/20 transition-colors cursor-default"
                                                                >
                                                                    {mod._count.lessons}
                                                                </div>
                                                            ))}
                                                            {course.modules.length > 5 && (
                                                                <span className="text-[10px] font-bold text-subtle">+{course.modules.length - 5}</span>
                                                            )}
                                                        </div>

                                                        {/* Progress bar */}
                                                        <div className="flex items-center gap-2 flex-shrink-0">
                                                            <div className="w-16 h-1.5 bg-elevated rounded-full overflow-hidden">
                                                                <div
                                                                    className="h-full rounded-full bg-emerald-500 transition-all"
                                                                    style={{ width: `${course.progressPercent}%` }}
                                                                />
                                                            </div>
                                                            <span className={`text-[10px] font-bold whitespace-nowrap ${course.progressPercent > 0 ? 'text-emerald-400' : 'text-subtle'}`}>
                                                                {course.progressPercent}%
                                                            </span>
                                                        </div>

                                                        {/* Enrolled badge */}
                                                        <div className="flex-shrink-0">
                                                            {course.isEnrolled ? (
                                                                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest">
                                                                    <CheckCircle2 className="w-3 h-3" /> Inscrit
                                                                </span>
                                                            ) : (
                                                                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-divider text-subtle text-[10px] font-black uppercase tracking-widest">
                                                                    <ChevronRight className="w-3 h-3" /> Disponible
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="text-center py-12 rounded-3xl bg-white/[0.02] border border-dashed border-divider">
                    <BookOpen className="w-10 h-10 text-slate-800 mx-auto mb-3" />
                    <p className="text-subtle font-bold">Aucun cours disponible</p>
                    <p className="text-slate-600 text-sm mt-1">Vos cours apparaîtront ici une fois vos abonnements activés.</p>
                </div>
            )}

            {/* Test Results + Groups */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Test Results */}
                <div className="p-8 rounded-[2.5rem] bg-white/[0.03] border border-divider">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 rounded-xl bg-riot-teal/10 flex items-center justify-center">
                            <Globe className="w-5 h-5 text-riot-teal" />
                        </div>
                        <div>
                            <h3 className="text-lg font-black text-heading">Résultats de Tests</h3>
                            <p className="text-xs text-subtle font-medium">Tests de placement linguistique</p>
                        </div>
                    </div>

                    {testResults.length > 0 ? (
                        <div className="space-y-4">
                            {testResults.map((tr) => (
                                <div key={tr.id} className="p-4 rounded-2xl bg-card border border-divider flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-logo-blue/10 flex items-center justify-center text-lg">
                                            {tr.language === 'ENGLISH' ? '🇬🇧' : tr.language === 'FRENCH' ? '🇫🇷' : tr.language === 'ITALIAN' ? '🇮🇹' : tr.language === 'SPANISH' ? '🇪🇸' : tr.language === 'GERMAN' ? '🇩🇪' : '🌐'}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-heading text-sm">{languageLabels[tr.language] || tr.language}</h4>
                                            {tr.verifiedAt && (
                                                <p className="text-[10px] text-subtle font-medium">
                                                    {new Date(tr.verifiedAt).toLocaleDateString('fr-FR')}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        {tr.score !== null && (
                                            <span className="text-xl font-black text-heading">{tr.score}%</span>
                                        )}
                                        {tr.assignedLevel && (
                                            <span className={`px-3 py-1.5 rounded-xl text-xs font-black border ${levelColors[tr.assignedLevel] || 'bg-card text-subtle border-divider'}`}>
                                                {tr.assignedLevel}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-10">
                            <Target className="w-8 h-8 text-slate-800 mx-auto mb-3" />
                            <p className="text-subtle text-sm font-bold">Aucun test passé</p>
                            <p className="text-slate-600 text-xs mt-1">Vos résultats de tests de placement apparaîtront ici.</p>
                        </div>
                    )}
                </div>

                {/* Groups */}
                <div className="p-8 rounded-[2.5rem] bg-white/[0.03] border border-divider">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 rounded-xl bg-logo-yellow/10 flex items-center justify-center">
                            <Users className="w-5 h-5 text-logo-yellow" />
                        </div>
                        <div>
                            <h3 className="text-lg font-black text-heading">Mes Groupes</h3>
                            <p className="text-xs text-subtle font-medium">Classes et groupes d'apprentissage</p>
                        </div>
                    </div>

                    {groups.length > 0 ? (
                        <div className="space-y-3">
                            {groups.map((group) => (
                                <div key={group.id} className="p-4 rounded-2xl bg-card border border-divider flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-logo-yellow/10 flex items-center justify-center">
                                            <GraduationCap className="w-5 h-5 text-logo-yellow" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-heading text-sm">{group.name}</h4>
                                            <p className="text-[10px] text-subtle font-medium">
                                                {group.level.name}
                                                {group.pack && ` · ${group.pack.name}`}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Users className="w-3.5 h-3.5 text-subtle" />
                                        <span className="text-xs font-bold text-subtle">{group.studentCount}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-10">
                            <Users className="w-8 h-8 text-slate-800 mx-auto mb-3" />
                            <p className="text-subtle text-sm font-bold">Aucun groupe</p>
                            <p className="text-slate-600 text-xs mt-1">Vous serez affecté à un groupe après inscription.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Live Sessions Timeline */}
            {liveSessions.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-widest text-subtle flex items-center gap-2 px-2">
                        <Video className="w-4 h-4 text-red-400" /> Sessions Live Récentes
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {liveSessions.map((session) => (
                            <div key={session.id} className="p-5 rounded-2xl bg-white/[0.03] border border-divider hover:border-divider transition-all">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                                            session.status === 'LIVE' ? 'bg-red-500/20 text-red-400' :
                                            session.status === 'SCHEDULED' ? 'bg-logo-yellow/10 text-logo-yellow' :
                                            'bg-white/5 text-subtle'
                                        }`}>
                                            {session.status === 'LIVE' ? <Video className="w-4 h-4" /> :
                                             session.status === 'SCHEDULED' ? <Clock className="w-4 h-4" /> :
                                             <Film className="w-4 h-4" />}
                                        </div>
                                        <div className="min-w-0">
                                            <h4 className="text-sm font-bold text-heading truncate">{session.title}</h4>
                                            <p className="text-[10px] text-subtle">{session.trainer}</p>
                                        </div>
                                    </div>
                                    <span className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border flex-shrink-0 ${
                                        session.status === 'LIVE' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                                        session.status === 'SCHEDULED' ? 'bg-logo-yellow/10 border-logo-yellow/20 text-logo-yellow' :
                                        'bg-white/5 border-divider text-subtle'
                                    }`}>
                                        {session.status === 'LIVE' ? 'En Direct' : session.status === 'SCHEDULED' ? 'Prévu' : 'Terminé'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between pt-3 border-t border-divider-soft">
                                    <span className="text-[10px] text-slate-600 font-medium">
                                        {session.group.level} · {session.group.pack || session.group.name}
                                    </span>
                                    <div className="flex items-center gap-2">
                                        {session.recordingUrl && (
                                            <span className="text-[10px] text-logo-blue font-bold flex items-center gap-1">
                                                <Film className="w-3 h-3" /> Replay
                                            </span>
                                        )}
                                        {session.endedAt && (
                                            <span className="text-[10px] text-slate-700">
                                                {new Date(session.endedAt).toLocaleDateString('fr-FR')}
                                            </span>
                                        )}
                                        {session.scheduledAt && session.status === 'SCHEDULED' && (
                                            <span className="text-[10px] text-logo-yellow">
                                                {new Date(session.scheduledAt).toLocaleDateString('fr-FR')}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Subscriptions Summary */}
            {activeSubscriptions.length > 0 && (
                <div className="p-8 md:p-10 rounded-[3rem] bg-gradient-to-br from-logo-blue/10 to-transparent border border-divider relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-logo-blue/5 blur-[80px] rounded-full -mr-20 -mt-20" />
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-6">
                            <Award className="w-6 h-6 text-logo-blue" />
                            <h3 className="text-xl font-black text-heading">Packs Actifs</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {activeSubscriptions.map((sub) => (
                                <div key={sub.id} className="p-5 rounded-2xl bg-card/50 border border-divider backdrop-blur-sm">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-logo-yellow/10 flex items-center justify-center">
                                                <Zap className="w-4 h-4 text-logo-yellow" />
                                            </div>
                                            <h4 className="font-bold text-heading text-sm">{sub.pack.name}</h4>
                                        </div>
                                        <span className="px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border bg-emerald-500/10 border-emerald-500/20 text-emerald-400">
                                            Actif
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-[10px] text-subtle font-medium">
                                        <span>{sub.pack.durationMonths} Mois · {sub.type}</span>
                                        <span className="font-black text-heading">{sub.price} DT</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProgressionPage;
