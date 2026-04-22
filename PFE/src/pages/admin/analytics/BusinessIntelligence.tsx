import { useState, useEffect } from 'react';
import {
    Download, BarChart3, GraduationCap, Clock,
    BookOpen, Wallet, TrendingUp, CheckCircle2,
    Users, Video,
    RefreshCcw, Zap, Award,
    PieChart, DollarSign
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Chart as ChartJS,
    ArcElement, Tooltip, Legend, CategoryScale, LinearScale,
    BarElement, LineElement, PointElement, Filler, Title,
    RadialLinearScale
} from 'chart.js';
import { Doughnut, Bar, Line } from 'react-chartjs-2';
import { adminService } from '../../../services/adminService';
import { useTheme } from '../../../context/ThemeContext';

ChartJS.register(
    ArcElement, Tooltip, Legend, CategoryScale, LinearScale,
    BarElement, LineElement, PointElement, Filler, Title, RadialLinearScale
);

interface BIData {
    pedagogical: {
        avgTestScore: number; totalStudents: number; verifiedStudents: number;
        totalCourses: number; totalEnrollments: number; totalModules: number;
        totalTestResults: number; engagementRate: number;
        studentsWithActiveSubs: number;
    };
    studentBehavior: {
        verifiedRate: number;
        liveSessionsTotal: number; liveSessionsEnded: number;
        liveSessionsWithRecording: number;
        locations: Array<{ name: string; count: number }>;
    };
    trainerPerformance: {
        totalTrainers: number; avgCoursesPerTrainer: number; avgStudentsPerTrainer: number;
        trainers: Array<{ id: number; name: string; coursesCount: number; studentsCount: number; liveSessionsCount: number; specialization: string }>;
    };
    financial: {
        totalRevenue: number; activeRevenue: number; pendingRevenue: number;
        totalSubscriptions: number; groupSubscriptions: number; individualSubscriptions: number;
        groupPercent: number; individualPercent: number;
        revenueByMonth: Array<{ month: number; revenue: number }>;
        subscriptionsByStatus: Record<string, { count: number; revenue: number }>;
        topPacks: Array<{
            id: number; name: string; category: string; price: number;
            salesCount: number; revenue: number; activeRevenue: number; percentOfTotal: number;
        }>;
    };
}

const MONTH_LABELS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];

const getBaseTooltip = (isDark: boolean) => ({
    backgroundColor: isDark ? '#0d0f14' : '#ffffff',
    borderColor: isDark ? '#1e2433' : '#e2e8f0',
    borderWidth: 1,
    titleColor: isDark ? '#f8fafc' : '#1e293b',
    bodyColor: isDark ? '#94a3b8' : '#64748b',
    padding: 12,
    titleFont: { weight: 700 as const, size: 12 },
    bodyFont: { size: 11 },
    cornerRadius: 10,
});

const getBaseLegend = (isDark: boolean) => ({
    labels: {
        color: isDark ? '#94a3b8' : '#64748b',
        font: { family: 'Inter', size: 11, weight: 700 as const },
        padding: 14,
        usePointStyle: true,
        pointStyleWidth: 8
    }
});

// Interactive Donut — clicking any segment highlights it in the chart itself
const InteractiveDonut = ({ title, chartData, segments }: {
    title: string;
    chartData: any;
    segments: Array<{ label: string; value: number | string; pct: number; color: string; bg: string; hint?: string }>;
}) => {
    const [activeIdx, setActiveIdx] = useState<number | null>(null);
    const { isDark } = useTheme();

    // Dynamically animate the chart slices via 'offset' (movement outward)
    const dynamicData = {
        ...chartData,
        datasets: chartData.datasets.map((ds: any) => ({
            ...ds,
            offset: ds.data.map((_: any, i: number) =>
                activeIdx === i ? 20 : 0
            ),
            hoverOffset: activeIdx === null ? 10 : 0
        }))
    };

    const opts: any = {
        responsive: true,
        cutout: '68%',
        animation: {
            duration: 500,
            easing: 'easeInOutQuart'
        },
        plugins: {
            legend: { display: false },
            tooltip: { ...getBaseTooltip(isDark), enabled: activeIdx === null }
        },
        onClick: (_: any, elements: any[]) => {
            if (elements.length > 0) {
                const idx = elements[0].index;
                setActiveIdx(prev => prev === idx ? null : idx);
            } else {
                setActiveIdx(null);
            }
        }
    };

    const active = activeIdx !== null ? segments[activeIdx] : null;

    return (
        <div className="bg-card border border-divider rounded-[2rem] p-7 flex flex-col gap-5">
            <h4 className="text-[10px] font-black text-subtle uppercase tracking-[0.25em]">{title}</h4>
            <div className="flex items-center gap-6">
                <div className="relative w-36 h-36 shrink-0 cursor-pointer" title="Cliquez pour explorer">
                    <Doughnut data={dynamicData} options={opts} />
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeIdx ?? 'default'}
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.85 }}
                            transition={{ duration: 0.2 }}
                            className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
                        >
                            {active ? (
                                <>
                                    <span className="text-2xl font-black text-heading leading-none">
                                        {typeof active.pct === 'number' ? active.pct.toFixed(1).replace('.0', '') : active.pct}%
                                    </span>
                                    <span className="text-[9px] font-black uppercase tracking-widest mt-0.5" style={{ color: active.color }}>{active.label}</span>
                                    <span className="text-[10px] font-bold text-heading/60 mt-1">{active.value}</span>
                                </>
                            ) : (
                                <PieChart className="w-6 h-6 text-subtle/20" />
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
                <div className="flex-1 space-y-1.5">
                    {segments.map((seg, i) => (
                        <button
                            key={i}
                            onClick={() => setActiveIdx(prev => prev === i ? null : i)}
                            className={`w-full flex items-center gap-3 p-2.5 rounded-xl transition-all text-left ${activeIdx === i
                                    ? 'bg-white/[0.07] border border-white/10 scale-[1.01]'
                                    : activeIdx !== null
                                        ? 'opacity-40 hover:opacity-70 hover:bg-white/[0.03]'
                                        : 'hover:bg-white/[0.04]'
                                }`}
                        >
                            <div
                                className={`w-2.5 h-2.5 rounded-full shrink-0 transition-all duration-300 ${activeIdx === i ? 'scale-125 shadow-lg' : ''}`}
                                style={{ backgroundColor: seg.color, boxShadow: activeIdx === i ? `0 0 8px ${seg.color}` : 'none' }}
                            />
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-black text-heading truncate">{seg.label}</p>
                                {seg.hint && <p className="text-[10px] text-subtle">{seg.hint}</p>}
                            </div>
                            <div className="text-right shrink-0">
                                <p className="text-sm font-black text-heading">{seg.value}</p>
                                <p className="text-[10px] font-bold" style={{ color: seg.color }}>
                                    {typeof seg.pct === 'number' ? seg.pct.toFixed(1).replace('.0', '') : seg.pct}%
                                </p>
                            </div>
                        </button>
                    ))}
                    {activeIdx !== null && (
                        <button onClick={() => setActiveIdx(null)}
                            className="w-full text-center text-[9px] font-black text-subtle/50 hover:text-subtle uppercase tracking-widest pt-1 transition-colors">
                            ✕ Désélectionner
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

const AdminBI = () => {
    const [data, setData] = useState<BIData | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchBI = async () => {
        setLoading(true);
        try {
            const res = await adminService.getBIStats({});
            setData(res.data);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchBI(); }, []);

    const { isDark } = useTheme();

    if (loading) return (
        <div className="flex items-center justify-center h-[60vh]">
            <div className="flex flex-col items-center gap-4">
                <div className="relative w-16 h-16">
                    <div className="absolute inset-0 rounded-full border-2 border-logo-blue/20 animate-ping" />
                    <div className="absolute inset-2 rounded-full border-2 border-t-logo-blue animate-spin" />
                    <BarChart3 className="absolute inset-0 m-auto w-6 h-6 text-logo-blue" />
                </div>
                <p className="text-subtle font-black text-xs uppercase tracking-[0.3em]">Chargement Analytics...</p>
            </div>
        </div>
    );

    if (!data) return <div className="flex items-center justify-center h-[60vh]"><p className="text-red-400 font-bold">Erreur chargement.</p></div>;

    const { pedagogical, studentBehavior, trainerPerformance, financial } = data;

    // ── Derived KPIs ────────────────────────────────────────────
    const revenuePerActiveStudent = pedagogical.studentsWithActiveSubs > 0
        ? Math.round(financial.activeRevenue / pedagogical.studentsWithActiveSubs) : 0;
    const liveCompletionRate = studentBehavior.liveSessionsTotal > 0
        ? Math.round((studentBehavior.liveSessionsEnded / studentBehavior.liveSessionsTotal) * 100) : 0;
    const recordingRate = studentBehavior.liveSessionsEnded > 0
        ? Math.round((studentBehavior.liveSessionsWithRecording / studentBehavior.liveSessionsEnded) * 100) : 0;
    const pendingRate = financial.totalSubscriptions > 0
        ? Math.round(((financial.subscriptionsByStatus['PENDING']?.count || 0) / financial.totalSubscriptions) * 100) : 0;
    const revenueRecoveryRate = financial.totalRevenue > 0
        ? Math.round((financial.activeRevenue / financial.totalRevenue) * 100) : 0;
    const avgLivesPerTrainer = trainerPerformance.totalTrainers > 0
        ? Number((studentBehavior.liveSessionsTotal / trainerPerformance.totalTrainers).toFixed(1)) : 0;

    const tooltipColor = isDark ? '#94a3b8' : '#64748b';
    const gridColor = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)';
    const baseTooltip = getBaseTooltip(isDark);
    const baseLegend = getBaseLegend(isDark);

    // ── Chart Data ───────────────────────────────────────────────
    const engChartData = {
        labels: ['Actifs', 'Inactifs'],
        datasets: [{ data: [pedagogical.studentsWithActiveSubs, pedagogical.totalStudents - pedagogical.studentsWithActiveSubs], backgroundColor: ['#00aeef', isDark ? '#111827' : '#f1f5f9'], borderColor: ['#00aeef', isDark ? '#1f2937' : '#e2e8f0'], borderWidth: 2 }]
    };
    const verChartData = {
        labels: ['Vérifiés', 'Non vérifiés'],
        datasets: [{ data: [pedagogical.verifiedStudents, pedagogical.totalStudents - pedagogical.verifiedStudents], backgroundColor: ['#10b981', isDark ? '#111827' : '#f1f5f9'], borderColor: ['#34d399', isDark ? '#1f2937' : '#e2e8f0'], borderWidth: 2 }]
    };
    const subTypeChart = {
        labels: ['Groupe', 'Individuel'],
        datasets: [{ data: [financial.groupSubscriptions, financial.individualSubscriptions], backgroundColor: ['#ffb400', '#00aeef'], borderColor: ['#ffb400', '#00aeef'], borderWidth: 2 }]
    };
    const subStatusChart = {
        labels: Object.keys(financial.subscriptionsByStatus).map(s => ({ ACTIVE: 'Actif', PENDING: 'Attente', REJECTED: 'Rejeté' }[s] || s)),
        datasets: [{ data: Object.values(financial.subscriptionsByStatus).map(v => v.count), backgroundColor: ['#10b981', '#f97316', '#ef4444', '#8b5cf6'], borderColor: [isDark ? '#0d0f14' : '#ffffff'], borderWidth: 3 }]
    };
    const revenueBarData = {
        labels: MONTH_LABELS,
        datasets: [{
            label: 'Revenus (DT)',
            data: financial.revenueByMonth.map(m => m.revenue),
            backgroundColor: financial.revenueByMonth.map(m => m.revenue > 0 ? 'rgba(0,174,239,0.75)' : (isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)')),
            borderColor: financial.revenueByMonth.map(m => m.revenue > 0 ? '#00aeef' : 'transparent'),
            borderWidth: 2, borderRadius: 8, borderSkipped: false
        }]
    };
    const trainerBarData = {
        labels: trainerPerformance.trainers.slice(0, 8).map(t => t.name.split(' ')[0]),
        datasets: [
            { label: 'Cours', data: trainerPerformance.trainers.slice(0, 8).map(t => t.coursesCount), backgroundColor: 'rgba(0,174,239,0.75)', borderColor: '#00aeef', borderWidth: 2, borderRadius: 6 },
            { label: 'Étudiants', data: trainerPerformance.trainers.slice(0, 8).map(t => t.studentsCount), backgroundColor: 'rgba(16,185,129,0.75)', borderColor: '#10b981', borderWidth: 2, borderRadius: 6 },
            { label: 'Lives', data: trainerPerformance.trainers.slice(0, 8).map(t => t.liveSessionsCount), backgroundColor: 'rgba(255,180,0,0.75)', borderColor: '#ffb400', borderWidth: 2, borderRadius: 6 },
        ]
    };
    const liveLineData = {
        labels: ['Planifiées', 'Terminées', 'Avec Replay'],
        datasets: [{
            label: 'Sessions',
            data: [studentBehavior.liveSessionsTotal, studentBehavior.liveSessionsEnded, studentBehavior.liveSessionsWithRecording],
            borderColor: '#a855f7', backgroundColor: 'rgba(168,85,247,0.12)',
            pointBackgroundColor: '#a855f7', pointBorderColor: '#fff', pointBorderWidth: 2,
            pointRadius: 6, pointHoverRadius: 9, fill: true, tension: 0.4
        }]
    };
    const locationChartData = {
        labels: studentBehavior.locations?.slice(0, 10).map(l => l.name) || [],
        datasets: [{
            label: 'Étudiants',
            data: studentBehavior.locations?.slice(0, 10).map(l => l.count) || [],
            backgroundColor: 'rgba(0,174,239,0.75)',
            borderColor: '#00aeef',
            borderWidth: 2,
            borderRadius: 8,
        }]
    };

    const barOpts: any = {
        responsive: true, animation: false,
        plugins: { legend: { display: false }, tooltip: baseTooltip },
        scales: {
            x: { ticks: { color: isDark ? '#475569' : '#64748b', font: { size: 10, weight: 700 as const } }, grid: { display: false }, border: { display: false } },
            y: { ticks: { color: isDark ? '#475569' : '#64748b', font: { size: 10 } }, grid: { color: gridColor }, border: { display: false }, beginAtZero: true }
        }
    };
    const barOptsWithLegend: any = { ...barOpts, plugins: { ...barOpts.plugins, legend: { ...baseLegend, position: 'top' as const, display: true } } };
    const lineOpts: any = { ...barOpts, plugins: { ...barOpts.plugins, legend: { display: false } } };

    return (
        <div className="space-y-14 pb-24">
            <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                    .no-print { display:none!important }
                    @page { margin: 12mm; size: auto; }
                    body { background: white !important; color: black !important; width: 100% !important; margin: 0 !important; padding: 0 !important; }
                    .space-y-14 > * + * { margin-top: 20px !important; }
                    .gap-4, .gap-6 { gap: 10px !important; }
                    .grid-cols-5, .grid-cols-4, .grid-cols-3, .lg\\:grid-cols-3, .lg\\:grid-cols-5, .lg\\:grid-cols-4 { 
                        grid-template-columns: repeat(2, minmax(0, 1fr)) !important; 
                    }
                    canvas { max-width: 100% !important; height: auto !important; }
                    h2 { font-size: 2.5rem !important; }
                    .pb-24 { padding-bottom: 0 !important; }
                    .bg-card { background: #f8fafc !important; border: 1px solid #e2e8f0 !important; color: #0d0f14 !important; }
                    .text-heading { color: #0d0f14 !important; }
                    .text-subtle { color: #64748b !important; }
                    .border-divider { border-color: #e2e8f0 !important; }
                }
            ` }} />

            {/* ── Header ── */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-2xl bg-logo-blue/10 border border-logo-blue/20 flex items-center justify-center">
                            <BarChart3 className="w-5 h-5 text-logo-blue" />
                        </div>
                        <span className="text-[10px] font-black text-logo-blue uppercase tracking-[0.3em]">Business Intelligence</span>
                    </div>
                    <h2 className="text-5xl font-black text-heading tracking-tighter">Centre De Décision</h2>
                    <p className="text-body font-medium text-lg mt-1">Analyses stratégiques et KPI multi-dimensionnels en temps réel.</p>
                </div>
                <div className="flex items-center gap-3 no-print">
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => window.print()}
                        className="flex items-center gap-2 bg-card text-body font-black py-3.5 px-6 rounded-2xl border border-divider hover:bg-elevated transition-all text-xs uppercase tracking-[0.2em]">
                        <Download size={16} /> Exporter
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={fetchBI}
                        className="flex items-center gap-2 bg-logo-blue text-white font-black py-3.5 px-6 rounded-2xl text-xs uppercase tracking-[0.2em] shadow-lg shadow-logo-blue/20">
                        <RefreshCcw size={16} className={loading ? 'animate-spin' : ''} /> Actualiser
                    </motion.button>
                </div>
            </div>

            {/* ══════════════════════════════════════════
                SECTION 1 — KPI PÉDAGOGIQUES
            ══════════════════════════════════════════ */}
            <section className="space-y-8">
                <div className="flex items-center gap-4">
                    <div className="w-1 h-8 rounded-full bg-logo-blue" />
                    <div>
                        <h3 className="text-2xl font-black text-heading uppercase tracking-tight">1. KPI Pédagogiques</h3>
                        <p className="text-subtle text-sm font-bold">Performance contenu & apprentissage</p>
                    </div>
                </div>

                {/* Row 1 — Primary KPIs */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    {[
                        { label: "Engagement", value: `${pedagogical.engagementRate}%`, sub: `${pedagogical.studentsWithActiveSubs} actifs`, icon: Zap, c: 'text-logo-blue', bg: 'bg-logo-blue/10', glow: '#3b82f6' },
                        { label: 'Cours Publiés', value: `${pedagogical.totalCourses}`, sub: `${pedagogical.totalModules} modules`, icon: BookOpen, c: 'text-riot-teal', bg: 'bg-riot-teal/10', glow: '#14b8a6' },
                        { label: 'Score Tests', value: `${pedagogical.avgTestScore}%`, sub: `${pedagogical.totalTestResults} résultats`, icon: Award, c: 'text-purple-400', bg: 'bg-purple-500/10', glow: '#a855f7' },
                        { label: 'Inscriptions', value: `${pedagogical.totalEnrollments}`, sub: `Toutes formations`, icon: TrendingUp, c: 'text-logo-yellow', bg: 'bg-logo-yellow/10', glow: '#f59e0b' },
                        { label: 'Étudiants', value: `${pedagogical.totalStudents}`, sub: `${pedagogical.verifiedStudents} vérifiés`, icon: Users, c: 'text-emerald-500', bg: 'bg-emerald-500/10', glow: '#10b981' },
                    ].map((k, i) => (
                        <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                            className="relative bg-card border border-divider rounded-[1.75rem] p-5 overflow-hidden group hover:border-white/10 transition-all"
                            style={{ boxShadow: `0 0 30px ${k.glow}15` }}>
                            <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full opacity-15 blur-2xl" style={{ backgroundColor: k.glow }} />
                            <div className={`w-10 h-10 rounded-xl ${k.bg} ${k.c} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}><k.icon size={18} /></div>
                            <p className={`text-2xl font-black ${k.c} tracking-tighter`}>{k.value}</p>
                            <h4 className="text-[9px] font-black text-subtle uppercase tracking-[0.2em] mt-0.5">{k.label}</h4>
                            <p className="text-[9px] font-bold text-slate-600 mt-0.5">{k.sub}</p>
                        </motion.div>
                    ))}
                </div>

                {/* Charts row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <InteractiveDonut title="Engagement Étudiants"
                        chartData={engChartData}
                        segments={[
                            { label: 'Actifs', value: pedagogical.studentsWithActiveSubs, pct: pedagogical.engagementRate, color: '#3b82f6', bg: 'bg-logo-blue/10', hint: 'Abonnement actif' },
                            { label: 'Inactifs', value: pedagogical.totalStudents - pedagogical.studentsWithActiveSubs, pct: Number((100 - pedagogical.engagementRate).toFixed(1)), color: '#1e3a5f', bg: 'bg-white/5', hint: 'Sans abonnement' },
                        ]}
                    />
                    <InteractiveDonut title="Vérification Comptes"
                        chartData={verChartData}
                        segments={[
                            { label: 'Vérifiés', value: pedagogical.verifiedStudents, pct: studentBehavior.verifiedRate, color: '#10b981', bg: 'bg-emerald-500/10', hint: 'Email/ID confirmé' },
                            { label: 'Non vérifiés', value: pedagogical.totalStudents - pedagogical.verifiedStudents, pct: Number((100 - studentBehavior.verifiedRate).toFixed(1)), color: '#1e2433', bg: 'bg-white/5', hint: 'En attente validation' },
                        ]}
                    />
                    <div className="bg-card border border-divider rounded-[2rem] p-7">
                        <h4 className="text-[10px] font-black text-subtle uppercase tracking-[0.25em] mb-5">Tunnel Sessions Live</h4>
                        <Line data={liveLineData} options={lineOpts} />
                        <div className="grid grid-cols-3 gap-2 mt-5">
                            {[
                                { l: 'Compltion', v: `${liveCompletionRate}%`, c: 'text-logo-blue' },
                                { l: 'Replay', v: `${recordingRate}%`, c: 'text-purple-400' },
                                { l: 'Planifiées', v: studentBehavior.liveSessionsTotal, c: 'text-emerald-400' },
                            ].map(s => (
                                <div key={s.l} className="text-center p-2.5 rounded-xl bg-elevated border border-divider-soft">
                                    <p className={`text-lg font-black ${s.c}`}>{s.v}</p>
                                    <p className="text-[9px] font-black text-subtle uppercase tracking-widest mt-0.5">{s.l}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Location Distribution (New Row) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-card border border-divider rounded-[2rem] p-8">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h4 className="text-[10px] font-black text-subtle uppercase tracking-[0.25em] mb-1">Répartition Géographique</h4>
                                <p className="text-2xl font-black text-heading tracking-tighter">Top 10 Régions</p>
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-logo-blue/10 border border-logo-blue/20 flex items-center justify-center">
                                <Users className="w-5 h-5 text-logo-blue" />
                            </div>
                        </div>
                        <div className="h-[300px]">
                            <Bar 
                                data={locationChartData} 
                                options={{
                                    ...barOpts,
                                    indexAxis: 'y' as const,
                                    maintainAspectRatio: false,
                                }} 
                            />
                        </div>
                    </div>

                    <div className="bg-card border border-divider rounded-[2rem] p-8">
                        <h4 className="text-[10px] font-black text-subtle uppercase tracking-[0.25em] mb-6">Détails Géographiques</h4>
                        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                            {studentBehavior.locations?.map((loc, i) => (
                                <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-elevated/50 border border-divider-soft">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-logo-blue/5 border border-logo-blue/10 flex items-center justify-center text-[10px] font-black text-logo-blue">
                                            {i + 1}
                                        </div>
                                        <p className="text-sm font-black text-heading">{loc.name}</p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="text-right">
                                            <p className="text-sm font-black text-heading">{loc.count}</p>
                                            <p className="text-[9px] font-black text-subtle uppercase">Étudiants</p>
                                        </div>
                                        <div className="w-24 h-1.5 bg-divider rounded-full overflow-hidden">
                                            <div 
                                                className="h-full bg-logo-blue rounded-full"
                                                style={{ width: `${(loc.count / pedagogical.totalStudents) * 100}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {(!studentBehavior.locations || studentBehavior.locations.length === 0) && (
                                <div className="flex flex-col items-center justify-center py-10 text-subtle">
                                    <p className="text-xs font-black uppercase tracking-widest">Aucune donnée de localisation</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>


            {/* ══════════════════════════════════════════
                SECTION 2 — TOP 5 PACKS LES PLUS VENDUS
            ══════════════════════════════════════════ */}
            {financial.topPacks && financial.topPacks.length > 0 && (() => {
                const topPacks = financial.topPacks;
                const topPack = topPacks[0];
                const PACK_COLORS = ['#f59e0b', '#94a3b8', '#cd7c3a', '#3b82f6', '#a855f7'];
                const RANK_LABELS = ['🥇', '🥈', '🥉', '4th', '5th'];

                const packBarData = {
                    labels: topPacks.map(p => p.name.length > 22 ? p.name.slice(0, 22) + '…' : p.name),
                    datasets: [{
                        label: 'Ventes',
                        data: topPacks.map(p => p.salesCount),
                        backgroundColor: topPacks.map((_, i) => i === 0 ? 'rgba(255,180,0,0.85)' : (isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.05)')),
                        borderColor: topPacks.map((_, i) => i === 0 ? '#ffb400' : (isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)')),
                        borderWidth: 2,
                        borderRadius: 10,
                        borderSkipped: false,
                    }]
                };

                const packBarOpts: any = {
                    indexAxis: 'y' as const,
                    responsive: true,
                    animation: { duration: 900, easing: 'easeOutQuart' },
                    plugins: { legend: { display: false }, tooltip: baseTooltip },
                    scales: {
                        x: {
                            ticks: { color: isDark ? '#475569' : '#64748b', font: { size: 10, weight: 700 as const } },
                            grid: { color: gridColor },
                            border: { display: false },
                            beginAtZero: true
                        },
                        y: {
                            ticks: { color: isDark ? '#94a3b8' : '#475569', font: { size: 11, weight: 700 as const } },
                            grid: { display: false },
                            border: { display: false }
                        }
                    }
                };

                return (
                    <section className="space-y-8">
                        <div className="flex items-center gap-4">
                            <div className="w-1 h-8 rounded-full bg-logo-yellow" />
                            <div>
                                <h3 className="text-2xl font-black text-heading uppercase tracking-tight">2. Packs les Plus Vendus</h3>
                                <p className="text-subtle text-sm font-bold">Classement des offres par volume de ventes</p>
                            </div>
                        </div>

                        {/* ── Hero KPI — Pack #1 ── */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                            className="relative bg-gradient-to-br from-logo-yellow/20 via-card to-card border border-logo-yellow/30 rounded-[2rem] p-8 overflow-hidden"
                            style={{ boxShadow: '0 0 60px rgba(245,158,11,0.12)' }}
                        >
                            <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-logo-yellow/10 blur-3xl pointer-events-none" />
                            <div className="absolute top-4 right-6 text-6xl opacity-20 pointer-events-none select-none">🏆</div>
                            <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                                <div className="flex items-center gap-5">
                                    <div className="w-16 h-16 rounded-2xl bg-logo-yellow/20 border border-logo-yellow/30 flex items-center justify-center text-3xl shrink-0">
                                        🥇
                                    </div>
                                    <div>
                                        <span className="text-[10px] font-black text-logo-yellow uppercase tracking-[0.3em]">Pack #1 — Best Seller</span>
                                        <h3 className="text-3xl font-black text-heading tracking-tighter mt-0.5">{topPack.name}</h3>
                                        <span className="text-xs font-bold text-subtle bg-white/5 border border-white/10 px-3 py-1 rounded-full mt-2 inline-block">{topPack.category}</span>
                                    </div>
                                </div>
                                <div className="lg:ml-auto grid grid-cols-3 gap-6">
                                    {[
                                        { label: 'Ventes', value: topPack.salesCount, color: 'text-logo-yellow' },
                                        { label: 'Part du marché', value: `${topPack.percentOfTotal}%`, color: 'text-emerald-400' },
                                        { label: 'Revenus actifs', value: `${topPack.activeRevenue.toLocaleString()} DT`, color: 'text-sky-400' },
                                    ].map((kpi, i) => (
                                        <div key={i} className="text-center">
                                            <p className={`text-2xl lg:text-3xl font-black tracking-tighter ${kpi.color}`}>{kpi.value}</p>
                                            <p className="text-[9px] font-black text-subtle uppercase tracking-widest mt-1">{kpi.label}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>

                        {/* ── Chart + Table ── */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Horizontal Bar Chart */}
                            <div className="bg-card border border-divider rounded-[2rem] p-8">
                                <div className="flex items-center justify-between mb-6">
                                    <h4 className="text-[10px] font-black text-subtle uppercase tracking-[0.25em]">Ventes par Pack</h4>
                                    <span className="text-[9px] font-black text-logo-yellow bg-logo-yellow/10 px-2.5 py-1 rounded-lg border border-logo-yellow/20">{topPacks.length} packs</span>
                                </div>
                                <Bar data={packBarData} options={packBarOpts} />
                            </div>

                            {/* Ranked Detail Table */}
                            <div className="bg-card border border-divider rounded-[2rem] p-8">
                                <h4 className="text-[10px] font-black text-subtle uppercase tracking-[0.25em] mb-6">Classement Détaillé</h4>
                                <div className="space-y-3">
                                    {topPacks.map((pack: typeof topPack, i: number) => (
                                        <motion.div
                                            key={pack.id}
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: i * 0.08 }}
                                            className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${i === 0
                                                    ? 'bg-logo-yellow/10 border-logo-yellow/30'
                                                    : 'bg-elevated/50 border-divider-soft hover:border-white/10'
                                                }`}
                                        >
                                            <span className="text-2xl w-8 shrink-0 text-center">{RANK_LABELS[i]}</span>
                                            <div
                                                className="w-1.5 h-10 rounded-full shrink-0"
                                                style={{ backgroundColor: PACK_COLORS[i] }}
                                            />
                                            <div className="flex-1 min-w-0">
                                                <p className={`text-sm font-black truncate ${i === 0 ? 'text-logo-yellow' : 'text-heading'
                                                    }`}>{pack.name}</p>
                                                <p className="text-[10px] text-subtle font-bold">{pack.category} · {pack.price} DT / abont.</p>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <p className="text-sm font-black text-heading">{pack.salesCount} ventes</p>
                                                <p className="text-[10px] font-bold" style={{ color: PACK_COLORS[i] }}>
                                                    {pack.activeRevenue.toLocaleString()} DT actif
                                                </p>
                                            </div>
                                            <div className="w-12 shrink-0">
                                                <div className="text-right mb-1">
                                                    <span className="text-[10px] font-black" style={{ color: PACK_COLORS[i] }}>{pack.percentOfTotal}%</span>
                                                </div>
                                                <div className="h-1.5 bg-elevated rounded-full overflow-hidden">
                                                    <motion.div
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${pack.percentOfTotal}%` }}
                                                        transition={{ duration: 1, ease: 'easeOut', delay: i * 0.1 }}
                                                        className="h-full rounded-full"
                                                        style={{ backgroundColor: PACK_COLORS[i] }}
                                                    />
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>
                );
            })()}

            {/* ══════════════════════════════════════════
                SECTION 3 — FORMATEURS
            ══════════════════════════════════════════ */}
            <section className="space-y-8">
                <div className="flex items-center gap-4">
                    <div className="w-1 h-8 rounded-full bg-emerald-500" />
                    <div>
                        <h3 className="text-2xl font-black text-heading uppercase tracking-tight">3. Performance Formateurs</h3>
                        <p className="text-subtle text-sm font-bold">Efficacité et contribution pédagogique</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { label: 'Formateurs', val: trainerPerformance.totalTrainers, icon: Users, c: 'text-logo-blue', bg: 'bg-logo-blue/10', sub: 'Sur la plateforme' },
                        { label: 'Cours / Formateur', val: trainerPerformance.avgCoursesPerTrainer, icon: BookOpen, c: 'text-riot-teal', bg: 'bg-riot-teal/10', sub: `${pedagogical.totalCourses} total` },
                        { label: 'Étudiants / Formateur', val: trainerPerformance.avgStudentsPerTrainer, icon: GraduationCap, c: 'text-logo-yellow', bg: 'bg-logo-yellow/10', sub: 'Capacité moy.' },
                        { label: 'Lives / Formateur', val: avgLivesPerTrainer, icon: Video, c: 'text-red-400', bg: 'bg-red-500/10', sub: `${studentBehavior.liveSessionsTotal} sessions` },
                    ].map((s, i) => (
                        <div key={i} className="bg-card border border-divider rounded-[1.75rem] p-5 flex items-center gap-4 group hover:border-white/10 transition-all">
                            <div className={`w-11 h-11 rounded-xl ${s.bg} ${s.c} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}><s.icon size={20} /></div>
                            <div>
                                <p className={`text-2xl font-black ${s.c} tracking-tighter`}>{s.val}</p>
                                <h5 className="text-[9px] font-black text-subtle uppercase tracking-[0.15em]">{s.label}</h5>
                                <p className="text-[9px] font-bold text-slate-600">{s.sub}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-card border border-divider rounded-[2rem] p-8">
                    <div className="flex items-center justify-between mb-6">
                        <h4 className="text-[12px] font-black text-subtle uppercase tracking-[0.25em]">Classement — Cours / Étudiants / Lives par Formateur</h4>
                        <span className="text-[12px] font-black text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">{trainerPerformance.trainers.length} formateurs</span>
                    </div>
                    {trainerPerformance.trainers.length > 0
                        ? <Bar data={trainerBarData} options={barOptsWithLegend} />
                        : <div className="flex items-center justify-center h-40 text-subtle text-sm font-bold">Aucun formateur</div>}
                </div>
            </section>

            {/* ══════════════════════════════════════════
                SECTION 4 — FINANCIER
            ══════════════════════════════════════════ */}
            <section className="space-y-8">
                <div className="flex items-center gap-4">
                    <div className="w-1 h-8 rounded-full bg-logo-yellow" />
                    <div>
                        <h3 className="text-2xl font-black text-heading uppercase tracking-tight">4. KPI Financiers</h3>
                        <p className="text-subtle text-sm font-bold">Revenus, abonnements et flux de trésorerie</p>
                    </div>
                </div>

                {/* Financial KPI cards — Primary + Derived */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { label: 'Revenu Total', value: `${financial.totalRevenue.toLocaleString()} DT`, icon: Wallet, c: 'text-emerald-500', bg: 'bg-emerald-500/10', sub: 'Cumulé', glow: '#10b981' },
                        { label: 'Revenu Actif', value: `${financial.activeRevenue.toLocaleString()} DT`, icon: CheckCircle2, c: 'text-logo-blue', bg: 'bg-logo-blue/10', sub: `Taux récup. ${revenueRecoveryRate}%`, glow: '#3b82f6' },
                        { label: 'En Attente', value: `${financial.pendingRevenue.toLocaleString()} DT`, icon: Clock, c: 'text-orange-400', bg: 'bg-orange-400/10', sub: `${pendingRate}% des abonn.`, glow: '#f97316' },
                        { label: 'Rev. / Étudiant Actif', value: `${revenuePerActiveStudent} DT`, icon: DollarSign, c: 'text-fuchsia-400', bg: 'bg-fuchsia-500/10', sub: 'Valeur client moy.', glow: '#e879f9' },
                    ].map((card, i) => (
                        <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                            className="relative bg-card border border-divider rounded-[1.75rem] p-6 overflow-hidden group hover:border-white/10 transition-all"
                            style={{ boxShadow: `0 0 30px ${card.glow}15` }}>
                            <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full opacity-15 blur-2xl" style={{ backgroundColor: card.glow }} />
                            <div className={`w-11 h-11 rounded-xl ${card.bg} ${card.c} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}><card.icon size={20} /></div>
                            <p className={`text-2xl font-black ${card.c} tracking-tighter`}>{card.value}</p>
                            <h4 className="text-[9px] font-black text-subtle uppercase tracking-[0.2em] mt-0.5">{card.label}</h4>
                            <p className="text-[9px] font-bold text-slate-600 mt-0.5">{card.sub}</p>
                        </motion.div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Revenue Bar chart */}
                    <div className="lg:col-span-2 bg-card border border-divider rounded-[2rem] p-8">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h4 className="text-[10px] font-black text-subtle uppercase tracking-[0.25em] mb-1">Revenus par Mois ({new Date().getFullYear()})</h4>
                                <p className="text-3xl font-black text-heading tracking-tighter">{financial.activeRevenue.toLocaleString()} <span className="text-sm font-bold text-subtle">DT actif</span></p>
                            </div>
                            <BarChart3 className="w-6 h-6 text-logo-blue" />
                        </div>
                        <Bar data={revenueBarData} options={barOpts} />
                    </div>

                    {/* Subscription interactive donuts */}
                    <div className="flex flex-col gap-4">
                        <InteractiveDonut title="Types d'Abonnement"
                            chartData={subTypeChart}
                            segments={[
                                { label: 'Groupe', value: financial.groupSubscriptions, pct: financial.groupPercent, color: '#f59e0b', bg: 'bg-logo-yellow/10', hint: 'Pack collectif' },
                                { label: 'Individuel', value: financial.individualSubscriptions, pct: financial.individualPercent, color: '#3b82f6', bg: 'bg-logo-blue/10', hint: 'Pack personnel' },
                            ]}
                        />
                        <InteractiveDonut title="Statuts Abonnements"
                            chartData={subStatusChart}
                            segments={Object.entries(financial.subscriptionsByStatus).map(([status, info]) => {
                                const map: Record<string, { label: string; color: string }> = {
                                    ACTIVE: { label: 'Actif', color: '#10b981' },
                                    PENDING: { label: 'En attente', color: '#f97316' },
                                    REJECTED: { label: 'Rejeté', color: '#ef4444' },
                                };
                                const meta = map[status] || { label: status, color: '#8b5cf6' };
                                const pct = financial.totalSubscriptions > 0 ? Math.round((info.count / financial.totalSubscriptions) * 100) : 0;
                                return { label: meta.label, value: info.count, pct, color: meta.color, bg: 'bg-white/5', hint: `${info.revenue.toLocaleString()} DT` };
                            })}
                        />
                    </div>
                </div>
            </section>
        </div>
    );
};

export default AdminBI;
