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
import { Zap, BookOpen, ClipboardCheck, Trophy } from 'lucide-react';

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
    }>;
}

const StudentDashboard: React.FC = () => {
    const { user, refreshUser, logout } = useAuth();
    const [activeItem, setActiveItem] = useState('dashboard');
    const [stats, setStats] = useState<StudentStats | null>(null);
    const [statsLoading, setStatsLoading] = useState(true);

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

    useEffect(() => {
        if (user && (!user.isVerified || !user.isPaymentVerified)) {
            navigate('/verify');
        }
    }, [user?.isVerified, user?.isPaymentVerified]);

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
                const isAccepted = sub.status === 'ACTIVE' || sub.status === 'PAID';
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

    // Filter out languages already tested
    const remainingLanguages = React.useMemo(() => {
        const testedLanguages = user?.testResults?.map((r: any) => r.language) || [];
        return Array.from(new Set(requiredLanguages.filter(lang => !testedLanguages.includes(lang as any))));
    }, [requiredLanguages, user?.testResults]);

    const showPlacementPrompt = user?.isPaymentVerified && remainingLanguages.length > 0;

    const renderContent = () => {
        switch (activeItem) {
            case 'dashboard':
                return (
                    <div className="space-y-8">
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

                        {/* Grid Stats / Highlights */}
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
                            ) : stats && stats.recentCourses.length > 0 ? (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    {stats.recentCourses.slice(0, 4).map((course) => (
                                        <div key={course.id} className="group p-4 rounded-3xl bg-card border border-divider hover:border-divider transition-all flex gap-6 cursor-pointer" onClick={() => setActiveItem('courses')}>
                                            <div className="w-40 h-28 rounded-2xl bg-elevated flex items-center justify-center overflow-hidden flex-shrink-0">
                                                {course.thumbnailUrl ? (
                                                    <img src={course.thumbnailUrl.startsWith('http') ? course.thumbnailUrl : `http://localhost:5000${course.thumbnailUrl}`} alt={course.title} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full bg-gradient-to-br from-logo-blue/20 to-logo-yellow/20 flex items-center justify-center">
                                                        <BookOpen className="w-8 h-8 text-heading/20" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex-1 flex flex-col justify-center min-w-0">
                                                <h4 className="font-bold text-lg mb-1 group-hover:text-logo-blue transition-colors truncate">{course.title}</h4>
                                                <p className="text-subtle text-sm mb-2">Par {course.author.fullName}</p>
                                                <div className="flex items-center gap-3">
                                                    {course.level && (
                                                        <span className="text-[10px] font-bold uppercase tracking-widest text-logo-blue bg-logo-blue/10 px-2 py-1 rounded-lg">{course.level.name}</span>
                                                    )}
                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-subtle">{course._count.modules} module{course._count.modules !== 1 ? 's' : ''}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-8 rounded-3xl bg-card border border-divider text-center">
                                    <BookOpen className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                                    <p className="text-subtle font-bold">Aucun cours disponible pour le moment</p>
                                    <p className="text-slate-600 text-sm mt-1">Vos cours apparaîtront ici une fois vos abonnements activés.</p>
                                </div>
                            )}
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
                return <NotificationCenter />;
            case 'profile':
                return <ProfilePage onNavigate={setActiveItem} />;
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

    return (
        <DashboardLayout
            role="student"
            activeItem={activeItem}
            onItemClick={setActiveItem}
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
