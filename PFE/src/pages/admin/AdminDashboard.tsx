import React, { useState } from 'react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import { motion, AnimatePresence } from 'framer-motion';
import AdminOverview from './core/AdminOverview';
import UserManagement from './users/Users';
import CourseManagement from './academic/Courses';
import PaymentManagement from './finance/Payments';
import AdminBI from './analytics/BusinessIntelligence';
import ClassManagement from './academic/ClassManagement';
import AdminCalendar from './core/AdminCalendar';
import EnrollmentManagement from './academic/Enrollments';
import AdminProfile from './core/AdminProfile';
import AdminNotifications from './core/Notifications';
import TestManagement from './academic/TestManagement';
import { useAuth } from '../../context/AuthContext';

const AdminDashboard: React.FC = () => {
    const [activeItem, setActiveItem] = useState('overview');

    const renderContent = () => {
        switch (activeItem) {
            case 'overview':
                return <AdminOverview />;
            case 'users':
                return <UserManagement />;
            case 'courses':
                return <CourseManagement />;
            case 'classes':
                return <ClassManagement />;
            case 'calendar':
                return <AdminCalendar />;
            case 'payments':
                return <PaymentManagement />;
            case 'bi':
                return <AdminBI />;
            case 'enrollments':
                return <EnrollmentManagement />;
            case 'profile':
                return <AdminProfile />;
            case 'notifications':
                return <AdminNotifications />;
            case 'level_test':
                return <TestManagement />;
            default:
                return (
                    <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500">
                        <span className="text-4xl mb-4">🚧</span>
                        <h3 className="text-xl font-bold italic uppercase tracking-widest text-riot-teal">En cours de développement</h3>
                        <p className="text-sm">La section "{activeItem}" sera bientôt disponible.</p>
                    </div>
                );
        }
    };

    const { logout } = useAuth();

    return (
        <DashboardLayout
            role="admin"
            activeItem={activeItem}
            onItemClick={setActiveItem}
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
                    className="overflow-hidden"
                >
                    {renderContent()}
                </motion.div>
            </AnimatePresence>
        </DashboardLayout>
    );
};

export default AdminDashboard;
