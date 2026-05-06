import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import { motion, AnimatePresence } from 'framer-motion';
import CourseConsultation from './CourseConsultation';
import MessagesPage from '../shared/MessagesPage';
import ProgressionPage from './ProgressionPage';
import QuizPage from './QuizPage';
import ProfilePage from '../shared/ProfilePage';
import SubscriptionsPage from './SubscriptionsPage';
import StudentLiveSessions from './StudentLiveSessions';
import { useAuth } from '../../context/AuthContext';
import LanguageTest from '../shared/LanguageTest';
import NotificationCenter from '../shared/NotificationCenter';
import api from '../../lib/api';
import { Zap, BookOpen, ClipboardCheck, Trophy, Sparkles, Bot, RefreshCw, ArrowRight, ChevronDown, ChevronUp, Hourglass } from 'lucide-react';
import GamificationWidget from '../../components/dashboard/GamificationWidget';
import LeaderboardWidget from '../../components/dashboard/LeaderboardWidget';
import LeaderboardPage from './LeaderboardPage';
import SupportSection from '../../components/dashboard/SupportSection';

interface StudentStats {
    coursesCount: number;
    testResultsCount: number;
    averageScore: number;
    activeSubscriptionsCount: number;
    recentCourses: Array<{
        id: number;
        title: string;
        subject?: string;
        category?: string;
        thumbnailUrl?: string;
        author: { fullName: string };
        level?: { name: string };
        _count: { modules: number };
        completedLessons?: number;
        totalLessonsCount?: number;
        progressPercent?: number;
    }>;
}

const StudentDashboard: React.FC = () => {
    const { user, refreshUser, logout } = useAuth();
    const [activeItem, setActiveItem] = useState(() => localStorage.getItem('eduplus_active_tab_student') || 'dashboard');
    const [stats, setStats] = useState<StudentStats | null>(null);
    const [statsLoading, setStatsLoading] = useState(true);
    const [selectedNotifId, setSelectedNotifId] = useState<number | null>(null);
    const [recommendations, setRecommendations] = useState<any[]>(() => {
        const saved = localStorage.getItem('eduplus_ai_recommendations');
        return saved ? JSON.parse(saved) : [];
    });
    const [recsLoading, setRecsLoading] = useState(false);
    const [recsLoaded, setRecsLoaded] = useState(() => !!localStorage.getItem('eduplus_ai_recommendations'));
    const [showRecs, setShowRecs] = useState(() => {
        const saved = localStorage.getItem('eduplus_show_ai_recommendations');
        return saved === null ? true : saved === 'true';
    });

    const navigate = useNavigate();

    const fetchStats = useCallback(async () => {
        try {
            setStatsLoading(true);
            const res = await api.get<{ status: string; data: StudentStats }>('/users/student-stats');
            setStats(res.data.data);
        } catch (error) {
            console.error('Failed to fetch student stats', error);
        } finally {
            setStatsLoading(false);
        }
    }, []);

    useEffect(() => {
        refreshUser();
        fetchStats();
    }, []);

    const fetchRecommendations = useCallback(async () => {
        try {
            setRecsLoading(true);
            const res = await api.get('/users/recommendations');
            if (res.data.status === 'success') {
                const fetchedRecs = res.data.data.recommendations;
                setRecommendations(fetchedRecs);
                setRecsLoaded(true);
                localStorage.setItem('eduplus_ai_recommendations', JSON.stringify(fetchedRecs));
            }
        } catch (error) {
            console.error('Failed to fetch recommendations', error);
        } finally {
            setRecsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (user && !user.isVerified) {
            navigate('/verify');
        }
    }, [user?.isVerified]);

    useEffect(() => {
        if (activeItem === 'dashboard') {
            fetchStats();
        }
    }, [activeItem]);

    const activeSubscription = user?.subscriptions?.find((sub: any) => sub.status === 'ACTIVE');

    // Detect required languages from subscriptions
    const requiredLanguages = React.useMemo(() => {
        if (!user?.subscriptions) return [];
        return user.subscriptions
            .filter((sub: any) => {
                const cat = sub.pack?.category;
                const isLanguage = cat === 'Language' || cat === 'Langues';
                const isAccepted = sub.status === 'ACTIVE';
                return isLanguage && isAccepted;
            })
            .map((sub: any) => {
                const name = sub.pack?.name || '';
                if (name.includes('Anglais') || name.includes('English')) return 'ENGLISH';
                if (name.includes('Français') || name.includes('French')) return 'FRENCH';
                if (name.includes('Italien') || name.includes('Italian')) return 'ITALIAN';
                if (name.includes('Espagnol') || name.includes('Spanish')) return 'SPANISH';
                if (name.includes('Allemand') || name.includes('German')) return 'GERMAN';
                return null;
            })
            .filter((lang): lang is ('FRENCH' | 'ENGLISH' | 'ITALIAN' | 'SPANISH' | 'GERMAN') => lang !== null);
    }, [user?.subscriptions]);

    // Filter out languages already tested (exclude PENDING_REVIEW from "completed")
    const remainingLanguages = React.useMemo(() => {
        const testedLanguages = user?.testResults
            ?.filter((r: any) => r.status !== 'PENDING_REVIEW')
            ?.map((r: any) => r.language) || [];
        return Array.from(new Set(requiredLanguages.filter(lang => !testedLanguages.includes(lang as any))));
    }, [requiredLanguages, user?.testResults]);

    // Detect pending review tests
    const pendingReviewTests = React.useMemo(() => {
        return user?.testResults?.filter((r: any) => r.status === 'PENDING_REVIEW') || [];
    }, [user?.testResults]);

    const showPlacementPrompt = user?.isPaymentVerified && remainingLanguages.length > 0;

    const renderContent = () => {
        switch (activeItem) {
            case 'dashboard':
                return (
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
                        {/* Left Column: Main Content */}
                        <div className="xl:col-span-8 space-y-8">
                            {/* Welcome Section */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="relative p-8 rounded-[2.5rem] bg-gradient-to-br from-logo-blue/20 to-transparent border border-divider overflow-hidden group"
                        >
                            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                                <div>
                                    <h2 className="text-4xl font-black mb-2 text-heading">Bonjour, {user?.fullName.split(' ')[0]} ! 👋</h2>
                                    <p className="text-body font-medium font-outfit uppercase tracking-widest text-xs">
                                        Niveau: <span className="text-logo-blue">{user?.level?.name || user?.academicLevel?.replace(/_/g, ' ')}</span>
                                    </p>
                                </div>

                                {activeSubscription && (
                                    <div className="flex items-center gap-4 p-4 rounded-2xl bg-card border border-divider backdrop-blur-sm">
                                        <div className="w-10 h-10 rounded-xl bg-logo-blue/20 flex items-center justify-center text-logo-blue">
                                            <Zap size={20} className="fill-current" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-subtle uppercase tracking-widest leading-none mb-1">Pack Actif</p>
                                            <h4 className="text-sm font-black text-heading">{activeSubscription.pack?.name}</h4>
                                        </div>
                                    </div>
                                )}
                            </div>
                            {/* Ambient decoration */}
                            <div className="absolute top-0 right-0 w-64 h-64 bg-logo-blue/10 blur-[60px] rounded-full -mr-20 -mt-20 group-hover:bg-logo-blue/20 transition-all duration-700" />
                        </motion.div>

                        {/* Placement Test Call to Action */}
                        {showPlacementPrompt && (
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="p-8 rounded-[2.5rem] bg-riot-red/10 border border-riot-red/20 flex flex-col md:flex-row justify-between items-center gap-6 shadow-2xl shadow-riot-red/5"
                            >
                                <div className="space-y-2">
                                    <h3 className="text-2xl font-black text-heading">Test de Niveau Requis</h3>
                                    <p className="text-body font-medium max-w-xl">
                                        Votre paiement est vérifié ! Veuillez passer vos tests de placement pour les langues sélectionnées ({
                                            remainingLanguages.map(l => {
                                                if (l === 'FRENCH') return 'Français';
                                                if (l === 'ENGLISH') return 'Anglais';
                                                if (l === 'ITALIAN') return 'Italien';
                                                if (l === 'SPANISH') return 'Espagnol';
                                                if (l === 'GERMAN') return 'Allemand';
                                                return l;
                                            }).join(', ')
                                        }) afin de commencer vos cours.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setActiveItem('level_test')}
                                    className="px-8 py-4 rounded-2xl bg-white text-black font-black uppercase tracking-widest text-xs hover:bg-logo-blue hover:text-heading transition-all whitespace-nowrap"
                                >
                                    Passer le test
                                </button>
                            </motion.div>
                        )}

                        {/* Pending Review Banner */}
                        {pendingReviewTests.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="p-8 rounded-[2.5rem] bg-amber-500/10 border border-amber-500/20 flex flex-col md:flex-row justify-between items-center gap-6 shadow-2xl shadow-amber-500/5"
                            >
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                                        <Hourglass size={22} className="text-amber-400" />
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="text-xl font-black text-heading">Test(s) en Attente de Correction</h3>
                                        <p className="text-body font-medium text-sm">
                                            {pendingReviewTests.length === 1
                                                ? 'Votre test de niveau a été soumis et est en attente de correction par l\'administration. Vous recevrez votre niveau attribué après examen.'
                                                : `${pendingReviewTests.length} tests de niveau sont en attente de correction. Vos niveaux seront attribués après examen par l'administration.`
                                            }
                                        </p>
                                        <div className="flex flex-wrap gap-2 mt-1">
                                            {pendingReviewTests.map((t: any) => {
                                                const langName = t.language === 'FRENCH' ? 'Français' : t.language === 'ENGLISH' ? 'Anglais' : t.language === 'ITALIAN' ? 'Italien' : t.language === 'SPANISH' ? 'Espagnol' : t.language === 'GERMAN' ? 'Allemand' : t.language;
                                                return (
                                                    <span key={t.id} className="px-3 py-1 rounded-full bg-amber-400/15 text-amber-300 text-[10px] font-black uppercase tracking-widest border border-amber-400/20">
                                                        {langName} — En attente
                                                    </span>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                            {/* Grid Stats / Highlights (Now in left column) */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="p-6 rounded-3xl bg-card border border-divider">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-8 h-8 rounded-lg bg-logo-blue/20 flex items-center justify-center">
                                        <BookOpen size={16} className="text-logo-blue" />
                                    </div>
                                    <p className="text-subtle text-xs font-black uppercase tracking-widest">Cours Disponibles</p>
                                </div>
                                <div className="flex items-end justify-between">
                                    <h3 className="text-3xl font-black text-heading">
                                        {statsLoading ? '—' : stats?.coursesCount ?? 0}
                                    </h3>
                                    <span className="text-logo-blue text-sm font-bold">
                                        {stats && stats.activeSubscriptionsCount > 0 ? `${stats.activeSubscriptionsCount} pack${stats.activeSubscriptionsCount > 1 ? 's' : ''} actif${stats.activeSubscriptionsCount > 1 ? 's' : ''}` : 'Aucun pack'}
                                    </span>
                                </div>
                            </div>
                            <div className="p-6 rounded-3xl bg-card border border-divider">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-8 h-8 rounded-lg bg-logo-yellow/20 flex items-center justify-center">
                                        <ClipboardCheck size={16} className="text-logo-yellow" />
                                    </div>
                                    <p className="text-subtle text-xs font-black uppercase tracking-widest">Tests Complétés</p>
                                </div>
                                <div className="flex items-end justify-between">
                                    <h3 className="text-3xl font-black text-heading">
                                        {statsLoading ? '—' : stats?.testResultsCount ?? 0}
                                    </h3>
                                    <span className="text-logo-yellow text-sm font-bold">
                                        {stats && stats.testResultsCount > 0 ? `Moyenne: ${stats.averageScore}%` : 'Aucun test'}
                                    </span>
                                </div>
                            </div>
                            <div className="p-6 rounded-3xl bg-card border border-divider">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-8 h-8 rounded-lg bg-riot-teal/20 flex items-center justify-center">
                                        <Trophy size={16} className="text-riot-teal" />
                                    </div>
                                    <p className="text-subtle text-xs font-black uppercase tracking-widest">Score Moyen</p>
                                </div>
                                <div className="flex items-end justify-between">
                                    <h3 className="text-3xl font-black text-heading">
                                        {statsLoading ? '—' : stats && stats.testResultsCount > 0 ? `${stats.averageScore}%` : 'N/A'}
                                    </h3>
                                    <span className="text-riot-teal text-sm font-bold">
                                        {stats && stats.averageScore >= 70 ? 'Excellent' : stats && stats.averageScore >= 50 ? 'Bon' : stats && stats.testResultsCount > 0 ? 'À améliorer' : ''}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* AI Recommendations Section */}
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <button 
                                        onClick={() => {
                                            const newState = !showRecs;
                                            setShowRecs(newState);
                                            localStorage.setItem('eduplus_show_ai_recommendations', String(newState));
                                        }}
                                        className="w-10 h-10 rounded-2xl bg-gradient-to-br from-logo-blue/20 to-riot-teal/20 flex items-center justify-center hover:scale-110 transition-transform"
                                    >
                                        <Sparkles className="w-5 h-5 text-logo-blue" />
                                    </button>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="text-2xl font-black text-heading">Recommandé pour vous</h3>
                                            <button 
                                                onClick={() => {
                                                    const newState = !showRecs;
                                                    setShowRecs(newState);
                                                    localStorage.setItem('eduplus_show_ai_recommendations', String(newState));
                                                }}
                                                className="p-1 hover:bg-logo-blue/10 rounded-lg transition-colors text-subtle hover:text-logo-blue"
                                            >
                                                {showRecs ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                            </button>
                                        </div>
                                        <p className="text-subtle text-xs font-bold uppercase tracking-widest flex items-center gap-1">
                                            <Bot size={12} /> Propulsé par IA
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <AnimatePresence>
                                        {showRecs && (
                                            <motion.button
                                                initial={{ opacity: 0, x: 10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: 10 }}
                                                onClick={fetchRecommendations}
                                                disabled={recsLoading}
                                                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-logo-blue/10 to-riot-teal/10 border border-logo-blue/20 text-logo-blue hover:from-logo-blue/20 hover:to-riot-teal/20 font-bold text-sm transition-all disabled:opacity-50"
                                            >
                                                <RefreshCw className={`w-4 h-4 ${recsLoading ? 'animate-spin' : ''}`} />
                                                {recsLoaded ? 'Actualiser' : 'Générer'}
                                            </motion.button>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>

                            <AnimatePresence>
                                {showRecs && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                                        className="overflow-hidden"
                                    >
                                        {recsLoading ? (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {[1, 2, 3, 4].map(i => (
                                                    <div key={i} className="p-6 rounded-3xl bg-card border border-divider animate-pulse">
                                                        <div className="flex items-start gap-4">
                                                            <div className="w-12 h-12 rounded-2xl bg-elevated" />
                                                            <div className="flex-1 space-y-3">
                                                                <div className="h-4 bg-elevated rounded w-3/4" />
                                                                <div className="h-3 bg-elevated rounded w-full" />
                                                                <div className="h-3 bg-elevated rounded w-2/3" />
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : recommendations.length > 0 ? (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {recommendations.map((rec: any, i: number) => {
                                                    const typeStyles: Record<string, { bg: string; border: string; text: string; badgeBg: string }> = {
                                                        REVIEW: { bg: 'from-orange-500/5 to-amber-500/5', border: 'border-orange-500/20', text: 'text-orange-400', badgeBg: 'bg-orange-500/10' },
                                                        ADVANCE: { bg: 'from-emerald-500/5 to-teal-500/5', border: 'border-emerald-500/20', text: 'text-emerald-400', badgeBg: 'bg-emerald-500/10' },
                                                        EXPLORE: { bg: 'from-blue-500/5 to-cyan-500/5', border: 'border-blue-500/20', text: 'text-blue-400', badgeBg: 'bg-blue-500/10' },
                                                        PRACTICE: { bg: 'from-logo-blue/5 to-riot-teal/5', border: 'border-logo-blue/20', text: 'text-logo-blue', badgeBg: 'bg-logo-blue/10' },
                                                        UPGRADE: { bg: 'from-amber-500/10 to-yellow-500/5', border: 'border-amber-500/30', text: 'text-amber-400', badgeBg: 'bg-amber-500/10' },
                                                    };
                                                    const typeLabels: Record<string, string> = {
                                                        REVIEW: 'Révision', ADVANCE: 'Avancer', EXPLORE: 'Découvrir', PRACTICE: 'Pratique', UPGRADE: 'Nouveau Pack'
                                                    };
                                                    const priorityColors: Record<string, string> = {
                                                        HIGH: 'bg-orange-500/20 text-orange-400', MEDIUM: 'bg-logo-yellow/20 text-accent', LOW: 'bg-emerald-500/20 text-emerald-400'
                                                    };
                                                    const style = typeStyles[rec.type] || typeStyles.EXPLORE;

                                                    return (
                                                        <motion.div
                                                            key={i}
                                                            initial={{ opacity: 0, y: 15 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            transition={{ delay: i * 0.08 }}
                                                            className={`group p-6 rounded-3xl bg-gradient-to-br ${style.bg} border ${style.border} hover:scale-[1.01] transition-all cursor-default`}
                                                        >
                                                            <div className="flex items-start gap-4">
                                                                <div className={`w-12 h-12 rounded-2xl ${style.badgeBg} flex items-center justify-center text-2xl flex-shrink-0`}>
                                                                    {rec.icon}
                                                                </div>
                                                                <div className="flex-1 min-w-0">
                                                                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                                                                        <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${style.badgeBg} ${style.text}`}>
                                                                            {typeLabels[rec.type] || rec.type}
                                                                        </span>
                                                                        <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${priorityColors[rec.priority] || priorityColors.MEDIUM}`}>
                                                                            {rec.priority === 'HIGH' ? '⚡ Prioritaire' : rec.priority === 'MEDIUM' ? 'Recommandé' : 'Optionnel'}
                                                                        </span>
                                                                    </div>
                                                                    <h4 className="font-bold text-heading mb-1 text-sm">{rec.title}</h4>
                                                                    <p className="text-body text-xs leading-relaxed">{rec.reason}</p>
                                                                    {rec.type === 'UPGRADE' ? (
                                                                        <button
                                                                            onClick={() => setActiveItem('abonnements')}
                                                                            className="mt-3 flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:text-amber-300 hover:underline transition-colors"
                                                                        >
                                                                            <Zap size={12} className="fill-current" /> Découvrir les packs <ArrowRight size={12} />
                                                                        </button>
                                                                    ) : rec.courseId ? (
                                                                        <button
                                                                            onClick={() => setActiveItem('courses')}
                                                                            className={`mt-3 flex items-center gap-1 text-xs font-bold ${style.text} hover:underline`}
                                                                        >
                                                                            Voir le cours <ArrowRight size={12} />
                                                                        </button>
                                                                    ) : null}
                                                                </div>
                                                            </div>
                                                        </motion.div>
                                                    );
                                                })}
                                            </div>
                                        ) : !recsLoaded ? (
                                            <div className="p-10 rounded-3xl bg-gradient-to-br from-logo-blue/5 to-riot-teal/5 border border-dashed border-logo-blue/20 text-center">
                                                <Sparkles className="w-10 h-10 text-logo-blue/40 mx-auto mb-4" />
                                                <p className="text-heading font-bold mb-1">Découvrez vos recommandations personnalisées</p>
                                                <p className="text-subtle text-sm mb-4">Notre IA analyse vos performances et votre progression pour vous guider.</p>
                                                <button
                                                    onClick={fetchRecommendations}
                                                    className="px-6 py-3 rounded-2xl bg-logo-blue/20 text-logo-blue font-bold text-sm hover:bg-logo-blue/30 transition-all inline-flex items-center gap-2"
                                                >
                                                    <Sparkles size={16} /> Générer mes recommandations
                                                </button>
                                            </div>
                                        ) : null}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Courses Section - Real Data */}
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <h3 className="text-2xl font-black">Continuer l'apprentissage</h3>
                                <button onClick={() => setActiveItem('courses')} className="text-logo-blue text-sm font-bold hover:underline">Voir tout</button>
                            </div>
                            {statsLoading ? (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    {[1, 2].map((i) => (
                                        <div key={i} className="p-4 rounded-3xl bg-card border border-divider flex gap-6 animate-pulse">
                                            <div className="w-40 h-28 rounded-2xl bg-elevated" />
                                            <div className="flex-1 flex flex-col justify-center gap-3">
                                                <div className="h-5 bg-elevated rounded w-3/4" />
                                                <div className="h-3 bg-elevated rounded w-1/2" />
                                                <div className="h-3 bg-elevated rounded w-1/3" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (() => {
                                const activeRecentCourses = stats?.recentCourses.filter(c => (c.progressPercent ?? 0) < 100) || [];
                                if (activeRecentCourses.length > 0) {
                                    return (
                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                            {activeRecentCourses.slice(0, 4).map((course) => {
                                                const progress = course.progressPercent ?? 0;
                                                const isDone = progress === 100;
                                                const hasStarted = (course.completedLessons ?? 0) > 0;
                                                return (
                                                    <div key={course.id} className="group p-4 rounded-3xl bg-card border border-divider hover:border-divider transition-all flex gap-6 cursor-pointer" onClick={() => setActiveItem('courses')}>
                                                        <div className="w-40 h-28 rounded-2xl bg-elevated flex items-center justify-center overflow-hidden flex-shrink-0 relative">
                                                            {course.thumbnailUrl ? (
                                                                <img src={course.thumbnailUrl.startsWith('http') ? course.thumbnailUrl : `http://localhost:5000${course.thumbnailUrl}`} alt={course.title} className="w-full h-full object-cover" />
                                                            ) : (
                                                                <div className="w-full h-full bg-gradient-to-br from-logo-blue/20 to-logo-yellow/20 flex items-center justify-center">
                                                                    <BookOpen className="w-8 h-8 text-heading/20" />
                                                                </div>
                                                            )}
                                                            {hasStarted && (
                                                                <div className={`absolute top-2 right-2 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider backdrop-blur-md ${isDone ? 'bg-emerald-500/90 text-white' : 'bg-black/50 text-white/90'}`}>
                                                                    {isDone ? '✓ Terminé' : `${progress}%`}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="flex-1 flex flex-col justify-center min-w-0">
                                                            <h4 className="font-bold text-lg mb-1 group-hover:text-logo-blue transition-colors truncate">{course.title}</h4>
                                                            <p className="text-subtle text-sm mb-2">Par {course.author.fullName}</p>
                                                            <div className="flex items-center gap-3 mb-2">
                                                                {course.level && (
                                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600 dark:text-logo-blue bg-logo-blue/10 px-2 py-1 rounded-lg">{course.level.name}</span>
                                                                )}
                                                                <span className="text-[10px] font-bold uppercase tracking-widest text-subtle">{course._count.modules} module{course._count.modules !== 1 ? 's' : ''}</span>
                                                            </div>
                                                            {/* Progress bar */}
                                                            <div className="flex items-center gap-2">
                                                                <div className="flex-1 h-1.5 bg-elevated rounded-full overflow-hidden">
                                                                    <div
                                                                        className={`h-full rounded-full transition-all duration-500 ${isDone ? 'bg-emerald-500' : progress > 0 ? 'bg-logo-blue' : 'bg-transparent'}`}
                                                                        style={{ width: `${progress}%` }}
                                                                    />
                                                                </div>
                                                                <span className={`text-[10px] font-bold ${isDone ? 'text-emerald-400' : progress > 0 ? 'text-logo-blue' : 'text-subtle'}`}>
                                                                    {hasStarted ? `${course.completedLessons}/${course.totalLessonsCount}` : 'Nouveau'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    );
                                }
                                return (
                                    <div className="p-8 rounded-3xl bg-card border border-divider text-center">
                                        <BookOpen className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                                        <p className="text-subtle font-bold">Tous vos cours sont complétés !</p>
                                        <p className="text-slate-600 text-sm mt-1">Félicitations pour votre progression. Explorez de nouveaux contenus pour continuer.</p>
                                    </div>
                                );
                            })()}
                            </div>
                        </div>

                        {/* Right Column: Gamification & Quick Info */}
                        <div className="xl:col-span-4 space-y-8">
                            <GamificationWidget />
                            <LeaderboardWidget />
                        </div>
                    </div>
                );
            case 'courses':
                return <CourseConsultation />;
            case 'abonnements':
                return <SubscriptionsPage />;
            case 'live':
                return <StudentLiveSessions />;
            case 'messages':
                return <MessagesPage />;
            case 'progress':
                return <ProgressionPage />;
            case 'exams':
                return <QuizPage />;
            case 'leaderboard':
                return <LeaderboardPage />;
            case 'level_test':
                return (
                    <LanguageTest
                        allowedLanguages={requiredLanguages}
                        onComplete={() => {
                            refreshUser();
                            setActiveItem('dashboard');
                        }}
                    />
                );
            case 'notifications':
                return <NotificationCenter initialNotificationId={selectedNotifId} />;
            case 'profile':
                return <ProfilePage onNavigate={handleItemClick} />;
            case 'help':
                return <SupportSection />;
            default:
                return (
                    <div className="flex flex-col items-center justify-center h-[60vh] text-subtle">
                        <span className="text-4xl mb-4">🚧</span>
                        <h3 className="text-xl font-bold italic uppercase tracking-widest">En cours de développement</h3>
                        <p className="text-sm">La section "{activeItem}" sera bientôt disponible.</p>
                    </div>
                );
        }
    };

    const handleLogout = () => {
        logout();
        window.location.href = '/';
    };

    const handleItemClick = (id: string, metadata?: any) => {
        setActiveItem(id);
        localStorage.setItem('eduplus_active_tab_student', id);
        if (id === 'notifications' && metadata?.notifId) {
            setSelectedNotifId(metadata.notifId);
        } else if (id !== 'notifications') {
            setSelectedNotifId(null);
        }
    };

    return (
        <DashboardLayout
            role="student"
            activeItem={activeItem}
            onItemClick={handleItemClick}
            onLogout={handleLogout}
        >
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeItem}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                >
                    {renderContent()}
                </motion.div>
            </AnimatePresence>
        </DashboardLayout>
    );
};

export default StudentDashboard;
