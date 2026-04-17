import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users,
    BookOpen,
    Video,
    Plus,
    MoreVertical,
    ArrowLeft,
    TrendingUp
} from 'lucide-react';
import CourseManagement from './CourseManagement';
import StudentMonitoring from './StudentMonitoring';
import MessagesPage from '../shared/MessagesPage';
import CourseCreator from './CourseCreator';
import ProfilePage from '../shared/ProfilePage';
import CourseConsultation from '../student/CourseConsultation';
import CourseManagementLanding from './CourseManagementLanding';
import TrainerLiveSessions from './TrainerLiveSessions';
import TrainerQuizManagement from './TrainerQuizManagement';
import NotificationCenter from '../shared/NotificationCenter';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import { getImageUrl } from '../../lib/utils';
import SupportSection from '../../components/dashboard/SupportSection';

interface DashboardStats {
    studentCount: number;
    activeCoursesCount: number;
    recentCourses: Array<{
        id: number;
        title: string;
        thumbnailUrl?: string;
        category?: string;
        language?: string;
        studentCount: number;
        updatedAt: string;
    }>;
    totalRevenue: string;
    liveSessionsCount?: number;
}

const TrainerDashboard: React.FC = () => {
    const [activeItem, setActiveItem] = useState(() => localStorage.getItem('eduplus_active_tab_trainer') || 'overview');
    const [selectedNotifId, setSelectedNotifId] = useState<number | null>(null);
    const [editingCourseId, setEditingCourseId] = useState<number | null>(null);
    const [previewCourseId, setPreviewCourseId] = useState<number | null>(null);
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [courses, setCourses] = useState<any[]>([]);
    const [hasLoadedCourses, setHasLoadedCourses] = useState(false);
    const [activeContext, setActiveContext] = useState<{
        levelId?: number;
        groupId?: number;
        groupName?: string;
        className?: string;
        subject?: string;
        language?: string;
        level?: string;
        isIndividual?: boolean;
    } | null>(null);

    const { user, logout } = useAuth();

    const handleUpdateCourses = React.useCallback((newlyFetchedCourses: any[]) => {
        setCourses(prev => {
            const merged = [...prev];
            newlyFetchedCourses.forEach(nc => {
                const idx = merged.findIndex(c => c.id === nc.id);
                if (idx >= 0) merged[idx] = nc;
                else merged.push(nc);
            });
            return merged;
        });
        setHasLoadedCourses(true);
    }, []);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // Fetch Stats
                const statsResponse = await api.get('/trainer/stats');
                if (statsResponse.data.status === 'success') {
                    setStats(statsResponse.data.data);
                }

                // Initial fetch for Courses to avoid delay when switching tabs
                if (!hasLoadedCourses) {
                    const [coursesResponse] = await Promise.all([
                        api.get(`/courses?authorId=${user?.id}`)
                    ]);

                    if (coursesResponse.data.status === 'success') {
                        setCourses(coursesResponse.data.data);
                        setHasLoadedCourses(true);
                    }
                }
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const renderContent = () => {
        switch (activeItem) {
            case 'overview':
                return (
                    <div className="space-y-8">
                        {/* Welcome Section */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="relative p-8 rounded-[2.5rem] bg-gradient-to-br from-logo-yellow/20 to-transparent border border-divider overflow-hidden"
                        >
                            <div className="relative z-10">
                                <h2 className="text-4xl font-black mb-2 text-heading">Bonjour, {user?.fullName} 🎓</h2>
                                <p className="text-body font-medium">Gérez vos cours, suivez vos étudiants et analysez vos performances en temps réel.</p>
                            </div>
                            {/* Ambient decoration */}
                            <div className="absolute top-0 right-0 w-64 h-64 bg-logo-yellow/10 blur-[60px] rounded-full -mr-20 -mt-20" />
                        </motion.div>

                        {/* Grid Stats / Highlights */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            {[
                                { label: 'Étudiants', value: isLoading ? '...' : stats?.studentCount || 0, icon: Users, color: 'text-logo-blue' },
                                { label: 'Cours Actifs', value: isLoading ? '...' : stats?.activeCoursesCount || 0, icon: BookOpen, color: 'text-logo-yellow' },
                                { label: 'Revenus Est.', value: isLoading ? '...' : stats?.totalRevenue || '0 DT', icon: TrendingUp, color: 'text-riot-teal' },
                                { label: 'Directs', value: isLoading ? '...' : stats?.liveSessionsCount || 0, icon: Video, color: 'text-red-400' },
                            ].map((stat, i) => (
                                <div key={i} className="p-6 rounded-3xl bg-card border border-divider">
                                    <p className="text-subtle text-[10px] font-black uppercase tracking-widest mb-4">{stat.label}</p>
                                    <div className="flex items-end justify-between">
                                        <h3 className="text-3xl font-black text-heading">{stat.value}</h3>
                                        <stat.icon className={`w-8 h-8 opacity-20 ${stat.color}`} />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Recent Courses Section */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2 space-y-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-2xl font-black">Cours Récents</h3>
                                    <button onClick={() => setActiveItem('manage_courses')} className="text-accent text-sm font-bold hover:underline">Voir tout</button>
                                </div>
                                <div className="space-y-4">
                                    {isLoading ? (
                                        [1, 2, 3].map(i => (
                                            <div key={i} className="h-24 bg-card border border-divider rounded-[2rem] animate-pulse" />
                                        ))
                                    ) : stats?.recentCourses && stats.recentCourses.length > 0 ? (
                                        stats.recentCourses.map((course) => (
                                            <div key={course.id} className="group p-6 rounded-[2rem] bg-card border border-divider hover:border-divider transition-all flex items-center justify-between cursor-pointer" onClick={() => {
                                                setPreviewCourseId(course.id);
                                                setActiveItem('preview_course');
                                            }}>
                                                <div className="flex items-center gap-6">
                                                    <div className="w-20 h-14 rounded-2xl bg-riot-obsidian flex items-center justify-center font-bold text-logo-yellow overflow-hidden border border-divider-soft">
                                                        {course.thumbnailUrl ? (
                                                            <img src={getImageUrl(course.thumbnailUrl)} className="w-full h-full object-cover" alt="" />
                                                        ) : (
                                                            <BookOpen className="w-8 h-8 opacity-30" />
                                                        )}
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-riot-teal/10 text-riot-teal border border-riot-teal/10">{course.category}</span>
                                                            {course.language && (
                                                                <span className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-logo-yellow/10 text-accent border border-logo-yellow/10">{course.language}</span>
                                                            )}
                                                        </div>
                                                        <h4 className="font-bold text-lg group-hover:text-accent transition-colors">{course.title}</h4>
                                                        <p className="text-subtle text-sm">
                                                            {course.studentCount} Étudiants • Mis à jour le {new Date(course.updatedAt).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                </div>
                                                <button className="p-3 bg-card rounded-xl hover:bg-elevated">
                                                    <MoreVertical className="w-5 h-5 text-subtle" />
                                                </button>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="p-12 text-center rounded-[2rem] border border-dashed border-divider text-subtle">
                                            Vous n'avez pas encore de cours.
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Quick Actions */}
                            <div className="space-y-6">
                                <h3 className="text-2xl font-black">Actions Rapides</h3>
                                <button onClick={() => setActiveItem('manage_courses')} className="w-full p-8 rounded-[2.5rem] bg-logo-blue text-heading flex flex-col items-center justify-center gap-4 hover:scale-[1.02] transition-transform shadow-xl shadow-logo-blue/10 group">
                                    <div className="w-16 h-16 rounded-full bg-elevated flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <Plus className="w-8 h-8" />
                                    </div>
                                    <span className="font-black text-xl uppercase tracking-tight">Gérer les Cours</span>
                                </button>
                                <button onClick={() => setActiveItem('live_sessions')} className="w-full p-8 rounded-[2.5rem] bg-red-500/10 border border-red-500/20 text-red-400 flex flex-col items-center justify-center gap-4 hover:scale-[1.02] transition-transform group">
                                    <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center group-hover:bg-red-500/20 transition-colors">
                                        <Video className="w-8 h-8" />
                                    </div>
                                    <span className="font-black text-xl uppercase tracking-tight">Lancer un Direct</span>
                                </button>
                            </div>
                        </div>
                    </div>
                );
            case 'manage_courses':
                return (
                    <CourseManagementLanding
                        onCreateCourse={(ctx) => {
                            setActiveContext(ctx);
                            setEditingCourseId(null);
                            setActiveItem('create_course');
                        }}
                        onManageCourses={(ctx) => {
                            setActiveContext(ctx);
                            setActiveItem('view_courses_list');
                        }}
                    />
                );
            case 'view_courses_list':
                return (
                    <div className="space-y-6">
                        <button
                            onClick={() => {
                                setActiveItem('manage_courses');
                                setActiveContext(null); // Clear context when going back
                            }}
                            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-card text-body font-bold hover:text-heading transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4" /> Retour à la sélection
                        </button>
                        <CourseManagement
                            initialCourses={courses}
                            filterContext={activeContext}
                            hasLoadedInitial={hasLoadedCourses}
                            onUpdateCourses={handleUpdateCourses}
                            onInitCreate={() => {
                                setEditingCourseId(null);
                                setActiveItem('create_course');
                            }}
                            onEdit={(id) => {
                                setEditingCourseId(id);
                                setActiveItem('create_course');
                            }}
                            onView={(id) => {
                                setPreviewCourseId(id);
                                setActiveItem('preview_course');
                            }}
                        />
                    </div>
                );
            case 'preview_course':
                return (
                    <div className="space-y-6">
                        <button
                            onClick={() => setActiveItem('manage_courses')}
                            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-card text-body font-bold hover:text-heading transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4" /> Retour à la gestion
                        </button>
                        <CourseConsultation previewId={previewCourseId} filterContext={activeContext} />
                    </div>
                );
            case 'create_course':
                return (
                    <CourseCreator
                        courseId={editingCourseId}
                        preFillContext={activeContext}
                        onCancel={() => {
                            setEditingCourseId(null);
                            setActiveContext(null);
                            setActiveItem('manage_courses');
                        }}
                        onView={(id) => {
                            setPreviewCourseId(id);
                            setActiveItem('preview_course');
                        }}
                    />
                );
            case 'quizzes':
                return <TrainerQuizManagement />;
            case 'live_sessions':
                return <TrainerLiveSessions />;
            case 'student_tracking':
                return <StudentMonitoring />;
            case 'messages':
                return <MessagesPage />;
            case 'notifications':
                return <NotificationCenter initialNotificationId={selectedNotifId} />;
            case 'profile':
                return <ProfilePage />;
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

    const handleItemClick = (id: string, metadata?: any) => {
        setActiveItem(id);
        localStorage.setItem('eduplus_active_tab_trainer', id);
        if (id === 'notifications' && metadata?.notifId) {
            setSelectedNotifId(metadata.notifId);
        } else if (id !== 'notifications') {
            setSelectedNotifId(null);
        }
    };

    return (
        <DashboardLayout
            role="trainer"
            activeItem={activeItem}
            onItemClick={handleItemClick}
            onLogout={() => {
                logout();
                window.location.href = '/';
            }}
        >
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeItem}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                >
                    {renderContent()}
                </motion.div>
            </AnimatePresence>
        </DashboardLayout>
    );
};

export default TrainerDashboard;
