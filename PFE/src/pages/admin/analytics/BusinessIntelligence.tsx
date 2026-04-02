import { useState, useEffect } from 'react';
import {
    Download,
    BarChart3,
    ArrowUpRight,
    GraduationCap,
    Clock,
    BookOpen,
    Play,
    Star,
    Wallet,
    TrendingUp,
    CheckCircle2,
    Users,
    Layers,
    Video,
    Loader2,
    Calendar,
    Filter,
    X,
    ChevronDown,
    RefreshCcw
} from 'lucide-react';
import { motion } from 'framer-motion';
import { adminService } from '../../../services/adminService';

interface BIData {
    pedagogical: {
        avgTestScore: number;
        totalStudents: number;
        verifiedStudents: number;
        totalCourses: number;
        totalEnrollments: number;
        totalModules: number;
        totalLessons: number;
        totalTestResults: number;
        engagementRate: number;
        studentsWithActiveSubs: number;
    };
    studentBehavior: {
        verifiedRate: number;
        avgEnrollmentsPerStudent: number;
        liveSessionsTotal: number;
        liveSessionsEnded: number;
        liveSessionsWithRecording: number;
        replayRate: number;
        topCourses: Array<{
            rank: number;
            title: string;
            enrollmentCount: number;
            modulesCount: number;
            authorName: string;
        }>;
    };
    trainerPerformance: {
        totalTrainers: number;
        avgCoursesPerTrainer: number;
        avgStudentsPerTrainer: number;
        trainers: Array<{
            id: number;
            name: string;
            coursesCount: number;
            studentsCount: number;
            liveSessionsCount: number;
            specialization: string;
        }>;
    };
    financial: {
        totalRevenue: number;
        activeRevenue: number;
        pendingRevenue: number;
        totalSubscriptions: number;
        groupSubscriptions: number;
        individualSubscriptions: number;
        groupPercent: number;
        individualPercent: number;
        revenueByMonth: Array<{ month: number; revenue: number }>;
        subscriptionsByStatus: Record<string, { count: number; revenue: number }>;
    };
}

const MONTH_LABELS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

const AdminBI = () => {
    const [data, setData] = useState<BIData | null>(null);
    const [loading, setLoading] = useState(true);
    const [levels, setLevels] = useState<any[]>([]);

    // Filter state
    const [startDate, setStartDate] = useState<string>('');
    const [endDate, setEndDate] = useState<string>('');
    const [levelId, setLevelId] = useState<string>('');

    const fetchBI = async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (startDate) params.startDate = startDate;
            if (endDate) params.endDate = endDate;
            if (levelId) params.levelId = parseInt(levelId);

            const res = await adminService.getBIStats(params);
            setData(res.data);
        } catch (error) {
            console.error('Failed to fetch BI stats:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const fetchLevels = async () => {
            try {
                const res = await adminService.getClasses();
                setLevels(res.data);
            } catch (error) {
                console.error('Failed to fetch levels:', error);
            }
        };
        fetchLevels();
    }, []);

    useEffect(() => {
        fetchBI();
    }, [startDate, endDate, levelId]);

    const handlePrint = () => {
        window.print();
    };

    const resetFilters = () => {
        setStartDate('');
        setEndDate('');
        setLevelId('');
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-12 h-12 text-logo-blue animate-spin" />
                    <p className="text-subtle font-bold text-sm uppercase tracking-widest">Chargement des analytics...</p>
                </div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <p className="text-red-400 font-bold">Erreur lors du chargement des données analytiques.</p>
            </div>
        );
    }

    const { pedagogical, studentBehavior, trainerPerformance, financial } = data;

    const maxMonthlyRevenue = Math.max(...financial.revenueByMonth.map(m => m.revenue), 1);

    return (
        <div className="space-y-16 pb-24 print:p-0 print:space-y-8">
            <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                    .no-print { display: none !important; height: 0 !important; margin: 0 !important; padding: 0 !important; }
                    body { background: white !important; color: black !important; margin: 0 !important; padding: 0 !important; }
                    .bg-white\\/5, .bg-card { background: white !important; border: 1px solid #e2e8f0 !important; }
                    .text-heading { color: black !important; }
                    .text-body, .text-subtle { color: #64748b !important; }
                    section { break-inside: auto !important; margin-bottom: 2rem !important; }
                    .bg-card, .border { break-inside: avoid !important; }
                    h2, h3 { color: black !important; margin-top: 1rem !important; margin-bottom: 1rem !important; }
                    .rounded-3xl, .rounded-\\[2\\.5rem\\] { border-radius: 1rem !important; }
                    .space-y-16 > :not([hidden]) ~ :not([hidden]) { margin-top: 1rem !important; }
                    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                }
            `}} />

            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 print:mb-12">
                <div>
                    <h2 className="text-4xl font-black text-heading mb-2 tracking-tighter print:text-black">Rapport Analytics BI 📊</h2>
                    <p className="text-body font-medium text-lg print:text-slate-600">Analyses stratégiques et monitoring multi-dimensionnel de la plateforme.</p>
                </div>
                <div className="flex items-center gap-4 no-print">
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handlePrint}
                        className="flex items-center space-x-3 bg-card text-heading/70 font-black py-4 px-6 rounded-2xl border border-divider hover:bg-elevated transition-all text-xs"
                    >
                        <Download size={18} />
                        <span className="uppercase tracking-[0.2em] font-black text-xs">Exporter Rapport</span>
                    </motion.button>
                </div>
            </div>

            {/* Filters Bar */}
            <div className="no-print bg-card/50 backdrop-blur-xl border border-divider rounded-[2rem] p-6 flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-3 mr-4">
                    <div className="w-10 h-10 rounded-xl bg-logo-blue/10 text-logo-blue flex items-center justify-center">
                        <Filter size={20} />
                    </div>
                    <div>
                        <p className="text-xs font-black text-subtle uppercase tracking-[0.2em] mb-0.5">Filtrage</p>
                        <p className="text-sm font-black text-heading uppercase tracking-widest">Global</p>
                    </div>
                </div>

                {/* Level Filter */}
                <div className="flex flex-col gap-1.5 min-w-[200px]">
                    <label className="text-xs font-black text-subtle uppercase tracking-widest ml-1 flex items-center gap-2">
                        <Layers size={12} /> Niveau Académique
                    </label>
                    <div className="relative group">
                        <select
                            value={levelId}
                            onChange={(e) => setLevelId(e.target.value)}
                            className="w-full bg-white/[0.03] border border-divider-soft rounded-xl px-4 py-2.5 text-xs font-black text-heading appearance-none focus:outline-none focus:border-logo-blue transition-all"
                        >
                            <option value="" className="bg-card">Tous les niveaux</option>
                            {levels.map((lvl) => (
                                <option className="bg-card" key={lvl.id} value={lvl.id}>{lvl.name}</option>
                            ))}
                        </select>
                        <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-subtle pointer-events-none group-hover:text-logo-blue transition-colors" />
                    </div>
                </div>

                {/* Date Filters */}
                <div className="flex items-center gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-black text-subtle uppercase tracking-widest ml-1 flex items-center gap-2">
                            <Calendar size={12} /> Date Début
                        </label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="bg-white/[0.03] border border-divider-soft rounded-xl px-4 py-2 text-xs font-black text-heading focus:outline-none focus:border-logo-blue transition-all"
                        />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-black text-subtle uppercase tracking-widest ml-1 flex items-center gap-2">
                            <Calendar size={12} /> Date Fin
                        </label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="bg-white/[0.03] border border-divider-soft rounded-xl px-4 py-2 text-xs font-black text-heading focus:outline-none focus:border-logo-blue transition-all"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-2 ml-auto">
                    {(startDate || endDate || levelId) && (
                        <motion.button
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={resetFilters}
                            className="flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors px-4 py-2"
                        >
                            <X size={16} />
                            <span className="text-xs font-black uppercase tracking-widest">Réinitialiser</span>
                        </motion.button>
                    )}
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={fetchBI}
                        className="flex items-center gap-2 bg-logo-blue text-white px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-[0.2em] shadow-lg shadow-logo-blue/20"
                    >
                        <RefreshCcw size={16} className={loading ? 'animate-spin' : ''} />
                        Actualiser
                    </motion.button>
                </div>
            </div>

            {/* SECTION 1: KPI PÉDAGOGIQUES */}
            <section className="space-y-8">
                <div className="flex flex-col">
                    <h3 className="text-2xl font-black text-heading tracking-tight uppercase tracking-[0.1em]">1. KPI Pédagogiques</h3>
                    <p className="text-subtle font-bold text-sm">Performance de l'apprentissage et réussite académique</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
                    {[
                        {
                            label: "Taux d'Engagement",
                            value: `${pedagogical.engagementRate}%`,
                            sub: `${pedagogical.studentsWithActiveSubs} / ${pedagogical.totalStudents} étudiants actifs`,
                            icon: GraduationCap,
                            color: 'text-logo-blue',
                            bg: 'bg-logo-blue/10'
                        },
                        {
                            label: 'Cours Publiés',
                            value: `${pedagogical.totalCourses}`,
                            sub: `${pedagogical.totalModules} modules · ${pedagogical.totalLessons} leçons`,
                            icon: BookOpen,
                            color: 'text-riot-teal',
                            bg: 'bg-riot-teal/10'
                        },
                        {
                            label: 'Score Moyen Tests',
                            value: `${pedagogical.avgTestScore}%`,
                            sub: `Sur ${pedagogical.totalTestResults} résultats`,
                            icon: CheckCircle2,
                            color: 'text-purple-500',
                            bg: 'bg-purple-500/10'
                        },
                        {
                            label: 'Total Inscriptions',
                            value: `${pedagogical.totalEnrollments}`,
                            sub: `Étudiants inscrits aux cours`,
                            icon: TrendingUp,
                            color: 'text-logo-yellow',
                            bg: 'bg-logo-yellow/10'
                        },
                        {
                            label: 'Étudiants Inscrits',
                            value: `${pedagogical.totalStudents}`,
                            sub: `${pedagogical.verifiedStudents} vérifiés`,
                            icon: Users,
                            color: 'text-emerald-500',
                            bg: 'bg-emerald-500/10'
                        },
                    ].map((kpi, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="bg-card border border-divider rounded-3xl p-6 group hover:bg-white/[0.08] transition-all relative overflow-hidden"
                        >
                            <div className={`w-12 h-12 rounded-xl ${kpi.bg} ${kpi.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                                <kpi.icon size={24} />
                            </div>
                            <h4 className="text-xs font-black text-subtle uppercase tracking-[0.2em] mb-1">{kpi.label}</h4>
                            <p className="text-2xl font-black text-heading tracking-tighter mb-1">{kpi.value}</p>
                            <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">{kpi.sub}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* SECTION 2: COMPORTEMENT DES ÉTUDIANTS */}
            <section className="space-y-8">
                <div className="flex flex-col">
                    <h3 className="text-2xl font-black text-heading tracking-tight uppercase tracking-[0.1em]">2. Comportement des Étudiants</h3>
                    <p className="text-subtle font-bold text-sm">Engagement, assiduité et habitudes de consommation</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Activity Stats */}
                    <div className="lg:col-span-2 bg-card border border-divider rounded-[2.5rem] p-8 flex flex-col gap-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-6">
                                {[
                                    {
                                        label: 'Étudiants Vérifiés',
                                        value: `${studentBehavior.verifiedRate}%`,
                                        desc: `${pedagogical.verifiedStudents} sur ${pedagogical.totalStudents} étudiants`,
                                        color: 'bg-logo-blue',
                                        barWidth: studentBehavior.verifiedRate
                                    },
                                    {
                                        label: 'Inscriptions / Étudiant',
                                        value: `${studentBehavior.avgEnrollmentsPerStudent}`,
                                        desc: `${pedagogical.totalEnrollments} inscriptions totales`,
                                        color: 'bg-logo-yellow',
                                        barWidth: Math.min(studentBehavior.avgEnrollmentsPerStudent * 20, 100)
                                    },
                                    {
                                        label: 'Sessions Live',
                                        value: `${studentBehavior.liveSessionsEnded}/${studentBehavior.liveSessionsTotal}`,
                                        desc: `Sessions terminées / planifiées`,
                                        color: 'bg-riot-teal',
                                        barWidth: studentBehavior.liveSessionsTotal > 0 ? (studentBehavior.liveSessionsEnded / studentBehavior.liveSessionsTotal) * 100 : 0
                                    },
                                ].map((item, i) => {
                                    const barWidth = item.barWidth
                                        ? `${Math.min(item.barWidth, 100)}%`
                                        : '50%';
                                    return (
                                        <div key={i} className="space-y-3">
                                            <div className="flex justify-between items-end">
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-black text-heading uppercase tracking-widest">{item.label}</span>
                                                    <span className="text-xs font-bold text-subtle">{item.desc}</span>
                                                </div>
                                                <span className="text-xl font-black text-heading">{item.value}</span>
                                            </div>
                                            <div className="h-1.5 bg-card rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    whileInView={{ width: barWidth }}
                                                    viewport={{ once: true }}
                                                    className={`h-full ${item.color}`}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="flex flex-col justify-center items-center bg-white/[0.02] rounded-[2rem] p-6 border border-divider-soft border-dashed">
                                <div className="text-center mb-6">
                                    <h5 className="text-sm font-black text-subtle uppercase tracking-[0.2em] mb-4">Replays Disponibles</h5>
                                    <div className="relative w-32 h-32 mx-auto">
                                        <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                                            <circle cx="18" cy="18" r="16" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
                                            <motion.circle
                                                cx="18" cy="18" r="16" fill="none" stroke="#a855f7" strokeWidth="3"
                                                strokeDasharray={`${studentBehavior.replayRate} ${100 - studentBehavior.replayRate}`}
                                                initial={{ pathLength: 0 }} 
                                                whileInView={{ pathLength: 1 }} 
                                                viewport={{ once: true }}
                                                transition={{ duration: 1.5 }}
                                            />
                                        </svg>
                                        <div className="absolute inset-0 flex items-center justify-center flex-col">
                                            <span className="text-2xl font-black text-heading">{studentBehavior.replayRate}%</span>
                                            <Play size={14} className="text-purple-500" />
                                        </div>
                                    </div>
                                </div>
                                <p className="text-xs text-subtle text-center font-bold uppercase tracking-widest italic">
                                    {studentBehavior.liveSessionsWithRecording} sessions avec enregistrement sur {studentBehavior.liveSessionsEnded} terminées.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Top Courses Ranking */}
                    <div className="bg-card border border-divider rounded-[2.5rem] p-8">
                        <h4 className="text-xs font-black text-subtle uppercase tracking-[0.2em] mb-8">Cours les plus Consultés</h4>
                        <div className="space-y-6">
                            {studentBehavior.topCourses.length > 0 ? (
                                studentBehavior.topCourses.map((course, i) => (
                                    <div key={i} className="flex items-center justify-between group">
                                        <div className="flex items-center gap-4">
                                            <span className="text-xl font-black text-heading/20 group-hover:text-logo-blue transition-colors">#{course.rank}</span>
                                            <div className="flex flex-col">
                                                <span className="text-xs font-black text-heading group-hover:underline cursor-pointer">{course.title}</span>
                                                <span className="text-xs font-bold text-subtle uppercase tracking-widest">
                                                    {course.enrollmentCount} inscrits · {course.modulesCount} modules
                                                </span>
                                            </div>
                                        </div>
                                        <ArrowUpRight size={14} className="text-emerald-500" />
                                    </div>
                                ))
                            ) : (
                                <p className="text-subtle text-sm font-bold text-center py-8">Aucun cours publié</p>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION 3: PERFORMANCE DES FORMATEURS */}
            <section className="space-y-8">
                <div className="flex flex-col">
                    <h3 className="text-2xl font-black text-heading tracking-tight uppercase tracking-[0.1em]">3. Performance des Formateurs</h3>
                    <p className="text-subtle font-bold text-sm">Efficacité pédagogique et capacité par contributeur</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                        { label: 'Formateurs Actifs', val: `${trainerPerformance.totalTrainers}`, sub: 'Sur la plateforme', icon: Users },
                        { label: 'Cours Moy. / Formateur', val: `${trainerPerformance.avgCoursesPerTrainer}`, sub: `${pedagogical.totalCourses} cours au total`, icon: BookOpen },
                        { label: 'Étudiants Moy. / Formateur', val: `${trainerPerformance.avgStudentsPerTrainer}`, sub: 'Inscriptions par formateur', icon: GraduationCap },
                        { label: 'Sessions Live', val: `${studentBehavior.liveSessionsTotal}`, sub: `${studentBehavior.liveSessionsEnded} terminées`, icon: Video },
                    ].map((stat, i) => (
                        <div key={i} className="bg-card border border-divider rounded-3xl p-6 flex flex-col items-center text-center">
                            <stat.icon size={24} className="text-logo-yellow mb-4" />
                            <p className="text-3xl font-black text-heading mb-1">{stat.val}</p>
                            <h5 className="text-xs font-black text-subtle uppercase tracking-widest mb-1">{stat.label}</h5>
                            <span className="text-xs font-bold text-slate-600 uppercase tracking-tighter">{stat.sub}</span>
                        </div>
                    ))}
                </div>

                <div className="bg-card border border-divider rounded-[2.5rem] p-8">
                    <div className="flex items-center justify-between mb-8">
                        <h4 className="text-xs font-black text-subtle uppercase tracking-[0.2em]">Classement Formateurs</h4>
                        <span className="text-sm font-black text-logo-blue uppercase tracking-widest">{trainerPerformance.trainers.length} formateurs</span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-divider-soft">
                                    <th className="pb-4 text-sm font-black text-subtle uppercase tracking-widest">Formateur</th>
                                    <th className="pb-4 text-sm font-black text-subtle uppercase tracking-widest text-center">Spécialité</th>
                                    <th className="pb-4 text-sm font-black text-subtle uppercase tracking-widest text-center">Cours</th>
                                    <th className="pb-4 text-sm font-black text-subtle uppercase tracking-widest text-center">Étudiants</th>
                                    <th className="pb-4 text-sm font-black text-subtle uppercase tracking-widest text-right">Sessions Live</th>
                                </tr>
                            </thead>
                            <tbody>
                                {trainerPerformance.trainers.length > 0 ? (
                                    trainerPerformance.trainers.map((row) => (
                                        <tr key={row.id} className="border-b border-divider-soft group hover:bg-white/[0.02] transition-colors">
                                            <td className="py-4 flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-logo-blue/10 flex items-center justify-center font-black text-logo-blue text-xs">{row.name.charAt(0)}</div>
                                                <span className="text-sm font-bold text-heading">{row.name}</span>
                                            </td>
                                            <td className="py-4 text-center">
                                                <span className="text-xs font-black text-logo-yellow bg-logo-yellow/10 px-2 py-0.5 rounded-md">{row.specialization}</span>
                                            </td>
                                            <td className="py-4 text-center text-sm font-medium text-body">{row.coursesCount}</td>
                                            <td className="py-4 text-center">
                                                <span className="text-xs font-black text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-md">{row.studentsCount}</span>
                                            </td>
                                            <td className="py-4 text-right">
                                                <div className="flex items-center justify-end gap-1 text-xs font-black text-logo-blue">
                                                    <Video size={12} />
                                                    <span>{row.liveSessionsCount}</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="py-8 text-center text-subtle font-bold text-sm">Aucun formateur enregistré</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            {/* SECTION 4: KPI FINANCIERS */}
            <section className="space-y-8">
                <div className="flex flex-col">
                    <h3 className="text-2xl font-black text-heading tracking-tight uppercase tracking-[0.1em]">4. KPI Financiers</h3>
                    <p className="text-subtle font-bold text-sm">Suivi des revenus et flux de trésorerie</p>
                </div>

                {/* Revenue summary cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {[
                        { label: 'Revenu Total', value: `${financial.totalRevenue.toLocaleString()} DT`, color: 'text-emerald-500', bg: 'bg-emerald-500/10', icon: Wallet },
                        { label: 'Revenu Actif', value: `${financial.activeRevenue.toLocaleString()} DT`, color: 'text-logo-blue', bg: 'bg-logo-blue/10', icon: CheckCircle2 },
                        { label: 'En Attente', value: `${financial.pendingRevenue.toLocaleString()} DT`, color: 'text-orange-400', bg: 'bg-orange-400/10', icon: Clock },
                    ].map((card, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="bg-card border border-divider rounded-3xl p-6 group hover:bg-white/[0.08] transition-all"
                        >
                            <div className={`w-10 h-10 rounded-xl ${card.bg} ${card.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                                <card.icon size={20} />
                            </div>
                            <h4 className="text-xs font-black text-subtle uppercase tracking-[0.2em] mb-1">{card.label}</h4>
                            <p className="text-xl font-black text-heading tracking-tighter">{card.value}</p>
                        </motion.div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Revenue Trends */}
                    <div className="lg:col-span-2 bg-card border border-divider rounded-[2.5rem] p-8 flex flex-col relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />
                        <div className="flex items-center justify-between mb-10 relative z-10">
                            <div>
                                <h4 className="text-xs font-black text-subtle uppercase tracking-[0.3em] mb-1">Revenus par Mois ({new Date().getFullYear()})</h4>
                                <p className="text-3xl font-black text-heading tracking-tighter">
                                    {financial.activeRevenue.toLocaleString()} DT
                                    <span className="text-sm font-bold text-subtle ml-2">actif</span>
                                </p>
                            </div>
                            <BarChart3 size={24} className="text-logo-blue" />
                        </div>

                        <div className="h-64 flex items-end gap-2 relative z-10 px-4">
                            {financial.revenueByMonth.map((m, i) => {
                                const heightPercent = maxMonthlyRevenue > 0
                                    ? Math.max((m.revenue / maxMonthlyRevenue) * 100, 2)
                                    : 2;
                                return (
                                    <motion.div key={i}
                                        initial={{ height: 0 }} 
                                        whileInView={{ height: `${heightPercent}%` }} 
                                        viewport={{ once: true }}
                                        transition={{ delay: i * 0.05, duration: 1 }}
                                        className={`flex-1 rounded-t-lg relative group/bar ${m.revenue > 0
                                            ? 'bg-gradient-to-t from-logo-blue/20 via-logo-blue/60 to-logo-blue'
                                            : 'bg-white/[0.05]'}`}
                                    >
                                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-riot-obsidian border border-divider rounded text-xs text-heading opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap z-50">
                                            {m.revenue.toLocaleString()} DT
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                        <div className="flex justify-between mt-6 px-2">
                            {MONTH_LABELS.map((m, i) => (
                                <span key={i} className="text-xs font-black text-slate-600 uppercase">{m}</span>
                            ))}
                        </div>
                    </div>

                    {/* Payment Types Distribution */}
                    <div className="bg-card border border-divider rounded-[2.5rem] p-8 flex flex-col items-center justify-center text-center">
                        <h4 className="text-sm font-black text-subtle uppercase tracking-[0.2em] mb-10">Types d'Abonnement</h4>
                        <div className="grid grid-cols-2 gap-8 w-full">
                            <div className="flex flex-col items-center p-6 bg-white/[0.03] border border-divider-soft rounded-3xl group hover:border-logo-yellow transition-colors">
                                <Layers size={32} className="text-logo-yellow mb-4 group-hover:scale-110 transition-transform" />
                                <p className="text-2xl font-black text-heading">{financial.groupPercent}%</p>
                                <span className="text-sm font-black text-subtle uppercase tracking-widest mt-1">Groupe</span>
                                <p className="text-sm font-bold text-slate-600 mt-2 italic">{financial.groupSubscriptions} abonnements</p>
                            </div>
                            <div className="flex flex-col items-center p-6 bg-white/[0.03] border border-divider-soft rounded-3xl group hover:border-logo-blue transition-colors">
                                <Star size={32} className="text-logo-blue mb-4 group-hover:scale-110 transition-transform" />
                                <p className="text-2xl font-black text-heading">{financial.individualPercent}%</p>
                                <span className="text-sm font-black text-subtle uppercase tracking-widest mt-1">Individuel</span>
                                <p className="text-sm font-bold text-slate-600 mt-2 italic">{financial.individualSubscriptions} abonnements</p>
                            </div>
                        </div>

                        {/* Subscription status breakdown */}
                        <div className="mt-8 w-full space-y-3">
                            <h5 className="text-sm font-black text-subtle uppercase tracking-[0.2em] mb-3">Par Statut</h5>
                            {Object.entries(financial.subscriptionsByStatus).map(([status, info]) => {
                                const statusColors: Record<string, string> = {
                                    ACTIVE: 'bg-emerald-500',
                                    PENDING: 'bg-orange-400',
                                    REJECTED: 'bg-red-500'
                                };
                                const statusLabels: Record<string, string> = {
                                    ACTIVE: 'Actif',
                                    PENDING: 'En attente',
                                    REJECTED: 'Rejeté'
                                };
                                const pct = financial.totalSubscriptions > 0
                                    ? Math.round((info.count / financial.totalSubscriptions) * 100)
                                    : 0;
                                return (
                                    <div key={status} className="flex items-center gap-3">
                                        <div className={`w-2 h-2 rounded-full ${statusColors[status] || 'bg-slate-500'}`} />
                                        <span className="text-sm font-black text-heading flex-1 text-left">{statusLabels[status] || status}</span>
                                        <span className="text-sm font-bold text-subtle">{info.count}</span>
                                        <span className="text-sm font-black text-heading w-10 text-right">{pct}%</span>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="mt-6 p-4 border border-divider-soft border-dashed rounded-2xl w-full">
                            <p className="text-sm text-subtle font-bold leading-relaxed">
                                <span className="text-emerald-500">Total :</span> {financial.totalSubscriptions} abonnements pour un revenu cumulé de {financial.totalRevenue.toLocaleString()} DT.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default AdminBI;
