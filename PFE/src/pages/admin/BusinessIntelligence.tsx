import {
    Download,
    BarChart3,
    ArrowUpRight,
    ArrowDownRight,
    GraduationCap,
    Clock,
    BookOpen,
    Play,
    Star,
    Wallet,
    CreditCard,
    TrendingUp,
    LogOut,
    CheckCircle2
} from 'lucide-react';
import { motion } from 'framer-motion';

const AdminBI = () => {
    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="space-y-16 pb-24 print:p-0 print:space-y-8">
            <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                    .no-print { display: none !important; }
                    body { background: white !important; color: black !important; }
                    .bg-white\\/5 { background: #f8fafc !important; border: 1px solid #e2e8f0 !important; }
                    .text-white { color: black !important; }
                    .text-slate-400, .text-slate-500 { color: #64748b !important; }
                    section { break-inside: avoid; }
                    h2, h3 { color: black !important; }
                    .rounded-3xl, .rounded-\\[2\\.5rem\\] { border-radius: 1rem !important; }
                }
            `}} />

            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 print:mb-12">
                <div>
                    <h2 className="text-4xl font-black text-white mb-2 tracking-tighter print:text-black">Rapport Analytics BI 📊</h2>
                    <p className="text-slate-400 font-medium text-lg print:text-slate-600">Analyses stratégiques et monitoring multi-dimensionnel de la plateforme.</p>
                </div>
                <div className="flex items-center gap-4 no-print">
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handlePrint}
                        className="flex items-center space-x-3 bg-white/5 text-white/70 font-black py-4 px-6 rounded-2xl border border-white/10 hover:bg-white/10 transition-all text-xs"
                    >
                        <Download size={18} />
                        <span className="uppercase tracking-[0.2em] font-black">Exporter Rapport</span>
                    </motion.button>
                </div>
            </div>

            {/* SECTION 1: KPI PÉDAGOGIQUES */}
            <section className="space-y-8">
                <div className="flex flex-col">
                    <h3 className="text-2xl font-black text-white tracking-tight uppercase tracking-[0.1em]">1. KPI Pédagogiques</h3>
                    <p className="text-slate-500 font-bold text-sm">Performance de l'apprentissage et réussite académique</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
                    {[
                        { label: 'Taux de Réussite', value: '84.2%', sub: 'vs 79% last month', icon: GraduationCap, color: 'text-logo-blue', bg: 'bg-logo-blue/10' },
                        { label: "Taux d'Abandon", value: '12.5%', sub: 'Target: < 10%', icon: LogOut, color: 'text-red-500', bg: 'bg-red-500/10' },
                        { label: 'Progression Moy.', value: '64.8%', sub: 'Contenu complété', icon: TrendingUp, color: 'text-riot-teal', bg: 'bg-riot-teal/10' },
                        { label: 'Score Quiz Avg', value: '15.4/20', sub: 'Sur tous les modules', icon: CheckCircle2, color: 'text-purple-500', bg: 'bg-purple-500/10' },
                        { label: 'Temps Moyenne', value: '5.2h', sub: 'Par cours / semaine', icon: Clock, color: 'text-logo-yellow', bg: 'bg-logo-yellow/10' },
                    ].map((kpi, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="bg-white/5 border border-white/10 rounded-3xl p-6 group hover:bg-white/[0.08] transition-all relative overflow-hidden"
                        >
                            <div className={`w-12 h-12 rounded-xl ${kpi.bg} ${kpi.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                                <kpi.icon size={24} />
                            </div>
                            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">{kpi.label}</h4>
                            <p className="text-2xl font-black text-white tracking-tighter mb-1">{kpi.value}</p>
                            <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">{kpi.sub}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* SECTION 2: COMPORTEMENT DES ÉTUDIANTS */}
            <section className="space-y-8">
                <div className="flex flex-col">
                    <h3 className="text-2xl font-black text-white tracking-tight uppercase tracking-[0.1em]">2. Comportement des Étudiants</h3>
                    <p className="text-slate-500 font-bold text-sm">Engagement, assiduité et habitudes de consommation</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Activity Stats */}
                    <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-[2.5rem] p-8 flex flex-col gap-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-6">
                                {[
                                    { label: 'Taux Connexion Actif', value: '72%', desc: 'Étudiants connectés / hebdomadaire', color: 'bg-logo-blue' },
                                    { label: 'Sessions Moy. / Étudiant', value: '4.8', desc: 'Nombre de sessions par semaine', color: 'bg-logo-yellow' },
                                    { label: 'Participation Directs', value: '58%', desc: 'Inscrits vs Présents en live', color: 'bg-riot-teal' },
                                ].map((item, i) => (
                                    <div key={i} className="space-y-3">
                                        <div className="flex justify-between items-end">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-black text-white uppercase tracking-widest">{item.label}</span>
                                                <span className="text-[9px] font-bold text-slate-500">{item.desc}</span>
                                            </div>
                                            <span className="text-xl font-black text-white">{item.value}</span>
                                        </div>
                                        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                whileInView={{ width: item.value.includes('%') ? item.value : '80%' }}
                                                className={`h-full ${item.color}`}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="flex flex-col justify-center items-center bg-white/[0.02] rounded-[2rem] p-6 border border-white/5 border-dashed">
                                <div className="text-center mb-6">
                                    <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Consommation Replays</h5>
                                    <div className="relative w-32 h-32 mx-auto">
                                        <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                                            <circle cx="18" cy="18" r="16" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
                                            <motion.circle cx="18" cy="18" r="16" fill="none" stroke="#a855f7" strokeWidth="3" strokeDasharray="65 100"
                                                initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} transition={{ duration: 1.5 }}
                                            />
                                        </svg>
                                        <div className="absolute inset-0 flex items-center justify-center flex-col">
                                            <span className="text-2xl font-black text-white">65%</span>
                                            <Play size={14} className="text-purple-500" />
                                        </div>
                                    </div>
                                </div>
                                <p className="text-[9px] text-slate-500 text-center font-bold uppercase tracking-widest italic">Les replays sont consultés majoritairement sous 48h après le direct.</p>
                            </div>
                        </div>
                    </div>

                    {/* Top Courses Ranking */}
                    <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8">
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-8">Cours les plus Consultés</h4>
                        <div className="space-y-6">
                            {[
                                { rank: 1, title: 'Développement React Pro', views: '1,240', trend: 'up' },
                                { rank: 2, title: 'UI/UX Design Masterclass', views: '980', trend: 'up' },
                                { rank: 3, title: 'Business Strategy 101', views: '850', trend: 'down' },
                                { rank: 4, title: 'Social Media Ads', views: '720', trend: 'up' },
                                { rank: 5, title: 'Introduction à la Data', views: '450', trend: 'up' },
                            ].map((course, i) => (
                                <div key={i} className="flex items-center justify-between group">
                                    <div className="flex items-center gap-4">
                                        <span className="text-xl font-black text-white/20 group-hover:text-logo-blue transition-colors">#{course.rank}</span>
                                        <div className="flex flex-col">
                                            <span className="text-xs font-black text-white group-hover:underline cursor-pointer">{course.title}</span>
                                            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{course.views} vues</span>
                                        </div>
                                    </div>
                                    {course.trend === 'up' ? <ArrowUpRight size={14} className="text-emerald-500" /> : <ArrowDownRight size={14} className="text-red-500" />}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION 3: PERFORMANCE DES FORMATEURS */}
            <section className="space-y-8">
                <div className="flex flex-col">
                    <h3 className="text-2xl font-black text-white tracking-tight uppercase tracking-[0.1em]">3. Performance des Formateurs</h3>
                    <p className="text-slate-500 font-bold text-sm">Efficacité pédagogique et satisfaction par contributeur</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                        { label: 'Réussite / Formateur', val: '88%', sub: 'Avg student success', icon: GraduationCap },
                        { label: 'Note Moyenne Quiz', val: '16.5', sub: 'Calculé par formateur', icon: CheckCircle2 },
                        { label: 'Complétion Cours', val: '74%', sub: 'Taux de fin de cursus', icon: BookOpen },
                        { label: 'Satisfaction', val: '4.8/5', sub: 'Basé sur 1.2k avis', icon: Star },
                    ].map((stat, i) => (
                        <div key={i} className="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-col items-center text-center">
                            <stat.icon size={24} className="text-logo-yellow mb-4" />
                            <p className="text-3xl font-black text-white mb-1">{stat.val}</p>
                            <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{stat.label}</h5>
                            <span className="text-[9px] font-bold text-slate-600 uppercase tracking-tighter">{stat.sub}</span>
                        </div>
                    ))}
                </div>

                <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8">
                    <div className="flex items-center justify-between mb-8">
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Top Formateurs & Capacités</h4>
                        <span className="text-[10px] font-black text-logo-blue uppercase tracking-widest cursor-pointer hover:underline">Voir détails</span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-white/5">
                                    <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Formateur</th>
                                    <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Inscrits Moy.</th>
                                    <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Réussite</th>
                                    <th className="pb-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Satisfaction</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[
                                    { name: 'Dr. Sarah Amine', students: 145, success: '94%', rating: '4.9/5' },
                                    { name: 'Jean Dupont', students: 85, success: '82%', rating: '4.5/5' },
                                    { name: 'Ines Ben Ali', students: 210, success: '89%', rating: '4.7/5' },
                                ].map((row, i) => (
                                    <tr key={i} className="border-b border-white/5 group hover:bg-white/[0.02] transition-colors">
                                        <td className="py-4 flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-logo-blue/10 flex items-center justify-center font-black text-logo-blue text-xs">{row.name.charAt(0)}</div>
                                            <span className="text-sm font-bold text-white">{row.name}</span>
                                        </td>
                                        <td className="py-4 text-center text-sm font-medium text-slate-400">{row.students}</td>
                                        <td className="py-4 text-center">
                                            <span className="text-xs font-black text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-md">{row.success}</span>
                                        </td>
                                        <td className="py-4 text-right">
                                            <div className="flex items-center justify-end gap-1 text-xs font-black text-logo-yellow">
                                                <Star size={12} fill="currentColor" />
                                                <span>{row.rating}</span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            {/* SECTION 4: KPI FINANCIERS */}
            <section className="space-y-8">
                <div className="flex flex-col">
                    <h3 className="text-2xl font-black text-white tracking-tight uppercase tracking-[0.1em]">4. KPI Financiers</h3>
                    <p className="text-slate-500 font-bold text-sm">Suivi des revenus et flux de trésorerie</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Revenue Trends */}
                    <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-[2.5rem] p-8 flex flex-col relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />
                        <div className="flex items-center justify-between mb-10 relative z-10">
                            <div>
                                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-1">Revenus par Période</h4>
                                <p className="text-3xl font-black text-white tracking-tighter">42,500.00 DT <span className="text-sm font-bold text-emerald-500">+18%</span></p>
                            </div>
                            <BarChart3 size={24} className="text-logo-blue" />
                        </div>

                        <div className="h-64 flex items-end gap-2 relative z-10 px-4">
                            {[40, 65, 30, 85, 45, 95, 75, 55, 80, 60, 90, 100].map((val, i) => (
                                <motion.div key={i}
                                    initial={{ height: 0 }} whileInView={{ height: `${val}%` }} transition={{ delay: i * 0.05, duration: 1 }}
                                    className="flex-1 bg-gradient-to-t from-logo-blue/20 via-logo-blue/60 to-logo-blue rounded-t-lg relative group/bar"
                                >
                                    <div className="absolute -top-10 left-1/2 -translateX-1/2 px-2 py-1 bg-riot-obsidian border border-white/10 rounded text-[9px] text-white opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap z-50">
                                        {(val * 425).toLocaleString()} DT
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                        <div className="flex justify-between mt-6 px-2">
                            {['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'].map((m, i) => (
                                <span key={i} className="text-[9px] font-black text-slate-600 uppercase">{m}</span>
                            ))}
                        </div>
                    </div>

                    {/* Payment Types Distribution */}
                    <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 flex flex-col items-center justify-center text-center">
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-10">Types de Paiement</h4>
                        <div className="grid grid-cols-2 gap-8 w-full">
                            <div className="flex flex-col items-center p-6 bg-white/[0.03] border border-white/5 rounded-3xl group hover:border-logo-blue transition-colors">
                                <Wallet size={32} className="text-logo-yellow mb-4 group-hover:scale-110 transition-transform" />
                                <p className="text-2xl font-black text-white">35%</p>
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Cash</span>
                                <p className="text-[9px] font-bold text-slate-600 mt-2 italic">Validation manuelle</p>
                            </div>
                            <div className="flex flex-col items-center p-6 bg-white/[0.03] border border-white/5 rounded-3xl group hover:border-logo-blue transition-colors">
                                <CreditCard size={32} className="text-logo-blue mb-4 group-hover:scale-110 transition-transform" />
                                <p className="text-2xl font-black text-white">65%</p>
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Internet</span>
                                <p className="text-[9px] font-bold text-slate-600 mt-2 italic">Stripe / Online</p>
                            </div>
                        </div>
                        <div className="mt-10 p-4 border border-white/5 border-dashed rounded-2xl w-full">
                            <p className="text-[10px] text-slate-500 font-bold leading-relaxed">
                                <span className="text-emerald-500">Tendance :</span> Les paiements par internet ont augmenté de 12% sur le dernier trimestre.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default AdminBI;
