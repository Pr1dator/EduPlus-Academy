import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import { motion, AnimatePresence } from 'framer-motion';
import CourseConsultation from './CourseConsultation';
import MessagesPage from '../shared/MessagesPage';
import ProgressionPage from './ProgressionPage';
import QuizPage from './QuizPage';
import ProfilePage from '../shared/ProfilePage';
import SubscriptionsPage from './SubscriptionsPage';
import { useAuth } from '../../context/AuthContext';
// import VerificationGate from '../../components/dashboard/VerificationGate';
import LanguageTest from '../shared/LanguageTest';
import { Zap } from 'lucide-react';

const StudentDashboard: React.FC = () => {
    const { user, refreshUser, logout } = useAuth();
    const [activeItem, setActiveItem] = useState('dashboard');

    const navigate = useNavigate();

    useEffect(() => {
        refreshUser();
        if (user && (!user.isVerified || !user.isPaymentVerified)) {
            navigate('/verify');
        }
    }, [user?.isVerified, user?.isPaymentVerified, navigate]);

    const activeSubscription = user?.subscriptions?.find((sub: any) => sub.status === 'ACTIVE');

    // Detect required languages from subscriptions
    const requiredLanguages = React.useMemo(() => {
        if (!user?.subscriptions) return [];
        return user.subscriptions
            .filter((sub: any) => {
                const cat = sub.pack?.category;
                return cat === 'Language' || cat === 'Langues';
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
                            className="relative p-8 rounded-[2.5rem] bg-gradient-to-br from-logo-blue/20 to-transparent border border-white/10 overflow-hidden group"
                        >
                            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                                <div>
                                    <h2 className="text-4xl font-black mb-2 text-white">Bonjour, {user?.fullName.split(' ')[0]} ! 👋</h2>
                                    <p className="text-slate-400 font-medium font-outfit uppercase tracking-widest text-xs">
                                        Niveau: <span className="text-logo-blue">{user?.level?.name || user?.academicLevel?.replace(/_/g, ' ')}</span>
                                    </p>
                                </div>

                                {activeSubscription && (
                                    <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                                        <div className="w-10 h-10 rounded-xl bg-logo-blue/20 flex items-center justify-center text-logo-blue">
                                            <Zap size={20} className="fill-current" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Pack Actif</p>
                                            <h4 className="text-sm font-black text-white">{activeSubscription.pack?.name}</h4>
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
                                    <h3 className="text-2xl font-black text-white">Test de Niveau Requis</h3>
                                    <p className="text-slate-400 font-medium max-w-xl">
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
                                    className="px-8 py-4 rounded-2xl bg-white text-riot-obsidian font-black uppercase tracking-widest text-xs hover:bg-logo-blue hover:text-white transition-all whitespace-nowrap"
                                >
                                    Passer le test
                                </button>
                            </motion.div>
                        )}

                        {/* Grid Stats / Highlights */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="p-6 rounded-3xl bg-white/5 border border-white/10">
                                <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-4">Cours en cours</p>
                                <div className="flex items-end justify-between">
                                    <h3 className="text-3xl font-black text-white">4</h3>
                                    <span className="text-logo-blue text-sm font-bold">+1 cette semaine</span>
                                </div>
                            </div>
                            <div className="p-6 rounded-3xl bg-white/5 border border-white/10">
                                <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-4">Temps d'étude</p>
                                <div className="flex items-end justify-between">
                                    <h3 className="text-3xl font-black text-white">12.5h</h3>
                                    <span className="text-riot-teal text-sm font-bold">Objectif: 15h</span>
                                </div>
                            </div>
                            <div className="p-6 rounded-3xl bg-white/5 border border-white/10">
                                <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-4">Quiz Terminés</p>
                                <div className="flex items-end justify-between">
                                    <h3 className="text-3xl font-black text-white">12</h3>
                                    <span className="text-logo-yellow text-sm font-bold">Moyenne: 85%</span>
                                </div>
                            </div>
                        </div>

                        {/* Courses Section Placeholder */}
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <h3 className="text-2xl font-black">Continuer l'apprentissage</h3>
                                <button onClick={() => setActiveItem('courses')} className="text-logo-blue text-sm font-bold hover:underline">Voir tout</button>
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {[1, 2].map((i) => (
                                    <div key={i} className="group p-4 rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 transition-all flex gap-6">
                                        <div className="w-40 h-28 rounded-2xl bg-white/10 flex items-center justify-center overflow-hidden">
                                            <div className="w-full h-full bg-gradient-to-br from-logo-blue/20 to-logo-yellow/20" />
                                        </div>
                                        <div className="flex-1 flex flex-col justify-center">
                                            <h4 className="font-bold text-lg mb-1 group-hover:text-logo-blue transition-colors">Mastering React & Framer Motion</h4>
                                            <p className="text-slate-500 text-sm mb-4">Par Sarah Connor</p>
                                            <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                                                <div className="bg-logo-blue h-full w-[70%]" />
                                            </div>
                                            <p className="text-[10px] text-slate-500 mt-2 font-bold uppercase">70% complété</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                );
            case 'courses':
                return <CourseConsultation />;
            case 'abonnements':
                return <SubscriptionsPage />;
            case 'live':
                return (
                    <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500">
                        <span className="text-4xl mb-4">🎥</span>
                        <h3 className="text-xl font-bold italic uppercase tracking-widest text-logo-blue">Séances en Direct</h3>
                        <p className="text-sm">Consultez votre emploi du temps pour les lives à venir.</p>
                    </div>
                );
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
            case 'profile':
                return <ProfilePage onNavigate={setActiveItem} />;
            default:
                return (
                    <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500">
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
