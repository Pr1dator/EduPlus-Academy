import React, { useState } from 'react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import { motion, AnimatePresence } from 'framer-motion';
import AdminOverview from './core/AdminOverview';
import UserManagement from './users/Users';
import CourseManagement from './academic/Courses';
import PaymentManagement from './finance/Payments';
import AdminBI from './analytics/BusinessIntelligence';
import ClassManagement from './academic/ClassManagement';
import AdminProfile from './core/AdminProfile';
import AdminNotifications from './core/Notifications';
import TestManagement from './academic/TestManagement';
import CourseConsultation from '../student/CourseConsultation';
import { useAuth } from '../../context/AuthContext';

const AdminDashboard: React.FC = () => {
    const [activeItem, setActiveItem] = useState(() => localStorage.getItem('eduplus_active_tab_admin') || 'overview');
    const [previewCourseId, setPreviewCourseId] = useState<number | null>(null);

    const renderContent = () => {
        switch (activeItem) {
            case 'overview':
                return <AdminOverview />;
            case 'users':
                return <UserManagement />;
            case 'courses':
                return <CourseManagement onPreviewCourse={(id) => {
                    setPreviewCourseId(id);
                    setActiveItem('preview_course');
                }} />;
            case 'preview_course':
                return (
                    <div className="space-y-4">
                        <button
                            onClick={() => {
                                setActiveItem('courses');
                                setPreviewCourseId(null);
                            }}
                            className="flex items-center text-sm font-bold text-heading/50 hover:text-heading transition-colors"
                        >
                            ← Retour au catalogue
                        </button>
                        <CourseConsultation previewId={previewCourseId} />
                    </div>
                );
            case 'classes':
                return <ClassManagement />;
            case 'payments':
                return <PaymentManagement />;
            case 'bi':
                return <AdminBI />;
            case 'profile':
                return <AdminProfile />;
            case 'notifications':
                return <AdminNotifications />;
            case 'level_test':
                return <TestManagement />;

            default:
                return (
                    <div className="flex flex-col items-center justify-center h-[60vh] text-subtle">
                        <h3 className="text-xl font-bold italic uppercase tracking-widest text-riot-teal">En cours de développement</h3>
                        <p className="text-sm">La section "{activeItem}" sera bientôt disponible.</p>
                    </div>
                );
        }
    };

    const { logout } = useAuth();

    const handleItemClick = (id: string) => {
        setActiveItem(id);
        localStorage.setItem('eduplus_active_tab_admin', id);
    };

    return (
        <DashboardLayout
            role="admin"
            activeItem={activeItem}
            onItemClick={handleItemClick}
            onLogout={() => {
                logout();
                window.location.href = '/';
            }}
        >
            <AnimatePresence mode="wait">
                <motion.div
                    key={`admin-${activeItem}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="overflow-hidden text-lg 
                    [&_.text-xs]:text-sm 
                    [&_.text-sm]:text-base
                    [&_.text-base]:text-lg
                    [&_.text-lg]:text-xl
                    [&_.text-\[10px\]]:text-[12px] 
                    [&_.text-\[11px\]]:text-[13px] 
                    [&_.text-\[12px\]]:text-sm"
                >
                    {renderContent()}
                </motion.div>
            </AnimatePresence>
        </DashboardLayout>
    );
};

export default AdminDashboard;
