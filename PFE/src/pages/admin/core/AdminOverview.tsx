import {
    Users,
    GraduationCap,
    BookOpen,
    DollarSign,
    Trophy,
    Layers,
    ArrowUpRight,
    ArrowDownRight,
    TrendingUp
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { adminService } from '../../../services/adminService';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const AdminOverview = () => {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await adminService.getStats();
                setStats(response.data);
            } catch (error) {
                console.error('Failed to fetch stats:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const kpiData = [
        { label: 'Étudiants Inscrits', count: stats?.students?.toLocaleString() || '0', icon: Users, color: 'text-blue-500', trend: stats?.trends?.students || '+0%', isUp: true },
        { label: 'Formateurs Actifs', count: stats?.trainers?.toLocaleString() || '0', icon: GraduationCap, color: 'text-riot-teal', trend: stats?.trends?.trainers || '+0%', isUp: true },
        { label: 'Cours Publiés', count: stats?.courses?.toLocaleString() || '0', icon: BookOpen, color: 'text-logo-yellow', trend: stats?.trends?.courses || '+0%', isUp: true },
        { label: 'Revenu Total', count: `${stats?.revenue?.toLocaleString() || '0'} DT`, icon: DollarSign, color: 'text-emerald-500', trend: stats?.trends?.revenue || '+0%', isUp: true },
        { label: 'Classes Actives', count: stats?.classes?.toLocaleString() || '0', icon: Layers, color: 'text-riot-blue', trend: '+1', isUp: true },
        { label: 'Taux de Succès', count: '94.2%', icon: Trophy, color: 'text-logo-yellow', trend: '+1.5%', isUp: true },
    ];

    // Chart Configuration for Revenue
    const revenueChartData = {
        labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'],
        datasets: [
            {
                label: 'Revenus (DT)',
                data: stats?.revenueByMonth?.map((m: any) => m.revenue) || Array(12).fill(0),
                fill: true,
                borderColor: '#00F5FF', // riot-teal
                backgroundColor: 'rgba(0, 245, 255, 0.1)',
                borderWidth: 2,
                pointRadius: 3,
                pointBackgroundColor: '#00F5FF',
                pointBorderColor: '#fff',
                pointHoverRadius: 6,
                tension: 0.2, // Smoother, less aggressive curve
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        layout: {
            padding: {
                top: 5,
                right: 20,
                bottom: 15,
                left: 10
            }
        },
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#0F1115',
                titleColor: '#fff',
                bodyColor: '#A0AEC0',
                padding: 10,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: 'rgba(255, 255, 255, 0.1)',
                displayColors: false,
                callbacks: {
                    label: (context: any) => `${context.parsed.y.toLocaleString()} DT`
                }
            },
        },
        scales: {
            x: {
                grid: { display: false },
                border: { display: false },
                ticks: { 
                    color: 'rgba(100, 116, 139, 0.6)', 
                    font: { family: 'Inter', weight: 700, size: 10 },
                    padding: 8
                }
            },
            y: {
                beginAtZero: true,
                border: { display: false },
                grid: { 
                    color: 'rgba(0, 0, 0, 0.05)',
                    drawTicks: false
                },
                ticks: { 
                    color: 'rgba(100, 116, 139, 0.6)', 
                    font: { family: 'Inter', weight: 700, size: 10 },
                    padding: 12,
                    callback: (value: any) => value.toLocaleString()
                }
            },
        },
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="w-12 h-12 border-4 border-riot-teal border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-8">
            {/* Welcome Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h2 className="text-5xl font-black text-heading mb-2">Tableau de Bord 📊</h2>
                    <p className="text-body font-medium text-xl opacity-90">Bienvenue dans votre centre de décision <span className="text-riot-teal font-black">stratégique</span>.</p>
                </div>
                <div className="bg-card border border-divider rounded-2xl px-6 py-3 flex items-center gap-3 shadow-lg shadow-black/5">
                    <div className="relative">
                        <div className="w-3.5 h-3.5 rounded-full bg-emerald-500" />
                        <div className="absolute inset-0 w-3.5 h-3.5 rounded-full bg-emerald-500 animate-ping" />
                    </div>
                    <span className="text-sm font-black text-heading uppercase tracking-widest">Connecté au direct</span>
                </div>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-6 gap-6">
                {kpiData.map((kpi, idx) => (
                    <motion.div
                        key={kpi.label}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="bg-card border border-divider rounded-3xl p-8 md:p-10 hover:bg-white/[0.08] transition-all duration-300 group"
                    >
                        <div className="flex flex-col h-full justify-between">
                            <div className="flex items-center justify-between mb-3">
                                <div className={`p-2.5 rounded-xl bg-card ${kpi.color} group-hover:scale-110 transition-transform duration-500`}>
                                    <kpi.icon size={20} />
                                </div>
                                <div className={`flex items-center text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter ${kpi.isUp ? 'bg-emerald-500/10 text-emerald-500' : 'bg-riot-red/10 text-riot-red'}`}>
                                    {kpi.isUp ? <ArrowUpRight size={10} className="mr-0.5" /> : <ArrowDownRight size={10} className="mr-0.5" />}
                                    {kpi.trend}
                                </div>
                            </div>
                            <div>
                                <p className="text-3xl font-black text-heading mb-3 tracking-tighter">{kpi.count}</p>
                                <p className="text-sm text-heading/60 font-black uppercase tracking-widest leading-normal">{kpi.label}</p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Analytics Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Revenue Trend Chart */}
                <div className="lg:col-span-8 bg-card border border-divider rounded-[2rem] p-8 min-h-[420px] h-[420px] flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-xl font-black text-heading tracking-tight flex items-center gap-2">
                                <TrendingUp className="text-riot-teal" size={24} />
                                Revenus par Période
                            </h3>
                            <p className="text-sm text-subtle font-bold uppercase tracking-widest mt-1 opacity-60">Analyse des flux financiers (2024)</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-[9px] text-subtle font-black uppercase tracking-[0.2em] bg-card border border-divider px-3 py-1 rounded-full">Mensuel</span>
                        </div>
                    </div>
                    <div className="flex-1 w-full relative">
                        <Line data={revenueChartData} options={chartOptions as any} />
                    </div>
                </div>

                {/* Top Courses Ranking */}
                <div className="lg:col-span-4 bg-card border border-divider rounded-[2rem] p-8 h-[420px] flex flex-col relative overflow-hidden group">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-xl font-black text-heading tracking-tight flex items-center gap-2">
                                <Trophy className="text-logo-yellow" size={24} />
                                Top 5 des Cours
                            </h3>
                            <p className="text-sm text-subtle font-bold uppercase tracking-widest mt-1 opacity-60">Popularité & Engagement</p>
                        </div>
                    </div>

                    <div className="flex-1 space-y-4 overflow-y-auto pr-1 custom-scrollbar">
                        {stats?.topCourses && stats.topCourses.length > 0 ? (
                            stats.topCourses.map((course: any, idx: number) => {
                                const maxEnrollments = stats.topCourses[0].enrollments || 1;
                                const percentage = (course.enrollments / maxEnrollments) * 100;
                                
                                return (
                                    <motion.div 
                                        key={course.id}
                                        initial={{ opacity: 0, x: 15 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.2 + idx * 0.05 }}
                                        className="relative group bg-card border border-divider/50 rounded-xl p-3 hover:bg-white/[0.04] transition-all duration-300"
                                    >
                                        <div className="flex items-center justify-between mb-1.5">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-md bg-card border border-divider-soft flex items-center justify-center text-[10px] font-black text-heading/40 group-hover:text-riot-teal group-hover:border-riot-teal/30 transition-colors">
                                                    #{idx + 1}
                                                </div>
                                                <div className="max-w-[120px]">
                                                    <p className="text-xs font-black text-heading line-clamp-1">{course.title}</p>
                                                    <p className="text-[9px] text-subtle font-black uppercase tracking-widest">{course.category || 'Général'}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs font-black text-riot-teal">{course.enrollments}</p>
                                                <p className="text-[9px] text-subtle font-black uppercase tracking-widest opacity-60">Inscrits</p>
                                            </div>
                                        </div>
                                        <div className="w-full h-2 bg-black/[0.05] rounded-full overflow-hidden">
                                            <motion.div 
                                                initial={{ width: 0 }}
                                                animate={{ width: `${percentage}%` }}
                                                transition={{ duration: 1, delay: 0.2 + idx * 0.05 }}
                                                className={`h-full rounded-full ${idx === 0 ? 'bg-gradient-to-r from-logo-yellow to-orange-400' : 'bg-riot-teal'}`}
                                            />
                                        </div>
                                    </motion.div>
                                );
                            })
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-center opacity-10 py-6">
                                <BookOpen size={32} className="mb-2" />
                                <p className="text-[10px] font-black uppercase tracking-widest">Aucune donnée</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminOverview;
